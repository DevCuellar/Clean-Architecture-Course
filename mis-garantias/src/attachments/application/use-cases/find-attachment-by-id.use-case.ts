// Caso de uso: recupera un adjunto por su id y señala con NotFoundError cuando no existe. Reúne esa lectura
// y la comprobación de existencia en un solo lugar, sin conocer HTTP ni el almacenamiento concreto; sin él,
// cada adaptador repetiría la misma verificación.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { Attachment } from "../../domain/entities/attachment.entity.ts";
import type { AttachmentRepository } from "../../domain/repositories/attachment.repository.ts";

export class FindAttachmentByIdUseCase {

    private readonly repository: AttachmentRepository;

    constructor({ repository }: { repository: AttachmentRepository }) {
        this.repository = repository;
    }

    async execute(id: string): Promise<Attachment> {
        const attachment = await this.repository.findById(id);

        if (!attachment) {
            throw new NotFoundError('Adjunto no encontrado');
        }

        return attachment;
    }

}
