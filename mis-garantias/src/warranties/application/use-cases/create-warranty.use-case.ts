// Caso de uso: crea una garantía nueva para un producto. Busca el producto para tomar su fecha de compra
// (que la entidad Warranty necesita para validar startDate), coordina id y fecha actual, delega la validación
// en Warranty y la persiste. El llamador no aporta productPurchaseDate: se deriva aquí a partir del producto.

import { Warranty, type CreateWarrantyData } from "../../domain/entities/warranty.entity.ts";
import type { WarrantyRepository } from "../../domain/repositories/warranty.repository.ts";
import type { ProductRepository } from "../../../products/domain/repositories/product.repository.ts";
import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { IdGenerator } from "../../../shared/domain/services/id-generator.ts";
import type { Clock } from "../../../shared/domain/services/clock.ts";

// Entrada del caso de uso: los datos de la garantía SIN la fecha de compra del producto, que se obtiene aquí.
export type CreateWarrantyInput = Omit<CreateWarrantyData, 'productPurchaseDate'>;

export class CreateWarrantyUseCase {

    // Dependencias tipadas con la INTERFAZ del dominio, nunca con una implementación concreta.
    private readonly warranties: WarrantyRepository;
    private readonly products: ProductRepository;
    private readonly idGenerator: IdGenerator;
    private readonly clock: Clock;

    constructor({ warranties, products, idGenerator, clock }: {
        warranties: WarrantyRepository;
        products: ProductRepository;
        idGenerator: IdGenerator;
        clock: Clock;
    }) {
        this.warranties = warranties;
        this.products = products;
        this.idGenerator = idGenerator;
        this.clock = clock;
    }

    async execute(input: CreateWarrantyInput): Promise<Warranty> {
        const product = await this.products.findById(input.productId);
        if (!product) {
            throw new NotFoundError('Producto no encontrado');
        }

        const warranty = Warranty.create(
            { ...input, productPurchaseDate: product.purchaseDate },
            this.idGenerator.generate(),
            this.clock.today(),
        );

        await this.warranties.save(warranty);
        return warranty;
    }

}
