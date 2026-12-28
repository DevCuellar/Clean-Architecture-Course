# shared/domain/services

Puertos (interfaces) de servicios transversales que el dominio define y la infraestructura implementa.
Permiten que los casos de uso obtengan dependencias no deterministas (identificadores, fecha actual) sin
acoplarse a una tecnología concreta y manteniéndolas sustituibles en los tests.

- `id-generator.ts` — genera identificadores únicos para las entidades.
- `clock.ts` — provee la fecha actual (ISO `YYYY-MM-DD`) sin leer el reloj del sistema desde el dominio.
