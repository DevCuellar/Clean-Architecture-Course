// Contrato del dominio: define cómo guardar y consultar pagos sin elegir una tecnología de almacenamiento.
// Invierte la dependencia hacia una abstracción.
// Sin él, los casos de uso quedarían acoplados a un repositorio concreto.

import type { Payment } from "../entities/payment.entity.ts";

export interface PaymentRepository {
    save(payment: Payment): Promise<void>;
    findById(id: string): Promise<Payment | undefined>;
    findAll(): Promise<Payment[]>;
}
