// Esquema de entrada para crear un producto: valida y tipa el cuerpo HTTP antes de llegar al caso de uso.
// Vive en presentación porque protege el límite de entrada; sin él, datos mal formados alcanzarían el dominio.

import z from "zod";


export const CreateProductSchema = z.object({
    name: z.string({ error: 'name debe ser de tipo texto' }).min(1),
    price: z.number({ error: 'price debe ser de tipo número' }).min(0, { error: 'price debe ser mayor o igual que cero' }),
    stock: z.number({ error: 'stock debe ser de tipo número' }).int({ error: 'stock debe ser un número entero' }).min(0, { error: 'stock debe ser mayor o igual que cero' }),
    description: z.string({ error: 'description debe ser de tipo texto' }).min(1),
    category: z.string({ error: 'category debe ser de tipo texto' }).min(1),
    images: z.array(z.string({ error: 'cada imagen debe ser de tipo texto' }), { error: 'images debe ser una lista de textos' }).optional()
},
    { error: 'El cuerpo debe de ser un JSON' }
);

export type CreateProductInput = z.infer<typeof CreateProductSchema>;
