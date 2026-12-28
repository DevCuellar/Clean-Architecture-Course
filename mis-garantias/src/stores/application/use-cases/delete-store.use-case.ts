// Caso de uso: elimina una tienda por su id. Comprueba antes su existencia y señala con NotFoundError si no
// la hay, para no borrar en silencio. Reúne esa secuencia en un único lugar, sin conocer HTTP ni el
// almacenamiento concreto; sin él, cada adaptador repetiría la misma verificación.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { StoreRepository } from "../../domain/repositories/store.repository.ts";

export class DeleteStoreUseCase {

    private readonly repository: StoreRepository;

    constructor({ repository }: { repository: StoreRepository }) {
        this.repository = repository;
    }

    async execute(id: string): Promise<void> {
        const store = await this.repository.findById(id);

        if (!store) {
            throw new NotFoundError('Tienda no encontrada');
        }

        await this.repository.delete(id);
    }

}
