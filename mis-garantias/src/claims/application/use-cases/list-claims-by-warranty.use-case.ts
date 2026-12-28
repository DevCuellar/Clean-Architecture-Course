// Caso de uso: devuelve las reclamaciones asociadas a una garantía. Reúne esa consulta filtrada en un único
// lugar, sin conocer HTTP ni el almacenamiento concreto, para la vista de detalle de una garantía.

import type { Claim } from "../../domain/entities/claim.entity.ts";
import type { ClaimRepository } from "../../domain/repositories/claim.repository.ts";

export class ListClaimsByWarrantyUseCase {

    private readonly repository: ClaimRepository;

    constructor({ repository }: { repository: ClaimRepository }) {
        this.repository = repository;
    }

    async execute(warrantyId: string): Promise<Claim[]> {
        return this.repository.findByWarrantyId(warrantyId);
    }

}
