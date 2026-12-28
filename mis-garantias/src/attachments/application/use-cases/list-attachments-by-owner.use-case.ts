// Caso de uso: lista los adjuntos de un dueño concreto (producto, garantía o reclamación). Como el adjunto es
// polimórfico, la consulta se hace por tipo + id de dueño. Reúne esa lectura en un solo lugar, sin conocer
// HTTP ni el almacenamiento concreto.

import type { Attachment, AttachmentOwner } from "../../domain/entities/attachment.entity.ts";
import type { AttachmentRepository } from "../../domain/repositories/attachment.repository.ts";

export class ListAttachmentsByOwnerUseCase {

    private readonly repository: AttachmentRepository;

    constructor({ repository }: { repository: AttachmentRepository }) {
        this.repository = repository;
    }

    async execute(ownerType: AttachmentOwner, ownerId: string): Promise<Attachment[]> {
        return this.repository.findByOwner(ownerType, ownerId);
    }

}
