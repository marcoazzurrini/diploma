import { readDrawing } from "@diploma/grading";
import type {
  Drawing,
  DrawnAttribute,
  DrawnEnd,
  DrawnEntity,
  DrawnRelationship,
} from "@diploma/grading";
import { Button, IconButton, TextField } from "@diploma/ui";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { KeyRound, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";

import { ErDiagram } from "./er-diagram.tsx";

const styles = stylex.create({
  attribute: { alignItems: "center", display: "flex", gap: 6 },
  attributes: { display: "flex", flexDirection: "column", gap: 8 },
  end: { alignItems: "center", display: "flex", gap: 8 },
  grow: { flex: 1 },
  input: {
    backgroundColor: color.bg,
    borderRadius: radius.sm,
    borderStyle: "none",
    boxShadow: {
      ":focus-visible": `inset 0 0 0 1px ${color.borderStrong}, 0 0 0 3px ${color.focus}`,
      default: `inset 0 0 0 1px ${color.borderStrong}`,
    },
    color: color.fg,
    flex: 1,
    fontFamily: font.sans,
    fontSize: 16,
    height: 40,
    minWidth: 0,
    outlineStyle: "none",
    paddingInline: 12,
  },
  keyOff: { color: color.fgSubtle, display: "flex" },
  keyOn: { color: color.accent, display: "flex" },
  label: {
    color: color.fg,
    fontSize: 14,
    fontWeight: 500,
    lineHeight: "20px",
  },
  panel: {
    borderColor: color.border,
    borderRadius: radius.md,
    borderStyle: "solid",
    borderWidth: 1,
    display: "grid",
    gap: 24,
    gridTemplateColumns: "1fr 1fr",
    padding: 20,
  },
  root: { display: "flex", flexDirection: "column", gap: 12 },
  side: { display: "flex", flexDirection: "column", gap: 14, minWidth: 0 },
  tools: { alignItems: "center", display: "flex", gap: 8 },
});

const EMPTY: Drawing = { entities: [], relationships: [] };

/** Whether a drawing holds anything to hand in. */
export const drawingReady = (value: string): boolean =>
  (readDrawing(value)?.entities.length ?? 0) > 0;

const CARDINALITIES = [
  { max: "1", min: "0" },
  { max: "1", min: "1" },
  { max: "N", min: "0" },
  { max: "N", min: "1" },
] as const;

interface AttributesProps {
  readonly attributes: readonly DrawnAttribute[];
  readonly onChange: (attributes: readonly DrawnAttribute[]) => void;
  /** Only an entity has key attributes. */
  readonly withKeys: boolean;
}

/** The attributes of the chosen box, one field each. */
const Attributes = ({ attributes, onChange, withKeys }: AttributesProps) => {
  const change = (at: number, next: Partial<DrawnAttribute>) => {
    onChange(
      attributes.map((attribute, index) =>
        index === at ? { ...attribute, ...next } : attribute
      )
    );
  };

  return (
    <div {...stylex.props(styles.attributes)}>
      <span {...stylex.props(styles.label)}>Attributi</span>
      {attributes.map((attribute, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- names change as they are typed, so only the place is stable
        <div key={index} {...stylex.props(styles.attribute)}>
          <input
            aria-label={`Attributo ${index + 1}`}
            // oxlint-disable-next-line jsx-a11y/no-autofocus -- the field appears because the learner just asked for it
            autoFocus={attribute.name === ""}
            onChange={(event) => {
              change(index, { name: event.target.value });
            }}
            value={attribute.name}
            {...stylex.props(styles.input)}
          />
          {withKeys ? (
            <IconButton
              label={attribute.key ? "Togli dalla chiave" : "Segna come chiave"}
              onClick={() => {
                change(index, { key: !attribute.key });
              }}
            >
              <span
                {...stylex.props(attribute.key ? styles.keyOn : styles.keyOff)}
              >
                <KeyRound aria-hidden size={18} />
              </span>
            </IconButton>
          ) : null}
          <IconButton
            label="Elimina attributo"
            onClick={() => {
              onChange(attributes.filter((_unused, at) => at !== index));
            }}
          >
            <X aria-hidden size={18} />
          </IconButton>
        </div>
      ))}
      <div>
        <Button type="submit" variant="ghost">
          <Plus aria-hidden size={16} />
          Attributo
        </Button>
      </div>
    </div>
  );
};

interface EndsProps {
  readonly entities: readonly DrawnEntity[];
  readonly onChange: (ends: DrawnRelationship["ends"]) => void;
  readonly relationship: DrawnRelationship;
}

/** The two entities a relationship joins, each with its cardinality. */
const Ends = ({ entities, onChange, relationship }: EndsProps) => {
  const change = (at: number, next: Partial<DrawnEnd>) => {
    const [first, second] = relationship.ends;

    onChange(
      at === 0
        ? [{ ...first, ...next }, second]
        : [first, { ...second, ...next }]
    );
  };

  return (
    <div {...stylex.props(styles.attributes)}>
      <span {...stylex.props(styles.label)}>Entità e cardinalità</span>
      {relationship.ends.map((end, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- a relationship always has the same two ends
        <div key={index} {...stylex.props(styles.end)}>
          <select
            aria-label={`Entità ${index + 1}`}
            onChange={(event) => {
              change(index, { entityId: event.target.value });
            }}
            value={end.entityId}
            {...stylex.props(styles.input)}
          >
            {entities.map((entity) => (
              <option key={entity.id} value={entity.id}>
                {entity.name === "" ? "Senza nome" : entity.name}
              </option>
            ))}
          </select>
          <select
            aria-label={`Cardinalità ${index + 1}`}
            onChange={(event) => {
              const chosen = CARDINALITIES[Number(event.target.value)];

              if (chosen !== undefined) {
                change(index, chosen);
              }
            }}
            value={CARDINALITIES.findIndex(
              ({ max, min }) => max === end.max && min === end.min
            )}
            {...stylex.props(styles.input)}
          >
            {CARDINALITIES.map(({ max, min }, at) => (
              <option key={`${min}${max}`} value={at}>
                ({min},{max})
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
};

interface PanelProps {
  readonly attributes: readonly DrawnAttribute[];
  readonly children: ReactNode;
  readonly onAttributes: (attributes: readonly DrawnAttribute[]) => void;
  readonly withKeys: boolean;
}

/** What can be changed in the chosen box. Enter in any field adds an attribute. */
const Panel = ({
  attributes,
  children,
  onAttributes,
  withKeys,
}: PanelProps) => (
  <form
    onSubmit={(event) => {
      event.preventDefault();

      if (attributes.at(-1)?.name !== "") {
        onAttributes([...attributes, { key: false, name: "" }]);
      }
    }}
    {...stylex.props(styles.panel)}
  >
    <div {...stylex.props(styles.side)}>{children}</div>
    <Attributes
      attributes={attributes}
      onChange={onAttributes}
      withKeys={withKeys}
    />
  </form>
);

/** A free place for a new box, to the right of the last one and then below. */
const placeFor = (count: number, row: number) => ({
  x: 150 + (count % 3) * 230,
  y: row + Math.floor(count / 3) * 240,
});

export interface DiagramFieldProps {
  readonly locked: boolean;
  readonly onChange: (value: string) => void;
  readonly value: string;
}

/**
 * Draws an E/R diagram. Boxes are added with the buttons, moved by dragging
 * or with the arrow keys, and filled in below the canvas.
 */
export const DiagramField = ({
  locked,
  onChange,
  value,
}: DiagramFieldProps) => {
  const drawing = readDrawing(value) ?? EMPTY;
  const { entities, relationships } = drawing;
  const [chosenId, setChosenId] = useState<string>();
  const entity = entities.find(({ id }) => id === chosenId);
  const relationship = relationships.find(({ id }) => id === chosenId);

  const save = (next: Drawing) => {
    onChange(JSON.stringify(next));
  };

  const changeEntity = (id: string, next: Partial<DrawnEntity>) => {
    save({
      entities: entities.map((entry) =>
        entry.id === id ? { ...entry, ...next } : entry
      ),
      relationships,
    });
  };

  const changeRelationship = (id: string, next: Partial<DrawnRelationship>) => {
    save({
      entities,
      relationships: relationships.map((entry) =>
        entry.id === id ? { ...entry, ...next } : entry
      ),
    });
  };

  const addEntity = () => {
    const id = crypto.randomUUID();

    save({
      entities: [
        ...entities,
        { attributes: [], id, name: "", ...placeFor(entities.length, 90) },
      ],
      relationships,
    });

    setChosenId(id);
  };

  const addRelationship = () => {
    const [first, second = first] = entities;

    if (first === undefined || second === undefined) {
      return;
    }

    const id = crypto.randomUUID();
    const end = { max: "N", min: "0" } as const;

    save({
      entities,
      relationships: [
        ...relationships,
        {
          attributes: [],
          ends: [
            { ...end, entityId: first.id },
            { ...end, entityId: second.id },
          ],
          id,
          name: "",
          ...placeFor(relationships.length, 260),
        },
      ],
    });

    setChosenId(id);
  };

  /** Removes the chosen box. An entity takes its relationships with it. */
  const remove = () => {
    save({
      entities: entities.filter(({ id }) => id !== chosenId),
      relationships: relationships.filter(
        ({ ends, id }) =>
          id !== chosenId && !ends.some((end) => end.entityId === chosenId)
      ),
    });

    setChosenId(undefined);
  };

  if (locked) {
    return <ErDiagram drawing={drawing} />;
  }

  return (
    <div {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.tools)}>
        <Button onClick={addEntity}>
          <Plus aria-hidden size={16} />
          Entità
        </Button>
        <Button disabled={entities.length === 0} onClick={addRelationship}>
          <Plus aria-hidden size={16} />
          Associazione
        </Button>
        <span {...stylex.props(styles.grow)} />
        {entity === undefined && relationship === undefined ? null : (
          <Button onClick={remove} variant="ghost">
            <Trash2 aria-hidden size={16} />
            Elimina
          </Button>
        )}
      </div>
      <ErDiagram
        drawing={drawing}
        edit={{
          chosenId,
          onChoose: setChosenId,
          onMove: (id, to) => {
            if (entities.some((entry) => entry.id === id)) {
              changeEntity(id, to);
            } else {
              changeRelationship(id, to);
            }
          },
        }}
      />
      {entity === undefined ? null : (
        <Panel
          attributes={entity.attributes}
          key={entity.id}
          onAttributes={(attributes) => {
            changeEntity(entity.id, { attributes });
          }}
          withKeys
        >
          <TextField
            autoFocus={entity.name === ""}
            label="Nome dell’entità"
            onChange={(name) => {
              changeEntity(entity.id, { name });
            }}
            value={entity.name}
          />
        </Panel>
      )}
      {relationship === undefined ? null : (
        <Panel
          attributes={relationship.attributes}
          key={relationship.id}
          onAttributes={(attributes) => {
            changeRelationship(relationship.id, { attributes });
          }}
          withKeys={false}
        >
          <TextField
            autoFocus={relationship.name === ""}
            label="Nome dell’associazione"
            onChange={(name) => {
              changeRelationship(relationship.id, { name });
            }}
            value={relationship.name}
          />
          <Ends
            entities={entities}
            onChange={(ends) => {
              changeRelationship(relationship.id, { ends });
            }}
            relationship={relationship}
          />
        </Panel>
      )}
    </div>
  );
};
