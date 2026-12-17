import type { Diagram } from "@diploma/course-format";
import { drawingText } from "@diploma/grading";
import type {
  Drawing,
  DrawnAttribute,
  DrawnEnd,
  DrawnEntity,
  DrawnRelationship,
} from "@diploma/grading";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import * as stylex from "@stylexjs/stylex";
import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";

const styles = stylex.create({
  attribute: { fill: color.fgBody, fontFamily: font.sans, fontSize: 14 },
  canvas: {
    backgroundColor: color.bgSubtle,
    borderRadius: radius.md,
    display: "block",
    maxHeight: 520,
    userSelect: "none",
    width: "100%",
  },
  cardinality: {
    fill: color.fg,
    fontFamily: font.mono,
    fontSize: 14,
    fontWeight: 600,
    paintOrder: "stroke",
    stroke: color.bgSubtle,
    strokeLinejoin: "round",
    strokeWidth: 6,
  },
  chosen: { stroke: color.accent, strokeWidth: 2.5 },
  editable: { cursor: "grab", outlineStyle: "none", touchAction: "none" },
  entity: { fill: color.tagBlueBg, stroke: color.tagBlueFg, strokeWidth: 1.5 },
  key: { fontWeight: 600, textDecoration: "underline" },
  line: { fill: "none", stroke: color.fgMuted, strokeWidth: 1.5 },
  name: {
    fill: color.fg,
    fontFamily: font.sans,
    fontSize: 16,
    fontWeight: 600,
  },
  relationship: {
    fill: color.tagOrangeBg,
    stroke: color.tagOrangeFg,
    strokeWidth: 1.5,
  },
  rule: { stroke: color.tagBlueFg, strokeOpacity: 0.35, strokeWidth: 1 },
});

const NAME_HEIGHT = 38;
const ATTRIBUTE_HEIGHT = 22;
const DIAMOND_HEIGHT = 74;
const MARGIN = 36;
const MIN_WIDTH = 640;

/** Room to draw in. A finished diagram is only as tall as it needs. */
const CANVAS_HEIGHT = 340;
const STEP = 20;

const longest = (texts: readonly string[]): number =>
  Math.max(0, ...texts.map((text) => text.length));

interface Size {
  readonly height: number;
  readonly width: number;
}

const attributesHeight = (attributes: readonly DrawnAttribute[]): number =>
  attributes.length === 0 ? 0 : attributes.length * ATTRIBUTE_HEIGHT + 12;

const entitySize = (entity: DrawnEntity): Size => ({
  height: NAME_HEIGHT + attributesHeight(entity.attributes),
  width: Math.max(
    120,
    longest([entity.name, ...entity.attributes.map(({ name }) => name)]) * 9 +
      36
  ),
});

const diamondWidth = (relationship: DrawnRelationship): number =>
  Math.max(130, relationship.name.length * 10 + 60);

const relationshipSize = (relationship: DrawnRelationship): Size => ({
  height: DIAMOND_HEIGHT + 2 * attributesHeight(relationship.attributes),
  width: Math.max(
    diamondWidth(relationship),
    longest(relationship.attributes.map(({ name }) => name)) * 9
  ),
});

interface Point {
  readonly x: number;
  readonly y: number;
}

/** Where the straight line from the middle of a box leaves the box. */
const edgeOf = (center: Point, size: Size, towards: Point): Point => {
  const dx = towards.x - center.x;
  const dy = towards.y - center.y;

  const scale = Math.min(
    dx === 0 ? Number.POSITIVE_INFINITY : size.width / 2 / Math.abs(dx),
    dy === 0 ? Number.POSITIVE_INFINITY : size.height / 2 / Math.abs(dy)
  );

  return Number.isFinite(scale)
    ? { x: center.x + dx * scale, y: center.y + dy * scale }
    : center;
};

interface Bounds extends Size {
  readonly x: number;
  readonly y: number;
}

/** The part of the plane to show: the whole drawing, at least as tall as asked. */
const boundsOf = (drawing: Drawing, minHeight: number): Bounds => {
  const boxes = [
    ...drawing.entities.map((entity) => ({
      ...entitySize(entity),
      at: entity,
    })),
    ...drawing.relationships.map((relationship) => ({
      ...relationshipSize(relationship),
      at: relationship,
    })),
  ];

  const left = Math.min(...boxes.map(({ at, width }) => at.x - width / 2));
  const right = Math.max(...boxes.map(({ at, width }) => at.x + width / 2));
  const top = Math.min(...boxes.map(({ at, height }) => at.y - height / 2));
  const bottom = Math.max(...boxes.map(({ at, height }) => at.y + height / 2));

  if (boxes.length === 0) {
    return { height: minHeight, width: MIN_WIDTH, x: 0, y: 0 };
  }

  const width = Math.max(MIN_WIDTH, right - left + 2 * MARGIN);
  const height = Math.max(minHeight, bottom - top + 2 * MARGIN);

  return {
    height,
    width,
    x: (left + right - width) / 2,
    y: (top + bottom - height) / 2,
  };
};

