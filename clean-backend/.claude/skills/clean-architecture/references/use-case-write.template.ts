// Caso de uso de aplicación: coordina la creación del __entity__ (generación de id, validación de la entidad y guardado).
// Hace reutilizable la creación sin conocer HTTP ni el almacenamiento concreto; sin él, esa secuencia se repartiría entre adaptadores.

import { __Entity__, type Create__Entity__Data } from "../../domain/entities/__entity__.entity.ts";
import type { __Entity__Repository } from "../../domain/repositories/__entity__.repository.ts";
import type { IdGenerator } from "../../../shared/domain/services/id-generator.ts";

export class Create__Entity__UseCase {

    // Dependencias tipadas con la INTERFAZ del dominio, nunca con una implementación concreta.
    private readonly repository: __Entity__Repository;
    private readonly idGenerator: IdGenerator;

    constructor(repository: __Entity__Repository, idGenerator: IdGenerator) {
        this.repository = repository;
        this.idGenerator = idGenerator;
    }

    async execute(input: Create__Entity__Data): Promise<__Entity__> {

        const __entity__ = __Entity__.create(input, this.idGenerator.generate());

        // Si el feature exige unicidad por algún campo, comprueba duplicados aquí y lanza ConflictError.

        await this.repository.save(__entity__);
        return __entity__;
    }

}
