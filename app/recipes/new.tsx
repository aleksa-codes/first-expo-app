import { useRecipes } from '@/contexts/RecipesContext';
import { type Recipe } from '@/hooks/useRecipes';
import { useRouter } from 'expo-router';
import { CloseButton, Typography } from 'heroui-native';
import * as React from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RecipeForm, createEmptyRecipe } from '@/components/RecipeForm';

export default function NewRecipeScreen() {
  const router = useRouter();
  const { addRecipe } = useRecipes();
  const [draft] = React.useState(() => createEmptyRecipe());

  function handleSave(recipe: Recipe) {
    addRecipe(recipe);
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
          accessibilityLabel="Close new recipe"
          onPress={() => router.back()}
          iconProps={{ size: 20, color: '#111827' }}
        />
        <Typography style={{ fontSize: 17, fontWeight: '600', color: '#0f172a' }}>
          New recipe
        </Typography>
        <View style={{ width: 32 }} />
      </View>
      <RecipeForm
        initial={draft}
        onCancel={() => router.back()}
        onSubmit={handleSave}
        submitLabel="Save recipe"
      />
    </SafeAreaView>
  );
}
