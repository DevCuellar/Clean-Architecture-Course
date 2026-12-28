// Entidad del dominio Product: la raíz de agregado del modelo. Representa un artículo comprado y es el
// punto de entrada para sus garantías, recordatorios, reclamaciones y adjuntos (que se borran en cascada).
// Centraliza la validación de sus datos y del importe de compra para que no circulen productos inválidos.

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";
import { assertIsoDate, type IsoDate } from "../../../shared/domain/value-objects/iso-date.ts";
import { createMoney, type Money } from "../../../shared/domain/value-objects/money.ts";

export interface CreateProductData {
    name: string;
    categoryId: string;
    purchaseDate: IsoDate;
    brand?: string;
    model?: string;
    serialNumber?: string;
    storeId?: string;
    purchasePrice?: { amountCents: number; currency: string };
    imageUri?: string;
    notes?: string;
}

export class Product {

    readonly id: string;
    readonly name: string;
    readonly brand?: string;
    readonly model?: string;
    readonly serialNumber?: string;
    readonly categoryId: string;
    readonly storeId?: string;
    readonly purchaseDate: IsoDate;
    readonly purchasePrice?: Money;
    readonly imageUri?: string;
    readonly notes?: string;
    readonly createdAt: IsoDate;
    readonly updatedAt: IsoDate;

    private constructor(id: string, data: ProductFields, timestamps: { createdAt: IsoDate; updatedAt: IsoDate }) {
        this.id = id;
        this.name = data.name;
        this.brand = data.brand;
        this.model = data.model;
        this.serialNumber = data.serialNumber;
        this.categoryId = data.categoryId;
        this.storeId = data.storeId;
        this.purchaseDate = data.purchaseDate;
        this.purchasePrice = data.purchasePrice;
        this.imageUri = data.imageUri;
        this.notes = data.notes;
        this.createdAt = timestamps.createdAt;
        this.updatedAt = timestamps.updatedAt;

        Object.freeze(this);
    }

    static create(input: CreateProductData, id: string, now: IsoDate): Product {
        const cleanName = input.name?.trim() ?? '';
        const cleanCategoryId = input.categoryId?.trim() ?? '';
        const purchaseDate = assertIsoDate(input.purchaseDate, 'La fecha de compra');
        const timestamp = assertIsoDate(now, 'La fecha de creación');

        if (!id) throw new ValidationError('El id es obligatorio');
        if (!cleanName) throw new ValidationError('El nombre es obligatorio');
        if (!cleanCategoryId) throw new ValidationError('La categoría es obligatoria');

        const purchasePrice = input.purchasePrice === undefined
            ? undefined
            : createMoney(input.purchasePrice.amountCents, input.purchasePrice.currency, 'El precio de compra');

        const fields: ProductFields = {
            name: cleanName,
            categoryId: cleanCategoryId,
            purchaseDate,
            purchasePrice,
            brand: normalizeOptional(input.brand),
            model: normalizeOptional(input.model),
            serialNumber: normalizeOptional(input.serialNumber),
            storeId: normalizeOptional(input.storeId),
            imageUri: normalizeOptional(input.imageUri),
            notes: normalizeOptional(input.notes),
        };

        return new Product(id, fields, { createdAt: timestamp, updatedAt: timestamp });
    }
}

interface ProductFields {
    name: string;
    categoryId: string;
    purchaseDate: IsoDate;
    purchasePrice?: Money;
    brand?: string;
    model?: string;
    serialNumber?: string;
    storeId?: string;
    imageUri?: string;
    notes?: string;
}

// Convierte un string opcional en su versión recortada, o en undefined si está vacío.
function normalizeOptional(value?: string): string | undefined {
    const clean = value?.trim();
    return clean ? clean : undefined;
}
