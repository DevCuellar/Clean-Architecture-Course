// Adaptador de entrada: traduce el id recibido en la invocación del caso de uso de búsqueda de producto.
// Aísla el caso de uso del transporte HTTP; sin él, la ruta conocería directamente la aplicación.

import type { FindProductByIdUseCase } from "../../application/use-cases/find-product-by-id.use-case.ts";

export class FindProductByIdController {

    private readonly findProductByIdUseCase: FindProductByIdUseCase;

    constructor(findProductByIdUseCase: FindProductByIdUseCase) {
        this.findProductByIdUseCase = findProductByIdUseCase;
    }

    async handle(id: string) {
        return this.findProductByIdUseCase.execute(id);
    }
}
