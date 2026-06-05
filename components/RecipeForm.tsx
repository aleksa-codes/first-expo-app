import { Recipe, createEmptyRecipe, createId } from '@/hooks/useRecipes';
import * as ImagePicker from 'expo-image-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { Button, Typography } from 'heroui-native';
import { Camera, Image as ImageIcon, Plus, Trash2, X } from 'lucide-react-native';
import { Image } from 'expo-image';
import * as React from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

type Props = {
  initial: Recipe;
  onSubmit: (recipe: Recipe) => void;
  onCancel: () => void;
  submitLabel: string;
};

function Field({
  label,
  children,
  required,
}: {
  label: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <View style={{ gap: 6 }}>
      <Typography
        style={{
          fontSize: 13,
          fontWeight: '600',
          color: '#475569',
          letterSpacing: 0.3,
        }}>
        {label}
        {required ? ' *' : ''}
      </Typography>
      {children}
    </View>
  );
}

function TextField({
  value,
  onChangeText,
  placeholder,
  multiline,
  testID,
}: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  testID?: string;
}) {
  return (
    <View
      style={{
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: multiline ? 10 : 0,
        minHeight: multiline ? 88 : 48,
        justifyContent: 'center',
      }}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        multiline={multiline}
        testID={testID}
        style={{
          fontSize: 15,
          color: '#0f172a',
          padding: 0,
          minHeight: multiline ? 72 : 24,
          textAlignVertical: multiline ? 'top' : 'center',
        }}
      />
    </View>
  );
}

function Stepper({
  value,
  onChange,
  suffix,
  min = 0,
  max = 999,
}: {
  value: number;
  onChange: (value: number) => void;
  suffix?: string;
  min?: number;
  max?: number;
}) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 6,
      }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease"
        disabled={value <= min}
        onPress={() => onChange(Math.max(min, value - 1))}
        style={({ pressed }) => ({
          width: 36,
          height: 36,
          borderRadius: 18,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: pressed && value > min ? '#e2e8f0' : '#ffffff',
          opacity: value <= min ? 0.4 : 1,
        })}>
        <Typography style={{ fontSize: 20, fontWeight: '600', color: '#0f172a' }}>
          −
        </Typography>
      </Pressable>
      <View style={{ alignItems: 'center', flex: 1 }}>
        <Typography style={{ fontSize: 18, fontWeight: '700', color: '#0f172a' }}>
          {value}
          {suffix ? ` ${suffix}` : ''}
        </Typography>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase"
        disabled={value >= max}
        onPress={() => onChange(Math.min(max, value + 1))}
        style={({ pressed }) => ({
          width: 36,
          height: 36,
          borderRadius: 18,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: pressed && value < max ? '#e2e8f0' : '#ffffff',
          opacity: value >= max ? 0.4 : 1,
        })}>
        <Plus color="#0f172a" size={18} />
      </Pressable>
    </View>
  );
}

