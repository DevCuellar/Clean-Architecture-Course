// Caso de uso: crea una tienda nueva. Coordina la generación del id y de la fecha actual, delega la
// validación en la entidad Store y la persiste. Reúne esa secuencia en un único sitio, independiente de
// HTTP y del almacenamiento concreto; sin él, cada adaptador la repetiría.

import { Store, type CreateStoreData } from "../../domain/entities/store.entity.ts";
import type { StoreRepository } from "../../domain/repositories/store.repository.ts";
import type { IdGenerator } from "../../../shared/domain/services/id-generator.ts";
import type { Clock } from "../../../shared/domain/services/clock.ts";

export class CreateStoreUseCase {

    // Dependencias tipadas con la INTERFAZ del dominio, nunca con una implementación concreta.
    private readonly repository: StoreRepository;
    private readonly idGenerator: IdGenerator;
    private readonly clock: Clock;

    constructor({ repository, idGenerator, clock }: {
        repository: StoreRepository;
        idGenerator: IdGenerator;
        clock: Clock;
    }) {
        this.repository = repository;
        this.idGenerator = idGenerator;
        this.clock = clock;
    }

    async execute(input: CreateStoreData): Promise<Store> {
        const store = Store.create(input, this.idGenerator.generate(), this.clock.today());

        await this.repository.save(store);
        return store;
    }

}
