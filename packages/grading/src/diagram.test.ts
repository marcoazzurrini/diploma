import { expect, test } from "bun:test";

import type { Diagram } from "@diploma/course-format";

import { inspect } from "./checkers.ts";
import { diagramFaults, drawingText } from "./diagram.ts";
import type { Drawing } from "./diagram.ts";

const library: Diagram = {
  entities: [
    {
      also: ["Scrittore"],
      attributes: [{ key: true, name: "id" }, { name: "nome" }],
      name: "Autore",
    },
    {
      attributes: [{ key: true, name: "isbn" }, { name: "titolo" }],
      name: "Libro",
    },
  ],
  relationships: [
    {
      ends: [
        { entity: "Autore", max: "N", min: "0" },
        { entity: "Libro", max: "1", min: "1" },
      ],
      name: "scrive",
    },
  ],
};

const drawn: Drawing = {
  entities: [
    {
      attributes: [
        { key: true, name: "ISBN" },
        { key: false, name: "Titolo" },
        { key: false, name: "prezzo" },
      ],
      id: "b",
      name: "Libri",
      x: 0,
      y: 0,
    },
    {
      attributes: [
        { key: true, name: "id" },
        { key: false, name: "Nome" },
      ],
      id: "a",
      name: "scrittore",
      x: 0,
      y: 0,
    },
  ],
  relationships: [
    {
      attributes: [],
      ends: [
        { entityId: "b", max: "1", min: "1" },
        { entityId: "a", max: "N", min: "0" },
      ],
      id: "r",
      name: "Pubblicazione",
      x: 0,
      y: 0,
    },
  ],
};

test("names, plurals, order and extra attributes are free", () => {
  expect(diagramFaults(drawn, library)).toEqual([]);

  expect(
    inspect({ _tag: "Diagram", expected: library }, JSON.stringify(drawn))
  ).toEqual({ result: "right" });
});

test("a missing entity is named, and its relationship is not mentioned", () => {
  const faults = diagramFaults(
    { entities: drawn.entities.slice(0, 1), relationships: [] },
    library
  );

  expect(faults).toEqual(["Manca l’entità Autore."]);
});

test("swapped cardinalities are told side by side", () => {
  const [relationship] = drawn.relationships;

  const faults = diagramFaults(
    {
      ...drawn,
      relationships:
        relationship === undefined
          ? []
          : [
              {
                ...relationship,
                ends: [
                  { entityId: "b", max: "N", min: "0" },
                  { entityId: "a", max: "1", min: "1" },
                ],
              },
            ],
    },
    library
  );

  expect(faults).toHaveLength(2);
  expect(faults[0]).toContain("dalla parte di Autore la cardinalità è (0,N)");
});

test("a foreign key and a wrong key are explained", () => {
  const faults = diagramFaults(
    {
      ...drawn,
      entities: drawn.entities.map((entity) =>
        entity.id === "b"
          ? {
              ...entity,
              attributes: [
                { key: false, name: "isbn" },
                { key: false, name: "titolo" },
                { key: false, name: "idAutore" },
              ],
            }
          : entity
      ),
    },
    library
  );

  expect(faults[0]).toBe("In Libro, isbn deve essere chiave.");
  expect(faults[1]).toContain("idAutore è una chiave esterna");
});

test("a relationship too many or too few is found", () => {
  expect(diagramFaults({ ...drawn, relationships: [] }, library)).toEqual([
    "Manca un’associazione tra Autore e Libro.",
  ]);

  expect(
    diagramFaults(
      {
        ...drawn,
        relationships: [...drawn.relationships, ...drawn.relationships],
      },
      library
    )
  ).toEqual(["L’associazione Pubblicazione è di troppo."]);
});

test("a drawing is put into words for the model", () => {
  expect(drawingText(drawn)).toContain(
    "Associazione Pubblicazione tra Libri (1,1) e scrittore (0,N)"
  );
});

test("an answer that is not a drawing is wrong", () => {
  expect(
    inspect({ _tag: "Diagram", expected: library }, "una frase").result
  ).toBe("wrong");
});
