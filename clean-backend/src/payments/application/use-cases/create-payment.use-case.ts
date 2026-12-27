// Caso de uso de aplicación: coordina la creación del pago (generación de id, validación de la entidad y guardado).
// Hace reutilizable la creación sin conocer HTTP ni el almacenamiento concreto; sin él, esa secuencia se repartiría entre adaptadores.

import { Payment, type CreatePaymentData } from "../../domain/entities/payment.entity.ts";
import type { PaymentRepository } from "../../domain/repositories/payment.repository.ts";
import type { IdGenerator } from "../../../shared/domain/services/id-generator.ts";


export class CreatePaymentUseCase {


    private readonly repository: PaymentRepository;
    private readonly idGenerator: IdGenerator;

    constructor(repository: PaymentRepository, idGenerator: IdGenerator) {
        this.repository = repository;
        this.idGenerator = idGenerator;
    }

    async execute(input: CreatePaymentData): Promise<Payment> {

        const payment = Payment.create(input, this.idGenerator.generate());

        await this.repository.save(payment);
        return payment;
    }

}
