// Contrato del repositorio de Product: la puerta de salida (port) que el dominio define para persistir y
// recuperar productos sin conocer la tecnología concreta (SQLite, memoria, red…). La implementación vive
// en la capa de infraestructura; aquí solo se declaran las operaciones que los casos de uso necesitan.

import type { Product } from "../entities/product.entity.ts";

export interface ProductRepository {
    // Inserta un producto nuevo o actualiza el existente según su id.
    save(product: Product): Promise<void>;

    // Devuelve el producto con ese id, o null si no existe.
    findById(id: string): Promise<Product | null>;

    // Devuelve todos los productos.
    findAll(): Promise<Product[]>;

    // Productos que pertenecen a una categoría.
    findByCategoryId(categoryId: string): Promise<Product[]>;

    // Productos comprados en una tienda.
    findByStoreId(storeId: string): Promise<Product[]>;

    // Elimina el producto con ese id. El borrado en cascada de sus hijos (garantías,
    // recordatorios, reclamaciones, adjuntos) lo coordina el caso de uso.
    delete(id: string): Promise<void>;
}
