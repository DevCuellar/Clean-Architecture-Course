// Rutas HTTP del contexto __context__: conecta las peticiones con los controladores aplicando los middlewares de entrada.
// Recibe los controladores por parámetro (inyección de dependencias); sin ellas, no habría forma de exponer el feature por HTTP.

import { json, Router } from "express";
import { requireJson } from "../../../server/presentation/http/require-json.ts";
import { validateBody } from "../../../server/presentation/http/validate-body.ts";
import { Create__Entity__Schema } from "../schemas/__action__.schema.ts";
import { Create__Entity__Controller } from "../controllers/__action__.controller.ts";
import { Find__Entity__ByIdController } from "../controllers/find-__entity__-by-id.controller.ts";
import { List__Context__Controller } from "../controllers/list-__context__.controller.ts";

export function create__Context__Router(
    create__Entity__Controller: Create__Entity__Controller,
    find__Entity__ByIdController: Find__Entity__ByIdController,
    list__Context__Controller: List__Context__Controller
) {
    const router: Router = Router();

    router.post('/',
        requireJson,
        json({ limit: '64kb' }),
        validateBody(Create__Entity__Schema),
        async (request, response) => {

            const body = request.body;

            const __entity__ = await create__Entity__Controller.handle(body);
            response.status(201).json(__entity__);
        });

    router.get('/', async (_request, response) => {
        const __context__ = await list__Context__Controller.handle();
        response.status(200).json(__context__);
    });

    router.get('/:id', async (request, response) => {
        const id = request.params.id;
        const __entity__ = await find__Entity__ByIdController.handle(id);
        response.status(200).json(__entity__);
    });

    router.all('/', (_request, response) => {
        response.set('Allow', 'POST, GET')
            .status(405)
            .json({ error: "Método no permitido" });
    });

    return router;
}
