// Caso de uso: devuelve todos los productos registrados. Reúne esa lectura en un único lugar, sin conocer
// HTTP ni el almacenamiento concreto, para que la pantalla de listado no hable directamente con el repositorio.

import type { Product } from "../../domain/entities/product.entity.ts";
import type { ProductRepository } from "../../domain/repositories/product.repository.ts";

export class ListProductsUseCase {

    private readonly repository: ProductRepository;

    constructor({ repository }: { repository: ProductRepository }) {
        this.repository = repository;
    }

    async execute(): Promise<Product[]> {
        return this.repository.findAll();
    }

}
