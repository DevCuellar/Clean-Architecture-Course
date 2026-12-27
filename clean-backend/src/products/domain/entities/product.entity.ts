// Entidad del dominio Product: reúne los datos y las reglas que mantienen válido e inmutable cada producto.
// Centraliza esas garantías; sin ella, cada consumidor tendría que repetirlas y podrían circular productos inválidos.

// El constructor privado dirige la creación a create() en TypeScript.
// readonly protege en TypeScript; Object.freeze impide cambios en ejecución.

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";

export interface CreateProductData {
    name: string;
    price: number;
    stock: number;
    description: string;
    category: string;
    images?: string[];
}

export class Product {

    readonly id: string;
    readonly name: string;
    readonly price: number;
    readonly stock: number;
    readonly description: string;
    readonly category: string;
    readonly images: readonly string[];
    readonly createdAt: Date;
    readonly updatedAt: Date;

    private constructor(id: string, product: Required<CreateProductData>) {
        const { name, price, stock, description, category, images } = product;
        const now = new Date();

        this.id = id;
        this.name = name;
        this.price = price;
        this.stock = stock;
        this.description = description;
        this.category = category;
        this.images = Object.freeze([...images]);
        this.createdAt = now;
        this.updatedAt = now;

        Object.freeze(this);
    }

    static create(input: CreateProductData, id: string): Product {
        const { name, price, stock, description, category, images = [] } = input;

        const cleanName = name.trim();
        const cleanDescription = description.trim();
        const cleanCategory = category.trim();
        const cleanImages = images.map((image) => image.trim()).filter((image) => image.length > 0);

        if (!id) throw new ValidationError('El id es obligatorio');
        if (!cleanName) throw new ValidationError('El nombre es obligatorio');
        if (!cleanDescription) throw new ValidationError('La descripción es obligatoria');
        if (!cleanCategory) throw new ValidationError('La categoría es obligatoria');
        if (!Number.isFinite(price) || price < 0) throw new ValidationError('El precio debe ser un número mayor o igual que cero');
        if (!Number.isInteger(stock) || stock < 0) throw new ValidationError('El stock debe ser un número entero mayor o igual que cero');

        return new Product(id, { name: cleanName, price, stock, description: cleanDescription, category: cleanCategory, images: cleanImages });
    }
}
