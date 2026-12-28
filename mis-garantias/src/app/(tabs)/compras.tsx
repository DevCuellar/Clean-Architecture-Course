// Pantalla COMPRAS: buscador + filtros (estado, categoría, tienda) + lista de resultados, idéntica al prototipo.
// Los filtros viven en un store de Zustand (estado de UI); las filas vienen de `usePurchaseRows` (React Query).
// El filtrado y el orden se aplican aquí en presentación, como el `Domain.search` del prototipo.

import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '@/shared/presentation/components/garantias/screen';
import { Segmented } from '@/shared/presentation/components/garantias/segmented';
import { Chip } from '@/shared/presentation/components/garantias/chip';
import { PurchaseRow } from '@/products/presentation/components/purchase-row';
import { usePurchaseRows } from '@/products/presentation/hooks/use-purchase-rows';
import { useSearchStore, type StatusFilter } from '@/products/presentation/stores/search-store';
import { useCategories } from '@/categories/presentation/hooks/use-categories';
import { useStores } from '@/stores/presentation/hooks/use-stores';
import { Font, Palette } from '@/shared/presentation/constants/garantias-theme';

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'active', label: 'Vigente' },
  { value: 'expiring', label: 'Por vencer' },
  { value: 'expired', label: 'Vencida' },
];

export default function ComprasScreen() {
  const router = useRouter();
  const { rows } = usePurchaseRows();
  const { data: categories = [] } = useCategories();
  const { data: stores = [] } = useStores();
  const { query, categoryId, storeId, status, setQuery, setCategory, setStore, setStatus, clearFilters, hasFilters } = useSearchStore();

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    return rows
      .filter((row) => {
        const matchesText = !term || `${row.product} ${row.storeName}`.toLowerCase().includes(term);
        const matchesCategory = categoryId === 'all' || row.categoryId === categoryId;
        const matchesStore = storeId === 'all' || row.storeId === storeId;
        const matchesStatus = status === 'all' || row.status === status;
        return matchesText && matchesCategory && matchesStore && matchesStatus;
      })
      .sort((a, b) => Number(a.daysLeft < 0) - Number(b.daysLeft < 0) || a.daysLeft - b.daysLeft);
  }, [rows, query, categoryId, storeId, status]);

  const filtersActive = hasFilters();

  return (
    <Screen contentStyle={styles.content}>
      <Text style={styles.title}>Compras</Text>

      {/* Buscador */}
      <View style={styles.searchBar}>
        <View style={styles.magnifier}>
          <View style={styles.magnifierGlass} />
          <View style={styles.magnifierHandle} />
        </View>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar producto o tienda"
          placeholderTextColor={Palette.textSecondary}
          style={styles.searchInput}
        />
      </View>

      {/* Estado */}
      <Segmented options={STATUS_OPTIONS} value={status} onChange={setStatus} trackColor={Palette.bgAlt} />

      {/* Categoría */}
      <View style={styles.filterGroup}>
        <Text style={styles.filterLabel}>Categoría</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          <Chip label="Todas" selected={categoryId === 'all'} onPress={() => setCategory('all')} />
          {categories.map((category) => (
            <Chip
              key={category.id}
              label={category.name}
              selected={categoryId === category.id}
              onPress={() => setCategory(category.id)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Tienda */}
      <View style={styles.filterGroup}>
        <Text style={styles.filterLabel}>Tienda</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          <Chip label="Todas" selected={storeId === 'all'} onPress={() => setStore('all')} />
          {stores.map((store) => (
            <Chip key={store.id} label={store.name} selected={storeId === store.id} onPress={() => setStore(store.id)} />
          ))}
        </ScrollView>
      </View>

      {/* Contador + limpiar */}
      <View style={styles.resultsHead}>
        <Text style={styles.resultsLabel}>
          {results.length} {results.length === 1 ? 'compra' : 'compras'}
        </Text>
        {filtersActive && (
          <Pressable onPress={clearFilters}>
            <Text style={styles.clear}>Limpiar filtros</Text>
          </Pressable>
        )}
      </View>

      {/* Resultados */}
      <View style={styles.results}>
        {results.map((row) => (
          <PurchaseRow
            key={row.productId}
            row={row}
            variant="card"
            subtitle={`${row.storeName} · ${row.priceFmt}`}
            onPress={() => router.push({ pathname: '/producto/[id]', params: { id: row.productId } })}
          />
        ))}
        {results.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Ninguna compra coincide con estos filtros.</Text>
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 14 },
  title: {
    fontFamily: Font.display,
    fontWeight: '700',
    fontSize: 34,
    lineHeight: 36,
    letterSpacing: -0.7,
    color: Palette.ink,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.surface,
    borderWidth: 1,
    borderColor: Palette.borderStrong,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 46,
  },
  magnifier: {
    width: 16,
    height: 16,
  },
  magnifierGlass: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 1.6,
    borderColor: Palette.textSecondary,
  },
  magnifierHandle: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 6,
    height: 1.6,
    backgroundColor: Palette.textSecondary,
    transform: [{ rotate: '45deg' }],
  },
  searchInput: {
    flex: 1,
    fontFamily: Font.sans,
    fontSize: 15,
    color: Palette.ink,
    // @ts-expect-error: outline no existe en RN pero sí en react-native-web; elimina el borde de foco del input.
    outlineStyle: 'none',
  },
  filterGroup: {
    gap: 8,
  },
  filterLabel: {
    fontFamily: Font.mono,
    fontWeight: '500',
    fontSize: 11,
    color: Palette.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  chipRow: {
    gap: 6,
    paddingRight: 20,
  },
  resultsHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  resultsLabel: {
    fontFamily: Font.sans,
    fontSize: 13,
    color: Palette.textSecondary,
  },
  clear: {
    fontFamily: Font.sans,
    fontSize: 13,
    fontWeight: '500',
    color: Palette.green,
  },
  results: {
    gap: 8,
  },
  empty: {
    paddingVertical: 36,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Palette.borderStrong,
    borderRadius: 16,
  },
  emptyText: {
    fontFamily: Font.sans,
    fontSize: 14,
    color: Palette.textSecondary,
    textAlign: 'center',
  },
});
