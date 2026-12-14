import { createContext } from "react";
import type { Category } from "../domain/interfaces/Category.interface";
import type { Website } from "../domain/interfaces/Website.interface";
import type { BrowserData } from "./browserData";
import {
  DEFAULT_CATEGORY_FORM_MODE,
  DEFAULT_WEBSITE_FORM_MODE,
} from "./defaultValues";
import { ALL_CATEGORY_ID, type FormMode, NEW_WEBSITE_ID } from "../utils/constants";

export interface GlobalContextValue extends BrowserData {
  currentCategoryId: string;
  setCurrentCategoryId: (id: string) => void;
  currentWebsiteId: string;
  setCurrentWebsiteId: (id: string) => void;
  selectedCategory: string;
  replaceData: (data: BrowserData) => boolean;
  setSelectedCategory: (categoryId: string) => void;
  filteredWebsites: Website[];
  settingsOpen: boolean;
  setSettingsOpen: (status: boolean) => void;
  helpDialogOpen: boolean;
  setHelpDialogOpen: (status: boolean) => void;
  websiteFormOpen: boolean;
  setWebsiteFormOpen: (status: boolean) => void;
  websiteFormMode: FormMode;
  setWebsiteFormMode: (mode: FormMode) => void;
  categoryFormOpen: boolean;
  setCategoryFormOpen: (status: boolean) => void;
  categoryFormMode: FormMode;
  setCategoryFormMode: (mode: FormMode) => void;
  findWebsite: (id: string) => Website | undefined;
  createWebsite: (website: Website) => boolean;
  updateWebsite: (id: string, updatedWebsite: Partial<Website>) => boolean;
  deleteWebsite: (id: string) => boolean;
  moveWebsite: (fromId: string, toId: string, query: string) => boolean;
  findCategory: (id: string) => Category | undefined;
  createCategory: (category: Category) => boolean;
  updateCategory: (id: string, updatedCategory: Partial<Category>) => boolean;
  deleteCategory: (id: string) => boolean;
}

export const GlobalContext = createContext<GlobalContextValue>({
  categories: [],
  currentCategoryId: "",
  setCurrentCategoryId: () => {},
  websites: [],
  selectedCategory: ALL_CATEGORY_ID,
  replaceData: () => false,
  currentWebsiteId: NEW_WEBSITE_ID,
  setCurrentWebsiteId: () => {},
  setSelectedCategory: () => {},
  filteredWebsites: [],
  helpDialogOpen: false,
  setHelpDialogOpen: () => {},
  settingsOpen: false,
  setSettingsOpen: () => {},
  websiteFormOpen: false,
  setWebsiteFormOpen: () => {},
  websiteFormMode: DEFAULT_WEBSITE_FORM_MODE,
  setWebsiteFormMode: () => {},
  categoryFormOpen: false,
  setCategoryFormOpen: () => {},
  categoryFormMode: DEFAULT_CATEGORY_FORM_MODE,
  setCategoryFormMode: () => {},
  findWebsite: () => undefined,
  createWebsite: () => false,
  updateWebsite: () => false,
  deleteWebsite: () => false,
  moveWebsite: () => false,
  findCategory: () => undefined,
  createCategory: () => false,
  updateCategory: () => false,
  deleteCategory: () => false,
});
