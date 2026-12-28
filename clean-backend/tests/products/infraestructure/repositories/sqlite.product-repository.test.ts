import { describe, expect, test } from "vitest";
import Database from "better-sqlite3";
import { SqliteProductRepository } from "../../../../src/products/infraestructure/repositories/sqlite.product-repository.ts";
import { Product } from "../../../../src/products/domain/entities/product.entity.ts";
import { ConflictError } from "../../../../src/shared/domain/errors/domain.errors.ts";

// Cada test usa una base de datos SQLite en memoria (:memory:): aislada, rápida y sin tocar el disco.
const createRepository = () => new SqliteProductRepository(new Database(":memory:"));

const sampleProduct = (id: string, overrides = {}) => Product.create({
    name: 'Teclado',
    price: 49.9,
    stock: 10,
    description: 'Teclado mecánico',
    category: 'periféricos',
    ...overrides,
}, id);

describe('SqliteProductRepository', () => {

    test('Devuelve undefined cuando el id no está registrado', async () => {
        const repository = createRepository();

        expect(await repository.findById('id-1')).toBeUndefined();
    });

    test('Guarda un producto y lo recupera por su id', async () => {
        const repository = createRepository();

        await repository.save(sampleProduct('id-1'));
        const found = await repository.findById('id-1');

        // La lectura rehidrata una instancia nueva, así que comparamos por campos (no por referencia).
        expect(found).toBeInstanceOf(Product);
        expect(found?.id).toBe('id-1');
        expect(found?.name).toBe('Teclado');
        expect(found?.price).toBe(49.9);
        expect(found?.stock).toBe(10);
        expect(found?.description).toBe('Teclado mecánico');
        expect(found?.category).toBe('periféricos');
    });

    test('Conserva el array de imágenes tras el guardado y la lectura', async () => {
        const repository = createRepository();

        await repository.save(sampleProduct('id-1', { images: ['foto-1.png', 'foto-2.png'] }));
        const found = await repository.findById('id-1');

        expect(found?.images).toEqual(['foto-1.png', 'foto-2.png']);
    });

    test('Rechaza guardar un id ya registrado', async () => {
        const repository = createRepository();
        await repository.save(sampleProduct('id-1'));

        await expect(repository.save(sampleProduct('id-1'))).rejects.toThrow(new ConflictError('El producto ya está registrado'));
    });

    test('findAll devuelve todos los productos guardados', async () => {
        const repository = createRepository();
        await repository.save(sampleProduct('id-1'));
        await repository.save(sampleProduct('id-2', { name: 'Ratón' }));

        const products = await repository.findAll();

        expect(products).toHaveLength(2);
        expect(products.map((product) => product.id)).toEqual(expect.arrayContaining(['id-1', 'id-2']));
    });

    test('Cada instancia del repositorio mantiene su propio almacenamiento', async () => {
        const repositoryA = createRepository();
        const repositoryB = createRepository();

        await repositoryA.save(sampleProduct('id-1'));

        expect(await repositoryB.findById('id-1')).toBeUndefined();
    });

})
