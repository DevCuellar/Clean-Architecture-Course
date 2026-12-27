import { json, Router } from "express";
import { requireJson } from "../../../server/presentation/http/require-json.ts";
import { validateBody } from "../../../server/presentation/http/validate-body.ts";
import { CreateProductSchema } from "../schemas/create-product.schema.ts";
import { CreateProductController } from "../controllers/create-product.controller.ts";
import { FindProductByIdController } from "../controllers/find-product-by-id.controller.ts";
import { ListProductsController } from "../controllers/list-products.controller.ts";


export function createProductsRouter(
    createProductController: CreateProductController,
    findProductByIdController: FindProductByIdController,
    listProductsController: ListProductsController
) {
    const router: Router = Router();

    router.post('/',
        requireJson,
        json({ limit: '64kb' }),
        validateBody(CreateProductSchema),
        async (request, response) => {

            const body = request.body;

            const product = await createProductController.handle(body);
            response.status(201).json(product);
        });

    router.get('/', async (_request, response) => {
        const products = await listProductsController.handle();
        response.status(200).json(products);
    });

    router.get('/:id', async (request, response) => {
        const id = request.params.id;
        const product = await findProductByIdController.handle(id);
        response.status(200).json(product);
    });

    router.all('/', (_request, response) => {
        response.set('Allow', 'POST, GET')
            .status(405)
            .json({ error: "Método no permitido" });
    });

    return router;
}
