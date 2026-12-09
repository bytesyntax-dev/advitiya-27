export interface FestStat {
  value: string;
  label: string;
}

export interface FestTrack {
  code: string;
  title: string;
  detail: string;
  tag: string;
}

export interface ControllerMapping {
  buttonId: string;
  festModule: string;
  actionTitle: string;
  summary: string;
}

export interface CharacterProfile {
  id: 'ghost' | 'kratos' | 'arthur' | 'lara';
  indexLabel: string;
  name: string;
  codename: string;
  archetype: string;
  videoSrc: string;
  theme: {
    bgAccent: string;
    uiAccent: string;
    uiInk: string;
    inkPrimary: string;
    inkSecondary: string;
    surfacePanel: string;
    borderHairline: string;
    borderAccent: string;
  };
  hero: {
    eyebrow: string;
    headlineTop: string;
    headlineBottom: string;
    lead: string;
    subjectHint: string;
  };
  aboutFest: {
    roman: string;
    kicker: string;
    title: string;
    bodyLeft: string;
    bodyRight: string;
    stats: FestStat[];
  };
  scrollTracks: {
    roman: string;
    kicker: string;
    title: string;
    alignedNote: string;
    tracks: FestTrack[];
  };
  controllerSection: {
    roman: string;
    kicker: string;
    title: string;
    instruction: string;
    defaultPrompt: string;
    mappings: Record<string, ControllerMapping>;
  };
}

export const CHAPTER_MARKS = [
  { roman: '01', label: 'SUBJECT LOCK', elevation: 'RF // +25.0 M', progress: 0.0 },
  { roman: '02', label: 'ABOUT FEST', elevation: 'OR // +16.0 M', progress: 0.34 },
  { roman: '03', label: 'FEST TRACKS', elevation: 'L02 // +08.0 M', progress: 0.65 },
  { roman: '04', label: 'COMMAND DECK', elevation: 'FL // +00.0 M', progress: 0.96 },
] as const;

function buildFestMappings(editionLabel: string): Record<string, ControllerMapping> {
  return {
    L1: {
      buttonId: 'L1',
      festModule: 'PREFEST QUALIFIERS',
      actionTitle: 'REGIONAL WARMUP BRACKETS',
      summary: `${editionLabel}: Campus qualifiers, open scrimmages, and seed locks ahead of Day 01 opening.`,
    },
    R1: {
      buttonId: 'R1',
      festModule: 'WORKSHOPS & TALKS',
      actionTitle: 'ENGINE & DESIGN MASTERCLASSES',
      summary: 'WebGL shader pipelines, embedded controller mods, and real-time graphics talks.',
    },
    TOUCHPAD: {
      buttonId: 'TOUCHPAD',
      festModule: 'EVENT MATRIX',
      actionTitle: 'FULL FEST SCHEDULE & ARENA MAP',
      summary: 'Unified 72-hour timetable covering 42 competitions, hardware pit checks, and stage finals.',
    },
    D_UP: {
      buttonId: 'D_UP',
      festModule: 'HOME BASE',
      actionTitle: 'MAIN ARENA FLOOR',
      summary: 'Live bracket telemetry, team check-in counters, and main-stage schedule.',
    },
    D_DOWN: {
      buttonId: 'D_DOWN',
      festModule: 'ACCOMMODATION',
      actionTitle: 'DELEGATE STAY & PASSES',
      summary: 'Collegiate housing blocks, equipment lockers, and 24-hour pit lane badges.',
    },
    D_LEFT: {
      buttonId: 'D_LEFT',
      festModule: 'CAMPUS AMBASSADOR',
      actionTitle: 'CA DELEGATE NETWORK',
      summary: 'Outstation contingent leads managing college registrations and travel desks.',
    },
    D_RIGHT: {
      buttonId: 'D_RIGHT',
      festModule: 'MERCHANDISE',
      actionTitle: 'AETHERIUM ARCHIVE DROP',
      summary: 'Heavyweight technical fleece, woven event lanyards, and serialized keycaps.',
    },
    TRIANGLE: {
      buttonId: 'TRIANGLE',
      festModule: 'SYSTEMS & AI TRACK',
      actionTitle: 'AUTONOMOUS AGENT TRIALS',
      summary: 'Real-time vision navigation, low-latency netcode, and algorithmic problem solving.',
    },
    CIRCLE: {
      buttonId: 'CIRCLE',
      festModule: 'ROBOWARS & HARDWARE',
      actionTitle: 'COMBAT CHASSIS BAY',
      summary: 'Weight-class robotic duels, custom PCBs, and high-torque actuator showcases.',
    },
    CROSS: {
      buttonId: 'CROSS',
      festModule: 'FLAGSHIP ESPORTS',
      actionTitle: 'LAN CHAMPIONSHIP FINALS',
      summary: 'Zero-ping LAN stations hosted across competitive tactical and arena titles.',
    },
    SQUARE: {
      buttonId: 'SQUARE',
      festModule: 'SHADER & MOTION JAM',
      actionTitle: 'INTERACTIVE COMPUTING SPRINT',
      summary: '24-hour visual computing jam scored on motion craft, frame pacing, and interaction.',
    },
    L3: {
      buttonId: 'L3',
      festModule: 'OUR TEAM',
      actionTitle: 'FEST ORGANIZING COUNCIL',
      summary: 'Student engineers, stage designers, and broadcast operators powering ADVITIYA.',
    },
    R3: {
      buttonId: 'R3',
      festModule: 'CONTACT & DESK',
      actionTitle: 'PARTNERSHIPS & PRESS',
      summary: 'Direct channel for sponsor showcases, media credentials, and college contingents.',
    },
    PS5: {
      buttonId: 'PS5',
      festModule: 'ADVITIYA CORE',
      actionTitle: 'FEST COMMAND OVERVIEW',
      summary: 'Central hub linking all fest rulebooks, pass verification, and live dispatches.',
    },
  };
}

