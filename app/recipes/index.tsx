import { Recipe } from '@/hooks/useRecipes';
import { useRecipes } from '@/contexts/RecipesContext';
import { useRouter } from 'expo-router';
import { Button, Card, CloseButton, Surface, Tabs, Typography } from 'heroui-native';
import { Clock, Heart, Plus, Search, Utensils } from 'lucide-react-native';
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

type Filter = 'all' | 'favorites';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'favorites', label: 'Favorites' },
];

function totalMinutes(recipe: Recipe) {
  return recipe.prepMinutes + recipe.cookMinutes;
}

function RecipeCard({
  recipe,
  onPress,
  onToggleFavorite,
}: {
  recipe: Recipe;
  onPress: () => void;
  onToggleFavorite: () => void;
}) {
  const total = totalMinutes(recipe);
  const ingredientCount = recipe.ingredients.filter((i) => i.name.trim()).length;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${recipe.title || 'untitled recipe'}`}
      onPress={onPress}
      testID={`recipe-card-${recipe.id}`}>
      <Card style={{ borderRadius: 16, padding: 0, overflow: 'hidden' }}>
        <View style={{ flexDirection: 'row', height: 112 }}>
          <View
            style={{
              width: 112,
              height: 112,
              borderTopLeftRadius: 16,
              borderBottomLeftRadius: 16,
              backgroundColor: '#f1f5f9',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}>
            {recipe.imageUri ? (
              <Image
                source={{ uri: recipe.imageUri }}
                style={{ width: 112, height: 112 }}
                contentFit="cover"
              />
            ) : (
              <Image
                source={require("../../assets/images/utensils.png")}
                style={{ width: 72, height: 72 }}
                contentFit="contain"
              />
            )}
          </View>
          <View
            style={{
              flex: 1,
              paddingHorizontal: 14,
              paddingVertical: 14,
              justifyContent: 'space-between',
            }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Typography
                numberOfLines={1}
                style={{
                  flex: 1,
                  fontSize: 16,
                  fontWeight: '700',
                  color: '#0f172a',
                }}>
                {recipe.title || 'Untitled recipe'}
              </Typography>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  recipe.favorite ? 'Remove from favorites' : 'Add to favorites'
                }
                onPress={onToggleFavorite}
                testID={`favorite-${recipe.id}`}
                hitSlop={8}>
                <Heart
                  color={recipe.favorite ? '#ef4444' : '#94a3b8'}
                  fill={recipe.favorite ? '#ef4444' : 'transparent'}
                  size={20}
                />
              </Pressable>
            </View>
            {recipe.description ? (
              <Typography
                numberOfLines={2}
                style={{ fontSize: 13, color: '#64748b', lineHeight: 18 }}>
                {recipe.description}
              </Typography>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Clock color="#64748b" size={13} />
                <Typography style={{ fontSize: 12, color: '#64748b' }}>{total}m</Typography>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Utensils color="#64748b" size={13} />
                <Typography style={{ fontSize: 12, color: '#64748b' }}>
                  {ingredientCount} ingredient{ingredientCount === 1 ? '' : 's'}
                </Typography>
              </View>
            </View>
          </View>
        </View>
      </Card>
    </Pressable>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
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
        <Image
          source={require("../../assets/images/utensils.png")}
          style={{ width: 48, height: 48 }}
          contentFit="contain"
        />
      </View>
      <Typography className="text-center font-semibold">No recipes yet</Typography>
      <Typography.Paragraph color="muted" type="body-sm" className="text-center">
        Save your favorite recipes to cook them anytime.
      </Typography.Paragraph>
      <Button onPress={onCreate} style={{ marginTop: 8 }}>
        <Plus color="#fff" size={18} />
        <Button.Label style={{ marginLeft: 6 }}>Add your first recipe</Button.Label>
      </Button>
    </View>
  );
}

export default function RecipesScreen() {
  const router = useRouter();
  const { recipes, toggleFavorite } = useRecipes();
  const [query, setQuery] = React.useState('');
  const [filter, setFilter] = React.useState<Filter>('all');

  const visibleRecipes = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return recipes.filter((recipe) => {
      if (filter === 'favorites' && !recipe.favorite) {
        return false;
      }

      if (!q) {
        return true;
      }

      return (
        recipe.title.toLowerCase().includes(q) ||
        recipe.description.toLowerCase().includes(q) ||
        recipe.ingredients.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [recipes, query, filter]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f3f4f6' }}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: undefined })}
        style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 12 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 16,
            }}>
            <CloseButton
              accessibilityLabel="Back to home"
              onPress={() => router.back()}
              iconProps={{ size: 20, color: '#111827' }}
            />
            <Typography style={{ fontSize: 17, fontWeight: '600', color: '#0f172a' }}>
              Recipes
            </Typography>
            <View style={{ width: 32 }} />
          </View>

          <Surface
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#ffffff',
              borderRadius: 14,
              paddingHorizontal: 12,
              height: 48,
              marginBottom: 12,
              shadowColor: '#000',
              shadowOpacity: 0.04,
              shadowRadius: 6,
              shadowOffset: { width: 0, height: 1 },
              elevation: 1,
            }}>
            <Search color="#94a3b8" size={18} />
            <TextInput
              accessibilityLabel="Search recipes"
              onChangeText={setQuery}
              placeholder="Search title or ingredient"
              placeholderTextColor="#94a3b8"
              returnKeyType="search"
              style={{
                flex: 1,
                marginLeft: 8,
                fontSize: 15,
                color: '#0f172a',
                paddingVertical: 0,
              }}
              testID="search-recipes-input"
              value={query}
            />
          </Surface>

          <Tabs
            value={filter}
            onValueChange={(value) => setFilter(value as Filter)}
            style={{ marginBottom: 16 }}>
            <Tabs.List className="w-full">
              <Tabs.Indicator />
              {FILTERS.map((item) => (
                <Tabs.Trigger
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
            data={visibleRecipes}
            keyExtractor={(item) => item.id}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              recipes.length === 0 ? (
                <EmptyState onCreate={() => router.push('/recipes/new')} />
              ) : filter === 'favorites' ? (
                <View
                  style={{
                    alignItems: 'center',
                    gap: 12,
                    paddingTop: 48,
                    paddingHorizontal: 32,
                  }}>
                  <View
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 28,
                      backgroundColor: '#fef2f2',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Heart color="#ef4444" size={26} />
                  </View>
                  <Typography className="text-center font-semibold">
                    No favorites yet
                  </Typography>
                  <Typography.Paragraph
                    color="muted"
                    type="body-sm"
                    className="text-center">
                    Tap the heart on any recipe to save it here.
                  </Typography.Paragraph>
                </View>
              ) : (
                <View
                  style={{
                    alignItems: 'center',
                    gap: 12,
                    paddingTop: 48,
                    paddingHorizontal: 32,
                  }}>
                  <View
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 28,
                      backgroundColor: '#f1f5f9',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Search color="#64748b" size={26} />
                  </View>
                  <Typography className="text-center font-semibold">
                    No recipes match your search.
                  </Typography>
                  <Typography.Paragraph
                    color="muted"
                    type="body-sm"
                    className="text-center">
                    Try a different search term.
                  </Typography.Paragraph>
                </View>
              )
            }
            renderItem={({ item }) => (
              <RecipeCard
                recipe={item}
                onPress={() => router.push(`/recipes/${item.id}`)}
                onToggleFavorite={() => toggleFavorite(item.id)}
              />
            )}
          />
        </View>
      </KeyboardAvoidingView>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add recipe"
        onPress={() => router.push('/recipes/new')}
        testID="add-recipe-button"
        style={({ pressed }) => ({
          position: 'absolute',
          right: 20,
          bottom: 32,
          width: 60,
          height: 60,
          borderRadius: 30,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: pressed ? '#1d4ed8' : '#2563eb',
          shadowColor: '#1d4ed8',
          shadowOpacity: 0.4,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: 8,
        })}>
        <Plus color="#fff" size={28} strokeWidth={2.5} />
      </Pressable>
    </SafeAreaView>
  );
}
