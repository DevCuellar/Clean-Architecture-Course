// Caso de uso: borra una categoría. Antes de eliminarla comprueba que existe y que no es una categoría del
// sistema (isSystem), que forma parte de la semilla inicial y no debe borrarse. Esa regla vive aquí, en la
// capa de aplicación, para no filtrarla a la infraestructura ni repetirla en cada adaptador.

import { ConflictError, NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { CategoryRepository } from "../../domain/repositories/category.repository.ts";

export class DeleteCategoryUseCase {

    private readonly repository: CategoryRepository;

    constructor({ repository }: { repository: CategoryRepository }) {
        this.repository = repository;
    }

    async execute(id: string): Promise<void> {
        const category = await this.repository.findById(id);

        if (!category) {
            throw new NotFoundError('Categoría no encontrada');
        }

        if (category.isSystem === true) {
            throw new ConflictError('No se puede eliminar una categoría del sistema');
        }

        await this.repository.delete(id);
    }

}
