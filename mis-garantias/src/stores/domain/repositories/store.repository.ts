// Contrato del repositorio de Store: puerto de salida para persistir y recuperar tiendas. El dominio lo
// define; la infraestructura lo implementa. Expone el listado completo, que alimenta el autocompletado al
// registrar la compra de un producto.

import type { Store } from "../entities/store.entity.ts";

export interface StoreRepository {
    // Inserta una tienda nueva o actualiza la existente según su id.
    save(store: Store): Promise<void>;

    // Devuelve la tienda con ese id, o null si no existe.
    findById(id: string): Promise<Store | null>;

    // Devuelve todas las tiendas.
    findAll(): Promise<Store[]>;

    // Elimina la tienda con ese id.
    delete(id: string): Promise<void>;
}
