// Tests del caso de uso SaveSettingsUseCase: comprueba que guarda y devuelve la configuración, que queda
// persistida y recuperable igual, y que una entrada inválida se rechaza con ValidationError. Usa el
// repositorio SQLite real (sql.js), sin mocks.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { SaveSettingsUseCase } from "../../../../src/settings/application/use-cases/save-settings.use-case.ts";
import { SqliteSettingsRepository } from "../../../../src/settings/infraestructure/repositories/sqlite.settings-repository.ts";
import { Settings, type CreateSettingsData } from "../../../../src/settings/domain/entities/settings.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteSettingsRepository;
let useCase: SaveSettingsUseCase;

beforeEach(async () => {
    repository = new SqliteSettingsRepository(await createTestDatabase());
    useCase = new SaveSettingsUseCase({ repository });
});

function validInput(overrides: Partial<CreateSettingsData> = {}): CreateSettingsData {
    return {
        currency: 'EUR',
        locale: 'es-ES',
        reminderOffsetsDays: [30, 7, 1],
        notificationsEnabled: true,
        theme: 'system',
        expiringThresholdDays: 30,
        ...overrides,
    };
}

describe('SaveSettingsUseCase', () => {

    test('guarda y devuelve la configuración', async () => {
        const settings = await useCase.execute(validInput());

        expect(settings).toBeInstanceOf(Settings);
        expect(settings.locale).toBe('es-ES');
    });

    test('persiste la configuración y el repositorio la devuelve igual', async () => {
        const settings = await useCase.execute(validInput());

        expect(await repository.get()).toEqual(settings);
    });

    test('rechaza la configuración con datos inválidos', async () => {
        await expect(useCase.execute(validInput({ theme: 'rosa' as never }))).rejects.toThrow(ValidationError);
    });

});
