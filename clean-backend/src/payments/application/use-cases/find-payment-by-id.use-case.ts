// Caso de uso de aplicación: recupera un pago por su id y señala cuando no existe.
// Reúne esa lectura en un único lugar sin conocer HTTP ni el almacenamiento concreto; sin él, cada adaptador repetiría la comprobación.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { Payment } from "../../domain/entities/payment.entity.ts";
import type { PaymentRepository } from "../../domain/repositories/payment.repository.ts";


export class FindPaymentByIdUseCase {


    private readonly repository: PaymentRepository;

    constructor(repository: PaymentRepository) {
        this.repository = repository;
    }

    async execute(id: string): Promise<Payment> {

        const payment = await this.repository.findById(id);

        if (!payment) {
            throw new NotFoundError('Pago no encontrado');
        }

        return payment;
    }

}
