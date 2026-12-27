// Adaptador de entrada: traduce el id recibido en la invocación del caso de uso de búsqueda de pago.
// Aísla el caso de uso del transporte HTTP; sin él, la ruta conocería directamente la aplicación.

import type { FindPaymentByIdUseCase } from "../../application/use-cases/find-payment-by-id.use-case.ts";

export class FindPaymentByIdController {

    private readonly findPaymentByIdUseCase: FindPaymentByIdUseCase;

    constructor(findPaymentByIdUseCase: FindPaymentByIdUseCase) {
        this.findPaymentByIdUseCase = findPaymentByIdUseCase;
    }

    async handle(id: string) {
        return this.findPaymentByIdUseCase.execute(id);
    }
}
