// Caso de uso: devuelve todas las reclamaciones registradas. Reúne esa lectura en un único lugar, sin conocer
// HTTP ni el almacenamiento concreto, para que la pantalla de listado no hable directamente con el repositorio.

import type { Claim } from "../../domain/entities/claim.entity.ts";
import type { ClaimRepository } from "../../domain/repositories/claim.repository.ts";

export class ListClaimsUseCase {

    private readonly repository: ClaimRepository;

    constructor({ repository }: { repository: ClaimRepository }) {
        this.repository = repository;
    }

    async execute(): Promise<Claim[]> {
        return this.repository.findAll();
    }

}
