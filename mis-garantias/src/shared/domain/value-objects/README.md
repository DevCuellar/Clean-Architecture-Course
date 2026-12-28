# Value objects:

Tipos valor compartidos e inmutables: `IsoDate` (fecha de calendario + aritmética determinista),
`CurrencyCode` (divisas soportadas) y `Money` (importe en centavos). Centralizan su validación para
que ninguna entidad reciba fechas, monedas o importes inválidos.
