// Caso de uso: devuelve los productos que pertenecen a una categoría. Reúne ese filtro en un único lugar,
// sin conocer HTTP ni el almacenamiento concreto, para alimentar la vista de productos agrupados por categoría.

import type { Product } from "../../domain/entities/product.entity.ts";
import type { ProductRepository } from "../../domain/repositories/product.repository.ts";

export class ListProductsByCategoryUseCase {

    private readonly repository: ProductRepository;

    constructor({ repository }: { repository: ProductRepository }) {
        this.repository = repository;
    }

    async execute(categoryId: string): Promise<Product[]> {
        return this.repository.findByCategoryId(categoryId);
    }

}
