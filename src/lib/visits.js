let pending = null;

// One request per page view, sent after the first real interaction so test runners and crawlers
// stay out of the count; the server decides whether this browser is new in the last 24 hours.
export function visits() {
  if (navigator.webdriver) return (pending ??= Promise.resolve(null));
  pending ??= fetch("/api/visit", { method: "POST", headers: { Accept: "application/json" } })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => (data?.ok && Number.isFinite(data.total) ? data : null))
    .catch(() => null);
  return pending;
}