export const CHARACTERS: CharacterProfile[] = [
  {
    id: 'ghost',
    indexLabel: '01',
    name: 'GHOST',
    codename: 'UNIT 01 // TACTICAL CIPHER',
    archetype: 'SIGNAL & CYBERNETIC ARENA',
    videoSrc: '/media/char1_stacked.mp4',
    theme: {
      bgAccent: '#235584',
      uiAccent: '#90DAFF',
      uiInk: '#060a10',
      inkPrimary: '#f4f4f6',
      inkSecondary: '#c7d2df',
      surfacePanel: 'rgba(7, 10, 16, 0.86)',
      borderHairline: 'rgba(244, 244, 246, 0.24)',
      borderAccent: 'rgba(144, 218, 255, 0.58)',
    },
    hero: {
      eyebrow: 'ANNUAL TECH & DIGITAL ARENA FEST',
      headlineTop: 'ADVITIYA',
      headlineBottom: 'AETHERIUM',
      lead: 'Seventy-two hours of systems engineering, real-time shaders, hardware builds, and championship play inside one tactical grid.',
      subjectHint: 'SWITCH SUBJECT',
    },
    aboutFest: {
      roman: '02',
      kicker: 'ABOUT THE FEST // SHOULDER ORBIT',
      title: 'ENGINEERED FOR PLAY. BUILT ON CODE.',
      bodyLeft:
        'ADVITIYA brings together systems coders, shader artists, robotics builders, and varsity esports rosters across an open technical proving ground.',
      bodyRight:
        'From low-latency game architecture and autonomous combat bots to live stage finals, every arena merges precision engineering with craft.',
      stats: [
        { value: '72H', label: 'CONTINUOUS ARENA' },
        { value: '42+', label: 'TECH & GAME EVENTS' },
        { value: '12K', label: 'FEST ATTENDEES' },
        { value: '240HZ', label: 'PRO LAN RIGS' },
      ],
    },
    scrollTracks: {
      roman: '03',
      kicker: 'FEST MODULES // TACTICAL DESCENT',
      title: 'FOUR PILLARS OF ADVITIYA',
      alignedNote: 'Follow the rig down from optic visor to tactile controller deck.',
      tracks: [
        {
          code: 'MOD-01',
          title: 'ESPORTS CIRCUIT',
          tag: 'MAIN STAGE',
          detail: 'Frame-accurate brackets, zero-ping LAN booths, and live tactical arena playoffs.',
        },
        {
          code: 'MOD-02',
          title: 'SYSTEMS HACKATHON',
          tag: '36H SPRINT',
          detail: 'Real-time netcode, AI agents, and custom rendering engines built live.',
        },
        {
          code: 'MOD-03',
          title: 'HARDWARE & ROBOWARS',
          tag: 'ARENA CAGE',
          detail: 'Custom PCB fabrication, haptic rigs, and autonomous combat robotics.',
        },
        {
          code: 'MOD-04',
          title: 'SHADER & UX LABS',
          tag: 'WORKSHOPS',
          detail: 'Hands-on Three.js pipelines, kinetic typography, and audio synthesis labs.',
        },
      ],
    },
    controllerSection: {
      roman: '04',
      kicker: 'COMMAND SURFACE // TOP VIEW',
      title: 'TACTICAL CONTROL DECK',
      instruction: 'CLICK DIRECTLY ON PHYSICAL TRIGGERS, PADS, OR STICKS TO INSPECT MODULES',
      defaultPrompt: 'HARDWARE READY — PRESS ANY DUALSENSE CONTROL TO INSPECT FEST MODULES',
      mappings: buildFestMappings('CIPHER GRID'),
    },
  },
  {
    id: 'kratos',
    indexLabel: '02',
    name: 'KRATOS',
    codename: 'UNIT 02 // TITAN FORGE',
    archetype: 'HEAVY HARDWARE & COMBAT LABS',
    videoSrc: '/media/char2_stacked.mp4',
    theme: {
      bgAccent: '#8F261F',
      uiAccent: '#FFB347',
      uiInk: '#110504',
      inkPrimary: '#f4f4f6',
      inkSecondary: '#e5cac6',
      surfacePanel: 'rgba(14, 6, 5, 0.86)',
      borderHairline: 'rgba(244, 244, 246, 0.24)',
      borderAccent: 'rgba(255, 179, 71, 0.58)',
    },
    hero: {
      eyebrow: 'ANNUAL TECH & DIGITAL ARENA FEST',
      headlineTop: 'ADVITIYA',
      headlineBottom: 'TITAN FORGE',
      lead: 'High-torque actuators, custom silicon mods, and heavy-metal robotics colliding across three nights of live arena competition.',
      subjectHint: 'SWITCH SUBJECT',
    },
    aboutFest: {
      roman: '02',
      kicker: 'ABOUT THE FEST // PAULDRON ORBIT',
      title: 'HEAVY IRON MEETS REAL-TIME SILICON.',
      bodyLeft:
        'ADVITIYA celebrates builders who perform under stage pressure—machining combat chassis by morning and tuning real-time physics by night.',
      bodyRight:
        'Inside the Forge Hall, collegiate teams stress-test custom controllers, high-amperage drives, and synchronized projection stages.',
      stats: [
        { value: '180+', label: 'COLLEGES COMPETING' },
        { value: '15KG', label: 'COMBAT BOT CLASS' },
        { value: '42+', label: 'EVENT BRACKETS' },
        { value: '03', label: 'NIGHT SHOWCASES' },
      ],
    },
    scrollTracks: {
      roman: '03',
      kicker: 'FEST MODULES // GAUNTLET DESCENT',
      title: 'BUILT IN THE ARENA PIT',
      alignedNote: 'Trace the armored forearm down to the command grip.',
      tracks: [
        {
          code: 'FRG-01',
          title: 'ROBOWARS ARENA',
          tag: 'FULL CONTACT',
          detail: 'Steel-cage mechanical combat, brushless ESC drives, and telemetry diagnostics.',
        },
        {
          code: 'FRG-02',
          title: 'CONTROLLER MOD LAB',
          tag: 'HARDWARE',
          detail: 'Hall-effect gimbal swaps, tactile microswitch mods, and custom shells.',
        },
        {
          code: 'FRG-03',
          title: 'FIGHTING LAN FINALS',
          tag: 'MAIN STAGE',
          detail: 'Frame-locked tournament brackets running live across main stage LED walls.',
        },
        {
          code: 'FRG-04',
          title: 'STAGE VISUALS & AUDIO',
          tag: 'NIGHT SHOW',
          detail: 'Modular synth sets wired to live shader geometry and lighting rigs.',
        },
      ],
    },
    controllerSection: {
      roman: '04',
      kicker: 'COMMAND SURFACE // TOP VIEW',
      title: 'FORGE CONTROL DECK',
      instruction: 'CLICK DIRECTLY ON PHYSICAL TRIGGERS, PADS, OR STICKS TO INSPECT MODULES',
      defaultPrompt: 'HARDWARE READY — PRESS ANY DUALSENSE CONTROL TO INSPECT FEST MODULES',
      mappings: buildFestMappings('TITAN FORGE'),
    },
  },
  {
    id: 'arthur',
    indexLabel: '03',
    name: 'ARTHUR',
    codename: 'UNIT 03 // OUTLAW ENGINE',
    archetype: 'OPEN-WORLD SIM & AUDIO DESIGN',
    videoSrc: '/media/char3_stacked.mp4',
    theme: {
      bgAccent: '#B85923',
      uiAccent: '#E3E935',
      uiInk: '#120803',
      inkPrimary: '#f4f4f6',
      inkSecondary: '#ebd2c1',
      surfacePanel: 'rgba(14, 8, 4, 0.86)',
      borderHairline: 'rgba(244, 244, 246, 0.24)',
      borderAccent: 'rgba(227, 233, 53, 0.58)',
    },
    hero: {
      eyebrow: 'ANNUAL TECH & DIGITAL ARENA FEST',
      headlineTop: 'ADVITIYA',
      headlineBottom: 'OUTLAW SIM',
      lead: 'Procedural terrains, spatial acoustics, and hand-crafted worldbuilding inside three relentless days of simulation builds and tournaments.',
      subjectHint: 'SWITCH SUBJECT',
    },
    aboutFest: {
      roman: '02',
      kicker: 'ABOUT THE FEST // FRONTIER ORBIT',
      title: 'CRAFTED WORLDS. LIVE SIMULATION.',
      bodyLeft:
        'ADVITIYA brings technical directors, level designers, physics programmers, and competitive squads into one shared arena.',
      bodyRight:
        'From atmospheric volumetric lighting jams to precision simulation benchmarks, every session turns raw code into living space.',
      stats: [
        { value: '36H', label: 'WORLD BUILD JAM' },
        { value: '42+', label: 'ARENA CHALLENGES' },
        { value: '12K', label: 'PASS HOLDERS' },
        { value: '04', label: 'FEST HALLS' },
      ],
    },
    scrollTracks: {
      roman: '03',
      kicker: 'FEST MODULES // SADDLE DESCENT',
      title: 'SIMULATION & STAGE TRACKS',
      alignedNote: 'Track down from wide-brim horizon to grounded DualSense grip.',
      tracks: [
        {
          code: 'SIM-01',
          title: 'PROCEDURAL WORLDS',
          tag: 'GRAPHICS JAM',
          detail: 'Heightfield terrain synthesis, volumetric skies, and GPU compute foliage.',
        },
        {
          code: 'SIM-02',
          title: 'SPATIAL AUDIO LABS',
          tag: 'ACOUSTICS',
          detail: 'Interactive WebAudio engines, adaptive score systems, and foley workshops.',
        },
        {
          code: 'SIM-03',
          title: 'ARENA DUELS LAN',
          tag: 'MAIN STAGE',
          detail: 'Direct head-to-head LAN brackets culminating in Saturday night main finals.',
        },
        {
          code: 'SIM-04',
          title: 'AUTONOMOUS ROVERS',
          tag: 'OUTDOOR TRACK',
          detail: 'All-terrain vision rovers navigating obstacle waypoints without tele-op.',
        },
      ],
    },
    controllerSection: {
      roman: '04',
      kicker: 'COMMAND SURFACE // TOP VIEW',
      title: 'FRONTIER CONTROL DECK',
      instruction: 'CLICK DIRECTLY ON PHYSICAL TRIGGERS, PADS, OR STICKS TO INSPECT MODULES',
      defaultPrompt: 'HARDWARE READY — PRESS ANY DUALSENSE CONTROL TO INSPECT FEST MODULES',
      mappings: buildFestMappings('FRONTIER SIM'),
    },
  },
  {
    id: 'lara',
    indexLabel: '04',
    name: 'LARA',
    codename: 'UNIT 04 // RELIC CIPHER',
    archetype: 'SPATIAL PUZZLES & CRYPTOGRAPHY',
    videoSrc: '/media/char4_stacked.mp4',
    theme: {
      bgAccent: '#1A6352',
      uiAccent: '#E3E935',
      uiInk: '#050d0b',
      inkPrimary: '#f4f4f6',
      inkSecondary: '#c3dfd7',
      surfacePanel: 'rgba(6, 13, 11, 0.86)',
      borderHairline: 'rgba(244, 244, 246, 0.24)',
      borderAccent: 'rgba(227, 233, 53, 0.58)',
    },
    hero: {
      eyebrow: 'ANNUAL TECH & DIGITAL ARENA FEST',
      headlineTop: 'ADVITIYA',
      headlineBottom: 'EXPEDITION',
      lead: 'Capture-the-flag ciphers, spatial puzzles, reverse-engineering hunts, and precision agility arenas built for curious minds.',
      subjectHint: 'SWITCH SUBJECT',
    },
    aboutFest: {
      roman: '02',
      kicker: 'ABOUT THE FEST // SHOULDER ORBIT',
      title: 'DECODE THE ARENA. UNLOCK EVERY STAGE.',
      bodyLeft:
        'ADVITIYA pairs security researchers, puzzle architects, embedded hackers, and speedrunners inside an interactive campus-wide challenge.',
      bodyRight:
        'Decode multi-layer firmware riddles, traverse algorithmic mazes, and battle live on main stage across 72 non-stop hours.',
      stats: [
        { value: '48H', label: 'CTF CRYPTO HUNT' },
        { value: '42+', label: 'FEST EVENTS' },
        { value: '180+', label: 'CAMPUS TEAMS' },
        { value: '01', label: 'UNIFIED DECK' },
      ],
    },
    scrollTracks: {
      roman: '03',
      kicker: 'FEST MODULES // VAULT DESCENT',
      title: 'EXPEDITION & CIPHER TRACKS',
      alignedNote: 'Move from shoulder rig over the couch to the DualSense core.',
      tracks: [
        {
          code: 'EXP-01',
          title: 'RELIC CTF CIPHER',
          tag: 'CYBERSEC',
          detail: 'Binary exploitation, cryptographic vaults, and hardware UART challenges.',
        },
        {
          code: 'EXP-02',
          title: 'SPEEDRUN & AGILITY',
          tag: 'ARENA FLOOR',
          detail: 'Timed movement trials and frame-perfect tournament showcases on stage.',
        },
        {
          code: 'EXP-03',
          title: 'EMBEDDED MAZE BOT',
          tag: 'ROBOTICS',
          detail: 'Microsecond flood-fill micromouse runs across high-speed modular tracks.',
        },
        {
          code: 'EXP-04',
          title: 'INTERACTIVE MOTION LAB',
          tag: 'WORKSHOPS',
          detail: 'Scroll choreography, WebGL shaders, and creative coding masterclasses.',
        },
      ],
    },
    controllerSection: {
      roman: '04',
      kicker: 'COMMAND SURFACE // TOP VIEW',
      title: 'CIPHER CONTROL DECK',
      instruction: 'CLICK DIRECTLY ON PHYSICAL TRIGGERS, PADS, OR STICKS TO INSPECT MODULES',
      defaultPrompt: 'HARDWARE READY — PRESS ANY DUALSENSE CONTROL TO INSPECT FEST MODULES',
      mappings: buildFestMappings('RELIC EXPEDITION'),
    },
  },
];
