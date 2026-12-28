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

    // Reconstituye un Attachment a partir de datos ya validados que vienen de la base de datos. No revalida el
    // MIME ni el tamaño: restaura los campos tal cual se guardaron, con su createdAt real. create() es para
    // altas nuevas; fromPersistence es el puerto que usa el mapper al leer una fila.
    static fromPersistence(data: PersistedAttachmentData): Attachment {
        return new Attachment(data.id, {
            ownerType: data.ownerType,
            ownerId: data.ownerId,
            kind: data.kind,
            fileUri: data.fileUri,
            fileName: data.fileName,
            mimeType: data.mimeType,
            sizeBytes: data.sizeBytes,
        }, data.createdAt);
    }
}

// Forma persistida de un Attachment: todos los campos tal como se almacenan, incluido createdAt. La construye
// el mapper al leer una fila y se la pasa a fromPersistence.
export interface PersistedAttachmentData {
    id: string;
    ownerType: AttachmentOwner;
    ownerId: string;
    kind: AttachmentKind;
    fileUri: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: IsoDate;
}

// Solo se admiten imágenes o PDF.
function isAllowedMimeType(mimeType: string): boolean {
    return mimeType.startsWith('image/') || mimeType === 'application/pdf';
}
