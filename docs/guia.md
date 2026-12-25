# Apollo 11 · Guía técnica y fuentes

[Presentación](../README.md) · [English](../README.en.md) · [Fuentes y licencia](#fuentes-y-licencia)

## Organización del código

- `src/pages/[...lang].astro` organiza los capítulos en `/` y `/en/`. `src/pages/[...lang]/eagle.astro` genera `/eagle/` y `/en/eagle/`.
- `src/i18n/` contiene las traducciones. `en.ts` usa `satisfies typeof es` para comprobar que coinciden las claves al ejecutar `npm run check`.
- `src/data/mission.ts` comparte las marcas del descenso, los tiempos del viaje y el orden de las fotografías entre ambos idiomas.
- `src/components/MissionVideo.astro` configura los tres vídeos y sus pistas de subtítulos. `src/scripts/playback.ts` evita que suenen a la vez.
- `src/animations/mission.ts` registra los plugins de GSAP y coordina las animaciones según las preferencias de movimiento.

El SVG del Saturn V es una ilustración original con proporciones aproximadas. Referencia: [What Was the Saturn V? (NASA)](https://www.nasa.gov/learning-resources/for-kids-and-students/what-was-the-saturn-v-grades-5-8/).

### Carga de las animaciones

`src/animations/sky.ts` distribuye hasta 1800 estrellas en cuatro planos con velocidades distintas. Un quinto plano contiene una franja de polvo generada por `src/pages/dust.webp.ts` a 768 × 432 px. Canvas reutiliza seis texturas para los halos y destellos en tres tonos. La distribución es ilustrativa y no reproduce el cielo de julio de 1969.

Astro genera `/dust.webp` con Sharp durante la compilación. La textura conserva la semilla y los cinco niveles de ruido del polvo estelar. El navegador la solicita con prioridad baja y Canvas la mueve junto con las estrellas. Si la imagen tarda en llegar, las estrellas se dibujan igualmente.

En `src/animations/chapters.ts`, `IntersectionObserver` prepara cada título y bloque de texto al acercarse a la pantalla. Al activar el movimiento reducido se cancelan las observaciones y se restaura el texto original.

### Simulador de descenso

El documental y EAGLE comparten la preferencia `apollo-ambience`. Si está activa, el menú inicia la pista al entrar. Al comenzar el vuelo, la música cede el paso a los efectos. La transición orbital atenúa el sonido de la página de origen. Si el navegador impide la reproducción automática, iniciar el descenso vuelve a solicitar permiso para reproducir los efectos.

`EagleInvite.astro` ofrece dos rutas después del alunizaje: pilotar el Eagle o pasar a `#moonwalk`. La vista previa es una captura del simulador en WebP (39 644 bytes). El juego se carga en la misma pestaña solo al elegirlo. Al salir se pausa la ambientación del documental. La flecha «Apollo 11» vuelve por el historial si se reconoce la página de origen; `#simulator` sirve de alternativa. Al volver se recuperan el foco y la posición del enlace. El navegador puede exigir otra interacción para reanudar el sonido.

Sonido opcional: [NASA, Historical Sounds](https://www.nasa.gov/historical-sounds/), uso educativo según las [directrices de la NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/). `landed.mp3` conserva el original `569462main_eagle_has_landed` (Apollo 11). `open` y `close` son recortes de `578629main_hawquindar` (0,09 y 2,31 s). El motor y el contacto son ilustrativos: fragmentos filtrados o atenuados del lanzamiento STS-131 (`590189main_ringtone_131_launchNats`) y del tren de aterrizaje del transbordador (`590327main_ringtone_landingGearDrop`). El menú reutiliza la pista de Matio888 acreditada en esta guía.

El cielo, los cometas y las estrellas fugaces son ilustrativos. Los mensajes de Houston son indicaciones de juego, no transcripciones históricas. La deformación del terreno se calcula después del contacto y se restablece al reiniciar. La depresión y las marcas de las patas exageran el efecto visual; no representan mediciones del alunizaje real.

`/eagle/` y `/en/eagle/` requieren WebGL 2. El modelo es una interpretación geométrica original del módulo lunar, sin escala histórica exacta. El descenso usa una gravedad constante de 1,62 m/s² (referencia: [NASA, Moon Facts](https://science.nasa.gov/moon/facts/)). El empuje, el combustible y los límites de aterrizaje son parámetros de juego. El contacto se aproxima con la altura de las patas en posición vertical sobre una superficie plana. Las rocas del fondo son decorativas.

El relieve y los cráteres se generan en `src/simulator/landscape.ts` y son ilustrativos. El terreno del fondo no afecta a las colisiones. `src/simulator/flight.ts` suaviza el encuadre y la respuesta visual del motor. El polvo aparece bajo los seis metros con el motor activo y se dispersa al tocar tierra. La secuencia de contacto dura 0,85 s y comienza una vez calculado el resultado. Con movimiento reducido se omiten las partículas y se muestra directamente el informe.

La Tierra del simulador combina [Blue Marble: Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/) (NASA Earth Observatory, julio de 2004, topografía y batimetría, reducida a 1536 × 768) con una máscara de nubes de 1024 × 512 estimada a partir del brillo y el color de imágenes MODIS Terra y Aqua de los días 20–22 de julio de 2024, obtenidas mediante [NASA EOSDIS GIBS](https://www.earthdata.nasa.gov/centers/eosdis/science-platforms/gibs). Se combinaron pasadas para reducir huecos y se comprimieron ambos mapas en WebP según las [directrices de la NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/). La atmósfera, el relieve aparente, los reflejos, la rotación acelerada y la posición son ilustrativos. No representan el tiempo meteorológico de 1969. Si falla la carga de un mapa, se usa la [fotografía del Apollo 17](https://commons.wikimedia.org/wiki/File:The_Earth_seen_from_Apollo_17.jpg) de la sección de trayectoria.

Cada nivel modifica el margen de aterrizaje respecto al centro (±4, ±2,5 y ±1,25 m), la deriva inicial y el consumo del motor. Los límites de contacto son 2 m/s en vertical, 1 m/s en horizontal y 8° de inclinación. El aviso de frenado estima la distancia necesaria al empuje máximo con la inclinación actual.

Solo se puntúan los aterrizajes correctos: hasta 350 puntos por precisión, 350 por suavidad, 200 por combustible y 100 por tiempo. El récord de cada nivel se guarda en `localStorage` y se comparte entre idiomas en el mismo navegador y origen.

### Ambientación opcional

La pista [Ethereal Ambient Sound for Film, de Matio888](https://freesound.org/people/Matio888/sounds/797831/), se distribuye bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). `public/audio/ambient.mp3` es una copia estéreo recodificada de 320 a 160 kb/s a 48 kHz. Acompaña el recorrido completo en bucle, incluidos la caminata y los créditos, con entrada gradual de tres segundos al 25 % de volumen.

Se conservan como respaldo, sin reproducirse, las siguientes adaptaciones de [NASA, Sounds from Beyond](https://www.nasa.gov/sounds-from-beyond/), para uso educativo según las [directrices de la NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/).

- `space.mp3`: [emisiones de radio de Ganímedes captadas por Juno](https://www.nasa.gov/wp-content/uploads/2024/05/e2-wave-ganymede-flyby-compressed.wav), NASA/JPL-Caltech/SwRI/University of Iowa, a media velocidad.
- `human.mp3`: [viento de Marte con ruido del vehículo filtrado](https://www.nasa.gov/wp-content/uploads/2024/05/sounds-from-mars-filters-out-rover-self-noise.wav), NASA/JPL-Caltech, al 75 % de velocidad.
- `flight.mp3`: [viento de Marte con ruido del vehículo](https://www.nasa.gov/wp-content/uploads/2024/05/sounds-from-mars-includes-rover-self-noise.wav), NASA/JPL-Caltech, al 62,5 % de velocidad.

Las tres grabaciones se filtraron, se ajustaron de nivel y se enlazaron sus extremos mediante un fundido de dos segundos. MP3 mono a 24 kHz y 64 kb/s.

El sonido empieza desactivado. El navegador recuerda la elección cuando permite almacenamiento local y puede requerir otra pulsación para iniciar el audio. Cualquier vídeo, incluso silenciado, pausa el ambiente. Este vuelve gradualmente cuando todos los vídeos están pausados o terminados, la pestaña es visible y el sonido sigue activado. Playwright verifica la continuidad entre capítulos y la pausa durante el lanzamiento. También simula el cambio rápido entre vídeos.

### Fichas de vuelo

La [reseña de Apollo 11 de la NASA](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11a_Summary.htm) confirma las edades y el único vuelo previo de cada astronauta. El tiempo acumulado antes del Apollo 11 corresponde a [Gemini VIII](https://www.nasa.gov/mission/gemini-viii/), [Gemini XII](https://www.nasa.gov/mission/gemini-xii/) y [Gemini X](https://www.nasa.gov/mission/gemini-x/), redondeado al minuto.

NASA SP-4029: alturas y motores de [S-IC y S-II](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_18-11_Launch_Vehicle-Spacecraft_Key_Facts.htm) y [S-IVB](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_18-12_Launch_Vehicle-Spacecraft_Key_Facts.htm). Se convirtieron los pies a metros (× 0,3048) y las [masas totales de las etapas](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_18-19_Ground_Ignition_Weights.htm) de libras a toneladas (× 0,00045359237). Las tres masas corresponden al mismo instante, 6,4 segundos antes del despegue. La [cronología](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm) permite calcular los intervalos hasta el apagado de los últimos motores de cada etapa, redondeados al segundo.

### Tierra y Luna en la portada

**Portada 3D:** Al entrar en pantalla se solicita WebGL 2. Con ahorro de datos o conexión 2G se elige la textura más pequeña. La pausa del cielo y el movimiento reducido conservan la esfera estática. Sin WebGL 2 o si falla la textura, la portada mantiene el cielo y el texto. La fotografía lunar se utiliza únicamente en el diagrama de trayectoria.

La Tierra de portada reutiliza el modelo de EAGLE y sus mapas NASA Blue Marble y MODIS descritos arriba. Las copias de 768 × 384 px se redujeron con Sharp (WebP, calidad 86). Su giro y el movimiento de las nubes son ilustrativos. Solo la Luna se puede girar manualmente. Ambas comparten la preferencia de movimiento y la pausa del cielo.

Texturas globales derivadas de [CGI Moon Kit, NASA/GSFC, Ernie Wright, LROC/ASU y LOLA](https://svs.gsfc.nasa.gov/4720/). Los WebP de 2048, 3072 y 4608 píxeles de ancho combinan el brillo de `lroc_color_poles_8k.tif` en el canal verde y las pendientes de `ldem_16_uint.tif` (0,5 m por unidad) en rojo y azul. Para calcular la pendiente horizontal se unen los extremos del mapa. El shader modifica las normales de la esfera para iluminar los cráteres. El relieve se exagera visualmente y no altera la silueta. La luz y el giro son ilustrativos, sin correspondencia con una fecha astronómica.

`src/animations/moonRotation.ts` convierte los gestos en rotación horizontal libre e inclinación limitada a ±60°. El arrastre deja el encuadre intacto. Con movimiento reducido o el cielo pausado se puede explorar manualmente sin inercia ni giro automático.

### Mapa de la Base de la Tranquilidad

Fuente: [CGI Moon Kit, NASA Scientific Visualization Studio, Ernie Wright, LROC/ASU](https://svs.gsfc.nasa.gov/4720/). Del mosaico cilíndrico `lroc_color_poles_8k.tif` (8192 × 4096, meridiano central 0°) se extrajo un recorte de 1536 × 1024 desde el píxel (3862, 1521), convertido a escala de grises, normalizado y comprimido en WebP.

Centro: [módulo lunar del Apollo 11, Apollo Lunar Surface Journal](https://apollojournals.org/alsj/alsjcoords.html), 0,67409° N y 23,47298° E. El marcador sitúa el lugar de aterrizaje al píxel más cercano. La escala horizontal es aproximada en el ecuador: con radio lunar de 1737,4 km, el ancho cubre unos 2047 km y el 24,43 % representa 500 km (200 km al ampliar 2,5 veces). La imagen no permite distinguir el módulo.

## Desarrollo local

Con Node.js 24.21 y npm 11, ejecuta `npm ci` para instalar las versiones fijadas y `npm run dev` para iniciar el servidor. Abre la URL indicada en la terminal: `/` muestra español y `/en/` muestra inglés.

`npm run check` revisa los tipos. `npm run build` ejecuta esa revisión y genera las cuatro páginas en `dist/`. Usa `npm run preview` para comprobar la compilación.

### Calidad y seguridad

[GitHub Actions](https://github.com/icloud2004/apollo-11/actions/workflows/ci.yml) ejecuta `.github/workflows/ci.yml` en cada push y pull request. Windows comprueba ESLint y Prettier y prueba Edge, Edge móvil simulado y Firefox en serie para limitar la contención entre vídeo y WebGL. macOS prueba WebKit con dos trabajadores. Cada sistema instala las dependencias con `npm ci`, valida los tipos y compila con Node.js 24.21.0.

Si falla una prueba, descarga `playwright-traces-<sistema>` desde la ejecución en Actions. Las trazas se conservan cinco días. Para reproducir la suite completa en local, ejecuta `npm run build` y luego `npx playwright test --workers=2` con los navegadores instalados.

- `npm run lint`: ejecuta las reglas recomendadas de ESLint, TypeScript y Astro. Las advertencias hacen fallar la comprobación.
- `npm run format:check`: comprueba el estilo sin escribir archivos. `npm run format` aplica Prettier, incluido el formato de los componentes Astro.
- `npm run check`: valida los tipos. `npm audit` revisa las vulnerabilidades conocidas de las dependencias.

`vercel.json` configura las cabeceras HTTP. La política CSP limita los scripts al origen del sitio, bloquea objetos y la inclusión de la página en marcos. Se admiten estilos en línea para Astro y las animaciones. `assetsInlineLimit: 0` evita que Astro inserte módulos pequeños en el HTML. Los datos JSON-LD no son código ejecutable.

`astro preview` no aplica las cabeceras de Vercel. `tests/security.spec.ts` las simula en las respuestas HTML y comprueba si el navegador registra infracciones. Tras desplegar, revisa las respuestas de `/` y `/en/` en la pestaña Red del navegador.

### Pruebas de extremo a extremo

Con Microsoft Edge instalado, ejecuta `npm test`. El comando valida los tipos, compila el sitio y ejecuta Playwright sobre `dist/`. Usa el puerto local 4399 para la vista previa. Si ya tienes `astro preview` en otro puerto, ciérralo antes con `npx astro preview stop`. Para usar Google Chrome instalado, define `PW_CHANNEL=chrome`.

Las pruebas recorren ambos idiomas a 1440 × 900 y 390 × 844 con interacción táctil simulada en móvil. Comprueban navegación, galería, perfiles, vídeo, subtítulos, movimiento reducido y accesibilidad con axe-core. Para investigar un fallo, ejecuta `npx playwright show-trace` seguido de la ruta al `trace.zip` que indica Playwright.

Para probar otros motores instala los navegadores con `npx playwright install firefox webkit` y ejecuta `npm run test:cross`. Estos proyectos usan las versiones de escritorio de Playwright. WebKit permite detectar diferencias con Chromium, aunque sigue siendo necesario probar Safari en dispositivos Apple.

### Dependencias de SVGO

Astro 7.5.3 utiliza SVGO 4.1.0. Mientras esa versión solicite `css-select` 6 y `css-what` 7, `overrides` fija solo en su árbol `css-select` 7.0.0 y `css-what` 8.1.0. El archivo de bloqueo también resuelve `domutils` 4.1.2. Estas versiones mayores exceden los rangos declarados por SVGO. Al actualizarlo, prueba retirar el ajuste, regenera el archivo de bloqueo con `npm install` y comprueba `npm audit`, `npm run build` y los SVG de Saturn V y del viaje.

### Dominio y SEO

Define `SITE_URL` en el entorno de compilación con el origen público HTTPS del sitio. En Vercel se usa `VERCEL_PROJECT_PRODUCTION_URL` si `SITE_URL` no está definida. Sin estas variables, la compilación local omite el sitemap y las referencias canónicas y alternativas. Las vistas previas con `VERCEL_ENV=preview` llevan `noindex`. Al publicar, verifica `/robots.txt`, `/sitemap-index.xml` y la imagen social en ambos idiomas.

- [Dirección visual](../DESIGN.md)
- [Plan de desarrollo](../ROADMAP.md)
- [Guía de colaboración](../AGENTS.md)

## Fuentes y licencia

El reloj MET de la cabecera indica el tiempo desde el despegue hasta el hito del relato, en horas, minutos y segundos. Sigue la [cronología de la NASA, SP-4029](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm), con tiempos redondeados al segundo. El alunizaje se muestra como `102:45:40` (102:45:39,9). El regreso comienza con el acoplamiento del Eagle y el Columbia (`128:03:00`) y termina con el amerizaje (`195:18:35`). Los controles de los vídeos tienen sus propios tiempos.

Cierre: inscripción de la placa del Eagle, [Apollo Lunar Surface Journal, AS11-40-5899](https://apollojournals.org/alsj/a11/images11.html). Traducción al español propia. La fotografía de fondo muestra el horizonte lunar (NASA, AS11-40-5940).

Uso educativo independiente, sin patrocinio de la NASA. Consulta las [directrices de la NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/) antes de reutilizar el material, especialmente los retratos y las insignias. La licencia MIT del código no cubre estos recursos.

La [síntesis SP-4029](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11a_Summary.htm) sitúa el alunizaje el 20 de julio a las 20:17:39 GMT y el primer contacto de Armstrong con la superficie el 21 a las 02:56:15 GMT. La fecha del primer paso en la costa este de EE. UU. era todavía el día 20. Para la explicación de la exosfera en AS11-40-5940, véase [Moon Facts](https://science.nasa.gov/moon/facts/).

Inter, Space Grotesk e IBM Plex Mono: SIL Open Font License 1.1. `/fonts.txt` incluye los avisos y las licencias completos de los paquetes Fontsource instalados. GSAP y sus plugins se usan bajo la [licencia estándar de GSAP](https://gsap.com/standard-license/).

Regreso: [resumen de misión SP-4029](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11a_Summary.htm) y [recuperación en el Pacífico](https://www.nasa.gov/history/50-years-ago-hornet-3-the-recovery-of-apollo-11/). Duraciones redondeadas al segundo. Imágenes del Apollo Lunar Surface Journal: [AS11-44-6642](https://apollojournals.org/alsj/a11/AS11-44-6642HR.jpg) (Michael Collins/NASA) y [KSC-69PC-467](https://apollojournals.org/alsj/a11/ap11-KSC-69PC-467HR.jpg) (NASA), dominio público en EE. UU., redimensionadas y convertidas a WebP.

Caminata lunar: [primeros pasos de Armstrong](https://commons.wikimedia.org/wiki/File:Apollo_11_Landing_-_first_steps_on_the_moon.ogv), NASA, dominio público en EE. UU. Fragmento de 00:35 a 00:58, convertido a MP4, con fotograma y subtítulos bilingües. [Referencia temporal](https://commons.wikimedia.org/wiki/TimedText:Apollo_11_Landing_-_first_steps_on_the_moon.ogv.en.srt). El artículo inglés entre corchetes indica que no se distingue claramente en la grabación.

Galería: [Apollo Lunar Surface Journal, rollo 40](https://apollojournals.org/alsj/a11/images11.html). Fotografías NASA AS11-40-5878, 5903, 5940, 5949, 5951 y 5952, dominio público en EE. UU. Copias redimensionadas y convertidas a WebP para la galería y el visor.

Buzz Aldrin fotografió [su huella](https://apollojournals.org/alsj/a11/images11.html#5878). Neil Armstrong tomó las otras cinco fotografías de la selección. El visor enlaza los JPEG de alta resolución del archivo (`AS11-40-…HR.jpg`).

Alunizaje: [AP11 FINAL APPROACH](https://commons.wikimedia.org/wiki/File:AP11_FINAL_APPROACH.ogv), NASA, dominio público en EE. UU. Fragmento desde 03:31, convertido a MP4 y acompañado de un fotograma. Lecturas y diálogos: [Apollo Lunar Surface Journal](https://apollojournals.org/alsj/a11/a11.landing.html). Referencia temporal para los subtítulos: [TimedText de Wikimedia Commons](https://commons.wikimedia.org/wiki/TimedText:AP11_FINAL_APPROACH.ogv.en.srt). Las velocidades son las últimas comunicadas en cada marca, sin interpolación.

Viaje: [cronología de Apollo 11](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11i_Timeline.htm) y [fase translunar](https://www.nasa.gov/wp-content/uploads/static/history/SP-4029/Apollo_11f_Translunar_Phase.htm), NASA. Tiempos redondeados al segundo. La posición de la nave representa el avance por el relato, sin escala orbital.

Tierra: [The Blue Marble](https://commons.wikimedia.org/wiki/File:The_Earth_seen_from_Apollo_17.jpg), tripulación del Apollo 17, NASA, 1972, dominio público en EE. UU. Imagen ilustrativa recortada, sombreada y convertida a WebP.

Lanzamiento: [Jack King's Apollo 11 Launch Commentary](https://commons.wikimedia.org/wiki/File:Jack_King%27s_Apollo_11_Launch_Commentary_o4OBKOlgmfo.webm), NASA, dominio público en EE. UU. Conversión a MP4, fotograma de portada y subtítulos en inglés y español. El reloj sigue la locución del vídeo (cero aproximado a los 15,3 segundos), sin datos de telemetría.

Punto de partida: [NASA — Apollo 11](https://www.nasa.gov/mission/apollo-11/) y [Apollo Lunar Surface Journal](https://www.nasa.gov/history/alsj/).

El código se distribuye bajo [licencia MIT](../LICENSE). Las fotografías, grabaciones y demás recursos de terceros conservan sus propias condiciones de uso.

`src/moon.webp`: [FullMoon2010](https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg), Gregory H. Revera, 2010. Recorte, conversión a WebP y AVIF y sombreado mediante CSS y SVG. Las adaptaciones de la imagen se distribuyen bajo [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Es una ilustración fotográfica posterior a la misión.

Retratos oficiales de la NASA (dominio público en EE. UU., recortados y convertidos a WebP): [Armstrong](https://commons.wikimedia.org/wiki/File:Neil_Armstrong_pose.jpg), [Aldrin](https://commons.wikimedia.org/wiki/File:Buzz_Aldrin.jpg) y [Collins](https://commons.wikimedia.org/wiki/File:Michael_Collins_(S69-31742).jpg).

Iconos de los créditos (`public/marks`): [Simple Icons v15](https://github.com/simple-icons/simple-icons/tree/15.0.0) y [Freesound](https://freesound.org/static/bw-frontend/public/favicons/safari-pinned-tab.fbadd92e6975.svg). Las marcas pertenecen a sus respectivos titulares. Para identificar el archivo de la misión se usa la fotografía de la Tierra del Apollo 17, siguiendo las [indicaciones de NASA sobre enlaces](https://www.nasa.gov/nasa-brand-center/#website-links).
