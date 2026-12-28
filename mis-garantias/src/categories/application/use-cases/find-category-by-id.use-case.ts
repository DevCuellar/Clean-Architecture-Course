// Caso de uso: recupera una categoría por su id y señala con NotFoundError cuando no existe. Reúne esa
// lectura y la comprobación de existencia en un solo lugar, sin conocer HTTP ni el almacenamiento concreto;
// sin él, cada adaptador repetiría la misma verificación.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { Category } from "../../domain/entities/category.entity.ts";
import type { CategoryRepository } from "../../domain/repositories/category.repository.ts";

export class FindCategoryByIdUseCase {

    private readonly repository: CategoryRepository;

    constructor({ repository }: { repository: CategoryRepository }) {
        this.repository = repository;
    }

    async execute(id: string): Promise<Category> {
        const category = await this.repository.findById(id);

        if (!category) {
            throw new NotFoundError('Categoría no encontrada');
        }

        return category;
    }

}
