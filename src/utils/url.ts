/**
 * Validates that a URL is an http(s) URL before opening it in an external browser.
 */
export function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) {
    return false;
  }

  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
