# Apollo 11

[Watch the documentary](https://apollo-11-phi.vercel.app/en/) · [Fly Eagle](https://apollo-11-phi.vercel.app/en/eagle/) · [Credits](https://apollo-11-phi.vercel.app/en/#credits)

[![CI](https://github.com/icloud2004/apollo-11/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/icloud2004/apollo-11/actions/workflows/ci.yml) ![Astro 7](https://img.shields.io/badge/Astro-7-25292e) ![TypeScript 6](https://img.shields.io/badge/TypeScript-6-3178c6) ![Three.js r188](https://img.shields.io/badge/Three.js-r188-25292e)

[![Open on Vercel](https://img.shields.io/badge/Vercel-Production-161b22)](https://apollo-11-phi.vercel.app/en/) [![Playwright tests](https://img.shields.io/badge/Tests-Playwright-236b42)](tests)

[Español](README.md) · **English** · [Technical guide in Spanish](docs/guia.md) · [Project history in Spanish](ROADMAP.md) · [Sources and licenses](docs/guia.md#fuentes-y-licencia)

What happened between liftoff and Neil Armstrong’s first step on the Moon 109 hours later? This interactive documentary follows all three astronauts from Florida to splashdown in the Pacific. Nine chapters combine mission recordings, archival photographs and interactive diagrams in English and Spanish.

[![Earth above the Apollo 11 title and the illuminated Moon on the right](docs/images/cover-en.webp)](https://apollo-11-phi.vercel.app/en/)

## Explore the mission

- **Opening scene:** drag the Moon to explore its far side as Earth rotates in the background. Use the animation menu to pause the sky or reduce motion.
- **Saturn V:** select a rocket stage to see its role in the flight.
- **Journey to the Moon:** follow the flight path and find the course correction that lasted just 3.13 seconds. The MET clock shows the elapsed time from liftoff to each milestone.
- **Moon landing:** jump to altitude calls in the descent footage and listen for the landing confirmation.
- **On the surface:** use pinch gestures or the keyboard to zoom in on the photographs. Look for Armstrong taking the picture in Aldrin’s visor.

![Mobile views of Neil Armstrong’s profile, the simulator invitation and the first step footage](docs/images/mobile-en.webp)

## EAGLE · Lunar landing simulator

After listening to the original descent recording, take the controls **38 metres above the Moon** or continue straight to the moonwalk. Choose Cadet, Astronaut or Commander. Each level changes your initial drift, fuel allowance and landing tolerance.

![Eagle above the lunar surface with Earth in the background and three difficulty settings](docs/images/eagle-en.webp)

Hold **↑** for thrust and use **← →** to tilt, or use the touch controls. Land between the orange markers at or below **2 m/s vertically, 1 m/s horizontally and 8° of tilt**. Your browser saves your best score for each level, up to 1,000 points.

The 3D Earth, Moon and simulator require WebGL 2. Without it, the cover shows the starfield and text, and the documentary remains available.

## Run locally

Use Node.js 24.21 and npm 11:

```sh
git clone https://github.com/icloud2004/apollo-11.git
cd apollo-11
npm ci
npm run dev
```

Open [English](http://localhost:4321/en/) or [Español](http://localhost:4321/). If that port is busy, use the address Astro prints in the terminal.

Open the simulator directly: [English](http://localhost:4321/en/eagle/) · [Spanish](http://localhost:4321/eagle/).

## Architecture and engineering decisions

[Astro](src/pages) builds four static pages: the documentary and the simulator in each language. [Components](src/components) present the content, [mission data](src/data/mission.ts) defines historical milestones and [browser scripts](src/scripts) coordinate playback, sound and navigation.

| Challenge | Approach |
| --- | --- |
| Keep both languages in sync | [TypeScript](src/i18n/en.ts) checks that the documentary dictionaries have matching keys. |
| Show lunar terrain while keeping the cover responsive | The [3D Moon](src/animations/lunarScene.ts) packs brightness and slopes into one texture. The browser selects one of three resolutions and stops rendering offscreen. |
| Keep camera motion independent of controls | [Flight physics](src/simulator/game.ts) runs in two dimensions with gravity set to 1.62 m/s². [Camera motion and effects](src/simulator/flight.ts) use Three.js without affecting collisions. |
| Distinguish mission time from playback time | [Mission data](src/data/mission.ts) keeps elapsed hours since liftoff separate from timestamps within video clips. |
| Support different ways to explore | [GSAP](src/animations/mission.ts) respects reduced motion. The [video player](src/components/MissionVideo.astro) retains native controls when JavaScript is disabled. |
| Give the sky depth | [Canvas](src/animations/sky.ts) combines dust with four layers of stars, up to 1,800 depending on screen size. Star halos are drawn once and reused. |
| Limit initial downloads | [Earth](src/simulator/earth.ts) uses 768 × 384 WebP maps for the surface and clouds. Later photographs load on demand and videos use `preload="none"`. |

## Testing and performance

[GitHub Actions](.github/workflows/ci.yml) checks formatting, lint rules, types and the production build. [Playwright tests](tests) cover Edge, mobile emulation, Firefox and WebKit. [View results for the main branch](https://github.com/icloud2004/apollo-11/actions/workflows/ci.yml?query=branch%3Amain).

```sh
npm run lint
npm run format:check
npm run build
npx playwright install firefox webkit
npx playwright test --workers=2
```

The desktop and mobile profiles use Microsoft Edge by default. Set `PW_CHANNEL=chrome` to use an installed version of Chrome. Playwright starts a local preview on port 4399.

| Lighthouse | Performance | Accessibility | Best practices | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mobile | 80 | 100 | 100 | 100 | 1.27 s |
| Desktop | 97 | 100 | 100 | 100 | 0.42 s |

Medians of three Lighthouse 13.9.1 runs per profile using Edge with SwiftShader on the [public Spanish homepage](https://apollo-11-phi.vercel.app/) at [build fc8c693](https://github.com/icloud2004/apollo-11/commit/fc8c693). LCP measures how long it takes the largest visible content element to appear. These are lab measurements; mobile performance scores ranged from 76 to 85.

## Credits

[![Credits with links to mission archives, photography, audio and tools](docs/images/credits-en.webp)](https://apollo-11-phi.vercel.app/en/#credits)

Earth combines NASA Blue Marble and MODIS data. The clouds and starfield are illustrative. [Map sources and processing in Spanish](docs/guia.md).

Development: [EmilioCDZ](https://github.com/icloud2004). Lunar terrain: [NASA/GSFC, LROC and LOLA](https://svs.gsfc.nasa.gov/4720/). [NASA recordings](https://www.nasa.gov/historical-sounds/): Armstrong’s voice comes from Apollo 11; the engine and touchdown effects use Space Shuttle clips for illustration. Music: [Matio888](https://freesound.org/people/Matio888/sounds/797831/), transcoded to 160 kb/s, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Independent educational project. Code: [MIT](LICENSE). Mission photography: NASA. Moon in the trajectory diagram: [FullMoon2010 by Gregory H. Revera](https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg), cropped, converted and shaded, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). See the [archive sources, adaptations and third-party licenses](docs/guia.md#fuentes-y-licencia).
