// Raíz de composición: el único lugar donde se instancian implementaciones concretas (repositorios SQLite y
// servicios) y se cablean los casos de uso. La UI nunca hace `new` de un repositorio ni de un caso de uso;
// recibe este contenedor ya montado. Así se respeta la inversión de dependencias: presentación depende de
// casos de uso, que dependen de interfaces de dominio, no de SQLite. Sin este fichero, el cableado se
// filtraría por las pantallas y la arquitectura limpia se rompería.

import type { SQLiteDatabase } from 'expo-sqlite';

import { SystemClock } from '@/shared/infraestructure/services/system.clock';
import { CryptoIdGenerator } from '@/shared/infraestructure/services/crypto.id-generator';
import type { Clock } from '@/shared/domain/services/clock';
import type { IdGenerator } from '@/shared/domain/services/id-generator';

import { SqliteProductRepository } from '@/products/infraestructure/repositories/sqlite.product-repository';
import { SqliteWarrantyRepository } from '@/warranties/infraestructure/repositories/sqlite.warranty-repository';
import { SqliteCategoryRepository } from '@/categories/infraestructure/repositories/sqlite.category-repository';
import { SqliteStoreRepository } from '@/stores/infraestructure/repositories/sqlite.store-repository';
import { SqliteClaimRepository } from '@/claims/infraestructure/repositories/sqlite.claim-repository';
import { SqliteReminderRepository } from '@/reminders/infraestructure/repositories/sqlite.reminder-repository';
import { SqliteAttachmentRepository } from '@/attachments/infraestructure/repositories/sqlite.attachment-repository';
import { SqliteSettingsRepository } from '@/settings/infraestructure/repositories/sqlite.settings-repository';

import { ListProductsUseCase } from '@/products/application/use-cases/list-products.use-case';
import { FindProductByIdUseCase } from '@/products/application/use-cases/find-product-by-id.use-case';
import { CreateProductUseCase } from '@/products/application/use-cases/create-product.use-case';
import { DeleteProductUseCase } from '@/products/application/use-cases/delete-product.use-case';

import { ListWarrantiesUseCase } from '@/warranties/application/use-cases/list-warranties.use-case';
import { ListWarrantiesByProductUseCase } from '@/warranties/application/use-cases/list-warranties-by-product.use-case';
import { CreateWarrantyUseCase } from '@/warranties/application/use-cases/create-warranty.use-case';

import { ListCategoriesUseCase } from '@/categories/application/use-cases/list-categories.use-case';
import { CreateCategoryUseCase } from '@/categories/application/use-cases/create-category.use-case';

import { ListStoresUseCase } from '@/stores/application/use-cases/list-stores.use-case';
import { CreateStoreUseCase } from '@/stores/application/use-cases/create-store.use-case';

import { GetSettingsUseCase } from '@/settings/application/use-cases/get-settings.use-case';
import { SaveSettingsUseCase } from '@/settings/application/use-cases/save-settings.use-case';

import { ListAttachmentsByOwnerUseCase } from '@/attachments/application/use-cases/list-attachments-by-owner.use-case';
import { CreateAttachmentUseCase } from '@/attachments/application/use-cases/create-attachment.use-case';

import { ListRemindersByWarrantyUseCase } from '@/reminders/application/use-cases/list-reminders-by-warranty.use-case';
import { CreateReminderUseCase } from '@/reminders/application/use-cases/create-reminder.use-case';
import { DeleteReminderUseCase } from '@/reminders/application/use-cases/delete-reminder.use-case';

// Servicios compartidos que inyectan tiempo e identidad en los casos de uso.
export interface AppServices {
  clock: Clock;
  idGenerator: IdGenerator;
}

