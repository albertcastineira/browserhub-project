import type { Category } from "../domain/interfaces/Category.interface";
import type { Website } from "../domain/interfaces/Website.interface";
import { ALL_CATEGORY_ID } from "../utils/constants";
import { DEFAULT_CATEGORIES, DEFAULT_WEBSITES } from "./defaultValues";
import { sanitizeWebsites } from "./websiteState";

export interface BrowserData {
  categories: Category[];
  websites: Website[];
}

export const defaultBrowserData: BrowserData = {
  categories: DEFAULT_CATEGORIES,
  websites: DEFAULT_WEBSITES,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCategory(value: unknown): value is Category {
  return isRecord(value) && typeof value.id === "string" && Boolean(value.id.trim())
    && typeof value.name === "string";
}

function isWebsite(value: unknown): value is Website {
  return isRecord(value) && typeof value.id === "string" && typeof value.categoryId === "string"
    && typeof value.name === "string" && typeof value.url === "string";
}

export function parseBrowserData(value: unknown): BrowserData {
  if (!isRecord(value) || !Array.isArray(value.categories) || !Array.isArray(value.websites)
    || !value.categories.every(isCategory) || !value.websites.every(isWebsite)) {
    throw new Error("Invalid BrowserHub backup");
  }

  const categoryIds = new Set<string>();
  const categories = value.categories.map(({ id, name }) => {
    const cleanId = id.trim();
    if (categoryIds.has(cleanId)) throw new Error("Duplicate category ID");
    categoryIds.add(cleanId);
    return { id: cleanId, name: name.trim() || DEFAULT_CATEGORIES[0].name };
  });
  const allCategory = categories.find(({ id }) => id === ALL_CATEGORY_ID) ?? DEFAULT_CATEGORIES[0];
  const orderedCategories = [allCategory, ...categories.filter(({ id }) => id !== ALL_CATEGORY_ID)];
  return {
    categories: orderedCategories,
    websites: sanitizeWebsites(value.websites, orderedCategories),
  };
}
