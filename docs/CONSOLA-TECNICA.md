# Consola técnica del optimizador

Picoso's POS conserva su interfaz visual para la operación diaria. La información técnica del planificador se consulta desde una consola independiente de Node.js.

## Requisitos

- Node.js 18 o superior.
- Dependencias del proyecto instaladas con `npm install`.

## Comandos

```bash
# Ejecuta el escenario demostrativo incluido
npm run optimizer:console

# Analiza un archivo JSON propio
npm run optimizer:console -- analyze examples/kitchen-queue.json

# Repite la comparación con 30 semillas distintas
npm run optimizer:console -- benchmark 30

# Reproducir exactamente el mismo escenario y semilla
npm run optimizer:console -- demo --seed 123 --now 1796155200000

# Ver ayuda
npm run optimizer:console -- help
```

Para analizar un archivo externo:

```bash
npm run optimizer:console -- analyze /ruta/absoluta/cola.json --seed 123 --now 1796155200000
```

## Formato de entrada

El archivo puede ser un arreglo de tareas o un objeto con `tasks` y `now`. Cada tarea requiere `id`, `estimatedMinutes` y `createdAt`. Se recomienda incluir `orderId`, `orderLabel`, `productName` y `status`.

```json
{
  "now": 1796155200000,
  "tasks": [
    {
      "id": "T-001",
      "orderId": "MESA-1",
      "orderLabel": "Mesa 1",
      "productName": "Alitas 1/2 kg",
      "estimatedMinutes": 12,
      "createdAt": 1796154600000,
      "status": "pending"
    }
  ]
}
```

`createdAt`, `dueAt` y `now` se expresan en milisegundos Unix. Los trabajos con estado distinto de `pending` se excluyen del análisis.

## Qué muestra

- Cola de entrada y antigüedad de cada trabajo.
- Costo Fitness de GA, FIFO y SPT.
- Método seleccionado por menor costo.
- Semilla, generaciones y parámetros genéticos.
- Tiempo de cálculo medido localmente.
- Secuencia recomendada con tiempos estimados de inicio y fin.
- Benchmark de variabilidad entre semillas.

El costo Fitness es una métrica matemática interna, no dinero ni minutos. La comparación solo es válida si los métodos usan el mismo conjunto de tareas, el mismo instante de evaluación y los mismos parámetros de costo.

## Reproducibilidad

El Algoritmo Genético utiliza un generador pseudoaleatorio con semilla (Mulberry32). Con el mismo archivo de entrada, `now` y `seed`, el resultado es reproducible. En la aplicación, la hora y semilla de evaluación se conservan mientras la cola no cambie; una modificación de los trabajos genera una nueva evaluación. En `benchmark`, el instante y el conjunto de tareas se mantienen fijos mientras cambia la semilla.

## Límite de integración

Esta consola es una herramienta de diagnóstico y experimentación. No lee directamente el `localStorage` del navegador ni controla una sesión de Vite. Para analizar una cola real, exporta sus tareas a JSON o conecta el proyecto a un backend/API compartido y guarda una exportación JSON. La interfaz visual no muestra trazas técnicas: sigue enfocada en la operación del POS y de cocina.
