import { describe, expect, test } from "vitest";
import { User } from "../../../../src/users/domain/entities/user.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

describe('User entity', () => {

    test('crea un usuario y normaiza su nombre y su email', () => {

        const user = User.create({ name: '      Juan Pérez ', email: '     JUAN@eXampLe.com  ' }, 'id-de-prueba')

        expect(user).toBeInstanceOf(User);
        expect(user.name).toBe('Juan Pérez');
        expect(user.email).toBe('juan@example.com');
    });

    test('asigna el id proporcionado', () => {
        const user = User.create({ name: 'Juan Pérez', email: 'juan@example.com' }, 'id-de-prueba');
        expect(user.id).toBe('id-de-prueba');
    });

    test('Rechaza el id vacío', () => {
        expect(() => User.create({ name: 'Juan Pérez', email: 'juan@example.com' }, '')).toThrow(new ValidationError('El id es obligatorio'));
    });

    test.each(['', '    ', '\t\n'])('Rechaza el nombre vacío %j', name => {
        expect(() => User.create({ name, email: 'test@example.com' }, 'id-de-prueba')).toThrow(new ValidationError('El nombre es obligatorio'));
    });

    test.each(['', '  ', 'juanperezexample.com', 'email'])('Rechaza el correo electrónico sin @ %j', email => {
        expect(() => User.create({ name: 'Juan Pérez', email }, 'id-de-prueba')).toThrow(new ValidationError('El email debe de incluir un @'));
    });

    test('Acepta un email con @ según la regla de dominio', () => {
        const user = User.create({ name: 'Juan Pérez', email: 'a@b' }, 'id-de-prueba');
        expect(user.email).toBe('a@b');
    });

    test('Impide modificar los datos de usuario en ejecucion', () => {
        const user = User.create({ name: 'Juan Pérez', email: 'juan@example.com' }, 'id-de-prueba');

        expect(Reflect.set(user, 'id', 'otro-id')).toBe(false);
        expect(Reflect.set(user, 'name', 'Pedro')).toBe(false);
        expect(Reflect.set(user, 'email', 'pedro@example.com')).toBe(false);
        expect(user.id).toBe('id-de-prueba');
        expect(user.name).toBe('Juan Pérez');
        expect(user.email).toBe('juan@example.com');
    });

})
