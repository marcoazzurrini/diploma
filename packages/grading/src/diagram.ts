import { DiagramEnd } from "@diploma/course-format";
import type { Diagram, DiagramAttribute } from "@diploma/course-format";
import { Result, Schema } from "effect";

import { normalizeText } from "./text.ts";

const DrawnAttribute = Schema.Struct({
  key: Schema.Boolean,
  name: Schema.String,
});

export type DrawnAttribute = typeof DrawnAttribute.Type;

const DrawnEnd = Schema.Struct({
  entityId: Schema.String,
  max: DiagramEnd.fields.max,
  min: DiagramEnd.fields.min,
});

export type DrawnEnd = typeof DrawnEnd.Type;

const place = { id: Schema.String, x: Schema.Finite, y: Schema.Finite };

const DrawnEntity = Schema.Struct({
  ...place,
  attributes: Schema.Array(DrawnAttribute),
  name: Schema.String,
});

export type DrawnEntity = typeof DrawnEntity.Type;

const DrawnRelationship = Schema.Struct({
  ...place,
  attributes: Schema.Array(DrawnAttribute),
  ends: Schema.Tuple([DrawnEnd, DrawnEnd]),
  name: Schema.String,
});

export type DrawnRelationship = typeof DrawnRelationship.Type;

/** An E/R diagram as the learner draws it: names as typed, and a place for each box. */
export const Drawing = Schema.Struct({
  entities: Schema.Array(DrawnEntity),
  relationships: Schema.Array(DrawnRelationship),
});

export type Drawing = typeof Drawing.Type;

const decodeDrawing = Schema.decodeUnknownResult(
  Schema.fromJsonString(Drawing)
);

/** Reads a drawing from the text an answer is kept as. */
export const readDrawing = (answer: string): Drawing | undefined => {
  const read = decodeDrawing(answer);

  return Result.isSuccess(read) ? read.success : undefined;
};

/** A name without case, spaces or its last vowel, so that singular and plural match. */
const stem = (name: string): string =>
  normalizeText(name)
    .replaceAll(" ", "")
    .replace(/[aeiou]+$/u, "");

const named = (
  given: string,
  expected: { readonly also?: readonly string[]; readonly name: string }
): boolean =>
  [expected.name, ...(expected.also ?? [])].some(
    (name) => stem(name) === stem(given)
  );

const cardinality = (end: {
  readonly max: string;
  readonly min: string;
}): string => `(${end.min},${end.max})`;

const attributeText = (attribute: {
  readonly key?: boolean;
  readonly name: string;
}): string =>
  attribute.key === true ? `${attribute.name} (chiave)` : attribute.name;

const inBrackets = (
  attributes: readonly { readonly key?: boolean; readonly name: string }[]
): string =>
  attributes.length === 0
    ? ""
    : `: ${attributes.map(attributeText).join(", ")}`;

/** A diagram in words, for a language model and for screen readers. */
export const diagramText = (diagram: Diagram): string =>
  [
    ...diagram.entities.map(
      (entity) => `Entità ${entity.name}${inBrackets(entity.attributes)}`
    ),
    ...diagram.relationships.map(
      ({ attributes, ends: [from, to], name }) =>
        `Associazione ${name} tra ${from.entity} ${cardinality(from)} e ${to.entity} ${cardinality(to)}${inBrackets(attributes ?? [])}`
    ),
  ].join("\n");

/** A drawing in the same words as an expected diagram. */
export const drawingText = (drawing: Drawing): string => {
  const names = new Map(
    drawing.entities.map((entity) => [entity.id, entity.name])
  );

  return [
    ...drawing.entities.map(
      (entity) => `Entità ${entity.name}${inBrackets(entity.attributes)}`
    ),
    ...drawing.relationships.map(
      ({ attributes, ends: [from, to], name }) =>
        `Associazione ${name} tra ${names.get(from.entityId) ?? "?"} ${cardinality(from)} e ${names.get(to.entityId) ?? "?"} ${cardinality(to)}${inBrackets(attributes)}`
    ),
  ].join("\n");
};

type Entity = Diagram["entities"][number];

type Relationship = Diagram["relationships"][number];

/** What is wrong with the attributes of one box. */
const attributeFaults = (
  owner: string,
  given: readonly DrawnAttribute[],
  expected: readonly DiagramAttribute[]
): readonly string[] =>
  expected.flatMap((attribute) => {
    const found = given.find((entry) => named(entry.name, attribute));

    if (found === undefined) {
      return [`A ${owner} manca l’attributo ${attribute.name}.`];
    }

    if (found.key === (attribute.key ?? false)) {
      return [];
    }

    return [
      found.key
        ? `In ${owner}, ${attribute.name} non fa parte della chiave.`
        : `In ${owner}, ${attribute.name} deve essere chiave.`,
    ];
  });

