import { createMMKV, deleteMMKV } from 'react-native-mmkv';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { HeroUINativeProvider } from 'heroui-native';

import TodoScreen from '@/app/index';

function renderTodoScreen() {
  return render(
    <HeroUINativeProvider>
      <TodoScreen />
    </HeroUINativeProvider>,
  );
}

describe('TodoScreen', () => {
  beforeEach(() => {
    deleteMMKV('app-data');
  });

  it('creates, toggles, filters, and deletes a todo', async () => {
    renderTodoScreen();

    await waitFor(() => expect(screen.getByText('No todos yet.')).toBeOnTheScreen());

    fireEvent.changeText(screen.getByTestId('new-todo-input'), 'Buy coffee');
    fireEvent.press(screen.getByTestId('add-todo-button'));

    const title = await screen.findByText('Buy coffee');
    expect(title).toBeOnTheScreen();

    fireEvent.press(screen.getByLabelText('Mark Buy coffee complete'));
    fireEvent.press(screen.getByTestId('filter-completed'));
    expect(screen.getByText('Buy coffee')).toBeOnTheScreen();

    fireEvent.press(screen.getByLabelText('Delete Buy coffee'));
    await waitFor(() => expect(screen.queryByText('Buy coffee')).toBeNull());
  });

  it('hydrates saved todos from local storage', () => {
    createMMKV({ id: 'app-data' }).set(
      'todos:v1',
      JSON.stringify([
        {
          id: 'saved',
          title: 'Persisted task',
          completed: false,
          createdAt: '2026-05-31T20:00:00.000Z',
          updatedAt: '2026-05-31T20:00:00.000Z',
        },
      ]),
    );

    renderTodoScreen();

    expect(screen.getByText('Persisted task')).toBeOnTheScreen();
  });
});
