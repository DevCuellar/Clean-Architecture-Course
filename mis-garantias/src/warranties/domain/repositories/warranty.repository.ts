// Contrato del repositorio de Warranty: puerto de salida para persistir y recuperar garantías. El dominio
// lo define; la infraestructura lo implementa. Expone los accesos que necesitan los casos de uso, en
// especial la consulta por producto (un producto puede tener varias garantías).

import type { Warranty } from "../entities/warranty.entity.ts";

export interface WarrantyRepository {
    // Inserta una garantía nueva o actualiza la existente según su id.
    save(warranty: Warranty): Promise<void>;

    // Devuelve la garantía con ese id, o null si no existe.
    findById(id: string): Promise<Warranty | null>;

    // Garantías asociadas a un producto.
    findByProductId(productId: string): Promise<Warranty[]>;

    // Devuelve todas las garantías.
    findAll(): Promise<Warranty[]>;

    // Elimina la garantía con ese id.
    delete(id: string): Promise<void>;
}
