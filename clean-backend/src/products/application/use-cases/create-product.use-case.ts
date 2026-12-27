// Caso de uso de aplicación: coordina la creación del producto (generación de id, validación de la entidad y guardado).
// Hace reutilizable la creación sin conocer HTTP ni el almacenamiento concreto; sin él, esa secuencia se repartiría entre adaptadores.

import { Product, type CreateProductData } from "../../domain/entities/product.entity.ts";
import type { ProductRepository } from "../../domain/repositories/product.repository.ts";
import type { IdGenerator } from "../../../shared/domain/services/id-generator.ts";


export class CreateProductUseCase {


    private readonly repository: ProductRepository;
    private readonly idGenerator: IdGenerator;

    constructor(repository: ProductRepository, idGenerator: IdGenerator) {
        this.repository = repository;
        this.idGenerator = idGenerator;
    }

    async execute(input: CreateProductData): Promise<Product> {

        const product = Product.create(input, this.idGenerator.generate());

        await this.repository.save(product);
        return product;
    }

}
