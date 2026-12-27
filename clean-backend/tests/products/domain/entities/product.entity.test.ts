import { describe, expect, test } from "vitest";
import { Product } from "../../../../src/products/domain/entities/product.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

const validInput = () => ({
    name: '  Teclado mecánico  ',
    price: 49.9,
    stock: 10,
    description: '  Teclado retroiluminado  ',
    category: '  Periféricos  ',
    images: ['  https://img/1.png  ', '', '   '],
});

describe('Product entity', () => {

    test('crea un producto y normaliza los textos y las imágenes', () => {

        const product = Product.create(validInput(), 'id-de-prueba');

        expect(product).toBeInstanceOf(Product);
        expect(product.name).toBe('Teclado mecánico');
        expect(product.description).toBe('Teclado retroiluminado');
        expect(product.category).toBe('Periféricos');
        expect(product.images).toEqual(['https://img/1.png']);
        expect(product.price).toBe(49.9);
        expect(product.stock).toBe(10);
    });

    test('asigna el id proporcionado', () => {
        const product = Product.create(validInput(), 'id-de-prueba');
        expect(product.id).toBe('id-de-prueba');
    });

    test('un producto sin imágenes nace con una lista vacía', () => {
        const product = Product.create({ name: 'Ratón', price: 10, stock: 1, description: 'Ratón óptico', category: 'Periféricos' }, 'id-de-prueba');
        expect(product.images).toEqual([]);
    });

    test('admite precio y stock iguales a cero', () => {
        const product = Product.create({ name: 'Muestra', price: 0, stock: 0, description: 'Gratis', category: 'Promos' }, 'id-de-prueba');
        expect(product.price).toBe(0);
        expect(product.stock).toBe(0);
    });

    test('genera createdAt y updatedAt como fechas iguales en la creación', () => {
        const product = Product.create(validInput(), 'id-de-prueba');
        expect(product.createdAt).toBeInstanceOf(Date);
        expect(product.updatedAt).toBeInstanceOf(Date);
        expect(product.updatedAt.getTime()).toBe(product.createdAt.getTime());
    });

    test('Rechaza el id vacío', () => {
        expect(() => Product.create(validInput(), '')).toThrow(new ValidationError('El id es obligatorio'));
    });

    test.each(['', '    ', '\t\n'])('Rechaza el nombre vacío %j', name => {
        expect(() => Product.create({ ...validInput(), name }, 'id-de-prueba')).toThrow(new ValidationError('El nombre es obligatorio'));
    });

    test.each(['', '    ', '\t\n'])('Rechaza la descripción vacía %j', description => {
        expect(() => Product.create({ ...validInput(), description }, 'id-de-prueba')).toThrow(new ValidationError('La descripción es obligatoria'));
    });

    test.each(['', '    ', '\t\n'])('Rechaza la categoría vacía %j', category => {
        expect(() => Product.create({ ...validInput(), category }, 'id-de-prueba')).toThrow(new ValidationError('La categoría es obligatoria'));
    });

    test.each([-1, -100, NaN, Infinity])('Rechaza el precio no válido %j', price => {
        expect(() => Product.create({ ...validInput(), price }, 'id-de-prueba')).toThrow(new ValidationError('El precio debe ser un número mayor o igual que cero'));
    });

    test.each([-1, 1.5, NaN, Infinity])('Rechaza el stock no válido %j', stock => {
        expect(() => Product.create({ ...validInput(), stock }, 'id-de-prueba')).toThrow(new ValidationError('El stock debe ser un número entero mayor o igual que cero'));
    });

    test('Impide modificar los datos del producto en ejecución', () => {
        const product = Product.create(validInput(), 'id-de-prueba');

        expect(Reflect.set(product, 'id', 'otro-id')).toBe(false);
        expect(Reflect.set(product, 'price', 999)).toBe(false);
        expect(Reflect.set(product, 'stock', 999)).toBe(false);
        expect(product.id).toBe('id-de-prueba');
        expect(product.price).toBe(49.9);
        expect(product.stock).toBe(10);
    });

})
