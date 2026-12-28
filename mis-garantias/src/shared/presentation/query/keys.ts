// Claves de query de React Query en un único sitio. Tenerlas centralizadas evita erratas al invalidar caché
// (una mutación en un módulo invalida exactamente las mismas claves que usa la query) y documenta qué datos
// cachea la app. Cada clave es un array: su prefijo permite invalidar familias enteras.

export const queryKeys = {
  products: ['products'] as const,
  product: (id: string) => ['products', id] as const,
  warranties: ['warranties'] as const,
  warrantiesByProduct: (productId: string) => ['warranties', 'product', productId] as const,
  categories: ['categories'] as const,
  stores: ['stores'] as const,
  settings: ['settings'] as const,
  attachments: (ownerType: string, ownerId: string) => ['attachments', ownerType, ownerId] as const,
  remindersByWarranty: (warrantyId: string) => ['reminders', 'warranty', warrantyId] as const,
};
