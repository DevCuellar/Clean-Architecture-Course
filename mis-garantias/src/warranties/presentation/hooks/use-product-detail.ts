// Vista derivada del detalle de una compra: compone producto + sus garantías (ordenadas por inicio para formar
// la línea de tiempo de segmentos) + recibo + estado + progreso. Reutiliza las reglas de dominio
// (`Warranty.getStatus`, aritmética de IsoDate) sin reimplementarlas. Alimenta la pantalla de detalle, idéntica
// a la del prototipo (segmentos fábrica/extensión, marcador HOY, cobertura y avisos).

import { useMemo } from 'react';

import { useProduct } from '@/products/presentation/hooks/use-products';
import { useWarrantiesByProduct } from '@/warranties/presentation/hooks/use-warranties';
import { useCategories } from '@/categories/presentation/hooks/use-categories';
import { useStores } from '@/stores/presentation/hooks/use-stores';
import { useSettings } from '@/settings/presentation/hooks/use-settings';
import { useAttachments } from '@/attachments/presentation/hooks/use-attachments';
import { useToday } from '@/shared/presentation/composition/container-context';
import { formatDate, formatMoney } from '@/shared/presentation/lib/format';
import { STATUS_STYLE, SegmentColor } from '@/shared/presentation/constants/garantias-theme';
import { compareIsoDate, daysBetween, type IsoDate } from '@/shared/domain/value-objects/iso-date';
import type { Warranty, WarrantyStatus, WarrantyType } from '@/warranties/domain/entities/warranty.entity';

export interface TimelineSegment {
  warrantyId: string;
  label: string;
  months: number;
  color: string;
  range: string;
}

export interface ProductDetail {
  productId: string;
  product: string;
  store: string;
  category: string;
  priceFmt: string;
  dateFmt: string;
  endDate: IsoDate;
  endFmt: string;
  status: WarrantyStatus;
  statusLabel: string;
  statusFg: string;
  statusBg: string;
  todayPct: string;
  dueLong: string;
  coverage: string;
  segments: TimelineSegment[];
  effectiveWarrantyId?: string;
  hasReceipt: boolean;
  receiptName: string;
  storageLabel: string;
}

// Etiqueta y color de un segmento según el tipo de garantía, como en el prototipo.
function segmentLabel(w: Warranty): string {
  if (w.type === 'manufacturer') return 'Garantía de fábrica';
  if (w.type === 'store') return `Póliza · ${w.provider}`;
  return 'Meses extra';
}

function segmentColor(type: WarrantyType): string {
  if (type === 'manufacturer') return SegmentColor.base;
  if (type === 'store') return SegmentColor.policy;
  return SegmentColor.months;
}

export function useProductDetail(productId: string | undefined) {
  const productQuery = useProduct(productId);
  const warrantiesQuery = useWarrantiesByProduct(productId);
  const categoriesQuery = useCategories();
  const storesQuery = useStores();
  const settingsQuery = useSettings();
  const attachmentsQuery = useAttachments('product', productId);
  const today = useToday();

  const isLoading = productQuery.isLoading || warrantiesQuery.isLoading || settingsQuery.isLoading;

  const detail = useMemo<ProductDetail | null>(() => {
    const product = productQuery.data;
    const settings = settingsQuery.data;
    if (!product || !settings) return null;

    const categories = categoriesQuery.data ?? [];
    const stores = storesQuery.data ?? [];
    const warranties = [...(warrantiesQuery.data ?? [])].sort((a, b) => compareIsoDate(a.startDate, b.startDate));
    const attachments = attachmentsQuery.data ?? [];

    const category = categories.find((c) => c.id === product.categoryId);
    const store = stores.find((s) => s.id === product.storeId);
    const receipt = attachments.find((a) => a.kind === 'receipt');

    // Garantía efectiva: la de mayor endDate marca el vencimiento y el estado.
    const effective = warranties.reduce<Warranty | undefined>((latest, w) => {
      if (!latest) return w;
      return compareIsoDate(w.endDate, latest.endDate) > 0 ? w : latest;
    }, undefined);

    const endDate = effective?.endDate ?? product.purchaseDate;
    const status: WarrantyStatus = effective ? effective.getStatus(today, settings.expiringThresholdDays) : 'expired';
    const style = STATUS_STYLE[status];
    const daysLeft = daysBetween(today, endDate);

    const totalDays = Math.max(1, daysBetween(product.purchaseDate, endDate));
    const elapsed = daysBetween(product.purchaseDate, today);
    const progress = Math.min(1, Math.max(0, elapsed / totalDays));

    const dueLong =
      daysLeft < 0
        ? `Venció hace ${-daysLeft} días`
        : daysLeft === 0
          ? 'Vence hoy'
          : `Faltan ${daysLeft} días de cobertura`;

    const segments: TimelineSegment[] = warranties.map((w) => ({
      warrantyId: w.id,
      label: segmentLabel(w),
      months: w.durationMonths,
      color: segmentColor(w.type),
      range: `${formatDate(w.startDate)} → ${formatDate(w.endDate)}`,
    }));

    return {
      productId: product.id,
      product: product.name,
      store: store?.name ?? '—',
      category: category?.name ?? 'Otros',
      priceFmt: formatMoney(product.purchasePrice, settings.currency),
      dateFmt: formatDate(product.purchaseDate),
      endDate,
      endFmt: formatDate(endDate),
      status,
      statusLabel: style.label,
      statusFg: style.fg,
      statusBg: style.bg,
      todayPct: `${(progress * 100).toFixed(1)}%`,
      dueLong,
      coverage: warranties.map((w) => `${w.durationMonths}m`).join(' + '),
      segments,
      effectiveWarrantyId: effective?.id,
      hasReceipt: !!receipt,
      receiptName: receipt?.fileName ?? `recibo-${product.id}.jpg`,
      storageLabel: 'el dispositivo',
    };
  }, [productQuery.data, warrantiesQuery.data, categoriesQuery.data, storesQuery.data, settingsQuery.data, attachmentsQuery.data, today]);

  return { detail, isLoading };
}
