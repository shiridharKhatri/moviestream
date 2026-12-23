type Reason = "missing" | "busy" | "down";

export function Trouble({ reason, source, retry }: { reason: Reason; source: string; retry: string }) {
  return (
    <div role="alert" className="mx-auto my-20 max-w-xl px-6 text-center">
      <h2 className="text-3xl font-extrabold">{reason === "busy" ? `${source} is busy right now` : `${source} isn’t answering`}</h2>
      <p className="mt-3 text-lg text-mist text-balance">
        {reason === "busy" ? "It limits how often we can ask. Wait a minute, then try again." : "The rest of Moviestream still works. Try this page again shortly."}
      </p>
      <a href={retry} className="mt-7 inline-grid h-13 place-items-center rounded-full bg-sun px-8 font-bold text-ink hover:bg-white">Try again</a>
    </div>
  );
}
