// Implementación en memoria del contrato ProductRepository: guarda y consulta productos en un Map indexado por id.
// Permite ejecutar y probar la aplicación sin una base de datos; sin ella, el dominio no tendría dónde persistir los productos.

import { ConflictError } from "../../../shared/domain/errors/domain.errors.ts";
import type { Product } from "../../domain/entities/product.entity.ts";
import type { ProductRepository } from "../../domain/repositories/product.repository.ts";



export class InMemoryProductRepository implements ProductRepository {

    private readonly products = new Map<string, Product>();

    async save(product: Product): Promise<void> {
        if (this.products.has(product.id)) {
            throw new ConflictError('El producto ya está registrado');
        }

        this.products.set(product.id, product);
    }

    async findById(id: string): Promise<Product | undefined> {
        return this.products.get(id);
    }

    async findAll(): Promise<Product[]> {
        return [...this.products.values()];
    }

}
