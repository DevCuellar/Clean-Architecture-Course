// Siembra idempotente de datos de ejemplo. La base arranca vacía; sin datos la UI no se parecería al prototipo
// ni se podría verificar. Siembra a través de los CASOS DE USO (no SQL crudo) para respetar la validación de
// dominio y la integridad referencial. Es idempotente: solo inserta cuando la tabla correspondiente está vacía,
// así no duplica en cada arranque. Las fechas se derivan de clock.today() para reproducir la mezcla de estados
// (vigente / por vencer / vencida) con independencia del día real.

import type { AppContainer } from '@/shared/presentation/composition/container';
import { NotFoundError } from '@/shared/domain/errors/domain.errors';
import { addMonths, subtractDays, type IsoDate } from '@/shared/domain/value-objects/iso-date';

// Especificación declarativa de cada compra de ejemplo. Se resuelve a producto + garantía(s) + recibo.
interface SeedPurchaseSpec {
  product: string;
  category: string;          // nombre de categoría (se resuelve a id)
  store: string;             // nombre de tienda (se resuelve a id)
  priceCents: number;
  purchaseDate: IsoDate;
  durationMonths: number;    // garantía de fábrica
  extension?: { type: 'extended' | 'store'; months: number; provider: string };
  receipt: boolean;
}

// Asegura que exista la configuración singleton. Moneda CLP y tema claro para lucir igual que el prototipo.
async function ensureSettings(container: AppContainer): Promise<void> {
  try {
    await container.useCases.settings.get.execute();
  } catch (error) {
    if (!(error instanceof NotFoundError)) throw error;
    await container.useCases.settings.save.execute({
      currency: 'CLP',
      locale: 'es-CL',
      reminderOffsetsDays: [30, 7],
      notificationsEnabled: true,
      theme: 'light',
      expiringThresholdDays: 30,
    });
  }
}

// Crea las 6 categorías del prototipo si aún no hay ninguna. Devuelve un mapa nombre -> id para el resto del seed.
async function ensureCategories(container: AppContainer): Promise<Map<string, string>> {
  const existing = await container.useCases.categories.list.execute();
  if (existing.length > 0) {
    return new Map(existing.map((c) => [c.name, c.id]));
  }

  const specs = [
    { name: 'Tecnología', icon: 'laptopcomputer', color: '#22694C', defaultWarrantyMonths: 12 },
    { name: 'Electrodomésticos', icon: 'refrigerator', color: '#8A5208', defaultWarrantyMonths: 24 },
    { name: 'Hogar', icon: 'sofa', color: '#4A473F', defaultWarrantyMonths: 12 },
    { name: 'Herramientas', icon: 'wrench.and.screwdriver', color: '#9A3523', defaultWarrantyMonths: 24 },
    { name: 'Deportes', icon: 'bicycle', color: '#7FBF9B', defaultWarrantyMonths: 12 },
    { name: 'Otros', icon: 'shippingbox', color: '#6E6A60', defaultWarrantyMonths: 12 },
  ];

  const map = new Map<string, string>();
  for (const spec of specs) {
    const category = await container.useCases.categories.create.execute({ ...spec, isSystem: true });
    map.set(category.name, category.id);
  }
  return map;
}

// Crea las tiendas del prototipo si aún no hay ninguna. Devuelve un mapa nombre -> id.
async function ensureStores(container: AppContainer): Promise<Map<string, string>> {
  const existing = await container.useCases.stores.list.execute();
  if (existing.length > 0) {
    return new Map(existing.map((s) => [s.name, s.id]));
  }

  const names = ['Falabella', 'Apple Store', 'Entel', 'Ripley', 'Sodimac', 'Trek Store', 'Paris', 'Homy'];
  const map = new Map<string, string>();
  for (const name of names) {
    const store = await container.useCases.stores.create.execute({ name });
    map.set(store.name, store.id);
  }
  return map;
}

