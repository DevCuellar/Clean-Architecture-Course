// Adaptador de entrada: traduce el cuerpo ya validado en la invocación del caso de uso de creación de pagos.
// Aísla el caso de uso del transporte HTTP; sin él, la ruta conocería directamente la aplicación.

import type { CreatePaymentUseCase } from "../../application/use-cases/create-payment.use-case.ts";
import type { CreatePaymentInput } from "../schemas/create-payment.schema.ts";

export class CreatePaymentController {

    private readonly createPaymentUseCase: CreatePaymentUseCase;

    constructor(createPaymentUseCase: CreatePaymentUseCase) {
        this.createPaymentUseCase = createPaymentUseCase;
    }

    async handle(input: CreatePaymentInput) {
        return this.createPaymentUseCase.execute(
            {
                reference: input.reference,
                amount: input.amount,
                customerId: input.customerId,
            }
        );
    }
}
