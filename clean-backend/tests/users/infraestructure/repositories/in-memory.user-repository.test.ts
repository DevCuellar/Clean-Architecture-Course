import { describe, expect, test } from "vitest";
import { InMemoryUserRepository } from "../../../../src/users/infraestructure/repositories/in-memory.user-repository.ts";
import { User } from "../../../../src/users/domain/entities/user.entity.ts";
import { ConflictError } from "../../../../src/shared/domain/errors/domain.errors.ts";

describe('InMemoryUserRepository', () => {

    test('Devuelve undefined cuando el email no está registrado', async () => {
        const repository = new InMemoryUserRepository();

        const found = await repository.findByEmail('juan@example.com');

        expect(found).toBeUndefined();
    });

    test('Guarda un usuario y lo recupera por su email', async () => {
        const repository = new InMemoryUserRepository();
        const user = User.create({ name: 'Juan Pérez', email: 'juan@example.com' }, 'id-1');

        await repository.save(user);
        const found = await repository.findByEmail('juan@example.com');

        expect(found).toBe(user);
    });

    test('Rechaza guardar un email ya registrado', async () => {
        const repository = new InMemoryUserRepository();
        await repository.save(User.create({ name: 'Juan Pérez', email: 'juan@example.com' }, 'id-1'));

        const duplicate = User.create({ name: 'Pedro García', email: 'juan@example.com' }, 'id-2');

        await expect(repository.save(duplicate)).rejects.toThrow(new ConflictError('El email ya está registrado'));
    });

    test('Conserva el usuario original tras un intento de guardado duplicado', async () => {
        const repository = new InMemoryUserRepository();
        const original = User.create({ name: 'Juan Pérez', email: 'juan@example.com' }, 'id-1');
        await repository.save(original);

        await repository.save(User.create({ name: 'Pedro García', email: 'juan@example.com' }, 'id-2')).catch(() => {});

        const found = await repository.findByEmail('juan@example.com');
        expect(found).toBe(original);
        expect(found?.name).toBe('Juan Pérez');
    });

    test('Cada instancia del repositorio mantiene su propio almacenamiento', async () => {
        const repositoryA = new InMemoryUserRepository();
        const repositoryB = new InMemoryUserRepository();

        await repositoryA.save(User.create({ name: 'Juan Pérez', email: 'juan@example.com' }, 'id-1'));

        expect(await repositoryB.findByEmail('juan@example.com')).toBeUndefined();
    });

})
