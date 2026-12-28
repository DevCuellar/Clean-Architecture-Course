import { describe, expect, test } from "vitest";
import Database from "better-sqlite3";
import { SqliteUserRepository } from "../../../../src/users/infraestructure/repositories/sqlite.user-repository.ts";
import { User } from "../../../../src/users/domain/entities/user.entity.ts";
import { ConflictError } from "../../../../src/shared/domain/errors/domain.errors.ts";

// Cada test usa una base de datos SQLite en memoria (:memory:): aislada, rápida y sin tocar el disco.
const createRepository = () => new SqliteUserRepository(new Database(":memory:"));

describe('SqliteUserRepository', () => {

    test('Devuelve undefined cuando el email no está registrado', async () => {
        const repository = createRepository();

        const found = await repository.findByEmail('juan@example.com');

        expect(found).toBeUndefined();
    });

    test('Guarda un usuario y lo recupera por su email', async () => {
        const repository = createRepository();
        const user = User.create({ name: 'Juan Pérez', email: 'juan@example.com' }, 'id-1');

        await repository.save(user);
        const found = await repository.findByEmail('juan@example.com');

        // La lectura rehidrata una instancia nueva, así que comparamos por campos (no por referencia).
        expect(found).toBeInstanceOf(User);
        expect(found?.id).toBe('id-1');
        expect(found?.name).toBe('Juan Pérez');
        expect(found?.email).toBe('juan@example.com');
        expect(found?.role).toBe('user');
    });

    test('Encuentra al usuario normalizando el email de la búsqueda', async () => {
        const repository = createRepository();
        await repository.save(User.create({ name: 'Juan Pérez', email: 'juan@example.com' }, 'id-1'));

        const found = await repository.findByEmail('  JUAN@EXAMPLE.COM  ');

        expect(found?.id).toBe('id-1');
    });

    test('Rechaza guardar un email ya registrado', async () => {
        const repository = createRepository();
        await repository.save(User.create({ name: 'Juan Pérez', email: 'juan@example.com' }, 'id-1'));

        const duplicate = User.create({ name: 'Pedro García', email: 'juan@example.com' }, 'id-2');

        await expect(repository.save(duplicate)).rejects.toThrow(new ConflictError('El email ya está registrado'));
    });

    test('Conserva el usuario original tras un intento de guardado duplicado', async () => {
        const repository = createRepository();
        await repository.save(User.create({ name: 'Juan Pérez', email: 'juan@example.com' }, 'id-1'));

        await repository.save(User.create({ name: 'Pedro García', email: 'juan@example.com' }, 'id-2')).catch(() => {});

        const found = await repository.findByEmail('juan@example.com');
        expect(found?.id).toBe('id-1');
        expect(found?.name).toBe('Juan Pérez');
    });

    test('Cada instancia del repositorio mantiene su propio almacenamiento', async () => {
        const repositoryA = createRepository();
        const repositoryB = createRepository();

        await repositoryA.save(User.create({ name: 'Juan Pérez', email: 'juan@example.com' }, 'id-1'));

        expect(await repositoryB.findByEmail('juan@example.com')).toBeUndefined();
    });

})
