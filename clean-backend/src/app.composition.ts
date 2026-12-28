import { Router } from "express";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";
import { createExpressApp } from "./server/presentation/config/express.config.ts";
import { createPublicRouter } from "./server/presentation/routes/public.routes.ts";
import { CryptoIdGenerator } from "./shared/infraestructure/services/crypto.id-generator.ts";
import { createUsersComposition } from "./users/users.composition.ts";
import { createPaymentsComposition } from "./payments/payments.composition.ts";
import { createProductsComposition } from "./products/products.composition.ts";



export function createApp() {

    //! Base de datos
    const databasePath = process.env.DATABASE_PATH ?? "data/clean-database.db";
    mkdirSync(dirname(databasePath), { recursive: true });
    const db = new Database(databasePath);
    db.pragma('journal_mode = WAL');

    //! Servicios compartidos
    const idGenerator = new CryptoIdGenerator();

    //! Composición por contexto
    const { router: usersRouter } = createUsersComposition(db, idGenerator);
    const { router: paymentsRouter } = createPaymentsComposition(db, idGenerator);
    const { router: productsRouter } = createProductsComposition(db, idGenerator);

    //! Rutas de la app
    const router = Router();
    router.use('/', createPublicRouter());
    router.use('/users', usersRouter);
    router.use('/payments', paymentsRouter);
    router.use('/products', productsRouter);


    return createExpressApp(router); //

}
