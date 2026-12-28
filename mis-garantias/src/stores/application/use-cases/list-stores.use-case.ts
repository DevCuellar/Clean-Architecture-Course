// Caso de uso: devuelve todas las tiendas registradas. Reúne esa lectura en un único lugar, sin conocer
// HTTP ni el almacenamiento concreto, para que la pantalla de listado no hable directamente con el repositorio.

import type { Store } from "../../domain/entities/store.entity.ts";
import type { StoreRepository } from "../../domain/repositories/store.repository.ts";

export class ListStoresUseCase {

    private readonly repository: StoreRepository;

    constructor({ repository }: { repository: StoreRepository }) {
        this.repository = repository;
    }

    async execute(): Promise<Store[]> {
        return this.repository.findAll();
    }

}