// Siembra productos + garantías + recibos si aún no hay productos. Las fechas son relativas a hoy para que la
// distribución de estados coincida con el prototipo: 5 vigentes, 1 por vencer, 2 vencidas.
async function ensureProducts(container: AppContainer, categories: Map<string, string>, stores: Map<string, string>): Promise<void> {
  const existing = await container.useCases.products.list.execute();
  if (existing.length > 0) return;

  const today = container.services.clock.today();
  const monthsAgo = (n: number): IsoDate => addMonths(today, -n);
  const plusDays = (iso: IsoDate, n: number): IsoDate => subtractDays(iso, -n);

  const specs: SeedPurchaseSpec[] = [
    // Vigente, con póliza extendida: la fábrica ya expiró pero la póliza cubre el presente (2 segmentos).
    { product: 'Refrigerador Samsung No Frost', category: 'Electrodomésticos', store: 'Falabella', priceCents: 64999000, purchaseDate: monthsAgo(13), durationMonths: 12, extension: { type: 'store', months: 12, provider: 'Falabella Extendida' }, receipt: true },
    // Por vencer: termina dentro de ~2 días (este mes), umbral 30 días.
    { product: 'MacBook Air M3', category: 'Tecnología', store: 'Apple Store', priceCents: 129999000, purchaseDate: addMonths(plusDays(today, 2), -12), durationMonths: 12, receipt: true },
    // Vigentes
    { product: 'iPhone 16', category: 'Tecnología', store: 'Entel', priceCents: 99999000, purchaseDate: monthsAgo(6), durationMonths: 12, receipt: true },
    { product: 'Lavadora LG 9 kg', category: 'Electrodomésticos', store: 'Ripley', priceCents: 45999000, purchaseDate: monthsAgo(10), durationMonths: 24, receipt: false },
    { product: 'Taladro Bosch GSB 13', category: 'Herramientas', store: 'Sodimac', priceCents: 8999000, purchaseDate: monthsAgo(3), durationMonths: 24, receipt: true },
    { product: 'Bicicleta Trek Marlin 5', category: 'Deportes', store: 'Trek Store', priceCents: 54999000, purchaseDate: monthsAgo(8), durationMonths: 12, extension: { type: 'extended', months: 12, provider: 'Meses extra' }, receipt: true },
    // Vencidas: terminaron hace meses.
    { product: 'Audífonos Sony WH-1000XM5', category: 'Tecnología', store: 'Paris', priceCents: 32999000, purchaseDate: monthsAgo(18), durationMonths: 12, receipt: true },
    { product: 'Sofá modular 3 cuerpos', category: 'Hogar', store: 'Homy', priceCents: 78999000, purchaseDate: monthsAgo(10), durationMonths: 6, receipt: false },
  ];

  for (const spec of specs) {
    const categoryId = categories.get(spec.category);
    const storeId = stores.get(spec.store);
    if (!categoryId || !storeId) continue;

    const product = await container.useCases.products.create.execute({
      name: spec.product,
      categoryId,
      storeId,
      purchaseDate: spec.purchaseDate,
      purchasePrice: { amountCents: spec.priceCents, currency: 'CLP' },
    });

    // Garantía de fábrica.
    const factory = await container.useCases.warranties.create.execute({
      productId: product.id,
      type: 'manufacturer',
      provider: spec.store,
      startDate: spec.purchaseDate,
      durationMonths: spec.durationMonths,
    });

    // Extensión (póliza o meses extra): empieza donde termina la fábrica, para encadenar la cobertura.
    if (spec.extension) {
      await container.useCases.warranties.create.execute({
        productId: product.id,
        type: spec.extension.type,
        provider: spec.extension.provider,
        startDate: factory.endDate,
        durationMonths: spec.extension.months,
      });
    }

    // Recibo como adjunto del producto.
    if (spec.receipt) {
      await container.useCases.attachments.create.execute({
        ownerType: 'product',
        ownerId: product.id,
        kind: 'receipt',
        fileUri: `seed://receipt/${product.id}.jpg`,
        fileName: `recibo-${product.id}.jpg`,
        mimeType: 'image/jpeg',
        sizeBytes: 102400,
      });
    }
  }
}

// Punto de entrada: asegura configuración y datos de ejemplo. Idempotente. Se llama en el bootstrap del provider.
export async function seedIfEmpty(container: AppContainer): Promise<void> {
  await ensureSettings(container);
  const categories = await ensureCategories(container);
  const stores = await ensureStores(container);
  await ensureProducts(container, categories, stores);
}

// Restaura los datos de ejemplo desde Ajustes ("Restaurar datos de ejemplo"): borra todas las compras (en
// cascada borra sus garantías, recordatorios y adjuntos) y vuelve a sembrarlas. Mantiene categorías y tiendas.
export async function reseedSampleData(container: AppContainer): Promise<void> {
  const products = await container.useCases.products.list.execute();
  for (const product of products) {
    await container.useCases.products.delete.execute(product.id);
  }

  const categories = await ensureCategories(container);
  const stores = await ensureStores(container);
  await ensureProducts(container, categories, stores);
}
