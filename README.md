# Simulador de ecosistemas (Angular)

Simulación de un ecosistema pradera: **pasto** (recurso), **conejos** (presa) y **zorros**
(depredador), afectados por **temperatura** y **lluvia**. El proyecto es 100% Angular y usa,
de forma intencional, las tres tecnologías de workers de la plataforma web más
`postMessage` y `SharedArrayBuffer`.

## Arquitectura

| Tecnología | Archivo | Rol en el caso de estudio |
|---|---|---|
| **Web Worker** | `src/app/workers/ecosystem-simulation.worker.ts` | Ejecuta el modelo depredador-presa (tipo Lotka-Volterra) en un hilo aparte, para que los cálculos numéricos nunca bloqueen la interfaz. |
| **SharedArrayBuffer** | usado dentro del Web Worker | Guarda el estado vivo de la población (`grass`, `rabbits`, `foxes`, `temperature`, `rainfall`, `tickCount`) en memoria compartida, actualizada con `Atomics`. |
| **postMessage** | worker ⇄ `SimulationEngineService`, y `MessagePort` del Shared Worker | Envía comandos (`start`, `pause`, `reset`, `updateParameters`, `updateEnvironment`) y notificaciones (`tick`, `started`, `paused`) entre hilos. |
| **Shared Worker** | `src/app/workers/region-sync.worker.ts` | Simula varias "regiones" del ecosistema: si abres varias pestañas, todas comparten el mismo Shared Worker y reciben eventos climáticos globales (sequía / tormenta) en tiempo real. |
| **Service Worker** | `src/service-worker.js` | Cachea la aplicación para que funcione sin conexión y añade las cabeceras `Cross-Origin-Opener-Policy` / `Cross-Origin-Embedder-Policy`, necesarias para habilitar `SharedArrayBuffer` en el navegador. |

## Paleta de color y su relación con el caso de estudio

- **Verde (`--color-grass-green`, `#4ade80`)** → el pasto, el recurso base del ecosistema.
- **Amarillo (`--color-sun-yellow`, `#f4c430`)** → energía solar / población de conejos (el
  eslabón que convierte recurso en energía disponible para el depredador).
- **Azul (`--color-water-blue`, `#38bdf8`)** → el agua/lluvia y la población de zorros, el
  regulador final del sistema.

Los tres colores conviven en un fondo "bosque nocturno" (`--color-deep-forest`) que evoca una
estación de campo, y se usan de forma consistente en el gráfico de poblaciones, los controles y
los indicadores de estado.

## Cómo ejecutar

```bash
npm install
npm start
```

Angular servirá la app en `http://localhost:4200`.

> **Nota sobre `SharedArrayBuffer`:** los navegadores solo lo habilitan en contextos con
> aislamiento de origen cruzado (COOP/COEP). El Service Worker de este proyecto inyecta esas
> cabeceras en cada respuesta, pero **solo entran en vigor después de que el Service Worker
> tome el control de la página** (recarga la pestaña una vez tras la primera carga). Si tu
> servidor de despliegue puede añadir esas cabeceras directamente, es la opción más robusta
> en producción. Si no está disponible, el motor de simulación cae automáticamente a un
> `ArrayBuffer` normal — la app sigue funcionando igual, solo sin memoria compartida real.

## Estructura del proyecto

```
src/
  app/
    models/ecosystem.model.ts        // Tipos compartidos entre la app y los workers
    workers/
      ecosystem-simulation.worker.ts // Web Worker + SharedArrayBuffer
      region-sync.worker.ts          // Shared Worker
    services/
      simulation-engine.service.ts   // Envuelve el Web Worker
      region-sync.service.ts         // Envuelve el Shared Worker
      service-worker-manager.service.ts
    components/
      control-panel/                 // Iniciar / pausar / reiniciar y parámetros del modelo
      environment-panel/             // Temperatura y lluvia
      region-panel/                  // Estado de regiones/eventos climáticos globales
      population-chart/              // Gráfico canvas del historial de población
    app.component.*                  // Layout raíz
  service-worker.js                  // Service Worker (caché + cabeceras COOP/COEP)
```
