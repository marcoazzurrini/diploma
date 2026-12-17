import type { Diagram } from "@diploma/course-format";

/** Short ways to write an E/R diagram, shared by the units that use one. */

type Entity = Diagram["entities"][number];

type Relationship = Diagram["relationships"][number];

type Cardinality = "0,1" | "0,N" | "1,1" | "1,N";

const CARDINALITIES = {
  "0,1": { max: "1", min: "0" },
  "0,N": { max: "N", min: "0" },
  "1,1": { max: "1", min: "1" },
  "1,N": { max: "N", min: "1" },
} as const;

/** An entity. The names in `keys` are its primary key, the others follow. */
export const entity = (
  name: string,
  keys: readonly string[],
  others: readonly string[] = [],
  also: readonly string[] = []
): Entity => ({
  also,
  attributes: [
    ...keys.map((key) => ({ key: true, name: key })),
    ...others.map((other) => ({ name: other })),
  ],
  name,
});

/** A relationship, as `[entity, cardinality]` for each of its two ends. */
export const link = (
  name: string,
  from: readonly [entity: string, cardinality: Cardinality],
  to: readonly [entity: string, cardinality: Cardinality],
  attributes: readonly string[] = []
): Relationship => ({
  attributes: attributes.map((attribute) => ({ name: attribute })),
  ends: [
    { entity: from[0], ...CARDINALITIES[from[1]] },
    { entity: to[0], ...CARDINALITIES[to[1]] },
  ],
  name,
});

export const diagram = (
  entities: Diagram["entities"],
  relationships: Diagram["relationships"] = []
): Diagram => ({ entities, relationships });
