// Caso de uso: devuelve las garantías asociadas a un producto. Reúne ese filtro en un único lugar, sin
// conocer HTTP ni el almacenamiento concreto, para alimentar la vista de garantías de un producto.

import type { Warranty } from "../../domain/entities/warranty.entity.ts";
import type { WarrantyRepository } from "../../domain/repositories/warranty.repository.ts";

export class ListWarrantiesByProductUseCase {

    private readonly repository: WarrantyRepository;

    constructor({ repository }: { repository: WarrantyRepository }) {
        this.repository = repository;
    }

    async execute(productId: string): Promise<Warranty[]> {
        return this.repository.findByProductId(productId);
    }

}
