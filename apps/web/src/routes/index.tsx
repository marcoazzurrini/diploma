import { createMemoryScheduler } from "@diploma/core";
import { Button } from "@diploma/ui";
import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { useState, useTransition } from "react";
import { Rating } from "ts-fsrs";

/**
 * Temporary runtime check: the same scheduling code must give the same
 * interval on the server (Cloudflare) and in the browser.
 */
const intervalAfterFourReviews = async () => {
  const scheduler = await createMemoryScheduler();
  let card = scheduler.newCard({ now: new Date("2027-01-01T08:00:00.000Z") });

  for (let review = 0; review < 4; review += 1) {
    ({ card } = scheduler.review({
      card,
      grade: Rating.Good,
      now: card.dueAt,
    }));
  }

  return card.scheduledDays;
};

const serverCheck = createServerFn({ method: "GET" }).handler(
  intervalAfterFourReviews
);

const Home = () => {
  const fromServer = Route.useLoaderData();
  const [fromBrowser, setFromBrowser] = useState<number | null>(null);

  const [, startTransition] = useTransition();

  const runInBrowser = () => {
    startTransition(async () => {
      setFromBrowser(await intervalAfterFourReviews());
    });
  };

  return (
    <main>
      <h1>Oggi</h1>
      <p>Server: {fromServer}</p>
      <p>Browser: {fromBrowser ?? "-"}</p>
      <Button onClick={runInBrowser}>Conferma</Button>
    </main>
  );
};

export const Route = createFileRoute("/")({
  component: Home,
  loader: async () => await serverCheck(),
});
