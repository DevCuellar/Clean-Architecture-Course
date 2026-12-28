// Entidad del dominio Category: agrupa productos y aporta valores por defecto (meses de garantía sugeridos).
// Centraliza la validación de sus datos (color #hex, icono, meses) para que no circulen categorías inválidas.

// El constructor privado dirige la creación a create(). readonly + Object.freeze garantizan inmutabilidad.

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";
import { assertIsoDate, type IsoDate } from "../../../shared/domain/value-objects/iso-date.ts";

const HEX_COLOR_PATTERN = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const MAX_WARRANTY_MONTHS = 240;

export interface CreateCategoryData {
    name: string;
    icon: string;             // nombre de SF Symbol
    color: string;            // color en formato #hex
    defaultWarrantyMonths: number;
    isSystem?: boolean;       // las categorías de la semilla inicial son isSystem=true
}

export class Category {

    readonly id: string;
    readonly name: string;
    readonly icon: string;
    readonly color: string;
    readonly defaultWarrantyMonths: number;
    readonly isSystem: boolean;
    readonly createdAt: IsoDate;

    private constructor(id: string, data: Required<CreateCategoryData>, createdAt: IsoDate) {
        this.id = id;
        this.name = data.name;
        this.icon = data.icon;
        this.color = data.color;
        this.defaultWarrantyMonths = data.defaultWarrantyMonths;
        this.isSystem = data.isSystem;
        this.createdAt = createdAt;

        Object.freeze(this);
    }

    static create(input: CreateCategoryData, id: string, now: IsoDate): Category {
        const { name, icon, color, defaultWarrantyMonths, isSystem = false } = input;

        const cleanName = name?.trim() ?? '';
        const cleanIcon = icon?.trim() ?? '';
        const cleanColor = color?.trim() ?? '';
        const createdAt = assertIsoDate(now, 'La fecha de creación');

        if (!id) throw new ValidationError('El id es obligatorio');
        if (!cleanName) throw new ValidationError('El nombre es obligatorio');
        if (!cleanIcon) throw new ValidationError('El icono es obligatorio');
        if (!HEX_COLOR_PATTERN.test(cleanColor)) throw new ValidationError('El color debe tener formato hexadecimal (#RGB o #RRGGBB)');
        if (!Number.isInteger(defaultWarrantyMonths) || defaultWarrantyMonths < 0 || defaultWarrantyMonths > MAX_WARRANTY_MONTHS) {
            throw new ValidationError(`Los meses de garantía por defecto deben ser un entero entre 0 y ${MAX_WARRANTY_MONTHS}`);
        }
        if (typeof isSystem !== 'boolean') throw new ValidationError('El indicador isSystem debe ser booleano');

        return new Category(id, { name: cleanName, icon: cleanIcon, color: cleanColor, defaultWarrantyMonths, isSystem }, createdAt);
    }

    // Reconstituye una Category a partir de datos ya validados que vienen de la base de datos. No revalida el
    // color ni los meses: restaura los campos tal cual se guardaron, con su createdAt real. create() es para
    // altas nuevas; fromPersistence es el puerto que usa el mapper al leer una fila.
    static fromPersistence(data: PersistedCategoryData): Category {
        return new Category(data.id, {
            name: data.name,
            icon: data.icon,
            color: data.color,
            defaultWarrantyMonths: data.defaultWarrantyMonths,
            isSystem: data.isSystem,
        }, data.createdAt);
    }
}

// Forma persistida de una Category: todos los campos tal como se almacenan, incluido createdAt. La construye
// el mapper al leer una fila y se la pasa a fromPersistence.
export interface PersistedCategoryData {
    id: string;
    name: string;
    icon: string;
    color: string;
    defaultWarrantyMonths: number;
    isSystem: boolean;
    createdAt: IsoDate;
}
