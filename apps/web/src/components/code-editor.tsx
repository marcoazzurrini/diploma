import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from "@codemirror/commands";
import { html } from "@codemirror/lang-html";
import { php } from "@codemirror/lang-php";
import { MySQL, sql } from "@codemirror/lang-sql";
import {
  bracketMatching,
  HighlightStyle,
  indentOnInput,
  syntaxHighlighting,
} from "@codemirror/language";
import type { LanguageSupport } from "@codemirror/language";
import { Compartment, EditorState } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  keymap,
  lineNumbers,
} from "@codemirror/view";
import { color, font, radius } from "@diploma/ui/tokens.stylex";
import { tags } from "@lezer/highlight";
import * as stylex from "@stylexjs/stylex";
import { useEffect, useRef } from "react";

export type CodeLanguage = "code" | "php" | "sql";

const styles = stylex.create({
  root: {
    backgroundColor: color.bg,
    borderRadius: radius.md,
    boxShadow: {
      ":focus-within": `inset 0 0 0 1px ${color.borderStrong}, 0 0 0 3px ${color.focus}`,
      default: `inset 0 0 0 1px ${color.borderStrong}`,
    },
    minWidth: 0,
    overflow: "hidden",
    padding: 1,
  },
});

const languages = {
  code: () => html(),
  php: () => php(),
  sql: () => sql({ dialect: MySQL, upperCaseKeywords: true }),
} as const satisfies Record<CodeLanguage, () => LanguageSupport>;

/** The colours of code, taken from the tag colours of the design system. */
const highlighting = syntaxHighlighting(
  HighlightStyle.define([
    { color: color.tagBlueFg, fontWeight: "600", tag: tags.keyword },
    { color: color.tagBlueFg, tag: [tags.tagName, tags.typeName] },
    { color: color.tagGreenFg, tag: tags.string },
    { color: color.tagOrangeFg, tag: [tags.number, tags.bool, tags.null] },
    { color: color.tagPurpleFg, tag: tags.variableName },
    { color: color.tagBrownFg, tag: tags.attributeName },
    { color: color.fgMuted, tag: tags.comment },
  ])
);

const theme = EditorView.theme({
  "&": { backgroundColor: "transparent", color: color.fg, fontSize: "16px" },
  "&.cm-focused": { outline: "none" },
  ".cm-content": {
    caretColor: color.fg,
    fontFamily: font.mono,
    lineHeight: "26px",
    minHeight: "130px",
    paddingBlock: "12px",
  },
  ".cm-cursor": { borderLeftColor: color.fg },
  ".cm-gutters": {
    backgroundColor: "transparent",
    border: "none",
    color: color.fgSubtle,
    fontFamily: font.mono,
    paddingInlineStart: "6px",
  },
  ".cm-scroller": { maxHeight: "440px", overflow: "auto" },
});

export interface CodeEditorProps {
  /** Names the field for screen readers. It is not shown. */
  readonly label: string;
  readonly language: CodeLanguage;
  readonly locked: boolean;
  readonly maxLength: number;
  readonly onChange: (value: string) => void;
  /** Called on Cmd or Ctrl plus Enter. */
  readonly onSubmit: () => void;
  /** The text to start from. Later changes come from the editor itself. */
  readonly value: string;
}

/**
 * A code editor with coloured syntax. It completes brackets but suggests no
 * words, because the exam is written on paper.
 */
export const CodeEditor = ({
  label,
  language,
  locked,
  maxLength,
  onChange,
  onSubmit,
  value,
}: CodeEditorProps) => {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView>(undefined);
  const lock = useRef(new Compartment());
  const start = useRef(value);
  const handlers = useRef({ onChange, onSubmit });

  useEffect(() => {
    handlers.current = { onChange, onSubmit };
  }, [onChange, onSubmit]);

  useEffect(() => {
    const editor = new EditorView({
      ...(host.current && { parent: host.current }),
      state: EditorState.create({
        doc: start.current,
        extensions: [
          keymap.of([
            {
              key: "Mod-Enter",
              run: () => {
                handlers.current.onSubmit();

                return true;
              },
            },
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          lineNumbers(),
          history(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          EditorView.lineWrapping,
          languages[language](),
          highlighting,
          theme,
          lock.current.of(EditorState.readOnly.of(false)),
          EditorView.contentAttributes.of({ "aria-label": label }),
          EditorState.transactionFilter.of((transaction) =>
            transaction.newDoc.length > maxLength ? [] : transaction
          ),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              handlers.current.onChange(update.state.doc.toString());
            }
          }),
        ],
      }),
    });

    view.current = editor;
    editor.focus();

    return () => {
      editor.destroy();
    };
  }, [label, language, maxLength]);

  useEffect(() => {
    view.current?.dispatch({
      effects: lock.current.reconfigure(EditorState.readOnly.of(locked)),
    });
  }, [locked]);

  return <div ref={host} {...stylex.props(styles.root)} />;
};
