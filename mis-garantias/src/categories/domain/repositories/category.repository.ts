// Contrato del repositorio de Category: puerto de salida para persistir y recuperar categorías. El dominio
// lo define; la infraestructura lo implementa. Expone los accesos que necesitan los casos de uso para
// listar categorías y resolver los valores por defecto al crear productos.

import type { Category } from "../entities/category.entity.ts";

export interface CategoryRepository {
    // Inserta una categoría nueva o actualiza la existente según su id.
    save(category: Category): Promise<void>;

    // Devuelve la categoría con ese id, o null si no existe.
    findById(id: string): Promise<Category | null>;

    // Devuelve todas las categorías.
    findAll(): Promise<Category[]>;

    // Elimina la categoría con ese id. Las categorías de sistema (isSystem) no deberían borrarse;
    // esa regla la hace cumplir el caso de uso.
    delete(id: string): Promise<void>;
}
