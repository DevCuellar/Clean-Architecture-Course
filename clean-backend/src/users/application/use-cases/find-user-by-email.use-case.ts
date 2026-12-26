
// Caso de uso de aplicación: coordina la creación del usuario, la comprobación de duplicados por email y el guardado.
// Hace reutilizable el registro sin conocer HTTP ni el almacenamiento concreto; sin él, esa secuencia se repartiría entre adaptadores.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import { User } from "../../domain/entities/user.entity.ts";
import type { UserRepository } from "../../domain/repositories/user.repository.ts";


export class FindUserByEmailUseCase {


    private readonly repository: UserRepository;

    constructor(repository: UserRepository) {
        this.repository = repository;
    }

    async execute(email:string): Promise<User> {

        const normalizedEmail = User.normalizeEmail(email);
        const user = await this.repository.findByEmail(normalizedEmail);

        if (!user) {
            throw new NotFoundError('Usuario no encontrado');
        }

        return user;
    }

}