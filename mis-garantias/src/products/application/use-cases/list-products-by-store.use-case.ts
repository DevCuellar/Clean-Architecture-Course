// Caso de uso: devuelve los productos comprados en una tienda. Reúne ese filtro en un único lugar, sin
// conocer HTTP ni el almacenamiento concreto, para la vista de compras agrupadas por tienda.

import type { Product } from "../../domain/entities/product.entity.ts";
import type { ProductRepository } from "../../domain/repositories/product.repository.ts";

export class ListProductsByStoreUseCase {

    private readonly repository: ProductRepository;

    constructor({ repository }: { repository: ProductRepository }) {
        this.repository = repository;
    }

    async execute(storeId: string): Promise<Product[]> {
        return this.repository.findByStoreId(storeId);
    }

}
