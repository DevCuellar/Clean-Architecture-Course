// Vista derivada de presentación: combina varios módulos (producto + garantías + categoría + tienda + estado)
// en una "fila" de compra, como la que muestra el prototipo. Respeta que las dependencias apuntan hacia
// adentro: la presentación lee entidades y usa la regla de dominio `Warranty.getStatus`, sin que el dominio
// conozca esta composición. La garantía "efectiva" de un producto es la de mayor endDate (fábrica + extensiones
// encadenadas); de ella salen el vencimiento y el estado que ve el usuario.

import { useMemo } from 'react';

import { useProducts } from '@/products/presentation/hooks/use-products';
import { useWarranties } from '@/warranties/presentation/hooks/use-warranties';
import { useCategories } from '@/categories/presentation/hooks/use-categories';
import { useStores } from '@/stores/presentation/hooks/use-stores';
import { useSettings } from '@/settings/presentation/hooks/use-settings';
import { useToday } from '@/shared/presentation/composition/container-context';
import { formatDate, formatMoney } from '@/shared/presentation/lib/format';
import { STATUS_STYLE } from '@/shared/presentation/constants/garantias-theme';
import { compareIsoDate, daysBetween, type IsoDate } from '@/shared/domain/value-objects/iso-date';
import type { Warranty, WarrantyStatus } from '@/warranties/domain/entities/warranty.entity';
import type { Product } from '@/products/domain/entities/product.entity';
import type { CurrencyCode } from '@/shared/domain/value-objects/currency-code';

export interface PurchaseRow {
  productId: string;
  product: string;
  categoryId: string;
  categoryName: string;
  categoryCode: string;
  storeId?: string;
  storeName: string;
  priceCents: number;
  currency: CurrencyCode;
  priceFmt: string;
  endDate: IsoDate;
  endFmt: string;
  status: WarrantyStatus;
  statusLabel: string;
  statusFg: string;
  statusBg: string;
  daysLeft: number;
  dueText: string;
}

// Código de 3 letras del badge (TEC, ELE, HOG…), derivado del nombre de la categoría como en el prototipo.
function categoryCode(name: string): string {
  return name.slice(0, 3).toUpperCase();
}

// Texto corto del vencimiento, idéntico al prototipo: "hace N d" / "hoy" / "en N d" / "en N m".
function dueText(daysLeft: number): string {
  if (daysLeft < 0) return `hace ${-daysLeft} d`;
  if (daysLeft === 0) return 'hoy';
  if (daysLeft <= 60) return `en ${daysLeft} d`;
  return `en ${Math.round(daysLeft / 30)} m`;
}

// Garantía efectiva de un producto: la de mayor endDate (la cobertura llega hasta ahí).
function effectiveWarranty(warranties: Warranty[]): Warranty | undefined {
  return warranties.reduce<Warranty | undefined>((latest, w) => {
    if (!latest) return w;
    return compareIsoDate(w.endDate, latest.endDate) > 0 ? w : latest;
  }, undefined);
}

export function usePurchaseRows() {
  const productsQuery = useProducts();
  const warrantiesQuery = useWarranties();
  const categoriesQuery = useCategories();
  const storesQuery = useStores();
  const settingsQuery = useSettings();
  const today = useToday();

  const isLoading =
    productsQuery.isLoading ||
    warrantiesQuery.isLoading ||
    categoriesQuery.isLoading ||
    storesQuery.isLoading ||
    settingsQuery.isLoading;

  const rows = useMemo<PurchaseRow[]>(() => {
    const products = productsQuery.data ?? [];
    const warranties = warrantiesQuery.data ?? [];
    const categories = categoriesQuery.data ?? [];
    const stores = storesQuery.data ?? [];
    const settings = settingsQuery.data;
    if (!settings) return [];

    const threshold = settings.expiringThresholdDays;
    const fallbackCurrency = settings.currency;
    const categoryById = new Map(categories.map((c) => [c.id, c]));
    const storeById = new Map(stores.map((s) => [s.id, s]));
    const warrantiesByProduct = new Map<string, Warranty[]>();
    for (const w of warranties) {
      const list = warrantiesByProduct.get(w.productId) ?? [];
      list.push(w);
      warrantiesByProduct.set(w.productId, list);
    }

    return products.map((product: Product) => {
      const category = categoryById.get(product.categoryId);
      const store = product.storeId ? storeById.get(product.storeId) : undefined;
      const warranty = effectiveWarranty(warrantiesByProduct.get(product.id) ?? []);

      const endDate = warranty?.endDate ?? product.purchaseDate;
      const status: WarrantyStatus = warranty ? warranty.getStatus(today, threshold) : 'expired';
      const style = STATUS_STYLE[status];
      const daysLeft = daysBetween(today, endDate);
      const categoryName = category?.name ?? 'Otros';

      return {
        productId: product.id,
        product: product.name,
        categoryId: product.categoryId,
        categoryName,
        categoryCode: categoryCode(categoryName),
        storeId: product.storeId,
        storeName: store?.name ?? '—',
        priceCents: product.purchasePrice?.amountCents ?? 0,
        currency: product.purchasePrice?.currency ?? fallbackCurrency,
        priceFmt: formatMoney(product.purchasePrice, fallbackCurrency),
        endDate,
        endFmt: formatDate(endDate),
        status,
        statusLabel: style.label,
        statusFg: style.fg,
        statusBg: style.bg,
        daysLeft,
        dueText: dueText(daysLeft),
      };
    });
  }, [productsQuery.data, warrantiesQuery.data, categoriesQuery.data, storesQuery.data, settingsQuery.data, today]);

  return { rows, isLoading };
}
