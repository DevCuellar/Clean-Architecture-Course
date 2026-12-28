// Mapper de Attachment: traduce entre la fila de la tabla `attachments` y la entidad. El adjunto se asocia de
// forma polimórfica (owner_type + owner_id), ambos columnas de texto. toDomain reconstituye vía fromPersistence
// (sin revalidar MIME ni tamaño) y toRow prepara la fila para persistir.

import { Attachment, type AttachmentKind, type AttachmentOwner } from "../../domain/entities/attachment.entity.ts";

export interface AttachmentRow {
    id: string;
    owner_type: string;
    owner_id: string;
    kind: string;
    file_uri: string;
    file_name: string;
    mime_type: string;
    size_bytes: number;
    created_at: string;
}

export function toDomain(row: AttachmentRow): Attachment {
    return Attachment.fromPersistence({
        id: row.id,
        ownerType: row.owner_type as AttachmentOwner,
        ownerId: row.owner_id,
        kind: row.kind as AttachmentKind,
        fileUri: row.file_uri,
        fileName: row.file_name,
        mimeType: row.mime_type,
        sizeBytes: row.size_bytes,
        createdAt: row.created_at,
    });
}

export function toRow(attachment: Attachment): AttachmentRow {
    return {
        id: attachment.id,
        owner_type: attachment.ownerType,
        owner_id: attachment.ownerId,
        kind: attachment.kind,
        file_uri: attachment.fileUri,
        file_name: attachment.fileName,
        mime_type: attachment.mimeType,
        size_bytes: attachment.sizeBytes,
        created_at: attachment.createdAt,
    };
}
