import { Category } from "../domain/interfaces/Category.interface";
import { Website } from "../domain/interfaces/Website.interface";
import { ALL_CATEGORY_ID, NEW_WEBSITE_ID } from "../utils/constants";
import { getNextSequentialId } from "../utils/helpers";

export const getFallbackCategoryId = (categories: Category[]): string => {
  return (
    categories.find((category) => category.id !== ALL_CATEGORY_ID)?.id ??
    ALL_CATEGORY_ID
  );
};

export const filterWebsitesByCategory = (
  websites: Website[],
  selectedCategory: string,
): Website[] => {
  return selectedCategory !== ALL_CATEGORY_ID
    ? websites.filter((website) => website.categoryId === selectedCategory)
    : websites;
};

function normalizeSearchText(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function filterWebsitesByText(websites: Website[], query: string): Website[] {
  const text = normalizeSearchText(query.trim());
  if (!text) return websites;

  const terms = text.split(/\s+/);
  return websites.filter(({ name, url }) => {
    let decodedUrl = url;
    try {
      decodedUrl = decodeURIComponent(url);
    } catch {
      // Some legacy addresses contain unescaped percent signs.
    }

    const searchable = normalizeSearchText(`${name}\n${url}\n${decodedUrl}`);
    return terms.every((term) => searchable.includes(term));
  });
}

export const sanitizeWebsites = (
  websites: Website[],
  categories: Category[],
): Website[] => {
  const fallbackCategoryId = getFallbackCategoryId(categories);
  const validCategoryIds = new Set(
    categories
      .map((category) => category.id)
      .filter((categoryId) => categoryId !== ALL_CATEGORY_ID),
  );

  const reserved = websites.map(({ id }) => ({ id: id.trim() }));
  const used = new Set([NEW_WEBSITE_ID]);
  let nextId = Number(getNextSequentialId(reserved));
  const reservedIds = new Set(reserved.map(({ id }) => id));

  return websites.map((website) => {
    let id = website.id.trim();
    if (!id || used.has(id)) {
      while (reservedIds.has(String(nextId)) || used.has(String(nextId))) {
        nextId = nextId < Number.MAX_SAFE_INTEGER ? nextId + 1 : 1;
      }
      id = String(nextId);
    }
    used.add(id);

    const categoryId = website.categoryId.trim();
    return {
      ...website,
      id,
      name: website.name.trim(),
      url: website.url.trim(),
      categoryId: categoryId === ALL_CATEGORY_ID || validCategoryIds.has(categoryId) ? categoryId : fallbackCategoryId,
    };
  });
};
