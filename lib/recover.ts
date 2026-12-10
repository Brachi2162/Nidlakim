// After a new version goes up, a page opened earlier can ask for files that no longer exist.
// Then one quiet reload fixes it; this is the test for that case.
export function isStale(e: unknown) {
  const m = String((e as Error)?.message ?? e) + " " + String((e as Error)?.name ?? "");
  return /ChunkLoadError|Loading chunk|Loading CSS chunk|Failed to fetch dynamically imported module|Importing a module script failed|server action|Failed to find Server Action/i.test(m);
}

export function reloadOnce(e: unknown) {
  if (typeof window === "undefined" || !isStale(e)) return false;
  try {
    const last = Number(sessionStorage.getItem("stale-reload") || 0);
    if (Date.now() - last < 30_000) return false; // already tried a moment ago
    sessionStorage.setItem("stale-reload", String(Date.now()));
  } catch { /* no storage: still try once */ }
  window.location.reload();
  return true;
}
