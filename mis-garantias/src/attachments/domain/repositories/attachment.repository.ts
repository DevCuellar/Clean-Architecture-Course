// Contrato del repositorio de Attachment: puerto de salida para persistir y recuperar adjuntos. Como el
// adjunto se asocia de forma polimórfica (producto, garantía o reclamación), la consulta principal es por
// dueño: tipo + id. El dominio lo define; la infraestructura lo implementa.

import type { AttachmentOwner, Attachment } from "../entities/attachment.entity.ts";

export interface AttachmentRepository {
    // Inserta un adjunto nuevo o actualiza el existente según su id.
    save(attachment: Attachment): Promise<void>;

    // Devuelve el adjunto con ese id, o null si no existe.
    findById(id: string): Promise<Attachment | null>;

    // Adjuntos de un dueño concreto (producto, garantía o reclamación).
    findByOwner(ownerType: AttachmentOwner, ownerId: string): Promise<Attachment[]>;

    // Elimina el adjunto con ese id.
    delete(id: string): Promise<void>;
}
