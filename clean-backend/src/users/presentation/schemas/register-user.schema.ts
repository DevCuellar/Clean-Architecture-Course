import z from "zod";


export const RegisterUserSchema = z.object({
    name: z.string({error: 'name debe ser de tipo texto'}).min(1),
    email: z.email({error: 'email debe ser de tipo email'})
},
{error: 'El cuerpo debe de ser un JSON'}
);

export type RegisterUserInput = z.infer<typeof RegisterUserSchema>;