// Implementación SQLite del contrato PaymentRepository: persiste pagos en una base de datos SQLite con better-sqlite3.
// A diferencia de la versión en memoria, conserva los pagos entre reinicios; sin ella, el dominio no tendría una persistencia real.

// Recibe la conexión por constructor (inversión de dependencias): no sabe de dónde sale el fichero ni gestiona su ciclo de vida.

import type Database from "better-sqlite3";
import { ConflictError } from "../../../shared/domain/errors/domain.errors.ts";
import { Payment } from "../../domain/entities/payment.entity.ts";
import type { PaymentStatus } from "../../domain/entities/payment.entity.ts";
import type { PaymentRepository } from "../../domain/repositories/payment.repository.ts";


interface PaymentRow {
    id: string;
    reference: string;
    amount: number;
    status: PaymentStatus;
    customer_id: string;
}

export class SqlitePaymentRepository implements PaymentRepository {

    private readonly db: Database.Database;

    constructor(database: Database.Database) {
        this.db = database;

        this.db.exec(`
            CREATE TABLE IF NOT EXISTS payments (
                id          TEXT PRIMARY KEY,
                reference   TEXT NOT NULL,
                amount      REAL NOT NULL,
                status      TEXT NOT NULL,
                customer_id TEXT NOT NULL
            );
        `);
    }

    async save(payment: Payment): Promise<void> {
        try {
            this.db
                .prepare('INSERT INTO payments (id, reference, amount, status, customer_id) VALUES (?, ?, ?, ?, ?)')
                .run(payment.id, payment.reference, payment.amount, payment.status, payment.customerId);
        } catch (error) {
            if (error instanceof Error && 'code' in error && error.code === 'SQLITE_CONSTRAINT_PRIMARYKEY') {
                throw new ConflictError('El pago ya está registrado');
            }
            throw error;
        }
    }

    async findById(id: string): Promise<Payment | undefined> {
        const row = this.db
            .prepare('SELECT id, reference, amount, status, customer_id FROM payments WHERE id = ?')
            .get(id) as PaymentRow | undefined;

        if (!row) return undefined;

        return this.toPayment(row);
    }

    async findAll(): Promise<Payment[]> {
        const rows = this.db
            .prepare('SELECT id, reference, amount, status, customer_id FROM payments')
            .all() as PaymentRow[];

        return rows.map((row) => this.toPayment(row));
    }

    // Rehidrata una instancia de dominio desde una fila: la factoría vuelve a validar y normalizar.
    private toPayment(row: PaymentRow): Payment {
        return Payment.create({
            reference: row.reference,
            amount: row.amount,
            customerId: row.customer_id,
            status: row.status,
        }, row.id);
    }

}
