// Caso de uso: recupera una garantía por su id y señala con NotFoundError cuando no existe. Reúne esa
// lectura y la comprobación de existencia en un solo lugar, sin conocer HTTP ni el almacenamiento concreto;
// sin él, cada adaptador repetiría la misma verificación.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { Warranty } from "../../domain/entities/warranty.entity.ts";
import type { WarrantyRepository } from "../../domain/repositories/warranty.repository.ts";

export class FindWarrantyByIdUseCase {

    private readonly repository: WarrantyRepository;

    constructor({ repository }: { repository: WarrantyRepository }) {
        this.repository = repository;
    }

    async execute(id: string): Promise<Warranty> {
        const warranty = await this.repository.findById(id);

        if (!warranty) {
            throw new NotFoundError('Garantía no encontrada');
        }

        return warranty;
    }

}
