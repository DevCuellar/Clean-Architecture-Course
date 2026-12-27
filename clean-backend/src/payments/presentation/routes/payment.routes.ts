import { json, Router } from "express";
import { requireJson } from "../../../server/presentation/http/require-json.ts";
import { validateBody } from "../../../server/presentation/http/validate-body.ts";
import { CreatePaymentSchema } from "../schemas/create-payment.schema.ts";
import { CreatePaymentController } from "../controllers/create-payment.controller.ts";
import { FindPaymentByIdController } from "../controllers/find-payment-by-id.controller.ts";
import { ListPaymentsController } from "../controllers/list-payments.controller.ts";


export function createPaymentsRouter(
    createPaymentController: CreatePaymentController,
    findPaymentByIdController: FindPaymentByIdController,
    listPaymentsController: ListPaymentsController
) {
    const router: Router = Router();

    router.post('/',
        requireJson,
        json({ limit: '64kb' }),
        validateBody(CreatePaymentSchema),
        async (request, response) => {

            const body = request.body;

            const payment = await createPaymentController.handle(body);
            response.status(201).json(payment);
        });

    router.get('/', async (_request, response) => {
        const payments = await listPaymentsController.handle();
        response.status(200).json(payments);
    });

    router.get('/:id', async (request, response) => {
        const id = request.params.id;
        const payment = await findPaymentByIdController.handle(id);
        response.status(200).json(payment);
    });

    router.all('/', (_request, response) => {
        response.set('Allow', 'POST, GET')
            .status(405)
            .json({ error: "Método no permitido" });
    });

    return router;
}
