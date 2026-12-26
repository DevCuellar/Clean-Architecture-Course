import { Router } from "express";


export function createPublicRouter(){
    const router: Router = Router();

    router.get('/', (_request, response) => {
        response.json({ message: "Hola mundo" });
    });

    return router;
}