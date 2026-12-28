// Entidad del dominio Claim: una reclamación de garantía. Solo puede abrirse si la garantía sigue vigente
// en la fecha de apertura, y si se marca resuelta o rechazada exige una fecha de resolución.
// Centraliza aquí esas reglas para que no se registren reclamaciones en estados imposibles.

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";
import { assertIsoDate, compareIsoDate, type IsoDate } from "../../../shared/domain/value-objects/iso-date.ts";

const claimStatuses = ['open', 'in_progress', 'resolved', 'rejected'] as const;
export type ClaimStatus = typeof claimStatuses[number];

const statusesRequiringResolution: readonly ClaimStatus[] = ['resolved', 'rejected'];

export interface CreateClaimData {
    warrantyId: string;
    issue: string;
    openedAt: IsoDate;
    // Fecha de fin de la garantía asociada: para comprobar que esté vigente al abrir. No se almacena.
    warrantyEndDate: IsoDate;
    status?: ClaimStatus;
    ticketNumber?: string;
    resolvedAt?: IsoDate;
    resolution?: string;
}

export class Claim {

    readonly id: string;
    readonly warrantyId: string;
    readonly issue: string;
    readonly status: ClaimStatus;
    readonly ticketNumber?: string;
    readonly openedAt: IsoDate;
    readonly resolvedAt?: IsoDate;
    readonly resolution?: string;
    readonly updatedAt: IsoDate;

    private constructor(id: string, data: ClaimFields, updatedAt: IsoDate) {
        this.id = id;
        this.warrantyId = data.warrantyId;
        this.issue = data.issue;
        this.status = data.status;
        this.ticketNumber = data.ticketNumber;
        this.openedAt = data.openedAt;
        this.resolvedAt = data.resolvedAt;
        this.resolution = data.resolution;
        this.updatedAt = updatedAt;

        Object.freeze(this);
    }

    static create(input: CreateClaimData, id: string, now: IsoDate): Claim {
        const { status = 'open' } = input;
        const cleanWarrantyId = input.warrantyId?.trim() ?? '';
        const cleanIssue = input.issue?.trim() ?? '';
        const openedAt = assertIsoDate(input.openedAt, 'La fecha de apertura');
        const warrantyEndDate = assertIsoDate(input.warrantyEndDate, 'La fecha de fin de la garantía');
        const updatedAt = assertIsoDate(now, 'La fecha de actualización');

        if (!id) throw new ValidationError('El id es obligatorio');
        if (!cleanWarrantyId) throw new ValidationError('La garantía es obligatoria');
        if (!cleanIssue) throw new ValidationError('La descripción del problema es obligatoria');
        if (!(claimStatuses as readonly string[]).includes(status)) {
            throw new ValidationError(`El estado ${status} no es válido`);
        }

        // Regla: solo se puede abrir una reclamación si la garantía estaba vigente en la fecha de apertura.
        if (compareIsoDate(openedAt, warrantyEndDate) > 0) {
            throw new ValidationError('No se puede abrir una reclamación de una garantía vencida');
        }

        const resolvedAt = input.resolvedAt === undefined ? undefined : assertIsoDate(input.resolvedAt, 'La fecha de resolución');

        // Regla: los estados resuelto y rechazado exigen una fecha de resolución.
        if (statusesRequiringResolution.includes(status) && resolvedAt === undefined) {
            throw new ValidationError('Una reclamación resuelta o rechazada requiere una fecha de resolución');
        }
        if (resolvedAt !== undefined && compareIsoDate(resolvedAt, openedAt) < 0) {
            throw new ValidationError('La fecha de resolución no puede ser anterior a la de apertura');
        }

        const fields: ClaimFields = {
            warrantyId: cleanWarrantyId,
            issue: cleanIssue,
            status,
            openedAt,
            resolvedAt,
            ticketNumber: normalizeOptional(input.ticketNumber),
            resolution: normalizeOptional(input.resolution),
        };

        return new Claim(id, fields, updatedAt);
    }

    // Reconstituye un Claim a partir de datos ya validados que vienen de la base de datos. No revalida la
    // vigencia de la garantía ni el estado: restaura los campos tal cual se guardaron, con su updatedAt real.
    // create() es para altas nuevas; fromPersistence es el puerto que usa el mapper al leer una fila.
    static fromPersistence(data: PersistedClaimData): Claim {
        return new Claim(data.id, {
            warrantyId: data.warrantyId,
            issue: data.issue,
            status: data.status,
            openedAt: data.openedAt,
            resolvedAt: data.resolvedAt,
            ticketNumber: data.ticketNumber,
            resolution: data.resolution,
        }, data.updatedAt);
    }
}

// Forma persistida de un Claim: todos los campos tal como se almacenan, incluido updatedAt. La construye el
// mapper al leer una fila y se la pasa a fromPersistence.
export interface PersistedClaimData {
    id: string;
    warrantyId: string;
    issue: string;
    status: ClaimStatus;
    openedAt: IsoDate;
    resolvedAt?: IsoDate;
    ticketNumber?: string;
    resolution?: string;
    updatedAt: IsoDate;
}

interface ClaimFields {
    warrantyId: string;
    issue: string;
    status: ClaimStatus;
    openedAt: IsoDate;
    resolvedAt?: IsoDate;
    ticketNumber?: string;
    resolution?: string;
}

// Convierte un string opcional en su versión recortada, o en undefined si está vacío.
function normalizeOptional(value?: string): string | undefined {
    const clean = value?.trim();
    return clean ? clean : undefined;
}
