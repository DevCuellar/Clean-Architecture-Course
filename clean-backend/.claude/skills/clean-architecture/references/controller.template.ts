// Adaptador de entrada: traduce el cuerpo ya validado en la invocación del caso de uso de __action__.
// Aísla el caso de uso del transporte HTTP; sin él, la ruta conocería directamente la aplicación.

import type { Create__Entity__UseCase } from "../../application/use-cases/__action__.use-case.ts";
import type { Create__Entity__Input } from "../schemas/__action__.schema.ts";

export class Create__Entity__Controller {

    private readonly create__Entity__UseCase: Create__Entity__UseCase;

    constructor(create__Entity__UseCase: Create__Entity__UseCase) {
        this.create__Entity__UseCase = create__Entity__UseCase;
    }

    async handle(input: Create__Entity__Input) {
        // Solo mapeo y delegación; nada de lógica de negocio.
        return this.create__Entity__UseCase.execute(
            {
                reference: input.reference,
                amount: input.amount,
            }
        );
    }
}
