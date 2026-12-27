// Esquema de entrada para crear un pago: valida y tipa el cuerpo HTTP antes de llegar al caso de uso.
// Vive en presentación porque protege el límite de entrada; sin él, datos mal formados alcanzarían el dominio.

import z from "zod";


export const CreatePaymentSchema = z.object({
    reference: z.string({ error: 'reference debe ser de tipo texto' }).min(1),
    amount: z.number({ error: 'amount debe ser de tipo número' }).positive({ error: 'amount debe ser mayor que cero' }),
    customerId: z.string({ error: 'customerId debe ser de tipo texto' }).min(1)
},
    { error: 'El cuerpo debe de ser un JSON' }
);

export type CreatePaymentInput = z.infer<typeof CreatePaymentSchema>;
