// Implementación en memoria del contrato PaymentRepository: guarda y consulta pagos en un Map indexado por id.
// Permite ejecutar y probar la aplicación sin una base de datos; sin ella, el dominio no tendría dónde persistir los pagos.

import { ConflictError } from "../../../shared/domain/errors/domain.errors.ts";
import type { Payment } from "../../domain/entities/payment.entity.ts";
import type { PaymentRepository } from "../../domain/repositories/payment.repository.ts";



export class InMemoryPaymentRepository implements PaymentRepository {

    private readonly payments = new Map<string, Payment>();

    async save(payment: Payment): Promise<void> {
        if (this.payments.has(payment.id)) {
            throw new ConflictError('El pago ya está registrado');
        }

        this.payments.set(payment.id, payment);
    }

    async findById(id: string): Promise<Payment | undefined> {
        return this.payments.get(id);
    }

    async findAll(): Promise<Payment[]> {
        return [...this.payments.values()];
    }

}
