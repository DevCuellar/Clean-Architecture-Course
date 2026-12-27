// Tests del caso de uso RegisterUserUseCase: comprueban el registro completo, la detección de duplicados y los errores de dominio.
// Usan el repositorio in-memory real (sin mocks); sin ellos, un fallo en la coordinación del caso de uso pasaría desapercibido.

import { describe, expect, test } from "vitest";
import { RegisterUserUseCase } from "../../../../src/users/application/use-cases/register-user.use-case.ts";
import { InMemoryUserRepository } from "../../../../src/users/infraestructure/repositories/in-memory.user-repository.ts";
import { CryptoIdGenerator } from "../../../../src/shared/infraestructure/services/crypto.id-generator.ts";
import { User } from "../../../../src/users/domain/entities/user.entity.ts";
import { ConflictError, ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

describe('RegisterUserUseCase', () => {

    test('Registra un usuario y lo devuelve', async () => {
        const repository = new InMemoryUserRepository();
        const useCase = new RegisterUserUseCase(repository, new CryptoIdGenerator());

        const user = await useCase.execute({ name: 'Juan Pérez', email: 'juan@example.com' });

        expect(user).toBeInstanceOf(User);
        expect(user.name).toBe('Juan Pérez');
        expect(user.email).toBe('juan@example.com');
    });

    test('Asigna un id al usuario registrado', async () => {
        const repository = new InMemoryUserRepository();
        const useCase = new RegisterUserUseCase(repository, new CryptoIdGenerator());

        const user = await useCase.execute({ name: 'Juan Pérez', email: 'juan@example.com' });

        expect(typeof user.id).toBe('string');
        expect(user.id.length).toBeGreaterThan(0);
    });

    test('Guarda el usuario registrado en el repositorio', async () => {
        const repository = new InMemoryUserRepository();
        const useCase = new RegisterUserUseCase(repository, new CryptoIdGenerator());

        const user = await useCase.execute({ name: 'Juan Pérez', email: 'juan@example.com' });

        expect(await repository.findByEmail('juan@example.com')).toBe(user);
    });

    test('Normaliza el nombre y el email antes de registrar', async () => {
        const repository = new InMemoryUserRepository();
        const useCase = new RegisterUserUseCase(repository, new CryptoIdGenerator());

        const user = await useCase.execute({ name: '  Juan Pérez  ', email: '  JUAN@Example.COM  ' });

        expect(user.name).toBe('Juan Pérez');
        expect(user.email).toBe('juan@example.com');
        expect(await repository.findByEmail('juan@example.com')).toBe(user);
    });

    test('Rechaza el registro cuando el email ya está registrado', async () => {
        const repository = new InMemoryUserRepository();
        const useCase = new RegisterUserUseCase(repository, new CryptoIdGenerator());
        await useCase.execute({ name: 'Juan Pérez', email: 'juan@example.com' });

        await expect(useCase.execute({ name: 'Pedro García', email: 'juan@example.com' }))
            .rejects.toThrow(new ConflictError('El email ya está registrado'));
    });

    test('Detecta el duplicado aunque el email llegue con mayúsculas o espacios', async () => {
        const repository = new InMemoryUserRepository();
        const useCase = new RegisterUserUseCase(repository, new CryptoIdGenerator());
        await useCase.execute({ name: 'Juan Pérez', email: 'juan@example.com' });

        await expect(useCase.execute({ name: 'Pedro García', email: '  JUAN@EXAMPLE.COM  ' }))
            .rejects.toThrow(new ConflictError('El email ya está registrado'));
    });

    test('Conserva el usuario original tras un intento de registro duplicado', async () => {
        const repository = new InMemoryUserRepository();
        const useCase = new RegisterUserUseCase(repository, new CryptoIdGenerator());
        const original = await useCase.execute({ name: 'Juan Pérez', email: 'juan@example.com' });

        await useCase.execute({ name: 'Pedro García', email: 'juan@example.com' }).catch(() => {});

        const found = await repository.findByEmail('juan@example.com');
        expect(found).toBe(original);
        expect(found?.name).toBe('Juan Pérez');
    });

    test.each([
        '',
        '   ',
    ])('Rechaza el registro con nombre inválido: "%s"', async (name) => {
        const repository = new InMemoryUserRepository();
        const useCase = new RegisterUserUseCase(repository, new CryptoIdGenerator());

        await expect(useCase.execute({ name, email: 'juan@example.com' }))
            .rejects.toThrow(new ValidationError('El nombre es obligatorio'));
    });

    test.each([
        '',
        'juanexample.com',
    ])('Rechaza el registro con email inválido: "%s"', async (email) => {
        const repository = new InMemoryUserRepository();
        const useCase = new RegisterUserUseCase(repository, new CryptoIdGenerator());

        await expect(useCase.execute({ name: 'Juan Pérez', email }))
            .rejects.toThrow(new ValidationError('El email debe de incluir un @'));
    });

    test('No guarda nada en el repositorio cuando la validación falla', async () => {
        const repository = new InMemoryUserRepository();
        const useCase = new RegisterUserUseCase(repository, new CryptoIdGenerator());

        await useCase.execute({ name: '', email: 'juan@example.com' }).catch(() => {});

        expect(await repository.findByEmail('juan@example.com')).toBeUndefined();
    });

})
