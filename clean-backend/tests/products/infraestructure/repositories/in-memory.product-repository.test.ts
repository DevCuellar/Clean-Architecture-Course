import { describe, expect, test } from "vitest";
import { InMemoryProductRepository } from "../../../../src/products/infraestructure/repositories/in-memory.product-repository.ts";
import { Product } from "../../../../src/products/domain/entities/product.entity.ts";
import { ConflictError } from "../../../../src/shared/domain/errors/domain.errors.ts";

const product = (id: string, name = 'Producto') =>
    Product.create({ name, price: 10, stock: 1, description: 'Descripción', category: 'Categoría' }, id);

describe('InMemoryProductRepository', () => {

    test('Devuelve undefined cuando el id no está registrado', async () => {
        const repository = new InMemoryProductRepository();

        expect(await repository.findById('id-1')).toBeUndefined();
    });

    test('Guarda un producto y lo recupera por su id', async () => {
        const repository = new InMemoryProductRepository();
        const saved = product('id-1');

        await repository.save(saved);

        expect(await repository.findById('id-1')).toBe(saved);
    });

    test('Rechaza guardar un id ya registrado', async () => {
        const repository = new InMemoryProductRepository();
        await repository.save(product('id-1'));

        const duplicate = product('id-1', 'Otro');

        await expect(repository.save(duplicate)).rejects.toThrow(new ConflictError('El producto ya está registrado'));
    });

    test('findAll devuelve todos los productos guardados', async () => {
        const repository = new InMemoryProductRepository();
        const first = product('id-1');
        const second = product('id-2', 'Otro');
        await repository.save(first);
        await repository.save(second);

        const products = await repository.findAll();

        expect(products).toHaveLength(2);
        expect(products).toContain(first);
        expect(products).toContain(second);
    });

    test('Cada instancia del repositorio mantiene su propio almacenamiento', async () => {
        const repositoryA = new InMemoryProductRepository();
        const repositoryB = new InMemoryProductRepository();

        await repositoryA.save(product('id-1'));

        expect(await repositoryB.findById('id-1')).toBeUndefined();
    });

})
