// Entidad del dominio Settings: la configuración única (singleton) de la app. No es una tabla ni tiene id;
// se guarda clave-valor. Define moneda, idioma, desfases de recordatorio, tema y el umbral de "por vencer".
// Centraliza aquí su validación para que el resto del dominio confíe en una configuración coherente.

import { ValidationError } from "../../../shared/domain/errors/domain.errors.ts";
import { assertCurrencyCode, type CurrencyCode } from "../../../shared/domain/value-objects/currency-code.ts";

const themes = ['system', 'light', 'dark'] as const;
export type Theme = typeof themes[number];

export interface CreateSettingsData {
    currency: CurrencyCode;
    locale: string;
    reminderOffsetsDays: number[];   // días antes del fin en que avisar, p. ej. [30, 7, 1]
    notificationsEnabled: boolean;
    theme: Theme;
    expiringThresholdDays: number;   // días para considerar una garantía "por vencer", p. ej. 30
}

export class Settings {

    readonly currency: CurrencyCode;
    readonly locale: string;
    readonly reminderOffsetsDays: readonly number[];
    readonly notificationsEnabled: boolean;
    readonly theme: Theme;
    readonly expiringThresholdDays: number;

    private constructor(data: SettingsFields) {
        this.currency = data.currency;
        this.locale = data.locale;
        this.reminderOffsetsDays = Object.freeze([...data.reminderOffsetsDays]);
        this.notificationsEnabled = data.notificationsEnabled;
        this.theme = data.theme;
        this.expiringThresholdDays = data.expiringThresholdDays;

        Object.freeze(this);
    }

    // Al ser un singleton sin identidad, create() no recibe id.
    static create(input: CreateSettingsData): Settings {
        const currency = assertCurrencyCode(input.currency, 'La moneda');
        const cleanLocale = input.locale?.trim() ?? '';

        if (!cleanLocale) throw new ValidationError('El idioma (locale) es obligatorio');
        if (!(themes as readonly string[]).includes(input.theme)) {
            throw new ValidationError(`El tema ${input.theme} no es válido`);
        }
        if (typeof input.notificationsEnabled !== 'boolean') {
            throw new ValidationError('El indicador de notificaciones debe ser booleano');
        }
        if (!Array.isArray(input.reminderOffsetsDays) || !input.reminderOffsetsDays.every(isNonNegativeInteger)) {
            throw new ValidationError('Los desfases de recordatorio deben ser una lista de enteros mayores o iguales que cero');
        }
        if (!isNonNegativeInteger(input.expiringThresholdDays)) {
            throw new ValidationError('El umbral de "por vencer" debe ser un entero mayor o igual que cero');
        }

        return new Settings({
            currency,
            locale: cleanLocale,
            reminderOffsetsDays: input.reminderOffsetsDays,
            notificationsEnabled: input.notificationsEnabled,
            theme: input.theme,
            expiringThresholdDays: input.expiringThresholdDays,
        });
    }

    // Reconstituye la configuración a partir de datos ya validados que vienen de la base de datos. No revalida:
    // restaura los campos tal cual se guardaron. create() es para la configuración inicial o un cambio del
    // usuario; fromPersistence es el puerto que usa el mapper al leer la fila singleton.
    static fromPersistence(data: PersistedSettingsData): Settings {
        return new Settings({
            currency: data.currency,
            locale: data.locale,
            reminderOffsetsDays: data.reminderOffsetsDays,
            notificationsEnabled: data.notificationsEnabled,
            theme: data.theme,
            expiringThresholdDays: data.expiringThresholdDays,
        });
    }
}

// Forma persistida de la configuración: los mismos campos que CreateSettingsData (no hay id ni derivados). La
// construye el mapper al leer la fila singleton y se la pasa a fromPersistence.
export interface PersistedSettingsData {
    currency: CurrencyCode;
    locale: string;
    reminderOffsetsDays: number[];
    notificationsEnabled: boolean;
    theme: Theme;
    expiringThresholdDays: number;
}

interface SettingsFields {
    currency: CurrencyCode;
    locale: string;
    reminderOffsetsDays: number[];
    notificationsEnabled: boolean;
    theme: Theme;
    expiringThresholdDays: number;
}

function isNonNegativeInteger(value: number): boolean {
    return Number.isInteger(value) && value >= 0;
}
