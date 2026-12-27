// Esquema de entrada para __action__: valida y tipa el cuerpo HTTP antes de llegar al caso de uso.
// Vive en presentación porque protege el límite de entrada; sin él, datos mal formados alcanzarían el dominio.

import z from "zod";

export const Create__Entity__Schema = z.object({
    // TODO: un campo por cada dato de entrada, con mensajes de error en español.
    reference: z.string({ error: 'reference debe ser de tipo texto' }).min(1),
    amount: z.number({ error: 'amount debe ser de tipo número' }).positive({ error: 'amount debe ser mayor que cero' }),
},
    { error: 'El cuerpo debe de ser un JSON' }
);

export type Create__Entity__Input = z.infer<typeof Create__Entity__Schema>;
