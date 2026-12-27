// Adaptador de entrada: invoca el caso de uso que lista todos los pagos.
// Aísla el caso de uso del transporte HTTP; sin él, la ruta conocería directamente la aplicación.

import type { ListPaymentsUseCase } from "../../application/use-cases/list-payments.use-case.ts";

export class ListPaymentsController {

    private readonly listPaymentsUseCase: ListPaymentsUseCase;

    constructor(listPaymentsUseCase: ListPaymentsUseCase) {
        this.listPaymentsUseCase = listPaymentsUseCase;
    }

    async handle() {
        return this.listPaymentsUseCase.execute();
    }
}
