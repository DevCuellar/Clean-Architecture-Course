import { describe, expect, test } from "vitest";
import { User } from "../../../../src/users/domain/entities/user.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

describe('User entity', () => {

    test('crea un usuario y normaiza su nombre y su email', () => {

        const user = User.create('      Juan Pérez ', '     JUAN@eXampLe.com  ')

        expect(user).toBeInstanceOf(User);
        expect(user.name).toBe('Juan Pérez');
        expect(user.email).toBe('juan@example.com');
    });

    test.each(['', '    ', '\t\n'])('Rechaza el nombre vacío %j', name => {
        expect(() => User.create(name, 'test@example.com')).toThrow(new ValidationError('El nombre es obligatorio'));
    });

    test.each(['', '  ', 'juanperezexample.com', 'email'])('Rechaza el correo electrónico sin @ %j', email => {
        expect(() => User.create('Juan Pérez', email)).toThrow(new ValidationError('El email debe de incluir un @'));
    });

    test('Acepta un email con @ según la regla de dominio', () => {
        const user = User.create('Juan Pérez', 'a@b');
        expect(user.email).toBe('a@b');
    });

    test('Impide modificar los datos de usuario en ejecucion', () => {
        const user = User.create('Juan Pérez', 'juan@example.com');

        expect(Reflect.set(user, 'name', 'Pedro')).toBe(false);
        expect(Reflect.set(user, 'email', 'pedro@example.com')).toBe(false);
        expect(user.name).toBe('Juan Pérez');
        expect(user.email).toBe('juan@example.com');
    });

})