// Esquema SQLite de la app: el nombre del fichero de base de datos, la versión del esquema y el DDL que crea
// todas las tablas. Centralizarlo aquí evita que cada repositorio invente su propia tabla y da un único sitio
// donde leer la estructura real que persisten los mappers (columnas snake_case <-> campos camelCase del dominio).

// Nombre del fichero físico de la base de datos (expo-sqlite lo guarda en el directorio de la app).
export const DATABASE_NAME = 'mis-garantias.db';

// Versión del esquema. Se compara contra PRAGMA user_version para decidir si hay que migrar. Súbela y añade
// un bloque de migración en database.ts cada vez que cambie la estructura de las tablas.
export const DATABASE_VERSION = 1;

// DDL de la versión 1. Un único script idempotente (IF NOT EXISTS) con todas las tablas y sus índices.
// Convenciones: id TEXT (uuid del dominio), fechas ISO como TEXT 'YYYY-MM-DD', booleanos como INTEGER 0/1,
// importes como enteros de centavos, y los campos opcionales como columnas NULL.
export const SCHEMA_V1_SQL = `
PRAGMA journal_mode = 'wal';
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    icon TEXT NOT NULL,
    color TEXT NOT NULL,
    default_warranty_months INTEGER NOT NULL,
    is_system INTEGER NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS stores (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    website TEXT,
    phone TEXT,
    email TEXT,
    address TEXT,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    brand TEXT,
    model TEXT,
    serial_number TEXT,
    category_id TEXT NOT NULL,
    store_id TEXT,
    purchase_date TEXT NOT NULL,
    purchase_price_amount_cents INTEGER,
    purchase_price_currency TEXT,
    image_uri TEXT,
    notes TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_store_id ON products (store_id);

CREATE TABLE IF NOT EXISTS warranties (
    id TEXT PRIMARY KEY NOT NULL,
    product_id TEXT NOT NULL,
    type TEXT NOT NULL,
    provider TEXT NOT NULL,
    start_date TEXT NOT NULL,
    duration_months INTEGER NOT NULL,
    end_date TEXT NOT NULL,
    policy_number TEXT,
    coverage TEXT,
    contact_phone TEXT,
    contact_email TEXT,
    is_archived INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_warranties_product_id ON warranties (product_id);

CREATE TABLE IF NOT EXISTS claims (
    id TEXT PRIMARY KEY NOT NULL,
    warranty_id TEXT NOT NULL,
    issue TEXT NOT NULL,
    status TEXT NOT NULL,
    ticket_number TEXT,
    opened_at TEXT NOT NULL,
    resolved_at TEXT,
    resolution TEXT,
    updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_claims_warranty_id ON claims (warranty_id);

CREATE TABLE IF NOT EXISTS reminders (
    id TEXT PRIMARY KEY NOT NULL,
    warranty_id TEXT NOT NULL,
    offset_days INTEGER NOT NULL,
    fire_at TEXT NOT NULL,
    notification_id TEXT,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_reminders_warranty_id ON reminders (warranty_id);
CREATE INDEX IF NOT EXISTS idx_reminders_status ON reminders (status);

CREATE TABLE IF NOT EXISTS attachments (
    id TEXT PRIMARY KEY NOT NULL,
    owner_type TEXT NOT NULL,
    owner_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    file_uri TEXT NOT NULL,
    file_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_attachments_owner ON attachments (owner_type, owner_id);

CREATE TABLE IF NOT EXISTS settings (
    id INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
    currency TEXT NOT NULL,
    locale TEXT NOT NULL,
    reminder_offsets_days TEXT NOT NULL,
    notifications_enabled INTEGER NOT NULL,
    theme TEXT NOT NULL,
    expiring_threshold_days INTEGER NOT NULL
);
`;
