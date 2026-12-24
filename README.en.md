# Apollo 11

[Español](README.md) · **English** · [Technical guide in Spanish](docs/guia.md) · [Sources and licenses](docs/guia.md#fuentes-y-licencia)

What happened between liftoff and Neil Armstrong’s first step on the Moon 109 hours later? This interactive documentary follows all three astronauts from Florida to splashdown in the Pacific. Nine chapters combine mission recordings, archival photographs and interactive diagrams in English and Spanish.

![Apollo 11 opening screen with the illuminated Moon against a starfield](docs/images/cover-en.webp)

## Explore the mission

- **Saturn V:** select a rocket stage to see its role in the flight.
- **Journey to the Moon:** follow the flight path and find the course correction that lasted just 3.13 seconds. The MET clock shows the elapsed time from liftoff to each milestone.
- **Moon landing:** jump to altitude calls in the descent footage and listen for the landing confirmation.
- **On the surface:** use pinch gestures or the keyboard to zoom in on the photographs. Look for Armstrong taking the picture in Aldrin’s visor.

![Mobile views of the crew, the Saturn V second stage and the lunar photo gallery](docs/images/mobile-en.webp)

## Run locally

Use Node.js 24.21 and npm 11:

```sh
git clone --branch feature/optimization https://github.com/icloud2004/apollo-11.git
cd apollo-11
npm ci
npm run dev
```

Open [English](http://localhost:4321/en/) or [Español](http://localhost:4321/). If that port is busy, use the address Astro prints in the terminal.

## Engineering decisions

| Challenge | Approach |
| --- | --- |
| Keep both languages in sync | [Astro](src/pages) builds two static pages from shared components. [TypeScript](src/i18n/en.ts) checks that both dictionaries have matching keys. |
| Distinguish mission time from playback time | [Mission data](src/data/mission.ts) keeps elapsed hours since liftoff separate from timestamps within video clips. |
| Support different ways to explore | [GSAP](src/animations/mission.ts) respects reduced motion. The [video player](src/components/MissionVideo.astro) retains native controls when JavaScript is disabled. |
| Limit initial downloads | The opening image uses responsive AVIF. Later photographs load on demand and videos use `preload="none"`. |

## Testing and performance

[GitHub Actions](https://github.com/icloud2004/apollo-11/actions/workflows/ci.yml) checks formatting, lint rules, types and the production build. The [reference run](https://github.com/icloud2004/apollo-11/actions/runs/51616133211) passed 106 tests across Edge, mobile emulation, Firefox and WebKit. Six touch-only cases were skipped on desktop.

```sh
npm run lint
npm run format:check
npm test
npx playwright install firefox webkit
npm run test:cross
```

`npm test` requires Microsoft Edge by default. Set `PW_CHANNEL=chrome` to use an installed version of Chrome. Both test commands build the site and start a local preview on port 4399.

| Lighthouse | Performance | Accessibility | Best practices | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mobile | 96 | 100 | 100 | 100 | 2.41 s |
| Desktop | 100 | 100 | 100 | 100 | 0.57 s |

Lab measurements from one local Lighthouse 13.9.1 run per profile on the Spanish route `/` of the [reference build](https://github.com/icloud2004/apollo-11/commit/a607974).

## Credits

Independent educational project. Code: [MIT](LICENSE). Mission photography: NASA. Cover Moon: [FullMoon2010 by Gregory H. Revera](https://commons.wikimedia.org/wiki/File:FullMoon2010.jpg), cropped, converted and shaded, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). See the [archive sources, adaptations and third-party licenses](docs/guia.md#fuentes-y-licencia).
