import { useMemo, useState, type ReactNode } from "react";
import { Alert } from "@mui/material";
import type { Category } from "../domain/interfaces/Category.interface";
import type { Website } from "../domain/interfaces/Website.interface";
import { DEFAULT_CATEGORY_FORM_MODE, DEFAULT_WEBSITE_FORM_MODE } from "./defaultValues";
import { ALL_CATEGORY_ID, NEW_WEBSITE_ID } from "../utils/constants";
import { GlobalContext, type GlobalContextValue } from "./GlobalContext";
import { getNextSequentialId } from "../utils/helpers";
import { filterWebsitesByCategory, getFallbackCategoryId, reorderWebsites } from "./websiteState";
import type { BrowserData } from "./browserData";
import { useLanguage } from "../i18n/language";

interface GlobalContextProviderProps {
  children: ReactNode;
  data: BrowserData;
  saveData: (update: (data: BrowserData) => BrowserData) => boolean;
  initialInvalidData: boolean;
}

export function GlobalContextProvider({ children, data, saveData, initialInvalidData }: GlobalContextProviderProps) {
  const { strings } = useLanguage();
  const [storageError, setStorageError] = useState(false);
  const [invalidData, setInvalidData] = useState(initialInvalidData);
  const [currentCategoryId, setCurrentCategoryId] = useState("");
  const [currentWebsiteId, setCurrentWebsiteId] = useState(NEW_WEBSITE_ID);
  const [selectedId, setSelectedCategory] = useState(ALL_CATEGORY_ID);
  const [helpDialogOpen, setHelpDialogOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [websiteFormOpen, setWebsiteFormOpen] = useState(false);
  const [websiteFormMode, setWebsiteFormMode] = useState(DEFAULT_WEBSITE_FORM_MODE);
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [categoryFormMode, setCategoryFormMode] = useState(DEFAULT_CATEGORY_FORM_MODE);
  const { categories, websites } = data;
  const selectedCategory = categories.some(({ id }) => id === selectedId) ? selectedId : ALL_CATEGORY_ID;
  const filteredWebsites = useMemo(
    () => filterWebsitesByCategory(websites, selectedCategory),
    [selectedCategory, websites],
  );

  function save(update: (current: BrowserData) => BrowserData) {
    if (!saveData(update)) {
      setStorageError(true);
      return false;
    }
    setStorageError(false);
    setInvalidData(false);
    return true;
  }

  function replaceData(next: BrowserData) {
    if (!save(() => next)) return false;
    setSelectedCategory(ALL_CATEGORY_ID);
    return true;
  }

  function createWebsite(website: Website) {
    return save((current) => ({
      ...current,
      websites: [...current.websites, { ...website, id: getNextSequentialId(current.websites) }],
    }));
  }

  function updateWebsite(id: string, updates: Partial<Website>) {
    return save((current) => ({
      ...current,
      websites: current.websites.map((website) => website.id === id ? { ...website, ...updates, id } : website),
    }));
  }

  function deleteWebsite(id: string) {
    return save((current) => ({ ...current, websites: current.websites.filter((website) => website.id !== id) }));
  }

  function moveWebsite(fromId: string, toId: string, query: string) {
    return save((current) => ({
      ...current,
      websites: reorderWebsites(current.websites, fromId, toId, selectedCategory, query),
    }));
  }

  function createCategory(category: Category) {
    return save((current) => ({
      ...current,
      categories: [...current.categories, { ...category, id: getNextSequentialId(current.categories) }],
    }));
  }

  function updateCategory(id: string, updates: Partial<Category>) {
    if (id === ALL_CATEGORY_ID) return false;
    return save((current) => ({
      ...current,
      categories: current.categories.map((category) => category.id === id ? { ...category, ...updates, id } : category),
    }));
  }

  function deleteCategory(id: string) {
    if (id === ALL_CATEGORY_ID) return false;
    const saved = save((current) => {
      const nextCategories = current.categories.filter((category) => category.id !== id);
      const fallback = getFallbackCategoryId(nextCategories);
      return {
        categories: nextCategories,
        websites: current.websites.map((website) =>
          website.categoryId === id ? { ...website, categoryId: fallback } : website),
      };
    });
    if (!saved) return false;
    if (selectedCategory === id) setSelectedCategory(ALL_CATEGORY_ID);
    return true;
  }

  const contextValue: GlobalContextValue = {
    categories, websites, replaceData,
    currentCategoryId, setCurrentCategoryId,
    currentWebsiteId, setCurrentWebsiteId,
    selectedCategory, setSelectedCategory, filteredWebsites,
    settingsOpen, setSettingsOpen,
    helpDialogOpen, setHelpDialogOpen,
    websiteFormOpen, setWebsiteFormOpen, websiteFormMode, setWebsiteFormMode,
    categoryFormOpen, setCategoryFormOpen, categoryFormMode, setCategoryFormMode,
    createWebsite, updateWebsite, deleteWebsite, moveWebsite,
    findWebsite: (id) => websites.find((website) => website.id === id),
    createCategory, updateCategory, deleteCategory,
    findCategory: (id) => categories.find((category) => category.id === id),
  };

  return (
    <GlobalContext.Provider value={contextValue}>
      {(storageError || invalidData) && (
        <Alert severity={storageError ? "error" : "warning"} onClose={() => {
          setStorageError(false);
          setInvalidData(false);
        }}>
          {storageError ? strings.common.storageError : strings.common.invalidData}
        </Alert>
      )}
      {children}
    </GlobalContext.Provider>
  );
}
