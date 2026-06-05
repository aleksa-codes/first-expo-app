import { useRecipes } from '@/contexts/RecipesContext';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Button,
  Card,
  Checkbox,
  CloseButton,
  Dialog,
  Typography,
} from 'heroui-native';
import { Clock, Heart, Pencil, Trash2, Users, Utensils } from 'lucide-react-native';
import { Image } from 'expo-image';
import * as React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

function MetaItem({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      {icon}
      <Typography style={{ fontSize: 13, color: '#475569', fontWeight: '500' }}>
        {label}
      </Typography>
    </View>
  );
}

export default function RecipeDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getRecipe, deleteRecipe, toggleFavorite } = useRecipes();
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [checkedIngredients, setCheckedIngredients] = React.useState<Set<string>>(new Set());

  const recipe = id ? getRecipe(id) : undefined;

  function toggleIngredient(ingredientId: string) {
    setCheckedIngredients((prev) => {
      const next = new Set(prev);
      if (next.has(ingredientId)) {
        next.delete(ingredientId);
      } else {
        next.add(ingredientId);
      }
      return next;
    });
  }

  function handleConfirmDelete() {
    if (!recipe) {
      return;
    }
    deleteRecipe(recipe.id);
    setConfirmDelete(false);
    router.back();
  }

  if (!recipe) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#f3f4f6' }}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Typography className="text-center font-semibold">Recipe not found</Typography>
          <Button onPress={() => router.back()} style={{ marginTop: 16 }}>
            <Button.Label>Go back</Button.Label>
          </Button>
        </View>
      </SafeAreaView>
    );
  }

  const totalTime = recipe.prepMinutes + recipe.cookMinutes;
  const visibleIngredients = recipe.ingredients.filter((i) => i.name.trim());
  const visibleSteps = recipe.steps.filter((s) => s.text.trim());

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
          accessibilityLabel="Close recipe"
          onPress={() => router.back()}
          iconProps={{ size: 20, color: '#111827' }}
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={recipe.favorite ? 'Remove from favorites' : 'Add to favorites'}
            onPress={() => toggleFavorite(recipe.id)}
            testID="detail-favorite-button"
            style={({ pressed }) => ({
              width: 36,
              height: 36,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 18,
              backgroundColor: pressed ? '#fef2f2' : 'transparent',
            })}>
            <Heart
              color={recipe.favorite ? '#ef4444' : '#475569'}
              fill={recipe.favorite ? '#ef4444' : 'transparent'}
              size={20}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit recipe"
            onPress={() => router.push(`/recipes/${recipe.id}/edit`)}
            testID="edit-recipe-button"
            style={({ pressed }) => ({
              width: 36,
              height: 36,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 18,
              backgroundColor: pressed ? '#f1f5f9' : 'transparent',
            })}>
            <Pencil color="#475569" size={18} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Delete recipe"
            onPress={() => setConfirmDelete(true)}
            testID="delete-recipe-button"
            style={({ pressed }) => ({
              width: 36,
              height: 36,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 18,
              backgroundColor: pressed ? '#fee2e2' : 'transparent',
            })}>
            <Trash2 color="#ef4444" size={18} />
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View
          style={{
            marginHorizontal: 20,
            height: 220,
            borderRadius: 20,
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
              source={require("../../assets/images/utensils.png")}
              style={{ width: 140, height: 140 }}
              contentFit="contain"
            />
          )}
        </View>

        <View style={{ paddingHorizontal: 20, paddingTop: 20, gap: 14 }}>
          <View style={{ gap: 6 }}>
            <Typography
              style={{
                fontSize: 28,
                fontWeight: '800',
                color: '#0f172a',
                letterSpacing: -0.5,
                lineHeight: 32,
              }}>
              {recipe.title || 'Untitled recipe'}
            </Typography>
            {recipe.description ? (
              <Typography style={{ fontSize: 15, color: '#475569', lineHeight: 21 }}>
                {recipe.description}
              </Typography>
            ) : null}
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 16,
              paddingTop: 4,
            }}>
            <MetaItem icon={<Clock color="#16a34a" size={16} />} label={`${totalTime} min total`} />
            <MetaItem icon={<Users color="#8b5cf6" size={16} />} label={`${recipe.servings} servings`} />
          </View>

          {visibleIngredients.length ? (
            <Card style={{ borderRadius: 16, padding: 0, marginTop: 8 }}>
              <Card.Body style={{ padding: 16, gap: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Utensils color="#16a34a" size={18} />
                  <Typography style={{ fontSize: 16, fontWeight: '700', color: '#0f172a' }}>
                    Ingredients
                  </Typography>
                </View>
                <View style={{ gap: 8 }}>
                  {visibleIngredients.map((ingredient) => {
                    const checked = checkedIngredients.has(ingredient.id);
                    return (
                      <Pressable
                        key={ingredient.id}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked }}
                        accessibilityLabel={`${ingredient.amount} ${ingredient.name}`.trim()}
                        onPress={() => toggleIngredient(ingredient.id)}
                        style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <Checkbox
                          isSelected={checked}
                          onSelectedChange={() => toggleIngredient(ingredient.id)}
                          className="rounded-full"
                        />
                        <Typography
                          numberOfLines={2}
                          style={{
                            flex: 1,
                            fontSize: 15,
                            color: checked ? '#94a3b8' : '#0f172a',
                            textDecorationLine: checked ? 'line-through' : 'none',
                          }}>
                          {ingredient.amount ? (
                            <Typography
                              style={{
                                fontSize: 15,
                                color: checked ? '#94a3b8' : '#475569',
                                fontWeight: '600',
                                textDecorationLine: checked ? 'line-through' : 'none',
                              }}>
                              {ingredient.amount}
                            </Typography>
                          ) : null}{' '}
                          {ingredient.name}
                        </Typography>
                      </Pressable>
                    );
                  })}
                </View>
              </Card.Body>
            </Card>
          ) : null}

          {visibleSteps.length ? (
            <Card style={{ borderRadius: 16, padding: 0, marginTop: 8 }}>
              <Card.Body style={{ padding: 16, gap: 14 }}>
                <Typography style={{ fontSize: 16, fontWeight: '700', color: '#0f172a' }}>
                  Steps
                </Typography>
                <View style={{ gap: 14 }}>
                  {visibleSteps.map((step, index) => (
                    <View key={step.id} style={{ flexDirection: 'row', gap: 12 }}>
                      <View
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 14,
                          backgroundColor: '#f0fdf4',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}>
                        <Typography
                          style={{ fontSize: 13, fontWeight: '700', color: '#16a34a' }}>
                          {index + 1}
                        </Typography>
                      </View>
                      <Typography
                        style={{ flex: 1, fontSize: 15, color: '#0f172a', lineHeight: 22 }}>
                        {step.text}
                      </Typography>
                    </View>
                  ))}
                </View>
              </Card.Body>
            </Card>
          ) : null}

          {recipe.notes ? (
            <Card style={{ borderRadius: 16, padding: 0, marginTop: 8 }}>
              <Card.Body style={{ padding: 16, gap: 6 }}>
                <Typography style={{ fontSize: 16, fontWeight: '700', color: '#0f172a' }}>
                  Notes
                </Typography>
                <Typography style={{ fontSize: 14, color: '#475569', lineHeight: 20 }}>
                  {recipe.notes}
                </Typography>
              </Card.Body>
            </Card>
          ) : null}
        </View>
      </ScrollView>

      <Dialog
        isOpen={confirmDelete}
        onOpenChange={(open) => !open && setConfirmDelete(false)}>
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
            <View style={{ gap: 4 }}>
              <Dialog.Title className="text-2xl">Delete recipe?</Dialog.Title>
              <Dialog.Description>
                {recipe.title || 'This recipe'} will be removed from your library.
              </Dialog.Description>
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <Button
                onPress={() => setConfirmDelete(false)}
                variant="outline"
                style={{ flex: 1, height: 48 }}>
                <Button.Label>Cancel</Button.Label>
              </Button>
              <Button
                onPress={handleConfirmDelete}
                variant="danger"
                style={{ flex: 1, height: 48 }}>
                <Button.Label>Delete</Button.Label>
              </Button>
            </View>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog>
    </SafeAreaView>
  );
}
