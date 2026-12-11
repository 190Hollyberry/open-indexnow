/**
 * Return URLs present in the latest discovery but absent from the prior snapshot.
 * URL normalization and insertion-order deduplication are applied to both inputs.
 * Persist the returned URLs after a successful submission to build an incremental workflow.
 */
export function findUnseenUrls(
  currentUrls: readonly string[],
  previouslySeenUrls: readonly string[]
): string[] {
  const normalize = (values: readonly string[]) => {
    const result = new Set<string>();
    for (const value of values) {
      try {
        const url = new URL(value);
        if (url.protocol === "https:" || url.protocol === "http:") result.add(url.toString());
      } catch { /* ignore malformed URL */ }
    }
    return result;
  };
  const previous = normalize(previouslySeenUrls);
  return [...normalize(currentUrls)].filter(url => !previous.has(url));
}