/** Places the boxes of an expected diagram: entities around an ellipse, relationships between them. */
export const layOut = (diagram: Diagram): Drawing => {
  const count = diagram.entities.length;
  const across = count === 2 ? 280 : 200 + count * 45;
  const down = count <= 2 ? 0 : 90 + count * 32;

  const entities = diagram.entities.map((entity, index): DrawnEntity => {
    const angle = Math.PI + (2 * Math.PI * index) / count;

    return {
      attributes: entity.attributes.map((attribute) => ({
        key: attribute.key ?? false,
        name: attribute.name,
      })),
      id: entity.name,
      name: entity.name,
      x: count === 1 ? 0 : Math.cos(angle) * across,
      y: Math.sin(angle) * down,
    };
  });

  const placeOf = (name: string): Point =>
    entities.find((entity) => entity.id === name) ?? { x: 0, y: 0 };

  const taken: Point[] = [];

  const relationships = diagram.relationships.map(
    (relationship, index): DrawnRelationship => {
      const [from, to] = relationship.ends;
      const first = placeOf(from.entity);
      const second = placeOf(to.entity);
      const x = (first.x + second.x) / 2;

      let y =
        from.entity === to.entity
          ? first.y + (first.y < 0 ? -170 : 170)
          : (first.y + second.y) / 2;

      while (
        taken.some(
          (point) => Math.abs(point.x - x) < 140 && Math.abs(point.y - y) < 90
        )
      ) {
        y += 100;
      }

      taken.push({ x, y });

      const endOf = (end: typeof from): DrawnEnd => ({
        entityId: end.entity,
        max: end.max,
        min: end.min,
      });

      return {
        attributes: (relationship.attributes ?? []).map((attribute) => ({
          key: false,
          name: attribute.name,
        })),
        ends: [endOf(from), endOf(to)],
        id: `${relationship.name}-${index}`,
        name: relationship.name,
        x,
        y,
      };
    }
  );

  return { entities, relationships };
};

interface LinkProps {
  readonly drawing: Drawing;
  readonly relationship: DrawnRelationship;
}

/** The two lines of a relationship, each with its cardinality near the entity. */
const Links = ({ drawing, relationship }: LinkProps) => {
  const [first, second] = relationship.ends;
  const loops = first.entityId === second.entityId;

  return relationship.ends.map((end, index) => {
    const entity = drawing.entities.find(({ id }) => id === end.entityId);

    if (entity === undefined) {
      return null;
    }

    const size = entitySize(entity);

    // The two lines of a loop would lie on each other, so each bends away.
    const side = index === 0 ? -70 : 70;
    const bend = loops ? side : 0;

    const middle = {
      x: (entity.x + relationship.x) / 2 + bend,
      y: (entity.y + relationship.y) / 2,
    };

    const edge = edgeOf(entity, size, loops ? middle : relationship);

    const label = {
      x: loops ? middle.x : edge.x + (relationship.x - edge.x) * 0.22,
      y: loops ? middle.y : edge.y + (relationship.y - edge.y) * 0.22 - 8,
    };

    return (
      // oxlint-disable-next-line react/no-array-index-key -- a relationship always has the same two ends
      <g key={index}>
        <path
          d={`M ${relationship.x} ${relationship.y} Q ${middle.x} ${middle.y} ${loops ? entity.x + bend / 2 : entity.x} ${entity.y}`}
          {...stylex.props(styles.line)}
        />
        <text
          textAnchor="middle"
          x={label.x}
          y={label.y}
          {...stylex.props(styles.cardinality)}
        >
          ({end.min},{end.max})
        </text>
      </g>
    );
  });
};

interface AttributeLinesProps {
  readonly attributes: readonly DrawnAttribute[];
  readonly top: number;
}

const AttributeLines = ({ attributes, top }: AttributeLinesProps) =>
  attributes.map((attribute, index) => (
    <text
      // oxlint-disable-next-line react/no-array-index-key -- attributes may share a name while they are being typed
      key={index}
      textAnchor="middle"
      y={top + 17 + index * ATTRIBUTE_HEIGHT}
      {...stylex.props(styles.attribute, attribute.key && styles.key)}
    >
      {attribute.name}
    </text>
  ));

const EntityBox = ({
  chosen,
  entity,
}: {
  readonly chosen: boolean;
  readonly entity: DrawnEntity;
}) => {
  const { height, width } = entitySize(entity);
  const top = -height / 2;

  return (
    <>
      <rect
        height={height}
        rx={6}
        width={width}
        x={-width / 2}
        y={top}
        {...stylex.props(styles.entity, chosen && styles.chosen)}
      />
      <text textAnchor="middle" y={top + 25} {...stylex.props(styles.name)}>
        {entity.name}
      </text>
      {entity.attributes.length === 0 ? null : (
        <line
          x1={-width / 2}
          x2={width / 2}
          y1={top + NAME_HEIGHT}
          y2={top + NAME_HEIGHT}
          {...stylex.props(styles.rule)}
        />
      )}
      <AttributeLines attributes={entity.attributes} top={top + NAME_HEIGHT} />
    </>
  );
};

