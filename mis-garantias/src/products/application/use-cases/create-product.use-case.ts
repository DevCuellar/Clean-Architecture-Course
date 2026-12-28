// Caso de uso: crea un producto nuevo. Coordina la generación del id y de la fecha actual, delega la
// validación de forma en la entidad Product y comprueba la integridad referencial (que la categoría exista y,
// si se indica, la tienda) antes de persistir. Reúne esa secuencia en un único sitio, independiente de HTTP
// y del almacenamiento concreto; sin él, cada adaptador la repetiría y podrían colarse referencias rotas.

import { Product, type CreateProductData } from "../../domain/entities/product.entity.ts";
import type { ProductRepository } from "../../domain/repositories/product.repository.ts";
import type { CategoryRepository } from "../../../categories/domain/repositories/category.repository.ts";
import type { StoreRepository } from "../../../stores/domain/repositories/store.repository.ts";
import type { IdGenerator } from "../../../shared/domain/services/id-generator.ts";
import type { Clock } from "../../../shared/domain/services/clock.ts";
import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";

export class CreateProductUseCase {

    // Dependencias tipadas con la INTERFAZ del dominio, nunca con una implementación concreta.
    private readonly products: ProductRepository;
    private readonly categories: CategoryRepository;
    private readonly stores: StoreRepository;
    private readonly idGenerator: IdGenerator;
    private readonly clock: Clock;

    constructor({ products, categories, stores, idGenerator, clock }: {
        products: ProductRepository;
        categories: CategoryRepository;
        stores: StoreRepository;
        idGenerator: IdGenerator;
        clock: Clock;
    }) {
        this.products = products;
        this.categories = categories;
        this.stores = stores;
        this.idGenerator = idGenerator;
        this.clock = clock;
    }

    async execute(input: CreateProductData): Promise<Product> {
        const product = Product.create(input, this.idGenerator.generate(), this.clock.today());

        // Integridad referencial: la categoría es obligatoria y debe existir; la tienda es opcional.
        const category = await this.categories.findById(product.categoryId);
        if (!category) {
            throw new NotFoundError('Categoría no encontrada');
        }

        if (product.storeId !== undefined) {
            const store = await this.stores.findById(product.storeId);
            if (!store) {
                throw new NotFoundError('Tienda no encontrada');
            }
        }

        await this.products.save(product);
        return product;
    }

}
