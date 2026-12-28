// Caso de uso: crea una categoría nueva. Coordina la generación del id y de la fecha actual, delega la
// validación en la entidad Category y la persiste. Reúne esa secuencia en un único sitio, independiente de
// HTTP y del almacenamiento concreto; sin él, cada adaptador la repetiría.

import { Category, type CreateCategoryData } from "../../domain/entities/category.entity.ts";
import type { CategoryRepository } from "../../domain/repositories/category.repository.ts";
import type { IdGenerator } from "../../../shared/domain/services/id-generator.ts";
import type { Clock } from "../../../shared/domain/services/clock.ts";

export class CreateCategoryUseCase {

    // Dependencias tipadas con la INTERFAZ del dominio, nunca con una implementación concreta.
    private readonly repository: CategoryRepository;
    private readonly idGenerator: IdGenerator;
    private readonly clock: Clock;

    constructor({ repository, idGenerator, clock }: {
        repository: CategoryRepository;
        idGenerator: IdGenerator;
        clock: Clock;
    }) {
        this.repository = repository;
        this.idGenerator = idGenerator;
        this.clock = clock;
    }

    async execute(input: CreateCategoryData): Promise<Category> {
        const category = Category.create(input, this.idGenerator.generate(), this.clock.today());

        await this.repository.save(category);
        return category;
    }

}
