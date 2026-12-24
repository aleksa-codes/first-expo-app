import * as React from 'react';
import { storage } from '@/lib/storage';
import { Recipe, recipesReducer } from '@/hooks/useRecipes';

const STORAGE_KEY = 'recipes:v1';

type RecipesContextValue = {
  recipes: Recipe[];
  storageError: string | null;
  addRecipe: (recipe: Recipe) => void;
  updateRecipe: (id: string, patch: Partial<Omit<Recipe, 'id' | 'createdAt'>>) => void;
  deleteRecipe: (id: string) => void;
  toggleFavorite: (id: string) => void;
  getRecipe: (id: string) => Recipe | undefined;
};

const RecipesContext = React.createContext<RecipesContextValue | null>(null);

function loadInitial(): Recipe[] {
  try {
    const stored = storage.getString(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as Recipe[];
    }
  } catch {
    // Corrupt JSON — start fresh.
  }
  return [];
}

export function RecipesProvider({ children }: { children: React.ReactNode }) {
  const [recipes, dispatch] = React.useReducer(recipesReducer, undefined, loadInitial);
  const [storageError, setStorageError] = React.useState<string | null>(null);

  React.useEffect(() => {
    queueMicrotask(() => {
      try {
        storage.set(STORAGE_KEY, JSON.stringify(recipes));
        setStorageError(null);
      } catch {
        setStorageError('Could not save recipes.');
      }
    });
  }, [recipes]);

  const addRecipe = React.useCallback((recipe: Recipe) => {
    dispatch({ type: 'add', recipe });
  }, []);

  const updateRecipe = React.useCallback(
    (id: string, patch: Partial<Omit<Recipe, 'id' | 'createdAt'>>) => {
      dispatch({ type: 'update', id, patch, now: new Date().toISOString() });
    },
    [],
  );

  const deleteRecipe = React.useCallback((id: string) => {
    dispatch({ type: 'delete', id });
  }, []);

  const toggleFavorite = React.useCallback((id: string) => {
    dispatch({ type: 'toggleFavorite', id, now: new Date().toISOString() });
  }, []);

  const getRecipe = React.useCallback(
    (id: string) => recipes.find((recipe) => recipe.id === id),
    [recipes],
  );

  const value = React.useMemo<RecipesContextValue>(
    () => ({
      recipes,
      storageError,
      addRecipe,
      updateRecipe,
      deleteRecipe,
      toggleFavorite,
      getRecipe,
    }),
    [recipes, storageError, addRecipe, updateRecipe, deleteRecipe, toggleFavorite, getRecipe],
  );

  return <RecipesContext.Provider value={value}>{children}</RecipesContext.Provider>;
}

export function useRecipes(): RecipesContextValue {
  const ctx = React.useContext(RecipesContext);
  if (!ctx) {
    throw new Error('useRecipes must be used within a RecipesProvider');
  }
  return ctx;
}
