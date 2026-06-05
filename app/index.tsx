import { Todo, useTodos } from '@/hooks/useTodos';
import { useRouter } from 'expo-router';
import { Alert, Button, Card, Checkbox, Dialog, Tabs, Typography } from 'heroui-native';
import {
  CheckCircle2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react-native';
import { Image } from 'expo-image';
import * as React from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Filter = 'all' | 'active' | 'completed';

const ICON_COLORS = {
  primaryForeground: '#ffffff',
  foreground: '#111827',
  muted: '#71717a',
  danger: '#ef4444',
  forest: '#16a34a',
};

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Done' },
];

export default function TodoScreen() {
  const router = useRouter();
  const { todos, storageError, addTodo, updateTodo, toggleTodo, deleteTodo, clearCompleted } =
    useTodos();
  const [newTitle, setNewTitle] = React.useState('');
  const [filter, setFilter] = React.useState<Filter>('all');
  const [editingTodo, setEditingTodo] = React.useState<Todo | null>(null);
  const [editingTitle, setEditingTitle] = React.useState('');

  const activeCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.length - activeCount;
  const visibleTodos = todos.filter((todo) => {
    if (filter === 'active') {
      return !todo.completed;
    }

    if (filter === 'completed') {
      return todo.completed;
    }

    return true;
  });

  function handleAddTodo() {
    if (!newTitle.trim()) {
      return;
    }

    addTodo(newTitle);
    setNewTitle('');
  }

  function openEditor(todo: Todo) {
    setEditingTodo(todo);
    setEditingTitle(todo.title);
  }

  function handleSaveEdit() {
    if (!editingTodo || !editingTitle.trim()) {
      return;
    }

    updateTodo(editingTodo.id, editingTitle);
    setEditingTodo(null);
    setEditingTitle('');
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f3f4f6' }}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 12 }}>
          <View style={{ marginBottom: 16, gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View
                style={{
                  width: 64,
                  height: 64,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 16,
                  backgroundColor: '#2563eb',
                }}>
                <Image
                  source={require("../assets/images/todo.png")}
                  style={{ width: 52, height: 52 }}
                  contentFit="contain"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Typography
                  style={{
                    fontSize: 28,
                    fontWeight: '800',
                    color: '#0f172a',
                    letterSpacing: -0.5,
                    lineHeight: 32,
                  }}>
                  Todos
                </Typography>
                <Typography style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>
                  {`${activeCount} active, ${completedCount} completed`}
                </Typography>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open focus timer"
                onPress={() => router.push('/pomodoro')}
                testID="open-pomodoro-button"
                style={({ pressed }) => ({
                  width: 56,
                  height: 56,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 28,
                  backgroundColor: pressed ? '#dcfce7' : '#f0fdf4',
                })}>
                <Image
                  source={require("../assets/images/tree-4.png")}
                  style={{ width: 36, height: 36 }}
                  contentFit="contain"
                />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open recipes"
                onPress={() => router.push('/recipes')}
                testID="open-recipes-button"
                style={({ pressed }) => ({
                  width: 56,
                  height: 56,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 28,
                  backgroundColor: pressed ? '#fef3c7' : '#fffbeb',
                })}>
                <Image
                  source={require("../assets/images/utensils.png")}
                  style={{ width: 36, height: 36 }}
                  contentFit="contain"
                />
              </Pressable>
            </View>

            {storageError ? (
              <Alert status="danger">
                <Alert.Indicator />
                <Alert.Content>
                  <Alert.Description>{storageError}</Alert.Description>
                </Alert.Content>
              </Alert>
            ) : null}
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <View
              style={{
                flex: 1,
                backgroundColor: '#ffffff',
                borderRadius: 16,
                paddingHorizontal: 16,
                shadowColor: '#000',
                shadowOpacity: 0.04,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 1 },
                elevation: 1,
              }}>
              <TextInput
                accessibilityLabel="New todo title"
                onChangeText={setNewTitle}
                onSubmitEditing={handleAddTodo}
                placeholder="Add a task"
                placeholderTextColor="#94a3b8"
                returnKeyType="done"
                style={{
                  height: 56,
                  fontSize: 16,
                  color: '#0f172a',
                  padding: 0,
                }}
                testID="new-todo-input"
                value={newTitle}
              />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add todo"
              disabled={!newTitle.trim()}
              onPress={handleAddTodo}
              testID="add-todo-button"
              style={({ pressed }) => ({
                width: 56,
                height: 56,
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: 28,
                backgroundColor: !newTitle.trim()
                  ? '#e2e8f0'
                  : pressed
                    ? '#1d4ed8'
                    : '#2563eb',
              })}>
              <Plus
                color={!newTitle.trim() ? '#94a3b8' : ICON_COLORS.primaryForeground}
                size={24}
              />
            </Pressable>
          </View>

          <Tabs
            value={filter}
            onValueChange={(value) => setFilter(value as Filter)}
            style={{ marginBottom: 16 }}>
            <Tabs.List className="w-full">
              <Tabs.Indicator />
              {FILTERS.map((item) => (
                <Tabs.Trigger
                  accessibilityLabel={`Show ${item.label.toLowerCase()} todos`}
                  key={item.value}
                  value={item.value}
                  testID={`filter-${item.value}`}
                  className="flex-1">
                  <Tabs.Label>{item.label}</Tabs.Label>
                </Tabs.Trigger>
              ))}
            </Tabs.List>
          </Tabs>

          <FlatList
            contentContainerStyle={{ flexGrow: 1, gap: 12, paddingBottom: 24 }}
            data={visibleTodos}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(item) => item.id}
            ListEmptyComponent={
              <View style={{ alignItems: 'center', gap: 12, paddingTop: 48, paddingHorizontal: 32 }}>
                <View
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 28,
                    backgroundColor: '#f0fdf4',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <CheckCircle2 color="#16a34a" size={28} />
                </View>
                <Typography className="text-center font-semibold">
                  {todos.length ? 'No todos match this filter.' : 'No todos yet.'}
                </Typography>
                <Typography.Paragraph color="muted" type="body-sm" className="text-center">
                  {todos.length
                    ? 'Switch filters or add another task.'
                    : 'Create your first task and it will be saved on this device.'}
                </Typography.Paragraph>
              </View>
            }
            renderItem={({ item }) => (
              <TodoRow
                onDelete={() => deleteTodo(item.id)}
                onEdit={() => openEditor(item)}
                onToggle={() => toggleTodo(item.id)}
                todo={item}
              />
            )}
          />

          {completedCount ? (
            <Button
              accessibilityLabel="Clear completed todos"
              onPress={clearCompleted}
              testID="clear-completed-button"
              variant="outline"
              style={{ marginBottom: 16 }}>
              <Button.Label>Clear completed</Button.Label>
            </Button>
          ) : null}
        </View>

        <Dialog isOpen={Boolean(editingTodo)} onOpenChange={(open) => !open && setEditingTodo(null)}>
          <Dialog.Portal>
            <Dialog.Overlay />
            <Dialog.Content
              style={{
                marginHorizontal: 16,
                marginBottom: 16,
                maxWidth: '92%',
                gap: 20,
                borderRadius: 16,
                padding: 20,
              }}>
              <Dialog.Close style={{ position: 'absolute', right: 16, top: 16 }} />
              <View style={{ gap: 4, paddingRight: 32 }}>
                <Dialog.Title className="text-2xl">Rename task</Dialog.Title>
                <Dialog.Description>Update the title saved on this device.</Dialog.Description>
              </View>

              <View style={{ gap: 8 }}>
                <Typography.Paragraph color="muted" type="body-sm" weight="medium">
                  Task title
                </Typography.Paragraph>
                <View
                  style={{
                    backgroundColor: '#f8fafc',
                    borderRadius: 12,
                    paddingHorizontal: 14,
                  }}>
                  <TextInput
                    accessibilityLabel="Edit todo title"
                    autoFocus
                    onChangeText={setEditingTitle}
                    onSubmitEditing={handleSaveEdit}
                    placeholder="Todo title"
                    placeholderTextColor="#94a3b8"
                    returnKeyType="done"
                    selectTextOnFocus
                    testID="edit-todo-input"
                    value={editingTitle}
                    style={{
                      height: 52,
                      fontSize: 16,
                      color: '#0f172a',
                      padding: 0,
                    }}
                  />
                </View>
              </View>

              <View style={{ gap: 12 }}>
                <Button
                  isDisabled={!editingTitle.trim()}
                  onPress={handleSaveEdit}
                  testID="save-edit-button"
                  style={{ height: 48, width: '100%' }}>
                  <Button.Label>Save</Button.Label>
                </Button>
                <Button
                  onPress={() => setEditingTodo(null)}
                  variant="outline"
                  style={{ height: 48, width: '100%' }}>
                  <Button.Label>Cancel</Button.Label>
                </Button>
              </View>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function TodoRow({
  todo,
  onToggle,
  onEdit,
  onDelete,
}: {
  todo: Todo;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card style={{ borderRadius: 14, padding: 0 }}>
      <Card.Body
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 10,
          paddingHorizontal: 12,
          paddingVertical: 10,
        }}>
        <Checkbox
          accessibilityLabel={`Mark ${todo.title} ${todo.completed ? 'active' : 'complete'}`}
          isSelected={todo.completed}
          onSelectedChange={onToggle}
          testID={`toggle-${todo.id}`}
          className="rounded-full"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit ${todo.title}`}
          onPress={onEdit}
          testID={`todo-title-${todo.id}`}
          style={{ flex: 1, minHeight: 36, justifyContent: 'center' }}>
          <Typography
            numberOfLines={2}
            color={todo.completed ? 'muted' : 'default'}
            className={todo.completed ? 'text-base font-medium line-through' : 'text-base font-medium'}>
            {todo.title}
          </Typography>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit ${todo.title}`}
          onPress={onEdit}
          hitSlop={8}
          style={({ pressed }) => ({
            width: 32,
            height: 32,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? '#e2e8f0' : '#f1f5f9',
          })}>
          <Pencil color={ICON_COLORS.muted} size={18} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Delete ${todo.title}`}
          onPress={onDelete}
          testID={`delete-${todo.id}`}
          hitSlop={8}
          style={({ pressed }) => ({
            width: 32,
            height: 32,
            borderRadius: 16,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? '#fecaca' : '#fef2f2',
          })}>
          <Trash2 color={ICON_COLORS.danger} size={18} />
        </Pressable>
      </Card.Body>
    </Card>
  );
}
