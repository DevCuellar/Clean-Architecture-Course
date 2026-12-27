// Entidad del dominio User: reúne los datos y las reglas que mantienen válido e inmutable cada usuario.
// Centraliza esas garantías; sin ella, cada consumidor tendría que repetirlas y podrían circular datos de negocio inválidos.

// El constructor privado dirige la creación a create() en TypeScript.
// readonly protege en TypeScript; Object.freeze impide cambios en ejecución.

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";

const userRoles = ['user', 'admin', 'sales'] as const;
export type UserRole = typeof userRoles[number];

export interface CreateUserData {
    name: string;
    email: string;
    role?: UserRole;
}

export class User{
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly role: UserRole;


    private constructor(id: string, user: CreateUserData){
        const { name, email, role = 'user' } = user;

        this.id = id;
        this.name = name;
        this.email = email;
        this.role = role;

        Object.freeze(this);
    }

    static create(input: CreateUserData, id: string): User{
        const { name, email, role = 'user' } = input;

        const cleanName = name.trim();
        const cleanEmail = User.normalizeEmail(email);

        if(!id) throw new ValidationError('El id es obligatorio');
        if(!cleanName) throw new ValidationError('El nombre es obligatorio');
        if(!userRoles.includes(role)) throw new ValidationError(`El rol ${role} no es válido`);
        if(!cleanEmail.includes('@')) throw new ValidationError('El email debe de incluir un @');

        return new User(id, { name: cleanName, email: cleanEmail, role });
    }

    static normalizeEmail(email:string) {
        return email.trim().toLowerCase();
    }
}