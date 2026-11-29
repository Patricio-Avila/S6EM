# Planta MHD Aluminio (PI3)

Simulador 3D de una planta de colada de aluminio. El metal líquido se mueve con bombas de inducción lineal: un campo magnético viajero que lo arrastra sin tocarlo. Corre en el navegador con Three.js r128 y todo vive en un solo archivo, `planta_mhd.html`.

Versión publicada (privada, se abre con tu cuenta de Claude): https://claude.ai/artifact/741s3tJ3xijDBYnwmeLYHU

## Archivos

| Archivo | Para qué |
|---|---|
| `planta_mhd.html` | El simulador completo: estilos (CSS), página (HTML) y código (JavaScript). Es el archivo que se edita. |
| `versiones_anteriores/` | Las dos versiones originales que se unieron. Solo de consulta. |
| `.claude/serve.js` | Servidor local mínimo en Node: `node .claude/serve.js` y abre `http://localhost:8737`. |
| `.claude/build_artifact.js` | Genera `.claude/artifact/planta_mhd.html`, la copia que se publica en claude.ai. |
| `.claude/launch.json` | Vista previa dentro de la app de escritorio de Claude. |

## Abrirlo en WebStorm

1. Instala [WebStorm](https://www.jetbrains.com/webstorm/), el IDE de JetBrains para HTML y JavaScript. Es gratis para uso no comercial (aprender, proyectos escolares): elige esa opción la primera vez que lo abras. Si tienes la licencia educativa de JetBrains, también sirve.
2. **File → Open** y elige la carpeta `PI3`.
3. Excluye las copias para que las búsquedas no muestren funciones repetidas: clic derecho en `versiones_anteriores` → **Mark Directory as → Excluded**. Haz lo mismo con `.claude/artifact`.
4. Para correrlo: clic derecho en `planta_mhd.html` → **Run 'planta_mhd.html'**, o usa los íconos de navegador que aparecen arriba a la derecha del editor.
5. Para depurarlo: clic derecho en `planta_mhd.html` → **Debug 'planta_mhd.html'** (abre Chrome o Edge conectado al IDE). Pon un punto de interrupción con clic en el margen, junto al número de línea. Aunque el código está dentro de `<script>` en el HTML, WebStorm lo depura igual.

Atajos útiles (teclado de Windows):

| Atajo | Qué hace |
|---|---|
| **Shift Shift** | Buscar cualquier cosa; escribe `compute` y saltas a la función. |
| **Ctrl+B** o Ctrl+clic | Ir a la definición de lo que está bajo el cursor. |
| **Alt+F7** | Ver todos los lugares donde se usa una función o variable. |
| **Ctrl+Shift+F** | Buscar texto en todo el proyecto. |
| **Alt+F8** (en pausa) | Evaluar una expresión, por ejemplo `indPhys(0, 1.5)`. |

WebStorm guarda una **Local History** de cada archivo (clic derecho → **Local History → Show History**): ahí ves cada cambio aunque no uses Git.

## Claude dentro de WebStorm

Claude Code ya está instalado en este equipo (comando `claude`). Para conectarlo al IDE:

1. **Settings → Plugins → Marketplace**, busca **Claude Code** (de Anthropic), instálalo y reinicia WebStorm.
2. Abre la terminal del IDE (**Alt+F12**). Se abre en la carpeta `PI3`; ahí escribe `claude`.
3. Los cambios que proponga Claude aparecen en el visor de diferencias de WebStorm para que los revises antes de aceptarlos. Si abriste `claude` en otra terminal, conéctalo con el comando `/ide`.

Para que **Esc** detenga a Claude en la terminal del IDE, ve a **Settings → Tools → Terminal** y desmarca *Move focus to the editor with Escape*.

## Cómo está organizado `planta_mhd.html`

El código JavaScript está dividido en secciones que empiezan con `// ---------- Nombre ----------`. Búscalas con **Ctrl+F**.

| Parte | Dónde buscar | Qué hace |
|---|---|---|
| Estilos | `<style>` al inicio | Colores de tema claro y oscuro, distribución de la página, paneles flotantes y ajustes para tableta, celular vertical y celular acostado. |
| Página | `#vp`, `#cams`, `#hud`, `#epanel`, `<aside>` | Visor 3D, barra de cámaras, lecturas, tablero eléctrico y el panel con las pestañas Piezas, Operación, Escenarios y Física. |
| Three.js | `<script src="…three.min.js">` | La biblioteca 3D (versión r128), cargada desde cdnjs. |
| Escena 3D | secciones `Materiales` a `Luces` | Arma la bodega, los canales, el horno, los inductores, los tableros y los moldes con las funciones `box`, `cyl`, `tube`, `trough`, `inductor`, `cabinet` y `mold`. |
| Cámaras y piezas | `CAMS`, `PARTS`, `makeLabel` | Cámaras fijas, recorrido, etiquetas y la descripción de cada pieza. |
| Metal en los canales | `river`, `setReach`, `reach` | Los "ríos" de metal que avanzan por los canales. |
| Metales | `MATS` | Densidad ρ, conductividad σ y temperatura de colada de cada metal. |
| Estado | `S` | Todos los valores de la simulación: mandos, protecciones, temperaturas y velocidades. Debajo están las constantes del modelo (`h`, `w`, `K`, `BSAT`, `GAP0`, `RC`, `LC`…). |
| Física | `indPhys(i, v)`, `compute()` | El modelo de la bomba de inducción y el balance de presiones (siguiente sección). |
| Semáforos y pantalla | `level`, `evalLevels`, `updateUI` | Indicadores verde, ámbar y rojo, y las lecturas que se escriben en pantalla. |
| Eventos | sección `Eventos` | Conecta cada control (deslizadores, botones, casillas) con el estado `S`. |
| Fallas | `EXPL`, `SCEN`, `startScen`, `showAlarm`, `explode` | Textos de causa y efecto, atajos de falla, alarmas y daños en la escena. |
| Bucle | `frame()` | Corre en cada cuadro: avanza el tiempo, revisa protecciones y temperaturas, mueve el metal y las partículas y dibuja la escena. |

## La física en el código

`indPhys(i, v)` calcula un inductor (`i = 0` es el tronco; `1`, `2` y `3` son las ramas) para una velocidad del metal `v`:

- Impedancia de la bobina `Z = √(R² + (2πfL)²)` y corriente `I = V/Z`. Por eso, a tensión fija, subir la frecuencia baja la corriente.
- Campo en el entrehierro `B`: crece con la corriente, se satura cerca de 0.15 T (`tanh`) y baja si el entrehierro crece.
- Profundidad de penetración `δ = √(2/(μ₀·σ·ω))`. Si `δ` es menor que medio canal, la fuerza baja (`pen`).
- Velocidad síncrona `v_s = 2·τ·f` y deslizamiento `s = (v_s − v)/v_s`.
- Presión de bombeo `Δp = ½·σ·s·v_s·B²·L·pen`. Sale negativa cuando la rama está en Frenar.

`compute()` resuelve el flujo: en 12 iteraciones ajusta la velocidad de cada rama hasta que la presión del tronco más la de la rama, menos `ρ·g·H`, iguala las pérdidas `½·ρ·K·v²`. De ahí salen las velocidades, el rebase en el colector, la altura que alcanza la rama 3, las pérdidas Joule `F·(v_s − v)` y la eficiencia `1 − s`. La llaman `frame()` en cada cuadro y `updateUI()` al refrescar las lecturas.

## Ruta de aprendizaje

Cada lección termina con una prueba en el IDE.

1. **Mapa general.** Recorre el archivo por secciones. *Prueba:* con **Alt+F7** sobre `S`, mira cuántas partes del código leen o cambian el estado.
2. **Three.js básico.** `renderer`, `scene`, `camera`, luces, materiales y las funciones `box` y `cyl`. *Prueba:* cambia el color de un material en `M` y recarga la página.
3. **El ciclo de animación.** `frame()` y `requestAnimationFrame`. *Prueba:* pon un punto de interrupción en la línea `S.time+=dt` y avanza paso a paso (**F8**).
4. **La bomba de inducción.** `indPhys`. *Prueba:* con el depurador detenido en `frame()` y la frecuencia en 30 Hz (`v_s` ≈ 10.8 m/s), abre **Alt+F8** y evalúa `indPhys(0, 0)`, `indPhys(0, 1.9)`, `indPhys(0, 10)` e `indPhys(0, 12)`. Compara `dp`: el empuje es máximo con el metal quieto, casi cero cerca de `v_s` y negativo (frena) si el metal fuera más rápido que el campo.
5. **Balance de presiones y ramas.** `compute`. *Prueba:* pon la rama 3 en Empujar en la pestaña Operación, mira cómo cambia la lectura *Altura rama 3* y busca en `compute()` la línea que calcula `h3`.
6. **Protecciones y fallas.** Interruptor, térmica, diferencial y UPS dentro de `frame()`, y los atajos de `SCEN`. *Prueba:* bloquea el interruptor en el Tablero eléctrico, provoca el cortocircuito y sigue `S.ind[0]` en el depurador.
7. **Interfaz y eventos.** `updateUI` y la sección `Eventos`. *Prueba:* agrega una lectura nueva al recuadro de lecturas.
8. **Tableta y celular.** Las media queries y `placeOverlays()`. *Prueba:* en Chrome, **F12 → Ctrl+Shift+M** para ver la página como celular.
9. **Publicación.** `build_artifact.js` y la versión en claude.ai.
10. **Separar en archivos (opcional).** Pasar el CSS y el JavaScript a archivos propios para practicar la organización de un proyecto.