export function RecipeForm({ initial, onSubmit, onCancel, submitLabel }: Props) {
  const [recipe, setRecipe] = React.useState<Recipe>(() => ({
    ...initial,
    ingredients:
      initial.ingredients.length > 0
        ? initial.ingredients
        : [{ id: createId(), name: '', amount: '' }],
    steps:
      initial.steps.length > 0
        ? initial.steps
        : [{ id: createId(), text: '' }],
  }));
  const [imageBusy, setImageBusy] = React.useState(false);

  function update<K extends keyof Recipe>(key: K, value: Recipe[K]) {
    setRecipe((prev) => ({ ...prev, [key]: value }));
  }

  function updateIngredient(id: string, patch: Partial<{ name: string; amount: string }>) {
    setRecipe((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((i) => (i.id === id ? { ...i, ...patch } : i)),
    }));
  }

  function addIngredient() {
    setRecipe((prev) => ({
      ...prev,
      ingredients: [...prev.ingredients, { id: createId(), name: '', amount: '' }],
    }));
  }

  function removeIngredient(id: string) {
    setRecipe((prev) => ({
      ...prev,
      ingredients: prev.ingredients.length > 1
        ? prev.ingredients.filter((i) => i.id !== id)
        : prev.ingredients,
    }));
  }

  function updateStep(id: string, text: string) {
    setRecipe((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => (s.id === id ? { ...s, text } : s)),
    }));
  }

  function addStep() {
    setRecipe((prev) => ({
      ...prev,
      steps: [...prev.steps, { id: createId(), text: '' }],
    }));
  }

  function removeStep(id: string) {
    setRecipe((prev) => ({
      ...prev,
      steps: prev.steps.length > 1 ? prev.steps.filter((s) => s.id !== id) : prev.steps,
    }));
  }

  async function pickImage() {
    if (imageBusy) {
      return;
    }

    setImageBusy(true);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.8,
        allowsEditing: true,
        aspect: [1, 1],
      });

      if (result.canceled || result.assets.length === 0) {
        return;
      }

      const sourceUri = result.assets[0].uri;
      const filename = `recipe-${recipe.id}-${Date.now()}.jpg`;

      try {
        const recipesDir = new Directory(Paths.document, 'recipes');
        if (!recipesDir.exists) {
          recipesDir.create();
        }
        const dest = new File(Paths.document, 'recipes', filename);
        new File(sourceUri).move(dest);
        update('imageUri', dest.uri);
      } catch {
        // Fallback: store the cache URI directly if move fails
        update('imageUri', sourceUri);
      }
    } finally {
      setImageBusy(false);
    }
  }

  function removeImage() {
    if (recipe.imageUri) {
      try {
        const file = new File(recipe.imageUri);
        if (file.exists) {
          file.delete();
        }
      } catch {
        // Ignore cleanup errors
      }
    }
    update('imageUri', null);
  }

  function handleSubmit() {
    if (!recipe.title.trim()) {
      return;
    }
    onSubmit({
      ...recipe,
      title: recipe.title.trim(),
      description: recipe.description.trim(),
      notes: recipe.notes.trim(),
      ingredients: recipe.ingredients.filter((i) => i.name.trim()),
      steps: recipe.steps.filter((s) => s.text.trim()),
      updatedAt: new Date().toISOString(),
    });
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 22, paddingBottom: 140 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={{ alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 160,
              height: 160,
              borderRadius: 24,
              backgroundColor: '#f1f5f9',
              overflow: 'hidden',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            {recipe.imageUri ? (
              <Image
                source={{ uri: recipe.imageUri }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
              />
            ) : (
              <Image
                source={require("../assets/images/utensils.png")}
                style={{ width: 112, height: 112 }}
                contentFit="contain"
              />
            )}
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Pick image from library"
              disabled={imageBusy}
              onPress={pickImage}
              testID="pick-image-button"
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                paddingHorizontal: 14,
                paddingVertical: 9,
                borderRadius: 999,
                backgroundColor: pressed ? '#1d4ed8' : '#2563eb',
                opacity: imageBusy ? 0.6 : 1,
              })}>
              {recipe.imageUri ? (
                <ImageIcon color="#fff" size={16} />
              ) : (
                <Camera color="#fff" size={16} />
              )}
              <Typography style={{ color: '#fff', fontSize: 13, fontWeight: '600' }}>
                {recipe.imageUri ? 'Change photo' : 'Add photo'}
              </Typography>
            </Pressable>
            {recipe.imageUri ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Remove image"
                onPress={removeImage}
                testID="remove-image-button"
                style={({ pressed }) => ({
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  paddingHorizontal: 14,
                  paddingVertical: 9,
                  borderRadius: 999,
                  backgroundColor: pressed ? '#e2e8f0' : '#f1f5f9',
                })}>
                <X color="#475569" size={16} />
                <Typography style={{ color: '#475569', fontSize: 13, fontWeight: '600' }}>
                  Remove
                </Typography>
              </Pressable>
            ) : null}
          </View>
        </View>

        <Field label="Title" required>
          <TextField
            value={recipe.title}
            onChangeText={(value) => update('title', value)}
            placeholder="e.g. Mom's lasagna"
            testID="recipe-title-input"
          />
        </Field>

        <Field label="Description">
          <TextField
            value={recipe.description}
            onChangeText={(value) => update('description', value)}
            placeholder="A short summary, e.g. 'Creamy weeknight pasta with garlic bread'"
            multiline
            testID="recipe-description-input"
          />
        </Field>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Field label="Prep (min)">
              <Stepper
                value={recipe.prepMinutes}
                onChange={(value) => update('prepMinutes', value)}
                max={600}
              />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Cook (min)">
              <Stepper
                value={recipe.cookMinutes}
                onChange={(value) => update('cookMinutes', value)}
                max={600}
              />
            </Field>
          </View>
        </View>

        <Field label="Servings">
          <Stepper
            value={recipe.servings}
            onChange={(value) => update('servings', value)}
            min={1}
            max={50}
          />
        </Field>

        <View style={{ gap: 10 }}>
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography
              style={{ fontSize: 13, fontWeight: '600', color: '#475569', letterSpacing: 0.3 }}>
              INGREDIENTS
            </Typography>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add ingredient"
              onPress={addIngredient}
              testID="add-ingredient-button"
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 999,
                backgroundColor: pressed ? '#dcfce7' : '#f0fdf4',
              })}>
              <Plus color="#16a34a" size={14} />
              <Typography style={{ color: '#16a34a', fontSize: 12, fontWeight: '700' }}>
                Add
              </Typography>
            </Pressable>
          </View>
          <View style={{ gap: 8 }}>
            {recipe.ingredients.map((ingredient) => (
              <View
                key={ingredient.id}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}>
                <View style={{ width: 88 }}>
                  <TextField
                    value={ingredient.amount}
                    onChangeText={(value) => updateIngredient(ingredient.id, { amount: value })}
                    placeholder="1 cup"
                    testID={`ingredient-amount-${ingredient.id}`}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <TextField
                    value={ingredient.name}
                    onChangeText={(value) => updateIngredient(ingredient.id, { name: value })}
                    placeholder="flour"
                    testID={`ingredient-name-${ingredient.id}`}
                  />
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Remove ingredient"
                  onPress={() => removeIngredient(ingredient.id)}
                  testID={`remove-ingredient-${ingredient.id}`}
                  style={({ pressed }) => ({
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: pressed ? '#fee2e2' : '#fef2f2',
                  })}>
                  <Trash2 color="#ef4444" size={16} />
                </Pressable>
              </View>
            ))}
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography
              style={{ fontSize: 13, fontWeight: '600', color: '#475569', letterSpacing: 0.3 }}>
              STEPS
            </Typography>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add step"
              onPress={addStep}
              testID="add-step-button"
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 4,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 999,
                backgroundColor: pressed ? '#dcfce7' : '#f0fdf4',
              })}>
              <Plus color="#16a34a" size={14} />
              <Typography style={{ color: '#16a34a', fontSize: 12, fontWeight: '700' }}>
                Add
              </Typography>
            </Pressable>
          </View>
          <View style={{ gap: 10 }}>
            {recipe.steps.map((step, index) => (
              <View key={step.id} style={{ flexDirection: 'row', gap: 8 }}>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: '#f0fdf4',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: 10,
                  }}>
                  <Typography style={{ fontSize: 13, fontWeight: '700', color: '#16a34a' }}>
                    {index + 1}
                  </Typography>
                </View>
                <View style={{ flex: 1 }}>
                  <TextField
                    value={step.text}
                    onChangeText={(value) => updateStep(step.id, value)}
                    placeholder="Describe this step"
                    multiline
                    testID={`step-input-${step.id}`}
                  />
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Remove step"
                  onPress={() => removeStep(step.id)}
                  testID={`remove-step-${step.id}`}
                  style={({ pressed }) => ({
                    width: 36,
                    height: 36,
                    borderRadius: 18,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: pressed ? '#fee2e2' : '#fef2f2',
                    marginTop: 10,
                  })}>
                  <Trash2 color="#ef4444" size={16} />
                </Pressable>
              </View>
            ))}
          </View>
        </View>

        <Field label="Notes">
          <TextField
            value={recipe.notes}
            onChangeText={(value) => update('notes', value)}
            placeholder="Tips, swaps, where you found it..."
            multiline
            testID="recipe-notes-input"
          />
        </Field>
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: 20,
          paddingBottom: 24,
          backgroundColor: 'rgba(243, 244, 246, 0.95)',
          borderTopWidth: 1,
          borderTopColor: '#e5e7eb',
          flexDirection: 'row',
          gap: 10,
        }}>
        <Button
          onPress={onCancel}
          variant="outline"
          style={{ flex: 1, height: 52 }}
          testID="cancel-recipe-button">
          <Button.Label>Cancel</Button.Label>
        </Button>
        <Button
          onPress={handleSubmit}
          isDisabled={!recipe.title.trim()}
          style={{ flex: 2, height: 52, backgroundColor: '#16a34a' }}
          testID="save-recipe-button">
          <Button.Label>{submitLabel}</Button.Label>
        </Button>
      </View>
    </View>
  );
}

export { createEmptyRecipe };
