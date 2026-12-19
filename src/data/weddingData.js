export const WEDDING_DATA = {
  couple: {
    bride: 'Elena Vance',
    groom: 'Lucas Mercer',
    initials: 'E & L',
    theme: 'Celestial Eternity — Two Souls, One Universe',
    rsvpDeadline: 'April 10, 2027',
    dateDisplay: 'Saturday, May 22, 2027',
    timeDisplay: '5:00 PM PDT',
    targetIsoUtc: '2027-05-23T00:00:00Z', // 5:00 PM PDT (UTC-7) on May 22, 2027
    venueName: 'Belvedere Botanical Conservatory & Observatory',
    venueShort: 'Santa Barbara, California',
    venueAddress: '1480 Constellation Ridge Road, Santa Barbara, CA 93108',
    dressCode: 'Black Tie Celestial'
  },

  storyMilestones: [
    {
      id: 'first-orbit',
      era: 'Autumn 2021',
      title: 'First Orbit in San Francisco',
      location: 'California Academy NightLife & Presidio Overlook',
      constellationLabel: 'Constellation I · Gravity',
      summary:
        'A mutual friend introduced us at a Thursday evening planetarium lecture. Two hours of debate over Renaissance star charts turned into four hours at a late-night North Beach espresso bar.',
      detail: 'We stayed until the chairs were stacked on the tables, realizing neither of us wanted the night to end.'
    },
    {
      id: 'shared-sky',
      era: 'Spring 2023',
      title: 'Shared Sky Along Highway 1',
      location: 'Carmel-by-the-Sea & Big Sur',
      constellationLabel: 'Constellation II · Resonance',
      summary:
        'On our first coastal road trip through heavy Pacific fog, the clouds unexpectedly parted at Bixby Creek, revealing the Milky Way stretching cleanly from ridge to ocean.',
      detail: 'We pulled over with thermos tea, tuned the radio to Chopin nocturnes, and started imagining our future home.'
    },
    {
      id: 'the-alignment',
      era: 'October 2025',
      title: 'The Alignment Beneath the Orionids',
      location: 'Santa Barbara Riviera Terrace',
      constellationLabel: 'Constellation III · The Promise',
      summary:
        'During the peak of the Orionid meteor shower, Lucas led Elena onto a quiet stone terrace overlooking the Pacific—and asked the question beneath a sky full of falling starlight.',
      detail: 'She said yes before he could even finish opening the midnight velvet ring box.'
    },
    {
      id: 'one-universe',
      era: 'May 22, 2027',
      title: 'Two Souls, One Universe',
      location: 'Belvedere Observatory & Conservatory',
      constellationLabel: 'Constellation IV · Eternity',
      summary:
        'Returning to the very coastal ridge where we got engaged, we gather everyone who shaped our orbit to speak our vows beneath twilight skies and conservatory glass.',
      detail: 'The brightest constellation is the room filled with our favorite people.'
    }
  ],

  events: [
    {
      id: 'welcome-soiree',
      day: 'friday',
      dayLabel: 'Friday, May 21, 2027',
      time: '6:30 PM – 9:30 PM',
      startIso: '2027-05-21T18:30:00-07:00',
      endIso: '2027-05-21T21:30:00-07:00',
      title: 'Starlight Welcome Soirée',
      location: 'Terrace Lounge at El Encanto Riviera',
      attire: 'Cocktail & Evening Chic',
      description:
        'Begin the celebration with California sparkling wines, artisanal tapas, acoustic jazz, and warm reunions overlooking the Santa Barbara coastline.'
    },
    {
      id: 'prelude-arrival',
      day: 'saturday',
      dayLabel: 'Saturday, May 22, 2027',
      time: '4:30 PM – 5:00 PM',
      startIso: '2027-05-22T16:30:00-07:00',
      endIso: '2027-05-22T17:00:00-07:00',
      title: 'Guest Arrival & String Quartet Prelude',
      location: 'The Cypress Courtyard, Belvedere Conservatory',
      attire: 'Black Tie Celestial',
      description:
        'Valet arrival & shuttle drop-off begin at 4:00 PM. Enjoy chilled elderflower spritzers while our string quartet performs nocturnal chamber pieces.'
    },
    {
      id: 'ceremony',
      day: 'saturday',
      dayLabel: 'Saturday, May 22, 2027',
      time: '5:00 PM – 5:45 PM',
      startIso: '2027-05-22T17:00:00-07:00',
      endIso: '2027-05-22T17:45:00-07:00',
      title: 'The Ceremony Beneath the Dome',
      location: 'The Glasshouse Conservatory',
      attire: 'Black Tie Celestial (Midnight Navy, Violet, Silver, Black)',
      highlight: true,
      description:
        'Under the soaring arched glass roof as dusk settles over the valley, Elena and Lucas exchange personal vows and rings in an unplugged ceremony.'
    },
    {
      id: 'twilight-aperitivo',
      day: 'saturday',
      dayLabel: 'Saturday, May 22, 2027',
      time: '5:45 PM – 7:15 PM',
      startIso: '2027-05-22T17:45:00-07:00',
      endIso: '2027-05-22T19:15:00-07:00',
      title: 'Twilight Aperitivo & Portraits',
      location: 'Observatory Lawn & Olive Promenade',
      attire: 'Black Tie Celestial',
      description:
        'Signature celestial cocktails ("Eclipse 75" & "Violet Nocturne"), raw bar, passed hors d’oeuvres, and golden-to-blue hour portraits along the balustrade.'
    },
    {
      id: 'dinner-toasts',
      day: 'saturday',
      dayLabel: 'Saturday, May 22, 2027',
      time: '7:30 PM – 9:30 PM',
      startIso: '2027-05-22T19:30:00-07:00',
      endIso: '2027-05-22T21:30:00-07:00',
      title: 'Candlelit Dinner & Family Toasts',
      location: 'The Starlight Pavilion',
      attire: 'Black Tie Celestial',
      description:
        'A seasonal coastal four-course dinner served beneath suspended crystal starlight chandeliers, accompanied by heartfelt speeches from family and friends.'
    },
    {
      id: 'midnight-dancing',
      day: 'saturday',
      dayLabel: 'Saturday, May 22, 2027',
      time: '9:30 PM – 12:30 AM',
      startIso: '2027-05-22T21:30:00-07:00',
      endIso: '2027-05-23T00:30:00-07:00',
      title: 'First Dance, Telescope Viewing & Midnight Revelry',
      location: 'Observatory Telescope Deck & Ballroom',
      attire: 'Black Tie Celestial',
      description:
        'Following the cake cutting and first dance, live brass & vinyl DJ sets keep the floor moving while astronomer-guided telescopes offer views of the waxing gibbous moon.'
    },
    {
      id: 'farewell-brunch',
      day: 'sunday',
      dayLabel: 'Sunday, May 23, 2027',
      time: '10:30 AM – 1:00 PM',
      startIso: '2027-05-23T10:30:00-07:00',
      endIso: '2027-05-23T13:00:00-07:00',
      title: 'Farewell Morning Brunch',
      location: 'Botanical Veranda, Belvedere Estate',
      attire: 'Garden Morning Casual',
      description:
        'Swing by at your leisure for warm brioche pastries, cold-pressed citrus, espresso bar service, and warm farewell hugs before heading home.'
    }
  ],

  galleryPhotos: [
    {
      id: 'observatory',
      src: '/images/gallery-observatory.jpg',
      title: 'Under the Crescent Moon',
      caption: 'Twilight engagement portrait on the stone observatory balustrade, Santa Barbara.',
      aspect: 'landscape'
    },
    {
      id: 'conservatory',
      src: '/images/gallery-conservatory.jpg',
      title: 'Inside the Glass Conservatory',
      caption: 'Golden hour fading into cosmic indigo beneath the arched conservatory canopy.',
      aspect: 'portrait'
    },
    {
      id: 'rings',
      src: '/images/gallery-rings.jpg',
      title: 'Platinum & Starlight',
      caption: 'Our custom-engraved bands resting on midnight velvet before the ceremony.',
      aspect: 'landscape'
    },
    {
      id: 'dance',
      src: '/images/gallery-dance.jpg',
      title: 'Pacific Horizon Waltz',
      caption: 'A quiet rehearsal dance overlooking the dark coastal waters at blue hour.',
      aspect: 'landscape'
    },
    {
      id: 'toast',
      src: '/images/gallery-toast.jpg',
      title: 'Toasts Beneath Bistro Stars',
      caption: 'Celebrating our engagement announcement with vintage cuvée under garden lights.',
      aspect: 'portrait'
    },
    {
      id: 'stargaze',
      src: '/images/gallery-stargaze.jpg',
      title: 'Two Souls, One Universe',
      caption: 'Looking toward the eastern ridge where our wedding vows will soon echo.',
      aspect: 'landscape'
    }
  ],

  venuePins: [
    {
      id: 'valet',
      label: '1 · Valet & Shuttle Gate',
      x: 16,
      y: 72,
      description: 'Arrival drop-off begins at 4:00 PM. Heated flagstone ramp leads directly into the Cypress Courtyard (step-free).'
    },
    {
      id: 'conservatory',
      label: '2 · Glasshouse Dome (Ceremony)',
      x: 42,
      y: 44,
      description: '5:00 PM Vows beneath the arched botanical glass dome with clear night-sky views overhead.'
    },
    {
      id: 'lawn',
      label: '3 · Observatory Lawn',
      x: 68,
      y: 62,
      description: '5:45 PM Twilight Aperitivo with acoustic strings, coastal sunset views, and lantern walkways.'
    },
    {
      id: 'pavilion',
      label: '4 · Starlight Pavilion (Dinner)',
      x: 56,
      y: 26,
      description: '7:30 PM Candlelit four-course reception, toasts, and ballroom dance floor.'
    },
    {
      id: 'telescope',
      label: '5 · Telescope Deck',
      x: 84,
      y: 34,
      description: '9:30 PM Guided refractor telescope stargazing deck & espresso martini terrace.'
    }
  ],

  celestialBodies: {
    overview: {
      name: 'Celestial Eternity System',
      description:
        'Our wedding cosmos unites Elena & Lucas’s twin stars, a lunar timepiece marking May 22, 2027, and the ringed violet world symbolizing everlasting orbit.'
    },
    moon: {
      name: 'The Silver Moon · Waxing Gibbous',
      description:
        'Illuminated at 89% silver light on the evening of May 22, 2027 above Santa Barbara—lighting our twilight aperitivo and telescope deck.'
    },
    planet: {
      name: 'Cosmic Saturn · The Ring of Vows',
      description:
        'Wrapped in deep violet atmospheres (#33205C) and icy silver rings (#D8DCE8), representing unbroken promises and eternal harmony.'
    },
    binary: {
      name: 'Elena & Lucas · Binary Stars',
      description:
        'Two luminous companion stars orbiting a shared center of gravity—distinct in glow, unified in path.'
    },
    constellation: {
      name: 'The E & L Constellation',
      description:
        'Thirteen anchor stars linked in silver starlight forming our initials above the ceremony sky.'
    }
  },

  soundtrack: [
    {
      id: 'nocturne-1',
      title: 'Nocturne I · First Starlight',
      subtitle: 'Celestial Rhodes & Harp Arpeggios (Db Major)',
      durationLabel: 'Looping Suite',
      bpm: 66
    },
    {
      id: 'nocturne-2',
      title: 'Nocturne II · Observatory Waltz',
      subtitle: '3/4 Piano Harmonics & String Pad (F Major)',
      durationLabel: 'Looping Suite',
      bpm: 78
    },
    {
      id: 'nocturne-3',
      title: 'Nocturne III · Two Souls, One Universe',
      subtitle: 'Ambient Violet Shimmer & Chimes (A Minor / C Major)',
      durationLabel: 'Looping Suite',
      bpm: 60
    }
  ]
};
