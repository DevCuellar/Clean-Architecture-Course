// Caso de uso: borra una garantía por su id, comprobando antes que existe. Reúne esa verificación y el
// borrado en un único lugar, sin conocer HTTP ni el almacenamiento concreto; señala con NotFoundError
// cuando la garantía no existe para que el adaptador no repita la comprobación.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { WarrantyRepository } from "../../domain/repositories/warranty.repository.ts";

export class DeleteWarrantyUseCase {

    private readonly repository: WarrantyRepository;

    constructor({ repository }: { repository: WarrantyRepository }) {
        this.repository = repository;
    }

    async execute(id: string): Promise<void> {
        const warranty = await this.repository.findById(id);
        if (!warranty) {
            throw new NotFoundError('Garantía no encontrada');
        }

        await this.repository.delete(id);
    }

}
