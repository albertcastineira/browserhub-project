export const websiteIconChoices = [
  "globe", "star", "book", "code", "music", "video", "shopping", "games",
  "news", "education", "mail", "chat", "social", "calendar", "work", "documents",
  "cloud", "tools", "design", "photos", "travel", "maps", "food", "sports",
  "health", "finance", "science", "home",
] as const;

export type WebsiteIconChoice = (typeof websiteIconChoices)[number];

export function isWebsiteIconChoice(value: unknown): value is WebsiteIconChoice {
  return websiteIconChoices.some((choice) => choice === value);
}
