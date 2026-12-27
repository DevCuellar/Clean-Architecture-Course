// Entidad del dominio __Entity__: reúne los datos y las reglas que mantienen válido e inmutable cada __entity__.
// Centraliza esas garantías; sin ella, cada consumidor tendría que repetirlas y podrían circular datos de negocio inválidos.

// El constructor privado dirige la creación a create() en TypeScript.
// readonly protege en TypeScript; Object.freeze impide cambios en ejecución.

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";

// Opcional: estados/valores cerrados como tupla `as const` (sustituye a un enum, prohibido por erasableSyntaxOnly).
const __entity__Statuses = ['pending', 'completed', 'failed'] as const;
export type __Entity__Status = typeof __entity__Statuses[number];

export interface Create__Entity__Data {
    // TODO: declara aquí los campos de entrada con su tipo.
    reference: string;
    amount: number;
    status?: __Entity__Status;
}

export class __Entity__ {

    // TODO: declara cada campo como readonly (sin parameter properties).
    readonly id: string;
    readonly reference: string;
    readonly amount: number;
    readonly status: __Entity__Status;
    readonly createdAt: Date;
    readonly updatedAt: Date;

    private constructor(id: string, __entity__: Required<Create__Entity__Data>) {
        const { reference, amount, status } = __entity__;
        const now = new Date();

        this.id = id;
        this.reference = reference;
        this.amount = amount;
        this.status = status;
        this.createdAt = now;
        this.updatedAt = now;

        Object.freeze(this);
    }

    static create(input: Create__Entity__Data, id: string): __Entity__ {
        const { reference, amount, status = 'pending' } = input;

        // Normaliza (trim/lowercase…) antes de validar.
        const cleanReference = reference.trim();

        // Valida; cada fallo lanza ValidationError con mensaje en español.
        if (!id) throw new ValidationError('El id es obligatorio');
        if (!cleanReference) throw new ValidationError('La referencia es obligatoria');
        if (!Number.isFinite(amount) || amount <= 0) throw new ValidationError('El importe debe ser un número mayor que cero');
        if (!__entity__Statuses.includes(status)) throw new ValidationError(`El estado ${status} no es válido`);

        return new __Entity__(id, { reference: cleanReference, amount, status });
    }
}
