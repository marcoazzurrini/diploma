import type { PageRequest, PhpCheck } from "@diploma/course-format";
import type { SqlJsStatic } from "sql.js";

import { compareStates } from "./judge-sql.ts";
import type { Verdict } from "./judge-sql.ts";
import type { PageReply, PhpEngine } from "./php-engine.ts";
import { openSql } from "./sql-engine.ts";

const ENTITIES = new Map([
  ["&#039;", "'"],
  ["&#39;", "'"],
  ["&amp;", "&"],
  ["&gt;", ">"],
  ["&lt;", "<"],
  ["&nbsp;", " "],
  ["&quot;", '"'],
]);

/** The text a reader sees on a page: no tags, no entities, single spaces. */
export const visibleText = (html: string): string =>
  html
    .replaceAll(/<(?:style|script)[\s\S]*?<\/(?:style|script)>/giu, " ")
    .replaceAll(/<[^>]*>/gu, " ")
    .replaceAll(
      /&(?:#0?39|amp|gt|lt|nbsp|quot);/gu,
      (entity) => ENTITIES.get(entity) ?? entity
    )
    .replaceAll(/\s+/gu, " ")
    .trim();

/** Compares text without regard to case or spaces, which HTML does not fix. */
const bare = (text: string): string =>
  text.toLowerCase().replaceAll(/\s+/gu, "");

const listed = (
  name: string,
  fields: Readonly<Record<string, string>> | undefined
): readonly string[] =>
  Object.entries(fields ?? {}).map(
    ([field, value]) => `${name}['${field}'] = '${value}'`
  );

/** The request in words, so a wrong answer can be tried again by hand. */
const described = (request: PageRequest): string => {
  const parts = [
    ...listed("$_GET", request.get),
    ...listed("$_POST", request.post),
    ...listed("$_SESSION", request.session),
  ];

  return parts.length === 0 ? "" : `Con ${parts.join(", ")}: `;
};

/** What a page did wrong for one request, or undefined when it is right. */
const faultOf = (
  reply: PageReply,
  request: PageRequest
): string | undefined => {
  if (reply.error !== undefined) {
    return `errore PHP, ${reply.error}`;
  }

  const seen = bare(visibleText(reply.html));
  const missing = request.shows?.find((text) => !seen.includes(bare(text)));

  if (missing !== undefined) {
    return `la pagina deve mostrare «${missing}».`;
  }

  const source = bare(reply.html);
  const leaked = request.hides?.find((text) => source.includes(bare(text)));

  if (leaked !== undefined) {
    return `la pagina non deve contenere «${leaked}».`;
  }

  if (request.redirect !== undefined && reply.redirect !== request.redirect) {
    return `la pagina deve mandare a ${request.redirect} con header().`;
  }

  const unset = Object.entries(request.sessionAfter ?? {}).find(
    ([name, value]) => reply.session.get(name) !== value
  );

  if (unset !== undefined) {
    return `alla fine $_SESSION['${unset[0]}'] deve valere '${unset[1]}'.`;
  }

  const kept = request.sessionWithout?.find((name) => reply.session.has(name));

  return kept === undefined
    ? undefined
    : `alla fine $_SESSION['${kept}'] non deve più esistere.`;
};

/**
 * Sends every request to the page, each on a fresh database, and checks what
 * comes back. With probes, the database the page leaves behind must match the
 * one the solution leaves.
 */
export const judgePhp = async (
  engine: SqlJsStatic,
  php: PhpEngine,
  check: PhpCheck,
  answer: string
): Promise<Verdict> => {
  for (const request of check.requests) {
    const mine = openSql(engine, check.setup);
    const theirs = openSql(engine, check.setup);

    try {
      // oxlint-disable-next-line no-await-in-loop -- one PHP engine runs one page at a time
      const reply = await php.open(answer, request, mine);
      const fault = faultOf(reply, request);

      if (fault !== undefined) {
        const reason = `${described(request)}${fault}`;

        return {
          correct: false,
          reason: `${reason.slice(0, 1).toUpperCase()}${reason.slice(1)}`,
        };
      }

      if (check.probes.length > 0) {
        // oxlint-disable-next-line no-await-in-loop -- as above
        await php.open(check.solution, request, theirs);
        const state = compareStates(mine, theirs, check.probes);

        if (!state.correct) {
          return state;
        }
      }
    } finally {
      mine.close();
      theirs.close();
    }
  }

  return { correct: true };
};
