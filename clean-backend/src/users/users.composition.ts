// Composición del contexto de usuarios: cablea repositorio → casos de uso →
// controladores → router. Es el único punto donde se instancian las implementaciones
// concretas de este contexto; sin él, ese cableado viviría mezclado en app.composition.

import type Database from "better-sqlite3";
import type { IdGenerator } from "../shared/domain/services/id-generator.ts";
import { SqliteUserRepository } from "./infraestructure/repositories/sqlite.user-repository.ts";
import { RegisterUserUseCase } from "./application/use-cases/register-user.use-case.ts";
import { FindUserByEmailUseCase } from "./application/use-cases/find-user-by-email.use-case.ts";
import { RegisterUserController } from "./presentation/controllers/register-user.controller.ts";
import { FindUserByEmailController } from "./presentation/controllers/find-user-by-email.controller.ts";
import { createUsersRouter } from "./presentation/routes/user.routes.ts";


export function createUsersComposition(db: Database.Database, idGenerator: IdGenerator) {

    //! Repositorio
    const repository = new SqliteUserRepository(db);

    //! Casos de uso
    const registerUserUseCase = new RegisterUserUseCase(repository, idGenerator);
    const findUserByEmailUseCase = new FindUserByEmailUseCase(repository);

    //! Controladores
    const registerUserController = new RegisterUserController(registerUserUseCase);
    const findUserByEmailController = new FindUserByEmailController(findUserByEmailUseCase);

    //! Router del contexto
    const router = createUsersRouter(registerUserController, findUserByEmailController);

    return { router };
}
