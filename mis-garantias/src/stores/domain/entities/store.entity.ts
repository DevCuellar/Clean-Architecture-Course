// Entidad del dominio Store: la tienda o vendedor donde se compró un producto.
// Se reutiliza entre productos y alimenta el autocompletado; valida aquí sus contactos opcionales.

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";
import { assertIsoDate, type IsoDate } from "../../../shared/domain/value-objects/iso-date.ts";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface CreateStoreData {
    name: string;
    website?: string;
    phone?: string;
    email?: string;
    address?: string;
}

export class Store {

    readonly id: string;
    readonly name: string;
    readonly website?: string;
    readonly phone?: string;
    readonly email?: string;
    readonly address?: string;
    readonly createdAt: IsoDate;

    private constructor(id: string, data: CreateStoreData, createdAt: IsoDate) {
        this.id = id;
        this.name = data.name;
        this.website = data.website;
        this.phone = data.phone;
        this.email = data.email;
        this.address = data.address;
        this.createdAt = createdAt;

        Object.freeze(this);
    }

    static create(input: CreateStoreData, id: string, now: IsoDate): Store {
        const cleanName = input.name?.trim() ?? '';
        const website = normalizeOptional(input.website);
        const phone = normalizeOptional(input.phone);
        const email = normalizeOptional(input.email);
        const address = normalizeOptional(input.address);
        const createdAt = assertIsoDate(now, 'La fecha de creación');

        if (!id) throw new ValidationError('El id es obligatorio');
        if (!cleanName) throw new ValidationError('El nombre es obligatorio');
        if (email !== undefined && !EMAIL_PATTERN.test(email)) throw new ValidationError('El email no tiene un formato válido');

        return new Store(id, { name: cleanName, website, phone, email, address }, createdAt);
    }

    // Reconstituye una Store a partir de datos ya validados que vienen de la base de datos. No revalida el
    // email: restaura los campos tal cual se guardaron, con su createdAt real. create() es para altas nuevas;
    // fromPersistence es el puerto que usa el mapper al leer una fila.
    static fromPersistence(data: PersistedStoreData): Store {
        return new Store(data.id, {
            name: data.name,
            website: data.website,
            phone: data.phone,
            email: data.email,
            address: data.address,
        }, data.createdAt);
    }
}

// Forma persistida de una Store: todos los campos tal como se almacenan, incluido createdAt. La construye el
// mapper al leer una fila y se la pasa a fromPersistence.
export interface PersistedStoreData {
    id: string;
    name: string;
    website?: string;
    phone?: string;
    email?: string;
    address?: string;
    createdAt: IsoDate;
}

// Convierte un string opcional en su versión recortada, o en undefined si está vacío.
function normalizeOptional(value?: string): string | undefined {
    const clean = value?.trim();
    return clean ? clean : undefined;
}
