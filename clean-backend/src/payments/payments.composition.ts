// Composición del contexto de pagos: cablea repositorio → casos de uso →
// controladores → router. Es el único punto donde se instancian las implementaciones
// concretas de este contexto; sin él, ese cableado viviría mezclado en app.composition.

import type Database from "better-sqlite3";
import type { IdGenerator } from "../shared/domain/services/id-generator.ts";
import { SqlitePaymentRepository } from "./infraestructure/repositories/sqlite.payment-repository.ts";
import { CreatePaymentUseCase } from "./application/use-cases/create-payment.use-case.ts";
import { FindPaymentByIdUseCase } from "./application/use-cases/find-payment-by-id.use-case.ts";
import { ListPaymentsUseCase } from "./application/use-cases/list-payments.use-case.ts";
import { CreatePaymentController } from "./presentation/controllers/create-payment.controller.ts";
import { FindPaymentByIdController } from "./presentation/controllers/find-payment-by-id.controller.ts";
import { ListPaymentsController } from "./presentation/controllers/list-payments.controller.ts";
import { createPaymentsRouter } from "./presentation/routes/payment.routes.ts";


export function createPaymentsComposition(db: Database.Database, idGenerator: IdGenerator) {

    //! Repositorio
    const repository = new SqlitePaymentRepository(db);

    //! Casos de uso
    const createPaymentUseCase = new CreatePaymentUseCase(repository, idGenerator);
    const findPaymentByIdUseCase = new FindPaymentByIdUseCase(repository);
    const listPaymentsUseCase = new ListPaymentsUseCase(repository);

    //! Controladores
    const createPaymentController = new CreatePaymentController(createPaymentUseCase);
    const findPaymentByIdController = new FindPaymentByIdController(findPaymentByIdUseCase);
    const listPaymentsController = new ListPaymentsController(listPaymentsUseCase);

    //! Router del contexto
    const router = createPaymentsRouter(createPaymentController, findPaymentByIdController, listPaymentsController);

    return { router };
}
