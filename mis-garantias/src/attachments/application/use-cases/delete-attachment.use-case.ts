// Caso de uso: elimina un adjunto por su id. Antes comprueba que exista y señala con NotFoundError si no, para
// no silenciar borrados sobre adjuntos inexistentes. Reúne esa verificación y el borrado en un solo lugar, sin
// conocer HTTP ni el almacenamiento concreto.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { AttachmentRepository } from "../../domain/repositories/attachment.repository.ts";

export class DeleteAttachmentUseCase {

    private readonly repository: AttachmentRepository;

    constructor({ repository }: { repository: AttachmentRepository }) {
        this.repository = repository;
    }

    async execute(id: string): Promise<void> {
        const attachment = await this.repository.findById(id);

        if (!attachment) {
            throw new NotFoundError('Adjunto no encontrado');
        }

        await this.repository.delete(id);
    }

}
