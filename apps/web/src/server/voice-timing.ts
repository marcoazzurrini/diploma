// Expose measured Worker time on success and failure. The browser joins it
// with provider, round-trip and playback timings in its ordered trace.
export const timed = async (
  request: Request,
  handler: (request: Request) => Promise<Response>
) => {
  const start = Date.now();

  const response = await handler(request).catch(
    () => new Response(null, { status: 502 })
  );

  response.headers.set("x-voice-server-ms", String(Date.now() - start));
  response.headers.set("cache-control", "no-store");

  return response;
};
