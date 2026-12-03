# Optimizador de cocina — Picoso's POS

## Objetivo

Recomendar una secuencia de preparación para una cocina con una sola persona. Cada unidad de producto enviada a cocina es un trabajo no interrumpible. El cocinero conserva la decisión final: la cola es una recomendación y puede iniciar manualmente cualquier producto pendiente.

## Modelo

- Máquina única: la persona que prepara.
- Trabajo: una unidad de producto enviada a cocina.
- `p_i`: duración estimada en minutos.
- `r_i`: hora de recepción de la comanda.
- `C_i`: hora de finalización calculada.
- `q(i)`: comanda a la que pertenece el producto.

Para una secuencia `π`, el reloj inicia en el instante de optimización `t0`:

`S_i = max(C_anterior, r_i, t0)`

`C_i = S_i + p_i`

La función de costo implementada es:

`F(π) = α Σ_i w_q(i) (C_i - r_i) + β Σ_q max(0, C_q - d_q)`

`C_q` es la finalización del último producto de la comanda. El retraso se penaliza una sola vez por comanda. `d_q` es opcional: no se inventa un objetivo de entrega. Hasta que el negocio configure objetivos, el término de retraso vale cero.

El peso de antigüedad implementado es `w = 1 + min(2, edad_en_minutos / 10)`. Es una regla inicial acotada para favorecer comandas antiguas; debe validarse con el negocio.

## Algoritmo genético

- Cromosoma: permutación de IDs de trabajos pendientes.
- Población inicial: FIFO, SPT, prioridad por antigüedad y secuencias aleatorias.
- Selección: torneo de tamaño 3.
- Cruce: Order Crossover (OX).
- Mutación: intercambio de dos posiciones (swap).
- Elitismo: 2 individuos.
- Parámetros iniciales: 60 individuos, 100 generaciones, cruce 0.85, mutación 0.15, parada por 20 generaciones sin mejora.

El planificador compara GA, FIFO y SPT y devuelve el de menor costo. Esto evita mostrar una recomendación genética cuando una regla sencilla obtiene un resultado mejor.

## Reglas operativas

1. Solo se optimizan trabajos pendientes.
2. Un trabajo iniciado queda bloqueado y no se reordena.
3. Solo se permite una tarea `in_progress` a la vez.
4. Los productos enviados se convierten en trabajos unitarios para permitir preparar cada unidad individualmente.
5. Las cantidades ya enviadas no se pueden reducir desde la comanda; primero se debe cancelar el trabajo pendiente desde Cocina. Las preparaciones ya iniciadas no se cancelan desde la interfaz.
6. La pantalla de cocina muestra las recomendaciones, pero permite iniciar cualquier trabajo pendiente.

## Estimación progresiva

Cada producto tiene un tiempo inicial `tiempoPreparacion` en `src/data/menu.js`. Son valores de arranque ilustrativos y editables, no mediciones reales. Al completar una preparación se registra el tiempo real y se actualiza el estimado con promedio móvil exponencial:

`estimado_nuevo = 0.25 * observado + 0.75 * estimado_anterior`

La estimación aprendida se guarda por ID de producto en el navegador.

## Almacenamiento

El modo predeterminado es localStorage:

- `picosos-kitchen-tasks-v1`: trabajos, estados y tiempos.
- `picosos-kitchen-estimates-v1`: estimaciones aprendidas.
- `picosos-kitchen-decisions-v1`: registro limitado de decisiones para medir aceptación de recomendaciones.
- `picosos-mesas`: mesas y cantidades enviadas a cocina.

El almacenamiento local es adecuado para pruebas en una sola computadora. No sincroniza varias terminales ni constituye una base de datos central.

## Limitaciones conocidas

- Los tiempos iniciales deben calibrarse con mediciones reales.
- No se modelan preparaciones paralelas, hornos/freidoras múltiples, pausas ni dependencias entre ingredientes.
- Las unidades se modelan como trabajos independientes; si una preparación real se hace por lotes, habrá que ampliar el modelo.
- Si el navegador se cierra mientras una tarea está en preparación, su estado queda guardado, pero el cronómetro depende del reloj local.
- Los estados de cocina aún no se integran con el proceso de cobro del POS.
