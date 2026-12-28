// Caso de uso: devuelve todas las categorías registradas. Reúne esa lectura en un único lugar, sin conocer
// HTTP ni el almacenamiento concreto, para que la pantalla de listado no hable directamente con el repositorio.

import type { Category } from "../../domain/entities/category.entity.ts";
import type { CategoryRepository } from "../../domain/repositories/category.repository.ts";

export class ListCategoriesUseCase {

    private readonly repository: CategoryRepository;

    constructor({ repository }: { repository: CategoryRepository }) {
        this.repository = repository;
    }

    async execute(): Promise<Category[]> {
        return this.repository.findAll();
    }

}
