import type { MenuCategory } from "@/types";

export interface CategoryOption {
  value: MenuCategory;
  label: string;
  description: string;
}

export const MENU_CATEGORIES: CategoryOption[] = [
  {
    value: "classic-pizza",
    label: "Classic Pizza",
    description: "Timeless Margherita, pepperoni, and cheese favorites.",
  },
  {
    value: "vegetarian-pizza",
    label: "Vegetarian Pizza",
    description: "Garden-fresh vegetables, herbs, and artisan cheeses.",
  },
  {
    value: "meat-lovers",
    label: "Meat Lovers",
    description: "Hearty toppings with savory meats and rich sauces.",
  },
  {
    value: "specialty-pizza",
    label: "Specialty Pizza",
    description: "Chef-crafted signature pies with bold flavor combinations.",
  },
  {
    value: "sides",
    label: "Sides",
    description: "Garlic knots, cheesy breadsticks, wings, and salads.",
  },
  {
    value: "beverages-desserts",
    label: "Beverages & Desserts",
    description: "Chilled drinks, craft sodas, and sweet Italian treats.",
  },
];

export const CATEGORY_LABELS: Record<MenuCategory, string> = {
  "classic-pizza": "Classic Pizza",
  "vegetarian-pizza": "Vegetarian Pizza",
  "meat-lovers": "Meat Lovers",
  "specialty-pizza": "Specialty Pizza",
  sides: "Sides",
  "beverages-desserts": "Beverages & Desserts",
};

export const APP_NAME = "PizzaHub";
export const FREE_PLAN_ITEM_LIMIT = 3;
