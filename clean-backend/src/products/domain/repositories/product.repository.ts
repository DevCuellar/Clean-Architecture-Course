// Contrato del dominio: define cómo guardar y consultar productos sin elegir una tecnología de almacenamiento.
// Invierte la dependencia hacia una abstracción.
// Sin él, los casos de uso quedarían acoplados a un repositorio concreto.

import type { Product } from "../entities/product.entity.ts";

export interface ProductRepository {
    save(product: Product): Promise<void>;
    findById(id: string): Promise<Product | undefined>;
    findAll(): Promise<Product[]>;
}
