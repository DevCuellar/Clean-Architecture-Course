// Adaptador de entrada: invoca el caso de uso que lista todos los productos.
// Aísla el caso de uso del transporte HTTP; sin él, la ruta conocería directamente la aplicación.

import type { ListProductsUseCase } from "../../application/use-cases/list-products.use-case.ts";

export class ListProductsController {

    private readonly listProductsUseCase: ListProductsUseCase;

    constructor(listProductsUseCase: ListProductsUseCase) {
        this.listProductsUseCase = listProductsUseCase;
    }

    async handle() {
        return this.listProductsUseCase.execute();
    }
}
