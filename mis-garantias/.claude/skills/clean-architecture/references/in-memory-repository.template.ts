// Implementación en memoria del contrato __Entity__Repository: guarda y consulta __entity__ en un Map indexado por id.
// Permite ejecutar y probar la aplicación sin una base de datos; sin ella, el dominio no tendría dónde persistir los datos.

import { ConflictError } from "../../../shared/domain/errors/domain.errors.ts";
import type { __Entity__ } from "../../domain/entities/__entity__.entity.ts";
import type { __Entity__Repository } from "../../domain/repositories/__entity__.repository.ts";

export class InMemory__Entity__Repository implements __Entity__Repository {

    // La clave del Map es el campo por el que se identifica la entidad (aquí, id).
    private readonly __context__ = new Map<string, __Entity__>();

    async save(__entity__: __Entity__): Promise<void> {
        if (this.__context__.has(__entity__.id)) {
            throw new ConflictError('El __entity__ ya está registrado');
        }

        this.__context__.set(__entity__.id, __entity__);
    }

    async findById(id: string): Promise<__Entity__ | undefined> {
        return this.__context__.get(id);
    }

    async findAll(): Promise<__Entity__[]> {
        return [...this.__context__.values()];
    }

}
