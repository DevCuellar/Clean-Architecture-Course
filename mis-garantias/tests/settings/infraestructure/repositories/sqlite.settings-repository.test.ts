// Tests del repositorio SQLite de Settings: persistencia y consulta reales contra sql.js. Al ser un singleton,
// se prueba get() antes de inicializar (null), el round-trip de save()/get() —incluida la lista
// reminderOffsetsDays serializada como JSON— y que save reemplaza la configuración sin crear filas nuevas.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { Settings } from "../../../../src/settings/domain/entities/settings.entity.ts";
import { SqliteSettingsRepository } from "../../../../src/settings/infraestructure/repositories/sqlite.settings-repository.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteSettingsRepository;

beforeEach(async () => {
    repository = new SqliteSettingsRepository(await createTestDatabase());
});

function buildSettings(overrides: Partial<Parameters<typeof Settings.create>[0]> = {}): Settings {
    return Settings.create({
        currency: 'EUR',
        locale: 'es-ES',
        reminderOffsetsDays: [30, 7, 1],
        notificationsEnabled: true,
        theme: 'system',
        expiringThresholdDays: 30,
        ...overrides,
    });
}

describe('SqliteSettingsRepository', () => {

    test('get devuelve null cuando aún no se ha guardado la configuración', async () => {
        expect(await repository.get()).toBeNull();
    });

    test('guarda la configuración y la recupera entera', async () => {
        const settings = buildSettings();
        await repository.save(settings);

        const found = await repository.get();

        expect(found).toBeInstanceOf(Settings);
        expect(found).toEqual(settings);
    });

    test('conserva la lista reminderOffsetsDays (serializada como JSON)', async () => {
        await repository.save(buildSettings({ reminderOffsetsDays: [60, 14, 3] }));

        const found = await repository.get();

        expect(found?.reminderOffsetsDays).toEqual([60, 14, 3]);
    });

    test('save reemplaza la configuración singleton en lugar de crear otra fila', async () => {
        await repository.save(buildSettings({ theme: 'light' }));
        await repository.save(buildSettings({ theme: 'dark' }));

        const found = await repository.get();

        expect(found?.theme).toBe('dark');
    });
});
