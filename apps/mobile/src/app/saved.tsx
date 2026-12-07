import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { getRecipe } from '@tasty365/content';
import { SAVED_SORTS, SAVED_SORT_KEYS, filterSaved, type Recipe, type SavedSort } from '@tasty365/core';
import { Chip } from '@/components/chip';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { Screen } from '@/components/screen';
import { Button, Notice } from '@/components/ui';
import { useCollections } from '@/lib/collections';
import { useRecentlyViewed } from '@/lib/recently-viewed';
import { useSaved } from '@/lib/saved';
import { colors, fonts, radius, spacing, type } from '@/theme';

const known = (slugs: readonly string[]) => slugs.map(getRecipe).filter((r): r is Recipe => !!r);

export default function SavedScreen() {
  const { signedIn, saved, loaded, error } = useSaved();
  const { collections, error: collectionsError, create, rename, remove, toggle } = useCollections(signedIn);
  const [recent, clearRecent] = useRecentlyViewed();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SavedSort>('recent');
  const [active, setActive] = useState<number | null>(null);
  const [naming, setNaming] = useState<{ mode: 'new' | 'rename'; draft: string } | null>(null);
  const [openFor, setOpenFor] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // A saved recipe may have been retired from the catalogue; skip it quietly.
  const recipes = useMemo(() => known(saved), [saved]);
  const savedSet = useMemo(() => new Set(saved), [saved]);
  const current = collections.find((c) => c.id === active) ?? null;
  const shown = filterSaved(recipes, { query, sort, only: current ? new Set(current.slugs) : undefined });
  const recentRecipes = known(recent).slice(0, 6);

  const submitName = async () => {
    if (!naming) return;
    const r = naming.mode === 'new' ? await create(naming.draft) : current ? await rename(current.id, naming.draft) : null;
    if (!r) return;
    if (!r.ok) return setMessage(r.error);
    setMessage(null);
    setNaming(null);
    if (naming.mode === 'new' && 'id' in r && typeof r.id === 'number') setActive(r.id);
  };

  const confirmDelete = () =>
    current &&
    Alert.alert(`Delete “${current.name}”?`, 'Its recipes stay saved.', [
      { text: 'Keep it', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const r = await remove(current.id);
          if (r.ok) setActive(null);
          else setMessage(r.error);
        },
      },
    ]);

  const recentSection = recentRecipes.length > 0 && (
    <View style={{ gap: spacing.md }}>
      <View style={styles.row}>
        <Text style={[type.title, { flex: 1 }]}>Recently viewed</Text>
        <Pressable accessibilityRole="button" onPress={clearRecent} hitSlop={8}>
          <Text style={styles.link}>Clear</Text>
        </Pressable>
      </View>
      <Text style={type.muted}>Kept on this phone only.</Text>
      {recentRecipes.map((r) => (
        <RecipeCard key={r.slug} recipe={r} compact />
      ))}
    </View>
  );

  if (!signedIn) {
    return (
      <Screen hasHeader>
        <Text style={type.muted}>Sign in to save recipes, sort them into collections and find them on any device.</Text>
        <Button title="Sign in" onPress={() => router.push('/login')} />
        {recentSection}
      </Screen>
    );
  }

  return (
    <Screen hasHeader>
      {!loaded && <ActivityIndicator color={colors.primary} />}
      {error ? <Notice tone="error">{error}</Notice> : null}
      {collectionsError ? <Notice tone="error">{collectionsError}</Notice> : null}
      {loaded && !recipes.length && <Text style={type.muted}>Nothing saved yet. Tap Save on any recipe.</Text>}

      {recipes.length > 0 && (
        <View style={{ gap: spacing.md }}>
          <View style={styles.wrap}>
            <Chip label={`All saved · ${recipes.length}`} active={active === null} onPress={() => setActive(null)} />
            {collections.map((c) => (
              <Chip key={c.id} label={`${c.name} · ${c.slugs.filter((s) => savedSet.has(s)).length}`} active={active === c.id} onPress={() => setActive(c.id)} />
            ))}
            <Chip label="+ New collection" active={false} onPress={() => setNaming({ mode: 'new', draft: '' })} />
          </View>

          {naming && (
            <View style={styles.row}>
              <TextInput
                value={naming.draft}
                onChangeText={(t) => setNaming({ ...naming, draft: t })}
                onSubmitEditing={submitName}
                autoFocus
                maxLength={60}
                placeholder={naming.mode === 'new' ? 'e.g. Weeknight dinners' : 'New name'}
                placeholderTextColor={colors.textSubtle}
                accessibilityLabel={naming.mode === 'new' ? 'Collection name' : 'New name'}
                returnKeyType="done"
                style={[styles.input, { flex: 1 }]}
              />
              <Pressable accessibilityRole="button" onPress={submitName} hitSlop={8}>
                <Text style={styles.link}>{naming.mode === 'new' ? 'Create' : 'Rename'}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => setNaming(null)} hitSlop={8}>
                <Text style={type.muted}>Cancel</Text>
              </Pressable>
            </View>
          )}
          {message ? <Text style={styles.error}>{message}</Text> : null}

          {current && !naming && (
            <View style={styles.row}>
              <Text style={[type.title, { flex: 1 }]}>{current.name}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={`Rename ${current.name}`} onPress={() => setNaming({ mode: 'rename', draft: current.name })} hitSlop={8}>
                <Text style={styles.link}>Rename</Text>
              </Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`Delete ${current.name}`} onPress={confirmDelete} hitSlop={8}>
                <Text style={[styles.link, { color: colors.danger }]}>Delete</Text>
              </Pressable>
            </View>
          )}

          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search saved recipes"
            placeholderTextColor={colors.textSubtle}
            accessibilityLabel="Search saved recipes"
            returnKeyType="search"
            style={styles.input}
          />
          <View style={styles.wrap}>
            {SAVED_SORT_KEYS.map((k) => (
              <Chip key={k} label={SAVED_SORTS[k]} active={sort === k} onPress={() => setSort(k)} />
            ))}
          </View>
          <Text style={type.muted}>
            {shown.length} {shown.length === 1 ? 'recipe' : 'recipes'}
          </Text>
          {!shown.length && (
            <Text style={type.muted}>
              {current && !query ? `No recipes in “${current.name}” yet. Open All saved and tap Collections under a recipe.` : `No saved recipe matches “${query}”.`}
            </Text>
          )}
          {shown.map((r) => {
            const inCount = collections.filter((c) => c.slugs.includes(r.slug)).length;
            return (
              <View key={r.slug} style={{ gap: spacing.sm }}>
                <RecipeCard recipe={r} compact />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Collections for ${r.title}`}
                  accessibilityState={{ expanded: openFor === r.slug }}
                  onPress={() => setOpenFor(openFor === r.slug ? null : r.slug)}
                  hitSlop={6}>
                  <Text style={styles.link}>{inCount ? `In ${inCount} ${inCount === 1 ? 'collection' : 'collections'}` : 'Add to collection'}</Text>
                </Pressable>
                {openFor === r.slug && (
                  <View style={styles.wrap}>
                    {collections.length ? (
                      collections.map((c) => {
                        const on = c.slugs.includes(r.slug);
                        return (
                          <Chip
                            key={c.id}
                            label={`${on ? '✓ ' : ''}${c.name}`}
                            active={on}
                            onPress={async () => {
                              const res = await toggle(c.id, r.slug, !on);
                              setMessage(res.ok ? null : res.error);
                            }}
                          />
                        );
                      })
                    ) : (
                      <Text style={type.muted}>No collections yet. Tap “+ New collection” above.</Text>
                    )}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}
      {recentSection}
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  link: { color: colors.primary, fontFamily: fonts.semibold, fontSize: 15 },
  error: { color: colors.danger, fontFamily: fonts.regular },
  input: { fontFamily: fonts.regular, minHeight: 44, backgroundColor: colors.surfaceMuted, borderRadius: radius.pill, paddingHorizontal: spacing.lg, fontSize: 16, color: colors.text },
});
