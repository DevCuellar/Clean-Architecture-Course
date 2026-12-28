// Implementación SQLite del contrato UserRepository: persiste usuarios en una base de datos SQLite con better-sqlite3.
// A diferencia de la versión en memoria, conserva los usuarios entre reinicios; sin ella, el dominio no tendría una persistencia real.

// Recibe la conexión por constructor (inversión de dependencias): no sabe de dónde sale el fichero ni gestiona su ciclo de vida.

import type Database from "better-sqlite3";
import { ConflictError } from "../../../shared/domain/errors/domain.errors.ts";
import { User } from "../../domain/entities/user.entity.ts";
import type { UserRole } from "../../domain/entities/user.entity.ts";
import type { UserRepository } from "../../domain/repositories/user.repository.ts";


interface UserRow {
    id: string;
    name: string;
    email: string;
    role: UserRole;
}

export class SqliteUserRepository implements UserRepository {

    private readonly db: Database.Database;

    constructor(database: Database.Database) {
        this.db = database;

        this.db.exec(`
            CREATE TABLE IF NOT EXISTS users (
                id    TEXT PRIMARY KEY,
                name  TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                role  TEXT NOT NULL
            );
        `);
    }

    async findByEmail(email: string): Promise<User | undefined> {
        const cleanEmail = User.normalizeEmail(email);

        const row = this.db
            .prepare('SELECT id, name, email, role FROM users WHERE email = ?')
            .get(cleanEmail) as UserRow | undefined;

        if (!row) return undefined;

        return User.create({ name: row.name, email: row.email, role: row.role }, row.id);
    }

    async save(user: User): Promise<void> {
        try {
            this.db
                .prepare('INSERT INTO users (id, name, email, role) VALUES (?, ?, ?, ?)')
                .run(user.id, user.name, user.email, user.role);
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
                throw new ConflictError('El email ya está registrado');
            }
            throw error;
        }
    }

}
