function MainLoading() {
  return (
    <main className="flex flex-col items-center justify-center gap-4">
      <img
        src={`${import.meta.env.BASE_URL}favicon/android-chrome-192x192.png`}
        alt="Readr logo"
        className="size-12"
      />
      {/* Progress bar that never fills up. Hidden with reduced motion, where it would look stuck at a third */}
      {/* Div used for a non-interactive and decorative-only element */}
      <div
        aria-hidden="true"
        className="h-1 w-32 overflow-hidden rounded-full bg-foreground/15 motion-reduce:hidden"
      >
        <div className="h-full w-1/3 rounded-full bg-foreground motion-safe:animate-loading-bar" />
      </div>
      <p role="status">Loading...</p>
    </main>
  );
}
export { MainLoading };
