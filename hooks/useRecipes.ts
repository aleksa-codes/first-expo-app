export type Ingredient = {
  id: string;
  name: string;
  amount: string;
};

export type Step = {
  id: string;
  text: string;
};

export type Recipe = {
  id: string;
  title: string;
  description: string;
  imageUri: string | null;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  ingredients: Ingredient[];
  steps: Step[];
  notes: string;
  favorite: boolean;
  createdAt: string;
  updatedAt: string;
};

type RecipeAction =
  | { type: 'add'; recipe: Recipe }
  | { type: 'update'; id: string; patch: Partial<Omit<Recipe, 'id' | 'createdAt'>>; now: string }
  | { type: 'delete'; id: string }
  | { type: 'toggleFavorite'; id: string; now: string };

export function recipesReducer(state: Recipe[], action: RecipeAction): Recipe[] {
  switch (action.type) {
    case 'add':
      return [action.recipe, ...state];
    case 'update':
      return state.map((recipe) =>
        recipe.id === action.id ? { ...recipe, ...action.patch, updatedAt: action.now } : recipe,
      );
    case 'delete':
      return state.filter((recipe) => recipe.id !== action.id);
    case 'toggleFavorite':
      return state.map((recipe) =>
        recipe.id === action.id
          ? { ...recipe, favorite: !recipe.favorite, updatedAt: action.now }
          : recipe,
      );
    default:
      return state;
  }
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createEmptyRecipe(): Recipe {
  const now = new Date().toISOString();
  return {
    id: createId(),
    title: '',
    description: '',
    imageUri: null,
    prepMinutes: 10,
    cookMinutes: 20,
    servings: 2,
    ingredients: [{ id: createId(), name: '', amount: '' }],
    steps: [{ id: createId(), text: '' }],
    notes: '',
    favorite: false,
    createdAt: now,
    updatedAt: now,
  };
}

export { createId };
