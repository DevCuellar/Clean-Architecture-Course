// Caso de uso: borra una reclamación por su id. Comprueba antes su existencia para señalar con NotFoundError
// cuando no existe, y deja el borrado al repositorio. Reúne esa secuencia en un único sitio, ajeno a HTTP y
// al almacenamiento concreto.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { ClaimRepository } from "../../domain/repositories/claim.repository.ts";

export class DeleteClaimUseCase {

    private readonly repository: ClaimRepository;

    constructor({ repository }: { repository: ClaimRepository }) {
        this.repository = repository;
    }

    async execute(id: string): Promise<void> {
        const claim = await this.repository.findById(id);
        if (!claim) {
            throw new NotFoundError('Reclamación no encontrada');
        }

        await this.repository.delete(id);
    }

}
