// Fragmento de referencia para CABLEAR el feature en src/app.composition.ts (NO es un archivo del feature).
// La composición es el único sitio donde se instancian implementaciones concretas y se inyectan hacia dentro.
// Añade cada línea bajo el bloque correspondiente (respeta los comentarios organizadores //! ...).

// --- imports (arriba del archivo) ---
import { InMemory__Entity__Repository } from "./__context__/infraestructure/repositories/in-memory.__entity__-repository.ts";
import { Create__Entity__UseCase } from "./__context__/application/use-cases/__action__.use-case.ts";
import { Find__Entity__ByIdUseCase } from "./__context__/application/use-cases/find-__entity__-by-id.use-case.ts";
import { List__Context__UseCase } from "./__context__/application/use-cases/list-__context__.use-case.ts";
import { Create__Entity__Controller } from "./__context__/presentation/controllers/__action__.controller.ts";
import { Find__Entity__ByIdController } from "./__context__/presentation/controllers/find-__entity__-by-id.controller.ts";
import { List__Context__Controller } from "./__context__/presentation/controllers/list-__context__.controller.ts";
import { create__Context__Router } from "./__context__/presentation/routes/__context__.routes.ts";

// --- dentro de createApp() ---

//! Repositorios
const __entity__Repository = new InMemory__Entity__Repository();

//! Servicios
// Reutiliza el idGenerator ya existente en la composición (const idGenerator = new CryptoIdGenerator()).

//! Casos de uso
const create__Entity__UseCase = new Create__Entity__UseCase(__entity__Repository, idGenerator);
const find__Entity__ByIdUseCase = new Find__Entity__ByIdUseCase(__entity__Repository);
const list__Context__UseCase = new List__Context__UseCase(__entity__Repository);

//! Controladores
const create__Entity__Controller = new Create__Entity__Controller(create__Entity__UseCase);
const find__Entity__ByIdController = new Find__Entity__ByIdController(find__Entity__ByIdUseCase);
const list__Context__Controller = new List__Context__Controller(list__Context__UseCase);

//! Rutas de la app
router.use('/__context__', create__Context__Router(create__Entity__Controller, find__Entity__ByIdController, list__Context__Controller));
