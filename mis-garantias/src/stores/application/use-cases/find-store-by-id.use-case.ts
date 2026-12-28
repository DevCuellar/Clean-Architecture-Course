// Caso de uso: recupera una tienda por su id y señala con NotFoundError cuando no existe. Reúne esa
// lectura y la comprobación de existencia en un solo lugar, sin conocer HTTP ni el almacenamiento concreto;
// sin él, cada adaptador repetiría la misma verificación.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { Store } from "../../domain/entities/store.entity.ts";
import type { StoreRepository } from "../../domain/repositories/store.repository.ts";

export class FindStoreByIdUseCase {

    private readonly repository: StoreRepository;

    constructor({ repository }: { repository: StoreRepository }) {
        this.repository = repository;
    }

    async execute(id: string): Promise<Store> {
        const store = await this.repository.findById(id);

        if (!store) {
            throw new NotFoundError('Tienda no encontrada');
        }

        return store;
    }

}
