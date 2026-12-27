// Entidad del dominio Payment: reúne los datos y las reglas que mantienen válido e inmutable cada pago.
// Centraliza esas garantías; sin ella, cada consumidor tendría que repetirlas y podrían circular pagos inválidos.

// El constructor privado dirige la creación a create() en TypeScript.
// readonly protege en TypeScript; Object.freeze impide cambios en ejecución.

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";

const paymentStatuses = ['pending', 'completed', 'failed'] as const;
export type PaymentStatus = typeof paymentStatuses[number];

export interface CreatePaymentData {
    reference: string;
    amount: number;
    customerId: string;
    status?: PaymentStatus;
}

export class Payment {

    readonly id: string;
    readonly reference: string;
    readonly amount: number;
    readonly status: PaymentStatus;
    readonly createdAt: Date;
    readonly updatedAt: Date;
    readonly customerId: string;

    private constructor(id: string, payment: Required<CreatePaymentData>) {
        const { reference, amount, customerId, status } = payment;
        const now = new Date();

        this.id = id;
        this.reference = reference;
        this.amount = amount;
        this.status = status;
        this.customerId = customerId;
        this.createdAt = now;
        this.updatedAt = now;

        Object.freeze(this);
    }

    static create(input: CreatePaymentData, id: string): Payment {
        const { reference, amount, customerId, status = 'pending' } = input;

        const cleanReference = reference.trim();
        const cleanCustomerId = customerId.trim();

        if (!id) throw new ValidationError('El id es obligatorio');
        if (!cleanReference) throw new ValidationError('La referencia es obligatoria');
        if (!cleanCustomerId) throw new ValidationError('El cliente es obligatorio');
        if (!Number.isFinite(amount) || amount <= 0) throw new ValidationError('El importe debe ser un número mayor que cero');
        if (!paymentStatuses.includes(status)) throw new ValidationError(`El estado ${status} no es válido`);

        return new Payment(id, { reference: cleanReference, amount, customerId: cleanCustomerId, status });
    }
}
