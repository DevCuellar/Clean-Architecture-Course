// Mapper de Product: traduce entre la fila de la tabla `products` y la entidad. El precio de compra (Money) se
// guarda desmontado en dos columnas (centavos + moneda) y aquí se vuelve a montar; los campos opcionales viajan
// como NULL. toDomain reconstituye vía fromPersistence (sin revalidar) y toRow prepara la fila para persistir.

import { Product } from "../../domain/entities/product.entity.ts";
import { createMoney } from "../../../shared/domain/value-objects/money.ts";
import { fromSqlText, toSqlText } from "../../../shared/infraestructure/database/sqlite-mapping.ts";

export interface ProductRow {
    id: string;
    name: string;
    brand: string | null;
    model: string | null;
    serial_number: string | null;
    category_id: string;
    store_id: string | null;
    purchase_date: string;
    purchase_price_amount_cents: number | null;
    purchase_price_currency: string | null;
    image_uri: string | null;
    notes: string | null;
    created_at: string;
    updated_at: string;
}

export function toDomain(row: ProductRow): Product {
    const purchasePrice = row.purchase_price_amount_cents !== null && row.purchase_price_currency !== null
        ? createMoney(row.purchase_price_amount_cents, row.purchase_price_currency, 'El precio de compra')
        : undefined;

    return Product.fromPersistence({
        id: row.id,
        name: row.name,
        categoryId: row.category_id,
        purchaseDate: row.purchase_date,
        purchasePrice,
        brand: fromSqlText(row.brand),
        model: fromSqlText(row.model),
        serialNumber: fromSqlText(row.serial_number),
        storeId: fromSqlText(row.store_id),
        imageUri: fromSqlText(row.image_uri),
        notes: fromSqlText(row.notes),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    });
}

export function toRow(product: Product): ProductRow {
    return {
        id: product.id,
        name: product.name,
        brand: toSqlText(product.brand),
        model: toSqlText(product.model),
        serial_number: toSqlText(product.serialNumber),
        category_id: product.categoryId,
        store_id: toSqlText(product.storeId),
        purchase_date: product.purchaseDate,
        purchase_price_amount_cents: product.purchasePrice?.amountCents ?? null,
        purchase_price_currency: product.purchasePrice?.currency ?? null,
        image_uri: toSqlText(product.imageUri),
        notes: toSqlText(product.notes),
        created_at: product.createdAt,
        updated_at: product.updatedAt,
    };
}
