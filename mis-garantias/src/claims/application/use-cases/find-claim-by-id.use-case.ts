// Caso de uso: recupera una reclamación por su id y señala con NotFoundError cuando no existe. Reúne esa
// lectura y la comprobación de existencia en un solo lugar, sin conocer HTTP ni el almacenamiento concreto;
// sin él, cada adaptador repetiría la misma verificación.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { Claim } from "../../domain/entities/claim.entity.ts";
import type { ClaimRepository } from "../../domain/repositories/claim.repository.ts";

export class FindClaimByIdUseCase {

    private readonly repository: ClaimRepository;

    constructor({ repository }: { repository: ClaimRepository }) {
        this.repository = repository;
    }

    async execute(id: string): Promise<Claim> {
        const claim = await this.repository.findById(id);

        if (!claim) {
            throw new NotFoundError('Reclamación no encontrada');
        }

        return claim;
    }

}
