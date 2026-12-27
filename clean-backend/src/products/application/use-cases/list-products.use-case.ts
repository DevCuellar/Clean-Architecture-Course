// Caso de uso de aplicación: devuelve todos los productos registrados.
// Reúne esa lectura en un único lugar sin conocer HTTP ni el almacenamiento concreto; sin él, cada adaptador accedería directamente al repositorio.

import type { Product } from "../../domain/entities/product.entity.ts";
import type { ProductRepository } from "../../domain/repositories/product.repository.ts";


export class ListProductsUseCase {


    private readonly repository: ProductRepository;

    constructor(repository: ProductRepository) {
        this.repository = repository;
    }

    async execute(): Promise<Product[]> {
        return this.repository.findAll();
    }

}