const RelationshipDiamond = ({
  chosen,
  relationship,
}: {
  readonly chosen: boolean;
  readonly relationship: DrawnRelationship;
}) => {
  const half = diamondWidth(relationship) / 2;
  const tall = DIAMOND_HEIGHT / 2;

  return (
    <>
      <polygon
        points={`0,${-tall} ${half},0 0,${tall} ${-half},0`}
        {...stylex.props(styles.relationship, chosen && styles.chosen)}
      />
      <text textAnchor="middle" y={5} {...stylex.props(styles.name)}>
        {relationship.name}
      </text>
      <AttributeLines attributes={relationship.attributes} top={tall} />
    </>
  );
};

const ARROWS = new Map<string, Point>([
  ["ArrowDown", { x: 0, y: STEP }],
  ["ArrowLeft", { x: -STEP, y: 0 }],
  ["ArrowRight", { x: STEP, y: 0 }],
  ["ArrowUp", { x: 0, y: -STEP }],
]);

export interface ErDiagramProps {
  readonly drawing: Drawing;
  /** Set to let boxes be chosen and moved. Without it the diagram is a picture. */
  readonly edit?: {
    readonly chosenId: string | undefined;
    readonly onChoose: (id: string | undefined) => void;
    readonly onMove: (id: string, to: Point) => void;
  };
}

interface Drag {
  readonly id: string;
  /** From the middle of the box to where it was grabbed. */
  readonly offset: Point;
}

/** An E/R diagram with (min,max) cardinalities written beside each entity. */
export const ErDiagram = ({ drawing, edit }: ErDiagramProps) => {
  const canvas = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<Drag>();
  const [held, setHeld] = useState<Bounds>();

  // The view stands still during a drag, or the box would run from the pointer.
  const bounds =
    held ?? boundsOf(drawing, edit === undefined ? 0 : CANVAS_HEIGHT);

  /** The place on the plane under the pointer. */
  const pointOf = (event: PointerEvent): Point => {
    const matrix = canvas.current?.getScreenCTM();

    return matrix === null || matrix === undefined
      ? { x: 0, y: 0 }
      : new DOMPoint(event.clientX, event.clientY).matrixTransform(
          matrix.inverse()
        );
  };

  const boxProps = (box: DrawnEntity | DrawnRelationship, label: string) => {
    const at = { transform: `translate(${box.x} ${box.y})` };

    if (edit === undefined) {
      return at;
    }

    return {
      ...at,
      "aria-label": label,
      "aria-pressed": edit.chosenId === box.id,
      onFocus: () => {
        edit.onChoose(box.id);
      },
      onKeyDown: (event: KeyboardEvent) => {
        const by = ARROWS.get(event.key);

        if (by !== undefined) {
          event.preventDefault();
          edit.onMove(box.id, { x: box.x + by.x, y: box.y + by.y });
        }
      },
      onPointerDown: (event: PointerEvent<SVGGElement>) => {
        const point = pointOf(event);
        event.stopPropagation();
        event.currentTarget.setPointerCapture(event.pointerId);
        edit.onChoose(box.id);
        setHeld(bounds);

        setDrag({
          id: box.id,
          offset: { x: point.x - box.x, y: point.y - box.y },
        });
      },
      onPointerMove: (event: PointerEvent) => {
        if (drag?.id === box.id) {
          const point = pointOf(event);

          edit.onMove(box.id, {
            x: Math.round(point.x - drag.offset.x),
            y: Math.round(point.y - drag.offset.y),
          });
        }
      },
      onPointerUp: () => {
        setDrag(undefined);
        setHeld(undefined);
      },
      role: "button",
      tabIndex: 0,
      ...stylex.props(styles.editable),
    };
  };

  return (
    <svg
      onPointerDown={() => {
        edit?.onChoose(undefined);
      }}
      ref={canvas}
      viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`}
      {...stylex.props(styles.canvas)}
    >
      <title>{drawingText(drawing)}</title>
      {drawing.relationships.map((relationship) => (
        <Links
          drawing={drawing}
          key={relationship.id}
          relationship={relationship}
        />
      ))}
      {drawing.relationships.map((relationship) => (
        <g
          key={relationship.id}
          {...boxProps(relationship, `Associazione ${relationship.name}`)}
        >
          <RelationshipDiamond
            chosen={edit?.chosenId === relationship.id}
            relationship={relationship}
          />
        </g>
      ))}
      {drawing.entities.map((entity) => (
        <g key={entity.id} {...boxProps(entity, `Entità ${entity.name}`)}>
          <EntityBox chosen={edit?.chosenId === entity.id} entity={entity} />
        </g>
      ))}
    </svg>
  );
};
