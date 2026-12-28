// Entidad del dominio Reminder: un aviso programado antes de que venza una garantía. Calcula su momento
// de disparo (fin de la garantía − offsetDays) y guarda el id del NotificationScheduler para poder
// cancelarlo o reprogramarlo. Centraliza aquí la validación del desfase y del estado.

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";
import { assertIsoDate, subtractDays, type IsoDate } from "../../../shared/domain/value-objects/iso-date.ts";

const reminderStatuses = ['scheduled', 'sent', 'cancelled'] as const;
export type ReminderStatus = typeof reminderStatuses[number];

export interface CreateReminderData {
    warrantyId: string;
    offsetDays: number;
    // Fecha de fin de la garantía asociada: base para calcular fireAt. No se almacena en el recordatorio.
    warrantyEndDate: IsoDate;
    status?: ReminderStatus;
    notificationId?: string;
}

export class Reminder {

    readonly id: string;
    readonly warrantyId: string;
    readonly offsetDays: number;
    readonly fireAt: IsoDate;           // calculado: warranty.endDate - offsetDays
    readonly notificationId?: string;
    readonly status: ReminderStatus;
    readonly createdAt: IsoDate;

    private constructor(id: string, data: ReminderFields, createdAt: IsoDate) {
        this.id = id;
        this.warrantyId = data.warrantyId;
        this.offsetDays = data.offsetDays;
        this.fireAt = data.fireAt;
        this.notificationId = data.notificationId;
        this.status = data.status;
        this.createdAt = createdAt;

        Object.freeze(this);
    }

    static create(input: CreateReminderData, id: string, now: IsoDate): Reminder {
        const { status = 'scheduled' } = input;
        const cleanWarrantyId = input.warrantyId?.trim() ?? '';
        const endDate = assertIsoDate(input.warrantyEndDate, 'La fecha de fin de la garantía');
        const createdAt = assertIsoDate(now, 'La fecha de creación');

        if (!id) throw new ValidationError('El id es obligatorio');
        if (!cleanWarrantyId) throw new ValidationError('La garantía es obligatoria');
        if (!Number.isInteger(input.offsetDays) || input.offsetDays < 0) {
            throw new ValidationError('El desfase en días debe ser un entero mayor o igual que cero');
        }
        if (!(reminderStatuses as readonly string[]).includes(status)) {
            throw new ValidationError(`El estado ${status} no es válido`);
        }

        const fields: ReminderFields = {
            warrantyId: cleanWarrantyId,
            offsetDays: input.offsetDays,
            fireAt: subtractDays(endDate, input.offsetDays),
            status,
            notificationId: normalizeOptional(input.notificationId),
        };

        return new Reminder(id, fields, createdAt);
    }
}

interface ReminderFields {
    warrantyId: string;
    offsetDays: number;
    fireAt: IsoDate;
    status: ReminderStatus;
    notificationId?: string;
}

// Convierte un string opcional en su versión recortada, o en undefined si está vacío.
function normalizeOptional(value?: string): string | undefined {
    const clean = value?.trim();
    return clean ? clean : undefined;
}