/** An attribute that repeats the key of another entity, as a foreign key would. */
const foreignKeys = (
  entity: DrawnEntity,
  wanted: Entity,
  expected: Diagram
): readonly string[] =>
  entity.attributes.flatMap((attribute) => {
    if (wanted.attributes.some((entry) => named(attribute.name, entry))) {
      return [];
    }

    const target = expected.entities.find(
      (other) =>
        other !== wanted &&
        other.attributes.some(
          (entry) =>
            entry.key === true &&
            [`${entry.name}${other.name}`, `${other.name}${entry.name}`].some(
              (name) => stem(name) === stem(attribute.name)
            )
        )
    );

    return target === undefined
      ? []
      : [
          `In ${wanted.name}, ${attribute.name} è una chiave esterna. Nello schema E/R il legame con ${target.name} si disegna solo come associazione.`,
        ];
  });

interface Paired {
  readonly drawn: DrawnEntity;
  readonly wanted: Entity;
}

/** The ends of a drawn relationship in the order of the expected one, or undefined when it joins other entities. */
const aligned = (
  drawn: DrawnRelationship,
  wanted: Relationship,
  pairs: readonly Paired[]
): readonly (readonly [DrawnEnd, DrawnEnd])[] => {
  const idOf = (name: string) =>
    pairs.find((pair) => pair.wanted.name === name)?.drawn.id;

  const [from, to] = wanted.ends;
  const [first, second] = drawn.ends;

  return [[first, second] as const, [second, first] as const].filter(
    ([left, right]) =>
      left.entityId === idOf(from.entity) && right.entityId === idOf(to.entity)
  );
};

const endFaults = (
  drawn: readonly [DrawnEnd, DrawnEnd],
  wanted: Relationship
): readonly string[] =>
  wanted.ends.flatMap((end, at) => {
    const given = drawn[at];

    return given === undefined ||
      (given.min === end.min && given.max === end.max)
      ? []
      : [
          `Nell’associazione ${wanted.name}, dalla parte di ${end.entity} la cardinalità è ${cardinality(end)}, non ${cardinality(given)}.`,
        ];
  });

const relationshipFaults = (
  drawing: Drawing,
  expected: Diagram,
  pairs: readonly Paired[]
): readonly string[] => {
  const left = [...drawing.relationships];
  const faults: string[] = [];

  for (const wanted of expected.relationships) {
    // Two entities can be joined twice, so the closest drawing is taken first.
    const [best] = left
      .flatMap((drawn) =>
        aligned(drawn, wanted, pairs).map((ends) => ({
          drawn,
          faults: [
            ...endFaults(ends, wanted),
            ...attributeFaults(
              `l’associazione ${wanted.name}`,
              drawn.attributes,
              wanted.attributes ?? []
            ).map((fault) =>
              fault.replace("A l’", "All’").replace("In l’", "Nell’")
            ),
          ],
          named: named(drawn.name, wanted) ? 0 : 1,
        }))
      )
      .toSorted(
        (one, other) =>
          one.named - other.named || one.faults.length - other.faults.length
      );

    if (best === undefined) {
      const [from, to] = wanted.ends;

      faults.push(
        from.entity === to.entity
          ? `Manca un’associazione di ${from.entity} con se stessa.`
          : `Manca un’associazione tra ${from.entity} e ${to.entity}.`
      );
    } else {
      left.splice(left.indexOf(best.drawn), 1);
      faults.push(...best.faults);
    }
  }

  return [
    ...faults,
    ...left.map(
      (extra) =>
        `L’associazione ${extra.name === "" ? "senza nome" : extra.name} è di troppo.`
    ),
  ];
};

/**
 * Everything in which a drawing differs from the expected diagram, most
 * serious first. Names are free where the text leaves them free: a
 * relationship is known by the entities it joins. Extra attributes pass.
 */
export const diagramFaults = (
  drawing: Drawing,
  expected: Diagram
): readonly string[] => {
  const pairs = expected.entities.flatMap((wanted): readonly Paired[] => {
    const drawn = drawing.entities.find((entity) => named(entity.name, wanted));

    return drawn === undefined ? [] : [{ drawn, wanted }];
  });

  const missing = expected.entities
    .filter((wanted) => !pairs.some((pair) => pair.wanted === wanted))
    .map((wanted) => `Manca l’entità ${wanted.name}.`);

  const extra = drawing.entities
    .filter((entity) => !pairs.some((pair) => pair.drawn === entity))
    .map(
      (entity) =>
        `L’entità ${entity.name === "" ? "senza nome" : entity.name} non serve.`
    );

  // With an entity missing, its relationships are missing too: say it once.
  if (missing.length > 0) {
    return [...missing, ...extra];
  }

  return [
    ...extra,
    ...relationshipFaults(drawing, expected, pairs),
    ...pairs.flatMap(({ drawn, wanted }) => [
      ...attributeFaults(wanted.name, drawn.attributes, wanted.attributes),
      ...foreignKeys(drawn, wanted, expected),
    ]),
  ];
};
