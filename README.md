# Apollo 11

**Español** · [English](README.en.md) · [Guía técnica](docs/guia.md) · [Fuentes y licencias](docs/guia.md#fuentes-y-licencia)

¿Qué ocurrió entre el despegue del Saturn V y el primer paso de Neil Armstrong, 109 horas después? Este documental interactivo sigue a los tres astronautas desde Florida hasta su regreso al Pacífico. Combina grabaciones de la misión, fotografía de archivo y diagramas en nueve capítulos, en español e inglés.

![Portada de Apollo 11 con el disco lunar iluminado sobre el campo estelar](docs/images/cover-es.webp)

## Explorar la misión

- **Saturn V:** selecciona una etapa del cohete para ver cómo contribuyó al vuelo.
- **Rumbo a la Luna:** sigue la trayectoria y localiza la corrección de rumbo que duró solo 3,13 segundos. El reloj MET de la cabecera indica el tiempo transcurrido desde el despegue hasta cada hito.
- **Alunizaje:** salta a las llamadas de altitud en el vídeo del descenso y escucha la confirmación del aterrizaje.
- **En la superficie:** amplía las fotos con los dedos o el teclado. En el visor de Aldrin puedes distinguir a Armstrong tomando la foto.

![Vistas móviles de la tripulación, la segunda etapa del Saturn V y la galería lunar](docs/images/mobile-es.webp)

## Ejecutar en local

Con Node.js 24.21 y npm 11:

```sh
git clone --branch feature/optimization https://github.com/icloud2004/apollo-11.git
cd apollo-11
npm ci
npm run dev
```

Abre [Español](http://localhost:4321/) o [English](http://localhost:4321/en/). Si el puerto está ocupado, utiliza la dirección que muestra Astro.

## Decisiones de ingeniería

| Problema | Solución |
| --- | --- |
| Mantener dos versiones de la historia | [Astro](src/pages) genera dos páginas estáticas a partir de los mismos componentes. [TypeScript](src/i18n/en.ts) comprueba que las claves de traducción coincidan. |
| Distinguir el tiempo histórico del tiempo de reproducción | [Los datos de misión](src/data/mission.ts) separan las horas desde el despegue de los segundos dentro de cada fragmento de vídeo. |
| Mantener el recorrido accesible | [GSAP](src/animations/mission.ts) adapta las animaciones a las preferencias de movimiento. El [reproductor](src/components/MissionVideo.astro) conserva los controles nativos cuando JavaScript está desactivado. |
| Limitar la carga inicial | La portada usa AVIF con tamaños adaptativos. Las fotos posteriores se cargan bajo demanda y los vídeos usan `preload="none"`. |

## Pruebas y rendimiento

[GitHub Actions](https://github.com/icloud2004/apollo-11/actions/workflows/ci.yml) comprueba el formato, ESLint, los tipos y la compilación. [Playwright](tests) cubre Edge, móvil simulado, Firefox y WebKit. En la [ejecución de referencia](https://github.com/icloud2004/apollo-11/actions/runs/51616133211) pasaron 106 pruebas; se omitieron seis casos táctiles en escritorio.

| Lighthouse | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Móvil | 96 | 100 | 100 | 100 | 2,41 s |
| Escritorio | 100 | 100 | 100 | 100 | 0,57 s |

Una ejecución local de Lighthouse 13.9.1 por perfil sobre la [compilación de referencia](https://github.com/icloud2004/apollo-11/commit/a607974), ruta `/`. Son mediciones de laboratorio. [Cómo ejecutar las pruebas](docs/guia.md#pruebas-de-extremo-a-extremo).

## Créditos

Proyecto educativo independiente. Código bajo [MIT](LICENSE). Fotografías de misión: NASA. Luna de portada: [FullMoon2010, Gregory H. Revera](https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg), recortada, convertida y sombreada, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). [Archivo, adaptaciones y licencias de terceros](docs/guia.md#fuentes-y-licencia).
