# 🌶 Picoso's POS

Punto de venta para Picoso's Snack, desarrollado con React 18 y Vite. Incluye gestión de mesas, comandas, cobro en efectivo, reportes Excel y un módulo de cocina con recomendación de secuencias mediante Algoritmo Genético.

## Requisitos

- Node.js 18 o superior (recomendado Node.js 20 LTS).
- npm.

## Instalar y ejecutar en Linux

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`. Para generar la versión de producción: `npm run build`; para previsualizarla: `npm run preview`.

## Funciones

- Menú por categorías y gestión de 8 mesas + pedidos para llevar.
- Comandas, cobro en efectivo y reportes de turno en Excel.
- Pantalla Cocina: enviar productos, iniciar y terminar preparaciones, cancelar trabajos pendientes.
- Optimización de cola con GA, comparada automáticamente contra FIFO y SPT.
- Tiempos iniciales editables por producto y ajuste progresivo con tiempos reales.
- Persistencia local para pruebas en una sola computadora.
- Esquema SQL y contrato de API documentados para conectar MySQL/MariaDB posteriormente.

## Uso de Cocina

1. Abre una mesa y agrega productos.
2. Pulsa **ENVIAR A COCINA**. Cada unidad pendiente se convierte en un trabajo individual.
3. Regresa a la pantalla de mesas y abre **Cocina**.
4. El planificador calcula una recomendación. Puedes volver a calcularla con **Optimizar cola**.
5. Pulsa **Preparar** en el trabajo que el cocinero vaya a realizar y después **Marcar terminado**.
6. El sistema registra el tiempo real y actualiza gradualmente la estimación de ese producto.

El optimizador no inicia trabajos automáticamente y no permite dos preparaciones simultáneas. La persona encargada conserva el control del orden.

## Algoritmo

El módulo modela una máquina única (un preparador) y trabajos no interrumpibles. El cromosoma es una permutación de IDs de preparación. Usa selección por torneo, Order Crossover, mutación swap y elitismo. La función de costo combina espera ponderada por antigüedad y retraso por comanda cuando se configure un tiempo objetivo. El planificador muestra el mejor resultado entre GA, FIFO y SPT.

Los tiempos agregados inicialmente a `src/data/menu.js` son valores de arranque ilustrativos; deben medirse y ajustarse en el negocio. Detalles matemáticos y limitaciones: `docs/OPTIMIZADOR-COCINA.md`.

## Persistencia y base de datos

Por defecto no requiere PHP ni MySQL: usa localStorage del navegador. Esto no sincroniza varias computadoras. Para una instalación multiusuario se necesita backend y base de datos central.

- Esquema: `database/schema.sql`.
- Variables de configuración: `.env.example`.
- Contrato de endpoints y notas de seguridad: `docs/BASE-DE-DATOS.md`.

No se incluye backend PHP; la base de datos no queda conectada automáticamente. No guardes credenciales de base de datos en variables `VITE_*`.

## Estructura nueva

```text
src/
├── algorithms/genetic/   # Fitness, población, selección, cruce y mutación
├── kitchen/              # Planificador, estimador y repositorio
├── components/kitchen/   # Pantalla de cocina
└── hooks/useCocina.js    # Estado y operaciones de cocina
```

## Consola técnica del optimizador

La interfaz visual se mantiene enfocada en la operación. Para revisar costos Fitness, generaciones, semilla, parámetros, tiempo de cálculo y secuencia recomendada, utiliza la consola de Node:

```bash
npm run optimizer:console -- help
npm run optimizer:console                 # escenario demo
npm run optimizer:console -- analyze examples/kitchen-queue.json
npm run optimizer:console -- benchmark 30
```

Desde la pantalla Cocina puedes usar **Exportar cola** para descargar los trabajos actuales en JSON. Después analiza el archivo descargado:

```bash
npm run optimizer:console -- analyze ~/Descargas/picosos-cola-....json --seed 123
```

La consola es independiente de Vite y no imprime diagnósticos técnicos dentro de la interfaz visual. Consulta `docs/CONSOLA-TECNICA.md` para el formato de entrada y las opciones.

## Comandos de la aplicación

```bash
npm install
npm run dev
npm run build
npm run preview
```
