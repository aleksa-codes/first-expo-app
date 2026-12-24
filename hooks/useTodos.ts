import * as React from 'react';
import { storage } from '@/lib/storage';

const STORAGE_KEY = 'todos:v1';

export type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
};

type TodoAction =
  | { type: 'add'; title: string; now: string; id: string }
  | { type: 'update'; id: string; title: string; now: string }
  | { type: 'toggle'; id: string; now: string }
  | { type: 'delete'; id: string }
  | { type: 'clearCompleted' };

export function todosReducer(state: Todo[], action: TodoAction): Todo[] {
  switch (action.type) {
    case 'add': {
      const title = action.title.trim();

      if (!title) {
        return state;
      }

      return [
        {
          id: action.id,
          title,
          completed: false,
          createdAt: action.now,
          updatedAt: action.now,
        },
        ...state,
      ];
    }
    case 'update': {
      const title = action.title.trim();

      if (!title) {
        return state;
      }

      return state.map((todo) =>
        todo.id === action.id ? { ...todo, title, updatedAt: action.now } : todo,
      );
    }
    case 'toggle':
      return state.map((todo) =>
        todo.id === action.id
          ? { ...todo, completed: !todo.completed, updatedAt: action.now }
          : todo,
      );
    case 'delete':
      return state.filter((todo) => todo.id !== action.id);
    case 'clearCompleted':
      return state.filter((todo) => !todo.completed);
    default:
      return state;
  }
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function loadInitial(): Todo[] {
  try {
    const stored = storage.getString(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as Todo[];
    }
  } catch {
    // Corrupt JSON — start fresh.
  }
  return [];
}

export function useTodos() {
  const [todos, dispatch] = React.useReducer(todosReducer, undefined, loadInitial);
  const [storageError, setStorageError] = React.useState<string | null>(null);

  React.useEffect(() => {
    queueMicrotask(() => {
      try {
        storage.set(STORAGE_KEY, JSON.stringify(todos));
        setStorageError(null);
      } catch {
        setStorageError('Could not save todos.');
      }
    });
  }, [todos]);

  const addTodo = React.useCallback((title: string) => {
    dispatch({ type: 'add', title, now: new Date().toISOString(), id: createId() });
  }, []);

  const updateTodo = React.useCallback((id: string, title: string) => {
    dispatch({ type: 'update', id, title, now: new Date().toISOString() });
  }, []);

  const toggleTodo = React.useCallback((id: string) => {
    dispatch({ type: 'toggle', id, now: new Date().toISOString() });
  }, []);

  const deleteTodo = React.useCallback((id: string) => {
    dispatch({ type: 'delete', id });
  }, []);

  const clearCompleted = React.useCallback(() => {
    dispatch({ type: 'clearCompleted' });
  }, []);

  return {
    todos,
    storageError,
    addTodo,
    updateTodo,
    toggleTodo,
    deleteTodo,
    clearCompleted,
  };
}
