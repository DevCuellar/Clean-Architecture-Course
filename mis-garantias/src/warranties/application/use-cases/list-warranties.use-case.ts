// Caso de uso: devuelve todas las garantías registradas. Reúne esa lectura en un único lugar, sin conocer
// HTTP ni el almacenamiento concreto, para que la pantalla de listado no hable directamente con el repositorio.

import type { Warranty } from "../../domain/entities/warranty.entity.ts";
import type { WarrantyRepository } from "../../domain/repositories/warranty.repository.ts";

export class ListWarrantiesUseCase {

    private readonly repository: WarrantyRepository;

    constructor({ repository }: { repository: WarrantyRepository }) {
        this.repository = repository;
    }

    async execute(): Promise<Warranty[]> {
        return this.repository.findAll();
    }

}
