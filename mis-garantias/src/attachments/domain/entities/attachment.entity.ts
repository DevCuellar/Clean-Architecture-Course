// Entidad del dominio Attachment: un archivo (ticket, factura, póliza, manual, foto…) asociado de forma
// polimórfica a un producto, garantía o reclamación. Impone el límite de tamaño (10 MB) y los tipos MIME
// permitidos (imágenes o PDF) para que no se registren adjuntos que la app no podría mostrar.

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";
import { assertIsoDate, type IsoDate } from "../../../shared/domain/value-objects/iso-date.ts";

const attachmentOwners = ['product', 'warranty', 'claim'] as const;
export type AttachmentOwner = typeof attachmentOwners[number];

const attachmentKinds = ['receipt', 'invoice', 'warranty_card', 'manual', 'photo', 'other'] as const;
export type AttachmentKind = typeof attachmentKinds[number];

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface CreateAttachmentData {
    ownerType: AttachmentOwner;
    ownerId: string;
    kind: AttachmentKind;
    fileUri: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
}

export class Attachment {

    readonly id: string;
    readonly ownerType: AttachmentOwner;
    readonly ownerId: string;
    readonly kind: AttachmentKind;
    readonly fileUri: string;
    readonly fileName: string;
    readonly mimeType: string;
    readonly sizeBytes: number;
    readonly createdAt: IsoDate;

    private constructor(id: string, data: CreateAttachmentData, createdAt: IsoDate) {
        this.id = id;
        this.ownerType = data.ownerType;
        this.ownerId = data.ownerId;
        this.kind = data.kind;
        this.fileUri = data.fileUri;
        this.fileName = data.fileName;
        this.mimeType = data.mimeType;
        this.sizeBytes = data.sizeBytes;
        this.createdAt = createdAt;

        Object.freeze(this);
    }

    static create(input: CreateAttachmentData, id: string, now: IsoDate): Attachment {
        const cleanOwnerId = input.ownerId?.trim() ?? '';
        const cleanFileUri = input.fileUri?.trim() ?? '';
        const cleanFileName = input.fileName?.trim() ?? '';
        const cleanMimeType = input.mimeType?.trim().toLowerCase() ?? '';
        const createdAt = assertIsoDate(now, 'La fecha de creación');

        if (!id) throw new ValidationError('El id es obligatorio');
        if (!(attachmentOwners as readonly string[]).includes(input.ownerType)) {
            throw new ValidationError(`El tipo de dueño ${input.ownerType} no es válido`);
        }
        if (!cleanOwnerId) throw new ValidationError('El dueño del adjunto es obligatorio');
        if (!(attachmentKinds as readonly string[]).includes(input.kind)) {
            throw new ValidationError(`El tipo de adjunto ${input.kind} no es válido`);
        }
        if (!cleanFileUri) throw new ValidationError('La ruta del archivo es obligatoria');
        if (!cleanFileName) throw new ValidationError('El nombre del archivo es obligatorio');
        if (!isAllowedMimeType(cleanMimeType)) {
            throw new ValidationError('El tipo de archivo debe ser una imagen (image/*) o un PDF (application/pdf)');
        }
        if (!Number.isInteger(input.sizeBytes) || input.sizeBytes <= 0) {
            throw new ValidationError('El tamaño del archivo debe ser un entero mayor que cero');
        }
        if (input.sizeBytes > MAX_SIZE_BYTES) {
            throw new ValidationError('El archivo no puede superar los 10 MB');
        }

        return new Attachment(id, {
            ownerType: input.ownerType,
            ownerId: cleanOwnerId,
            kind: input.kind,
            fileUri: cleanFileUri,
            fileName: cleanFileName,
            mimeType: cleanMimeType,
            sizeBytes: input.sizeBytes,
        }, createdAt);
    }
}

// Solo se admiten imágenes o PDF.
function isAllowedMimeType(mimeType: string): boolean {
    return mimeType.startsWith('image/') || mimeType === 'application/pdf';
}