// Casos de uso agrupados por contexto de negocio. La UI consume estos objetos, nunca los repositorios.
export interface AppUseCases {
  products: {
    list: ListProductsUseCase;
    findById: FindProductByIdUseCase;
    create: CreateProductUseCase;
    delete: DeleteProductUseCase;
  };
  warranties: {
    list: ListWarrantiesUseCase;
    listByProduct: ListWarrantiesByProductUseCase;
    create: CreateWarrantyUseCase;
  };
  categories: {
    list: ListCategoriesUseCase;
    create: CreateCategoryUseCase;
  };
  stores: {
    list: ListStoresUseCase;
    create: CreateStoreUseCase;
  };
  settings: {
    get: GetSettingsUseCase;
    save: SaveSettingsUseCase;
  };
  attachments: {
    listByOwner: ListAttachmentsByOwnerUseCase;
    create: CreateAttachmentUseCase;
  };
  reminders: {
    listByWarranty: ListRemindersByWarrantyUseCase;
    create: CreateReminderUseCase;
    delete: DeleteReminderUseCase;
  };
}

export interface AppContainer {
  services: AppServices;
  useCases: AppUseCases;
}

// Construye el contenedor a partir de una conexión SQLite ya migrada. Se llama una sola vez (memoizado en el
// provider) para no recrear repositorios ni casos de uso en cada render.
export function createContainer(db: SQLiteDatabase): AppContainer {
  // Servicios: el único punto que toca el reloj real y genera identidad.
  const clock = new SystemClock();
  const idGenerator = new CryptoIdGenerator();

  // Repositorios concretos (SQLite). Reciben la conexión por constructor: inversión de dependencias.
  const productRepo = new SqliteProductRepository(db);
  const warrantyRepo = new SqliteWarrantyRepository(db);
  const categoryRepo = new SqliteCategoryRepository(db);
  const storeRepo = new SqliteStoreRepository(db);
  const claimRepo = new SqliteClaimRepository(db);
  const reminderRepo = new SqliteReminderRepository(db);
  const attachmentRepo = new SqliteAttachmentRepository(db);
  const settingsRepo = new SqliteSettingsRepository(db);

  const useCases: AppUseCases = {
    products: {
      list: new ListProductsUseCase({ repository: productRepo }),
      findById: new FindProductByIdUseCase({ repository: productRepo }),
      create: new CreateProductUseCase({ products: productRepo, categories: categoryRepo, stores: storeRepo, idGenerator, clock }),
      delete: new DeleteProductUseCase({ products: productRepo, warranties: warrantyRepo, claims: claimRepo, reminders: reminderRepo, attachments: attachmentRepo }),
    },
    warranties: {
      list: new ListWarrantiesUseCase({ repository: warrantyRepo }),
      listByProduct: new ListWarrantiesByProductUseCase({ repository: warrantyRepo }),
      create: new CreateWarrantyUseCase({ warranties: warrantyRepo, products: productRepo, idGenerator, clock }),
    },
    categories: {
      list: new ListCategoriesUseCase({ repository: categoryRepo }),
      create: new CreateCategoryUseCase({ repository: categoryRepo, idGenerator, clock }),
    },
    stores: {
      list: new ListStoresUseCase({ repository: storeRepo }),
      create: new CreateStoreUseCase({ repository: storeRepo, idGenerator, clock }),
    },
    settings: {
      get: new GetSettingsUseCase({ repository: settingsRepo }),
      save: new SaveSettingsUseCase({ repository: settingsRepo }),
    },
    attachments: {
      listByOwner: new ListAttachmentsByOwnerUseCase({ repository: attachmentRepo }),
      create: new CreateAttachmentUseCase({ attachments: attachmentRepo, products: productRepo, warranties: warrantyRepo, claims: claimRepo, idGenerator, clock }),
    },
    reminders: {
      listByWarranty: new ListRemindersByWarrantyUseCase({ repository: reminderRepo }),
      create: new CreateReminderUseCase({ reminders: reminderRepo, warranties: warrantyRepo, idGenerator, clock }),
      delete: new DeleteReminderUseCase({ repository: reminderRepo }),
    },
  };

  return { services: { clock, idGenerator }, useCases };
}
