# Apollo 11

[Ver el documental](https://apollo-11-phi.vercel.app/) · [Pilotar el Eagle](https://apollo-11-phi.vercel.app/eagle/) · [Créditos](https://apollo-11-phi.vercel.app/#credits)

[![CI](https://github.com/icloud2004/apollo-11/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/icloud2004/apollo-11/actions/workflows/ci.yml) ![Astro 7](https://img.shields.io/badge/Astro-7-25292e) ![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178c6) ![Three.js r188](https://img.shields.io/badge/Three.js-r188-25292e)

[![Abrir en Vercel](https://img.shields.io/badge/Vercel-Producci%C3%B3n-161b22)](https://apollo-11-phi.vercel.app/) [![Pruebas de Playwright](https://img.shields.io/badge/Pruebas-Playwright-236b42)](tests)

**Español** · [English](README.en.md) · [Guía técnica](docs/guia.md) · [Historial de mejoras](ROADMAP.md) · [Fuentes y licencias](docs/guia.md#fuentes-y-licencia)

¿Qué ocurrió entre el despegue del Saturn V y el primer paso de Neil Armstrong, 109 horas después? Este documental interactivo sigue a los tres astronautas desde Florida hasta su regreso al Pacífico. Combina grabaciones de la misión, fotografía de archivo y diagramas en nueve capítulos, en español e inglés.

[![La Tierra sobre el título Apollo 11 y la Luna iluminada a la derecha](docs/images/cover-es.webp)](https://apollo-11-phi.vercel.app/)

## Explorar la misión

- **Portada:** arrastra la Luna para explorar la cara oculta. La Tierra gira sola al fondo. En el menú de animaciones puedes pausar el cielo o reducir el movimiento.
- **Saturn V:** selecciona una etapa del cohete para ver cómo contribuyó al vuelo.
- **Rumbo a la Luna:** sigue la trayectoria y localiza la corrección de rumbo que duró solo 3,13 segundos. El reloj MET de la cabecera indica el tiempo transcurrido desde el despegue hasta cada hito.
- **Alunizaje:** salta a las llamadas de altitud en el vídeo del descenso y escucha la confirmación del aterrizaje.
- **En la superficie:** amplía las fotos con los dedos o el teclado. En el visor de Aldrin puedes distinguir a Armstrong tomando la foto.

![Vistas móviles de Neil Armstrong, el acceso al simulador y el vídeo del primer paso](docs/images/mobile-es.webp)

## EAGLE · Simulador de alunizaje

Tras escuchar el descenso real, puedes tomar los mandos a **38 metros de la superficie** o seguir directamente a la caminata lunar. Elige Cadete, Astronauta o Comandante. Cada nivel cambia la deriva inicial, el combustible disponible y el margen de aterrizaje.

![Eagle sobre el terreno lunar, con la Tierra al fondo y el selector de dificultad](docs/images/eagle-es.webp)

Usa **↑** para encender el motor y **← →** para inclinar el módulo, o toca los controles en pantalla. Aterriza entre las marcas naranjas con un máximo de **2 m/s en vertical, 1 m/s en horizontal y 8° de inclinación**. El navegador guarda tu mejor puntuación por nivel, hasta 1000 puntos.

La Tierra y la Luna en 3D y el simulador requieren WebGL 2. Sin él, la portada muestra el cielo y el texto, y puedes recorrer el documental.

## Ejecutar en local

Con Node.js 24.21 y npm 11:

```sh
git clone https://github.com/icloud2004/apollo-11.git
cd apollo-11
npm ci
npm run dev
```

Abre [Español](http://localhost:4321/) o [English](http://localhost:4321/en/). Si el puerto está ocupado, utiliza la dirección que muestra Astro.

Acceso directo al simulador: [español](http://localhost:4321/eagle/) · [inglés](http://localhost:4321/en/eagle/).

## Arquitectura y decisiones de ingeniería

[Astro](src/pages) genera cuatro páginas estáticas: el documental y el simulador en cada idioma. Los [componentes](src/components) presentan el contenido, los [datos de misión](src/data/mission.ts) fijan los hitos históricos y los [módulos del navegador](src/scripts) coordinan vídeo, sonido y navegación.

| Problema | Solución |
| --- | --- |
| Mantener dos versiones de la historia | [TypeScript](src/i18n/en.ts) comprueba que las claves de traducción del documental coincidan. |
| Mostrar el relieve sin bloquear la portada | La [Luna 3D](src/animations/lunarScene.ts) combina brillo y pendientes en una textura. El navegador elige entre tres resoluciones y detiene el renderizado fuera de pantalla. |
| Separar los controles de la cámara | [El vuelo](src/simulator/game.ts) se calcula en dos dimensiones con gravedad de 1,62 m/s². [La cámara y los efectos](src/simulator/flight.ts) se animan en Three.js sin alterar las colisiones. |
| Distinguir el tiempo histórico del tiempo de reproducción | [Los datos de misión](src/data/mission.ts) separan las horas desde el despegue de los segundos dentro de cada fragmento de vídeo. |
| Mantener el recorrido accesible | [GSAP](src/animations/mission.ts) adapta las animaciones a las preferencias de movimiento. El [reproductor](src/components/MissionVideo.astro) conserva los controles nativos cuando JavaScript está desactivado. |
| Dar profundidad al cielo | [Canvas](src/animations/sky.ts) combina polvo estelar y cuatro capas de estrellas, hasta 1800 según el tamaño de pantalla. Los halos se generan una sola vez y se reutilizan. |
| Limitar la carga inicial | La [Tierra](src/simulator/earth.ts) usa mapas WebP de 768 × 384 px de la superficie y las nubes. Las fotos posteriores se cargan bajo demanda y los vídeos usan `preload="none"`. |

## Pruebas y rendimiento

[GitHub Actions](.github/workflows/ci.yml) verifica el formato, ESLint, los tipos y la compilación. Las [pruebas de Playwright](tests) cubren Edge, móvil simulado, Firefox y WebKit. [Consultar resultados de la rama principal](https://github.com/icloud2004/apollo-11/actions/workflows/ci.yml?query=branch%3Amain).

```sh
npm run lint
npm run format:check
npm run build
npx playwright install firefox webkit
npx playwright test --workers=2
```

Los perfiles de escritorio y móvil usan Microsoft Edge instalado. Para usar Chrome, define `PW_CHANNEL=chrome`. [Guía de pruebas](docs/guia.md#pruebas-de-extremo-a-extremo).

| Lighthouse | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Móvil | 80 | 100 | 100 | 100 | 1,27 s |
| Escritorio | 97 | 100 | 100 | 100 | 0,42 s |

Medianas de tres auditorías por perfil con Lighthouse 13.9.1 en Edge con SwiftShader sobre la [portada pública en español](https://apollo-11-phi.vercel.app/) de la [versión fc8c693](https://github.com/icloud2004/apollo-11/commit/fc8c693). El LCP mide cuánto tarda en aparecer el elemento de contenido más grande de la vista inicial. Son mediciones de laboratorio; en móvil el rendimiento varió entre 76 y 85.

## Créditos

[![Créditos con enlaces a los archivos de la misión, fotografías, sonido y tecnologías](docs/images/credits-es.webp)](https://apollo-11-phi.vercel.app/#credits)

La Tierra combina datos de NASA Blue Marble y MODIS. Las nubes y el cielo estrellado son ilustrativos. [Procedencia y tratamiento de los mapas](docs/guia.md).

Desarrollo: [EmilioCDZ](https://github.com/icloud2004). Relieve lunar: [NASA/GSFC, LROC y LOLA](https://svs.gsfc.nasa.gov/4720/). [Grabaciones de la NASA](https://www.nasa.gov/historical-sounds/): la voz de Armstrong procede del Apollo 11; el motor y el contacto usan fragmentos del transbordador como efectos ilustrativos. Música: [Matio888](https://freesound.org/people/Matio888/sounds/797831/), recodificada a 160 kb/s, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Proyecto educativo independiente. Código bajo [MIT](LICENSE). Fotografías de misión: NASA. Luna del diagrama de trayectoria: [FullMoon2010, Gregory H. Revera](https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg), recortada, convertida y sombreada, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). [Archivo, adaptaciones y licencias de terceros](docs/guia.md#fuentes-y-licencia).
