import { useRecipes } from '@/contexts/RecipesContext';
import { type Recipe } from '@/hooks/useRecipes';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { CloseButton, Typography } from 'heroui-native';
import * as React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RecipeForm } from '@/components/RecipeForm';
import { File } from 'expo-file-system';

export default function EditRecipeScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getRecipe, updateRecipe } = useRecipes();
  const recipe = id ? getRecipe(id) : undefined;

  if (!recipe) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f3f4f6' }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Typography className="text-center font-semibold">Recipe not found</Typography>
        </View>
      </SafeAreaView>
    );
  }

  function handleSave(updated: Recipe) {
    if (!recipe) {
      return;
    }

    const previousImageUri = recipe.imageUri;
    const nextImageUri = updated.imageUri;

    if (previousImageUri && previousImageUri !== nextImageUri) {
      try {
        const file = new File(previousImageUri);
        if (file.exists) {
          file.delete();
        }
      } catch {
        // Ignore cleanup errors
      }
    }

    updateRecipe(recipe.id, updated);
    router.back();
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f3f4f6' }} edges={['top']}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 20,
          paddingVertical: 8,
        }}>
        <CloseButton
          accessibilityLabel="Close edit"
          onPress={() => router.back()}
          iconProps={{ size: 20, color: '#111827' }}
        />
        <Typography style={{ fontSize: 17, fontWeight: '600', color: '#0f172a' }}>
          Edit recipe
        </Typography>
        <View style={{ width: 32 }} />
      </View>
      <RecipeForm
        initial={recipe}
        onCancel={() => router.back()}
        onSubmit={handleSave}
        submitLabel="Save changes"
      />
    </SafeAreaView>
  );
}
