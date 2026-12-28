// Caso de uso de aplicación: recupera un __entity__ por su id y señala cuando no existe.
// Reúne esa lectura en un único lugar sin conocer HTTP ni el almacenamiento concreto; sin él, cada adaptador repetiría la comprobación.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { __Entity__ } from "../../domain/entities/__entity__.entity.ts";
import type { __Entity__Repository } from "../../domain/repositories/__entity__.repository.ts";

export class Find__Entity__ByIdUseCase {

    private readonly repository: __Entity__Repository;

    constructor(repository: __Entity__Repository) {
        this.repository = repository;
    }

    async execute(id: string): Promise<__Entity__> {

        const __entity__ = await this.repository.findById(id);

        if (!__entity__) {
            throw new NotFoundError('__Entity__ no encontrado');
        }

        return __entity__;
    }

}

// ---------------------------------------------------------------------------
// Variante de listado (archivo aparte: list-__context__.use-case.ts).
// Caso de uso de aplicación: devuelve todos los __entity__ registrados.
// Reúne esa lectura en un único lugar sin conocer HTTP ni el almacenamiento concreto.
//
// import type { __Entity__ } from "../../domain/entities/__entity__.entity.ts";
// import type { __Entity__Repository } from "../../domain/repositories/__entity__.repository.ts";
//
// export class List__Context__UseCase {
//
//     private readonly repository: __Entity__Repository;
//
//     constructor(repository: __Entity__Repository) {
//         this.repository = repository;
//     }
//
//     async execute(): Promise<__Entity__[]> {
//         return this.repository.findAll();
//     }
//
// }
