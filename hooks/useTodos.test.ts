import { Todo, todosReducer } from './useTodos';

const baseTodo: Todo = {
  id: 'one',
  title: 'Ship app',
  completed: false,
  createdAt: '2026-05-31T20:00:00.000Z',
  updatedAt: '2026-05-31T20:00:00.000Z',
};

describe('todosReducer', () => {
  it('adds trimmed todos at the top', () => {
    const next = todosReducer([baseTodo], {
      type: 'add',
      id: 'two',
      title: '  Test on phone  ',
      now: '2026-05-31T20:01:00.000Z',
    });

    expect(next).toHaveLength(2);
    expect(next[0]).toMatchObject({
      id: 'two',
      title: 'Test on phone',
      completed: false,
    });
  });

  it('ignores empty creates and updates', () => {
    expect(todosReducer([], { type: 'add', id: 'x', title: '   ', now: baseTodo.createdAt })).toEqual([]);
    expect(todosReducer([baseTodo], { type: 'update', id: 'one', title: ' ', now: baseTodo.updatedAt })).toEqual([
      baseTodo,
    ]);
  });

  it('toggles, updates, deletes, and clears completed todos', () => {
    const toggled = todosReducer([baseTodo], {
      type: 'toggle',
      id: 'one',
      now: '2026-05-31T20:02:00.000Z',
    });
    expect(toggled[0].completed).toBe(true);

    const updated = todosReducer(toggled, {
      type: 'update',
      id: 'one',
      title: 'Review Expo docs',
      now: '2026-05-31T20:03:00.000Z',
    });
    expect(updated[0].title).toBe('Review Expo docs');

    expect(todosReducer(updated, { type: 'clearCompleted' })).toEqual([]);
    expect(todosReducer([baseTodo], { type: 'delete', id: 'one' })).toEqual([]);
  });
});
