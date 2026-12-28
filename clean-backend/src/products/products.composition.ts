// Composición del contexto de productos: cablea repositorio → casos de uso →
// controladores → router. Es el único punto donde se instancian las implementaciones
// concretas de este contexto; sin él, ese cableado viviría mezclado en app.composition.

import type Database from "better-sqlite3";
import type { IdGenerator } from "../shared/domain/services/id-generator.ts";
import { SqliteProductRepository } from "./infraestructure/repositories/sqlite.product-repository.ts";
import { CreateProductUseCase } from "./application/use-cases/create-product.use-case.ts";
import { FindProductByIdUseCase } from "./application/use-cases/find-product-by-id.use-case.ts";
import { ListProductsUseCase } from "./application/use-cases/list-products.use-case.ts";
import { CreateProductController } from "./presentation/controllers/create-product.controller.ts";
import { FindProductByIdController } from "./presentation/controllers/find-product-by-id.controller.ts";
import { ListProductsController } from "./presentation/controllers/list-products.controller.ts";
import { createProductsRouter } from "./presentation/routes/product.routes.ts";


export function createProductsComposition(db: Database.Database, idGenerator: IdGenerator) {

    //! Repositorio
    const repository = new SqliteProductRepository(db);

    //! Casos de uso
    const createProductUseCase = new CreateProductUseCase(repository, idGenerator);
    const findProductByIdUseCase = new FindProductByIdUseCase(repository);
    const listProductsUseCase = new ListProductsUseCase(repository);

    //! Controladores
    const createProductController = new CreateProductController(createProductUseCase);
    const findProductByIdController = new FindProductByIdController(findProductByIdUseCase);
    const listProductsController = new ListProductsController(listProductsUseCase);

    //! Router del contexto
    const router = createProductsRouter(createProductController, findProductByIdController, listProductsController);

    return { router };
}
