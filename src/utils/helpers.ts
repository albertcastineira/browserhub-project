export function normalizeExternalUrl(rawUrl: string): string | null {
  const value = rawUrl.trim();
  if (!value || /\s/.test(value) || value.startsWith("//")) return null;

  const explicitScheme = /^[a-z][a-z\d+.-]*:/i.test(value);
  const hostWithPort = /^(?:localhost|[\w-]+(?:\.[\w-]+)+):\d+(?:[/?#]|$)/i.test(value);
  const withProtocol = explicitScheme && !hostWithPort ? value : `https://${value}`;

  try {
    const parsed = new URL(withProtocol);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}

export function getNextSequentialId(items: { id: string }[]): string {
  const used = new Set(items.map(({ id }) => id));
  const highest = items.reduce((max, { id }) => {
    const number = Number(id);
    return Number.isSafeInteger(number) ? Math.max(max, number) : max;
  }, 0);
  let candidate = highest < Number.MAX_SAFE_INTEGER ? highest + 1 : 1;
  while (used.has(String(candidate))) candidate += 1;
  return String(candidate);
}

export function openExternalUrlInNewTab(rawUrl: string): void {
  const url = normalizeExternalUrl(rawUrl);
  if (!url) return;
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.target = "_blank";
  anchor.rel = "noopener noreferrer";
  anchor.click();
}

export function downloadBrowserData(data: object): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "BrowserHub-StoredData.json";
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
