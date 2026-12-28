// Entidad del dominio Warranty: la cobertura de garantía de un producto. Un producto puede tener varias
// (fabricante + extendida). Calcula su fecha de fin (startDate + durationMonths) y deriva su estado
// (vigente / por vencer / vencida) sin persistirlo. Centraliza aquí sus reglas para mantenerlas válidas.

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";
import { addMonths, assertIsoDate, compareIsoDate, daysBetween, type IsoDate } from "../../../shared/domain/value-objects/iso-date.ts";

const warrantyTypes = ['manufacturer', 'store', 'extended'] as const;
export type WarrantyType = typeof warrantyTypes[number];

// Estado derivado: nunca se guarda, se calcula a partir de la fecha actual y el umbral de "por vencer".
const warrantyStatuses = ['active', 'expiring', 'expired'] as const;
export type WarrantyStatus = typeof warrantyStatuses[number];

const MIN_DURATION_MONTHS = 1;
const MAX_DURATION_MONTHS = 240;

export interface CreateWarrantyData {
    productId: string;
    type: WarrantyType;
    provider: string;
    startDate: IsoDate;
    durationMonths: number;
    // Fecha de compra del producto: solo para validar que startDate no sea anterior. No se almacena.
    productPurchaseDate: IsoDate;
    policyNumber?: string;
    coverage?: string;
    contactPhone?: string;
    contactEmail?: string;
    isArchived?: boolean;
}

export class Warranty {

    readonly id: string;
    readonly productId: string;
    readonly type: WarrantyType;
    readonly provider: string;
    readonly startDate: IsoDate;
    readonly durationMonths: number;
    readonly endDate: IsoDate;          // calculado: startDate + durationMonths
    readonly policyNumber?: string;
    readonly coverage?: string;
    readonly contactPhone?: string;
    readonly contactEmail?: string;
    readonly isArchived: boolean;
    readonly createdAt: IsoDate;
    readonly updatedAt: IsoDate;

    private constructor(id: string, data: WarrantyFields, timestamps: { createdAt: IsoDate; updatedAt: IsoDate }) {
        this.id = id;
        this.productId = data.productId;
        this.type = data.type;
        this.provider = data.provider;
        this.startDate = data.startDate;
        this.durationMonths = data.durationMonths;
        this.endDate = data.endDate;
        this.policyNumber = data.policyNumber;
        this.coverage = data.coverage;
        this.contactPhone = data.contactPhone;
        this.contactEmail = data.contactEmail;
        this.isArchived = data.isArchived;
        this.createdAt = timestamps.createdAt;
        this.updatedAt = timestamps.updatedAt;

        Object.freeze(this);
    }

    static create(input: CreateWarrantyData, id: string, now: IsoDate): Warranty {
        const cleanProductId = input.productId?.trim() ?? '';
        const cleanProvider = input.provider?.trim() ?? '';
        const startDate = assertIsoDate(input.startDate, 'La fecha de inicio');
        const purchaseDate = assertIsoDate(input.productPurchaseDate, 'La fecha de compra del producto');
        const timestamp = assertIsoDate(now, 'La fecha de creación');

        if (!id) throw new ValidationError('El id es obligatorio');
        if (!cleanProductId) throw new ValidationError('El producto es obligatorio');
        if (!(warrantyTypes as readonly string[]).includes(input.type)) {
            throw new ValidationError(`El tipo de garantía ${input.type} no es válido`);
        }
        if (!cleanProvider) throw new ValidationError('El proveedor es obligatorio');
        if (!Number.isInteger(input.durationMonths) || input.durationMonths < MIN_DURATION_MONTHS || input.durationMonths > MAX_DURATION_MONTHS) {
            throw new ValidationError(`La duración debe ser un entero entre ${MIN_DURATION_MONTHS} y ${MAX_DURATION_MONTHS} meses`);
        }
        if (compareIsoDate(startDate, purchaseDate) < 0) {
            throw new ValidationError('La fecha de inicio no puede ser anterior a la fecha de compra del producto');
        }

        const isArchived = input.isArchived ?? false;
        if (typeof isArchived !== 'boolean') throw new ValidationError('El indicador isArchived debe ser booleano');

        const fields: WarrantyFields = {
            productId: cleanProductId,
            type: input.type,
            provider: cleanProvider,
            startDate,
            durationMonths: input.durationMonths,
            endDate: addMonths(startDate, input.durationMonths),
            isArchived,
            policyNumber: normalizeOptional(input.policyNumber),
            coverage: normalizeOptional(input.coverage),
            contactPhone: normalizeOptional(input.contactPhone),
            contactEmail: normalizeOptional(input.contactEmail),
        };

        return new Warranty(id, fields, { createdAt: timestamp, updatedAt: timestamp });
    }

    // Reconstituye una Warranty a partir de datos ya validados que vienen de la base de datos. No revalida ni
    // recalcula endDate: restaura los campos tal cual se guardaron (endDate incluido) y las marcas de tiempo
    // reales. create() es para altas nuevas; fromPersistence es el puerto que usa el mapper al leer una fila.
    static fromPersistence(data: PersistedWarrantyData): Warranty {
        return new Warranty(data.id, {
            productId: data.productId,
            type: data.type,
            provider: data.provider,
            startDate: data.startDate,
            durationMonths: data.durationMonths,
            endDate: data.endDate,
            isArchived: data.isArchived,
            policyNumber: data.policyNumber,
            coverage: data.coverage,
            contactPhone: data.contactPhone,
            contactEmail: data.contactEmail,
        }, { createdAt: data.createdAt, updatedAt: data.updatedAt });
    }

    // Deriva el estado de la garantía en una fecha dada. thresholdDays define cuántos días antes del fin
    // se considera "por vencer" (viene de Settings.expiringThresholdDays).
    getStatus(today: IsoDate, thresholdDays: number): WarrantyStatus {
        if (compareIsoDate(today, this.endDate) > 0) return 'expired';
        return daysBetween(today, this.endDate) <= thresholdDays ? 'expiring' : 'active';
    }

    // Indica si la garantía ya venció en la fecha dada. Útil para la regla de apertura de reclamaciones.
    isExpired(today: IsoDate): boolean {
        return compareIsoDate(today, this.endDate) > 0;
    }
}

// Forma persistida de una Warranty: todos los campos tal como se almacenan, incluidos endDate y las marcas
// de tiempo. La construye el mapper al leer una fila y se la pasa a fromPersistence.
export interface PersistedWarrantyData {
    id: string;
    productId: string;
    type: WarrantyType;
    provider: string;
    startDate: IsoDate;
    durationMonths: number;
    endDate: IsoDate;
    isArchived: boolean;
    policyNumber?: string;
    coverage?: string;
    contactPhone?: string;
    contactEmail?: string;
    createdAt: IsoDate;
    updatedAt: IsoDate;
}

interface WarrantyFields {
    productId: string;
    type: WarrantyType;
    provider: string;
    startDate: IsoDate;
    durationMonths: number;
    endDate: IsoDate;
    isArchived: boolean;
    policyNumber?: string;
    coverage?: string;
    contactPhone?: string;
    contactEmail?: string;
}

// Convierte un string opcional en su versión recortada, o en undefined si está vacío.
function normalizeOptional(value?: string): string | undefined {
    const clean = value?.trim();
    return clean ? clean : undefined;
}
