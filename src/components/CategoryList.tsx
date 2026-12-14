import { useContext, type KeyboardEvent } from "react";
import Category from "./Category";
import { GlobalContext } from "../context/GlobalContext";
import { FORM_MODES } from "../utils/constants";

interface CategoryListProps {
  onSelect: () => void;
  onManage: () => void;
}

export default function CategoryList({ onSelect, onManage }: CategoryListProps) {
  const {
    categories, selectedCategory, setSelectedCategory,
    setCategoryFormMode, setCurrentCategoryId, setCategoryFormOpen, deleteCategory,
  } = useContext(GlobalContext);

  function navigateCategories(event: KeyboardEvent<HTMLUListElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
      || !(event.target instanceof HTMLButtonElement) || !event.target.matches(".category-select")) return;

    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(".category-select"));
    const index = buttons.indexOf(event.target);
    if (index < 0) return;

    const last = buttons.length - 1;
    let next: number;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
        next = index === last ? 0 : index + 1;
        break;
      case "ArrowUp":
      case "ArrowLeft":
        next = index === 0 ? last : index - 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = last;
        break;
      default:
        return;
    }

    event.preventDefault();
    setSelectedCategory(categories[next].id);
    buttons[next].focus();
  }

  return (
    <ul className="category-list" onKeyDown={navigateCategories}>
      {categories.map(({ id, name }) => (
        <Category
          key={id}
          id={id}
          name={name}
          active={selectedCategory === id}
          onSelect={() => { setSelectedCategory(id); onSelect(); }}
          onEdit={() => {
            setCategoryFormMode(FORM_MODES.EDIT);
            setCurrentCategoryId(id);
            setCategoryFormOpen(true);
            onManage();
          }}
          onDelete={() => { if (deleteCategory(id)) onManage(); }}
        />
      ))}
    </ul>
  );
}
