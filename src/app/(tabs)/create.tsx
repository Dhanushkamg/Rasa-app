import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Href, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { addCustomRecipe } from '@/features/recipes/recipesSlice';
import { MealIngredient } from '@/features/recipes/types';
import { AppButton } from '@/shared/components/AppButton';
import { AppTextInput } from '@/shared/components/AppTextInput';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { TOUCH_TARGET_MIN } from '@/theme';
import { useAppTheme } from '@/theme/useAppTheme';
import { getAreaFlag, RECIPE_AREAS } from '@/utils/countryFlags';

const DEFAULT_RECIPE_IMAGE =
  'https://www.themealdb.com/images/media/meals/ustsqw1468250014.jpg';

const FALLBACK_CATEGORIES = [
  'Beef',
  'Chicken',
  'Dessert',
  'Pasta',
  'Seafood',
  'Vegetarian',
];

export default function CreateRecipeScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const categories = useAppSelector((state) => state.recipes.categories);
  const { colors, radii, spacing, typography } = useAppTheme();

  const categoryOptions =
    categories.length > 0
      ? categories.map((c) => c.name)
      : FALLBACK_CATEGORIES;

  const [title, setTitle] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(categoryOptions[0] ?? 'Chicken');
  const [selectedArea, setSelectedArea] = useState<string>('Italian');
  const [thumbnailUri, setThumbnailUri] = useState<string>(DEFAULT_RECIPE_IMAGE);
  const [ingredients, setIngredients] = useState<MealIngredient[]>([
    { name: '', measure: '' },
  ]);
  const [instructions, setInstructions] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permission Needed',
        'Please allow photo library access in your device settings to upload a recipe photo.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 10],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]?.uri) {
      setThumbnailUri(result.assets[0].uri);
    }
  };

  const handleAddIngredientRow = () => {
    setIngredients((prev) => [...prev, { name: '', measure: '' }]);
  };

  const handleRemoveIngredientRow = (index: number) => {
    setIngredients((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== index) : prev));
  };

  const handleUpdateIngredient = (
    index: number,
    field: 'name' | 'measure',
    value: string
  ) => {
    setIngredients((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handlePublish = async () => {
    const trimmedTitle = title.trim();
    const validIngredients = ingredients
      .map((item) => ({
        name: item.name.trim(),
        measure: item.measure.trim() || 'To taste',
      }))
      .filter((item) => item.name.length > 0);
    const trimmedInstructions = instructions.trim();

    if (trimmedTitle.length < 3) {
      Alert.alert('Missing Title', 'Please enter a recipe title (at least 3 characters).');
      return;
    }
    if (validIngredients.length === 0) {
      Alert.alert('Missing Ingredients', 'Please add at least one ingredient.');
      return;
    }
    if (trimmedInstructions.length < 10) {
      Alert.alert(
        'Missing Instructions',
        'Please provide step-by-step cooking instructions (at least 10 characters).'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      await dispatch(
        addCustomRecipe({
          name: trimmedTitle,
          category: selectedCategory,
          area: selectedArea,
          thumbnail: thumbnailUri,
          instructions: trimmedInstructions,
          tags: ['Community', selectedCategory],
          youtubeUrl: null,
          sourceUrl: null,
          ingredients: validIngredients,
        })
      ).unwrap();

      setTitle('');
      setIngredients([{ name: '', measure: '' }]);
      setInstructions('');
      setThumbnailUri(DEFAULT_RECIPE_IMAGE);

      Alert.alert('Recipe Published!', 'Your recipe is now live in the Discover feed.', [
        {
          text: 'View in Discover',
          onPress: () => router.replace('/(tabs)' as Href),
        },
      ]);
    } catch {
      Alert.alert('Error', 'Could not publish recipe. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.sm,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[typography.h1, { color: colors.textPrimary }]}>Add Recipe</Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          Share your own culinary creation with the Rasa community
        </Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            padding: spacing.lg,
            gap: spacing.lg,
            maxWidth: 680,
            width: '100%',
            alignSelf: 'center',
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            onPress={handlePickImage}
            accessibilityRole="button"
            accessibilityLabel="Upload recipe photo"
            style={[
              styles.photoPicker,
              {
                borderColor: colors.border,
                borderRadius: radii.lg,
                backgroundColor: colors.surface,
              },
            ]}
          >
            <Image
              source={{ uri: thumbnailUri }}
              style={styles.photoPreview}
              contentFit="cover"
            />
            <View
              style={[
                styles.photoOverlayBtn,
                {
                  backgroundColor: 'rgba(20, 17, 15, 0.72)',
                  borderRadius: radii.pill,
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.xs,
                },
              ]}
            >
              <Feather name="camera" size={16} color="#FFFFFF" />
              <Text style={[typography.label, { color: '#FFFFFF', marginLeft: 6 }]}>
                Upload Dish Photo
              </Text>
            </View>
          </Pressable>

          <AppTextInput
            label="Recipe Title"
            icon="edit-3"
            placeholder="e.g. Spicy Sri Lankan Chicken Curry"
            value={title}
            onChangeText={setTitle}
          />

          <View>
            <Text
              style={[
                typography.label,
                { color: colors.textSecondary, marginBottom: spacing.xs },
              ]}
            >
              Category
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: spacing.xs }}
            >
              {categoryOptions.map((cat) => {
                const active = cat === selectedCategory;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setSelectedCategory(cat)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primary : colors.surface,
                        borderColor: active ? colors.primary : colors.border,
                        borderRadius: radii.pill,
                        paddingHorizontal: spacing.md,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        {
                          color: active ? colors.onPrimary : colors.textPrimary,
                          fontWeight: '600',
                        },
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View>
            <Text
              style={[
                typography.label,
                { color: colors.textSecondary, marginBottom: spacing.xs },
              ]}
            >
              Country of Origin
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: spacing.xs }}
            >
              {RECIPE_AREAS.map((area) => {
                const active = area === selectedArea;
                return (
                  <Pressable
                    key={area}
                    onPress={() => setSelectedArea(area)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.secondary : colors.surface,
                        borderColor: active ? colors.secondary : colors.border,
                        borderRadius: radii.pill,
                        paddingHorizontal: spacing.md,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 14, marginRight: 5 }}>
                      {getAreaFlag(area)}
                    </Text>
                    <Text
                      style={[
                        typography.caption,
                        {
                          color: active ? '#FFFFFF' : colors.textPrimary,
                          fontWeight: '600',
                        },
                      ]}
                    >
                      {area}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radii.lg,
                padding: spacing.md,
                gap: spacing.sm,
              },
            ]}
          >
            <View style={styles.sectionHeaderRow}>
              <Text style={[typography.h3, { color: colors.textPrimary }]}>
                Ingredients
              </Text>
              <Pressable
                onPress={handleAddIngredientRow}
                accessibilityRole="button"
                style={[
                  styles.addRowBtn,
                  {
                    backgroundColor: colors.primarySoft,
                    borderRadius: radii.pill,
                    paddingHorizontal: spacing.sm,
                  },
                ]}
              >
                <Feather name="plus" size={14} color={colors.primary} />
                <Text
                  style={[
                    typography.label,
                    { color: colors.primary, marginLeft: 4 },
                  ]}
                >
                  Add
                </Text>
              </Pressable>
            </View>

            {ingredients.map((ing, idx) => (
              <View key={idx} style={[styles.ingredientInputRow, { gap: spacing.xs }]}>
                <TextInput
                  value={ing.name}
                  onChangeText={(text) => handleUpdateIngredient(idx, 'name', text)}
                  placeholder="Ingredient (e.g. Garlic)"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    typography.body,
                    styles.smallInput,
                    {
                      flex: 1.3,
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      borderRadius: radii.md,
                      color: colors.textPrimary,
                      paddingHorizontal: spacing.sm,
                    },
                  ]}
                />
                <TextInput
                  value={ing.measure}
                  onChangeText={(text) => handleUpdateIngredient(idx, 'measure', text)}
                  placeholder="Qty (e.g. 3 cloves)"
                  placeholderTextColor={colors.textMuted}
                  style={[
                    typography.body,
                    styles.smallInput,
                    {
                      flex: 1,
                      backgroundColor: colors.background,
                      borderColor: colors.border,
                      borderRadius: radii.md,
                      color: colors.textPrimary,
                      paddingHorizontal: spacing.sm,
                    },
                  ]}
                />
                {ingredients.length > 1 ? (
                  <Pressable
                    onPress={() => handleRemoveIngredientRow(idx)}
                    accessibilityRole="button"
                    accessibilityLabel="Remove ingredient"
                    style={styles.removeRowBtn}
                  >
                    <Feather name="trash-2" size={16} color={colors.danger} />
                  </Pressable>
                ) : null}
              </View>
            ))}
          </View>

          <View>
            <Text
              style={[
                typography.label,
                { color: colors.textSecondary, marginBottom: spacing.xs },
              ]}
            >
              Step-by-Step Instructions (one step per line)
            </Text>
            <TextInput
              value={instructions}
              onChangeText={setInstructions}
              placeholder={
                'Heat oil in a large pan over medium heat.\nSaute onions and garlic until golden.\nSimmer with spices for 20 minutes.'
              }
              placeholderTextColor={colors.textMuted}
              multiline
              textAlignVertical="top"
              style={[
                typography.body,
                styles.instructionsInput,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radii.lg,
                  color: colors.textPrimary,
                  padding: spacing.md,
                },
              ]}
            />
          </View>

          <AppButton
            title="Publish Recipe"
            icon="check-circle"
            loading={isSubmitting}
            onPress={handlePublish}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
  },
  photoPicker: {
    height: 180,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoPreview: {
    width: '100%',
    height: '100%',
  },
  photoOverlayBtn: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
  },
  chip: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
  },
  card: {
    borderWidth: 1,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addRowBtn: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
  },
  ingredientInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  smallInput: {
    minHeight: TOUCH_TARGET_MIN,
    borderWidth: 1,
  },
  removeRowBtn: {
    width: 40,
    height: TOUCH_TARGET_MIN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instructionsInput: {
    minHeight: 140,
    borderWidth: 1,
  },
});
