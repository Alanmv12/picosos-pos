# Conexión futura a MySQL/MariaDB

El proyecto funciona actualmente sin servidor mediante localStorage. Se incluye `database/schema.sql` como esquema complementario para MySQL 8 / MariaDB 10.6+. No se incluye un backend PHP ejecutable ni se debe considerar conectada una base de datos hasta implementar y probar los endpoints.

## Variables

Copia `.env.example` a `.env.local` y configura:

```env
VITE_API_BASE_URL=http://localhost/picosos-api
VITE_KITCHEN_API_ENABLED=true
```

No habilites `VITE_KITCHEN_API_ENABLED` hasta tener los endpoints siguientes. Si no hay API, deja la variable en `false` y el sistema utiliza localStorage.

## Contrato HTTP esperado

Todos los endpoints bajo `/kitchen` deben responder JSON y usar HTTPS fuera de localhost.

- `GET /kitchen/tasks` → devuelve el arreglo de trabajos de cocina.
- `PUT /kitchen/tasks/sync` → recibe `{ "tasks": [...] }` y sincroniza trabajos por `external_task_id`.
- `GET /kitchen/estimates` → devuelve `{ "product-id": { "minutes": 8, "samples": 4 } }`.
- `PUT /kitchen/estimates` → recibe `{ "estimates": { ... } }`.

Los identificadores externos deben ser idempotentes. El backend debe validar estados, cantidades y tiempos, y no confiar en importes ni datos de venta enviados por el navegador. Para múltiples terminales se recomienda que la API sea la fuente de verdad y que las actualizaciones se hagan transaccionalmente.

## Tablas

Ejecuta `database/schema.sql` dentro de la base de datos elegida. Las tablas `kitchen_orders`, `kitchen_tasks` y `product_preparation_estimates` son complementarias; no sustituyen las tablas existentes de turnos y ventas.

## Seguridad

- No poner credenciales de MySQL en variables `VITE_*`: se exponen al navegador.
- La conexión a MySQL debe ocurrir exclusivamente desde PHP/backend.
- Añadir autenticación y autorización antes de exponer la API en una red.
- Configurar CORS solo para los orígenes permitidos.
