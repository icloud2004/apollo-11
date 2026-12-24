import type { es } from './es';

export const en = {
  player: {
    play: 'Play',
    pause: 'Pause',
    seek: 'Video position',
    mute: 'Mute',
    unmute: 'Unmute',
    volume: 'Volume',
    captions: 'Captions',
    off: 'Captions off',
    full: 'Full screen',
    exit: 'Exit full screen',
    native: 'Use browser controls',
    custom: 'Use Apollo 11 controls',
  },
  page: {
    ambience: 'Ambient sound',
    soundCredit: 'Audio re-encoded at 160 kbps.',
    description:
      'Follow Apollo 11 from liftoff to splashdown. Explore the Saturn V, listen to the crew and see photographs from the first crewed Moon landing.',
    previewAlt: 'The lunar module Eagle and Earth above the lunar horizon. Michael Collins, NASA.',
    chapters: 'Chapters',
    met: 'Time from liftoff to the selected milestone (hours:minutes:seconds)',
    pauseSky: 'Pause starfield',
    resumeSky: 'Resume starfield',
    close: 'Close chapters',
    cover: 'Cover',
    dates: 'July 16–24, 1969',
    timeline: {
      16: {
        title: 'Liftoff',
        text: 'Neil Armstrong, Buzz Aldrin and Michael Collins lifted off from Florida aboard the Saturn V.',
      },
      20: {
        title: 'Moon landing',
        text: 'Armstrong and Aldrin landed in the Sea of Tranquility. Collins remained in lunar orbit aboard Columbia.',
      },
      24: {
        title: 'Return',
        text: 'Columbia splashed down in the Pacific Ocean with all three astronauts aboard.',
      },
    },
    program: 'Apollo Program',
    language: 'Language',
    intro: 'The first human journey to the lunar surface.',
    explore: 'Explore the mission',
    month: 'July 1969',
    independent: 'An independent interactive documentary.',
    author: 'Design and development:',
    code: 'Source code on GitHub',
    sources: 'Mission archive',
    mapCredit: 'Lunar map and 3D Moon: NASA / GSFC / ASU',
    credits: 'Credits and licenses',
    credit: 'Cropped, converted and shaded ·',
    licenses: 'Font licenses',
    earth: 'Earth: Apollo 17 crew, NASA (1972)',
  },
  crew: {
    age: 'Age at launch',
    years: 'years',
    previous: 'Previous flight',
    time: 'Time on Gemini',
    commander: 'Commander',
    armstrong:
      'In 1966, Armstrong commanded Gemini 8 during the first docking of two vehicles in orbit. Three years later, he took control of Eagle to avoid a field of boulders and land in the Sea of Tranquility.',
    lunarPilot: 'Lunar module pilot',
    aldrin:
      'Aldrin studied how two spacecraft could meet in orbit for his doctoral thesis. As Eagle descended, he called out altitude and speed to Armstrong while they searched for a landing site.',
    commandPilot: 'Command module pilot',
    collins:
      'Collins had already completed two spacewalks on Gemini 10. On Apollo 11 he flew Columbia alone around the Moon until his crewmates returned from the surface and the two spacecraft docked.',
    title: 'The crew',
    portraits: 'Portraits',
  },
  saturn: {
    stageHeight: 'Height',
    mass: 'Mass at ground ignition',
    engines: 'Engines',
    spacecraft: 'The Apollo spacecraft',
    spacecraftText:
      'At launch, all three astronauts rode in the command module Columbia. The lunar module Eagle was stowed inside the tapered adapter beneath the service module.',
    third: 'Third stage',
    thirdText:
      'Burning liquid hydrogen and liquid oxygen, the J-2 fired for 2 min 27 s to reach Earth orbit. It restarted for another 5 min 47 s to send the spacecraft toward the Moon.',
    second: 'Second stage',
    secondText:
      'The J-2 engines burned liquid hydrogen with liquid oxygen. In 6 min 4 s, this stage supplied much of the speed needed to reach orbit.',
    first: 'First stage',
    firstText:
      'The F-1 engines burned refined kerosene with liquid oxygen. They ignited on pad 39A before liftoff. The four outer engines shut down 2 min 42 s into the flight.',
    diagram: 'Saturn V components',
    height: '110.6 m',
    back: 'Back to Saturn V',
    source: 'Source: NASA. Illustrative diagram.',
  },
  launch: {
    title: 'Liftoff',
    date: 'July 16, 1969',
    description:
      'At Kennedy Space Center’s pad 39A, the Saturn V engines began firing before Jack King reached zero. Listen for the moment he calls liftoff.',
    clock: 'Launch clock',
    archive: 'NASA archive',
    voice: 'Commentary: Jack King',
  },
  journey: {
    departure: 'Leaving Earth orbit',
    departureText:
      'On July 16, after one and a half laps around Earth, the third stage engine fired again. Less than six minutes later, Apollo 11 was on its way to the Moon.',
    correction: 'Three seconds of thrust',
    correctionText:
      'On July 17, the crew fired the service module engine for just 3.13 seconds. That brief burn was enough to correct their course for the rest of the journey to the Moon.',
    orbit: 'Behind the Moon',
    orbitText:
      'On July 19, the Moon blocked radio contact with Houston. During that silence, the crew fired the engine to slow the spacecraft down and enter lunar orbit.',
    title: 'Bound for the Moon',
    route: 'Schematic route from Earth to the Moon',
    caption: 'Illustrative trajectory, not to scale',
    elapsed: 'Mission time',
    source: 'NASA mission timeline',
  },
  landing: {
    base: 'Tranquility Base',
    terrain:
      'Eagle landed just north of the lunar equator, on the southwestern edge of the Sea of Tranquility. The dark patch is a plain of solidified lava.',
    mapAlt: 'Lunar map with north at the top and the Eagle landing site marked at the center.',
    zoom: 'Map scale',
    region: 'Region · 1×',
    site: 'Landing site · 2.5×',
    houston: 'Houston',
    forty: '40 ft',
    downFast: 'Descent: 2.5 ft/s',
    thirty: '30 ft',
    twenty: '20 ft',
    downSlow: 'Descent: 0.5 ft/s',
    contact: 'Contact',
    contactLight: 'Contact light on',
    confirmed: 'Armstrong confirms landing',
    title: 'Touchdown',
    date: 'July 20, 1969',
    location: 'Sea of Tranquility',
    description:
      'As Armstrong piloted Eagle, Aldrin called out altitude and descent speed. At 40 feet above the surface, the engine was already kicking up dust.',
    play: 'Play from:',
    transcript: 'Descent transcript',
    recording: 'NASA recording',
  },
  moonwalk: {
    count: 'photographs',
    original: 'View high-resolution original',
    photos: {
      5878: {
        title: 'Aldrin’s bootprint',
        text: 'Aldrin photographed his bootprint to document how the lunar soil compacted.',
      },
      5903: {
        title: 'A reflection in the visor',
        text: 'Look closely at Aldrin’s visor to see Armstrong holding the camera at chest level.',
      },
      5940: {
        title: 'The lunar horizon',
        text: 'The Moon’s exosphere is so thin that it scatters very little sunlight. That’s why the sky looks black even in daylight.',
      },
      5949: {
        title: 'Aldrin and Eagle',
        text: 'The lunar module stands behind Aldrin. A split rock in the foreground lies between the two scientific instruments.',
      },
      5951: {
        title: 'The seismometer',
        text: 'Aldrin beside the passive seismometer. Its sensors recorded vibrations in the ground, including the astronauts’ footsteps.',
      },
      5952: {
        title: 'A mirror for Earth',
        text: 'The reflector sends laser pulses back to observatories on Earth. The round-trip time reveals the distance to the Moon.',
      },
    },
    previous: 'Previous photo',
    next: 'Next photo',
    title: 'The first step',
    date: 'July 21, 1969',
    surface: 'On the surface',
    enlarge: 'Enlarge',
    archive: 'Mission photo archive',
    close: 'Close photo',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    reset: 'Reset zoom',
  },
  home: {
    duration: 'Mission duration',
    onMoon: 'Eagle on the surface',
    samples: 'Lunar samples',
    title: 'Back to Earth',
    reunionDate: 'July 21, 1969',
    reunion:
      'From Columbia, Michael Collins photographed his crewmates returning. In the foreground, Armstrong and Aldrin aboard Eagle. Above the lunar horizon, the rest of humanity.',
    departure:
      'After docking, the astronauts transferred the samples to Columbia and said goodbye to Eagle. On July 22 they fired the service module engine to leave lunar orbit.',
    reunionAlt: 'Eagle above the Moon with a distant blue Earth.',
    recoveryAlt: 'The crew in an orange raft beside Columbia in the Pacific.',
    recoveryDate: 'July 24, 1969',
    recoveryTitle: 'Pacific splashdown',
    splashdown:
      'Three parachutes slowed Columbia’s descent. The capsule landed upside down in the water. The white bags in the photo inflated to turn it upright.',
    rescue:
      'The three astronauts put on isolation suits before climbing into the raft. A helicopter lifted them aboard the aircraft carrier USS Hornet.',
    summary: 'Apollo 11 in numbers',
    units: 'Durations in hours, minutes and seconds.',
    plaque: 'Inscription on Eagle’s plaque · July 1969',
    translation: '',
    back: 'Explore the mission again',
  },
} satisfies typeof es;
