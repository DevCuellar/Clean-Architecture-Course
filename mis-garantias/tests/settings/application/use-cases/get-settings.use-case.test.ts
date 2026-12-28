// Tests del caso de uso GetSettingsUseCase: devuelve la configuración cuando existe y lanza NotFoundError
// cuando aún no se ha inicializado. Usa el repositorio SQLite real sembrado con una entidad construida
// directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { GetSettingsUseCase } from "../../../../src/settings/application/use-cases/get-settings.use-case.ts";
import { SqliteSettingsRepository } from "../../../../src/settings/infraestructure/repositories/sqlite.settings-repository.ts";
import { Settings } from "../../../../src/settings/domain/entities/settings.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteSettingsRepository;
let useCase: GetSettingsUseCase;

beforeEach(async () => {
    repository = new SqliteSettingsRepository(await createTestDatabase());
    useCase = new GetSettingsUseCase({ repository });
});

describe('GetSettingsUseCase', () => {

    test('devuelve la configuración cuando existe', async () => {
        const settings = Settings.create({
            currency: 'EUR',
            locale: 'es-ES',
            reminderOffsetsDays: [30, 7, 1],
            notificationsEnabled: true,
            theme: 'system',
            expiringThresholdDays: 30,
        });
        await repository.save(settings);

        expect(await useCase.execute()).toEqual(settings);
    });

    test('lanza NotFoundError cuando aún no se ha inicializado', async () => {
        await expect(useCase.execute()).rejects.toThrow(NotFoundError);
    });

});
