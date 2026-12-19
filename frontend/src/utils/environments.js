export const ENVIRONMENTS = {
  plain: {
    id: 'plain',
    label: 'Plain',
  },
  snowfall: {
    id: 'snowfall',
    label: 'Snowfall',
    imageSrc: '/backgrounds/snowfall.jpg',
    imageAlt: 'Snow-covered evergreen trees in a quiet dark winter forest',
    audioSrc: '/audio/snowfall.mp3',
    audioLabel: 'Winter wind ambient sound',
    attribution: {
      sourceName: 'Unsplash',
      sourceUrl:
        'https://unsplash.com/photos/snow-covered-evergreen-trees-in-a-dark-forest-0f211a6690de',
    },
    audioAttribution: {
      author: 'Fabricio Cardenas',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:20221229_-_Abisko_Turiststation_at_night_-_Wind_and_snow.wav',
    },
  },
  rainfall: {
    id: 'rainfall',
    label: 'Rainfall',
    imageSrc: '/backgrounds/rainfall.jpg',
    imageAlt:
      'Misty tropical rainforest canopy in Mt. Whitfield National Park, Cairns, Australia',
    audioSrc: '/audio/rainfall.mp3',
    audioLabel: 'Forest rainfall ambient sound',
    attribution: {
      photographer: 'David Clode',
      sourceName: 'Unsplash',
      sourceUrl:
        'https://unsplash.com/photos/misty-jungle-canopy-with-lush-green-trees-ppwYxk3vtOI',
    },
    audioAttribution: {
      author: 'Robert EA Harvey',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Bourne_woods_rain_2020-05-10_0757.mp3',
    },
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight',
    imageSrc: '/backgrounds/midnight.jpg',
    imageAlt:
      'Starry night sky and mountain peaks reflected in a calm pine-lined lake',
    audioSrc: '/audio/midnight-wind.mp3',
    audioLabel: 'Midnight forest wind ambient sound',
    overlayAudioSrc: '/audio/midnight-insects.mp3',
    overlayAudioLabel: 'Insects',
    overlayAudioMix: 0.35,
    attribution: {
      photographer: 'Zetong Li',
      sourceName: 'Unsplash',
      sourceUrl:
        'https://unsplash.com/photos/mountains-stars-and-lake-reflect-in-a-beautiful-nightscape-aCusqffy5sY',
    },
    audioAttribution: {
      author: 'Robert EA Harvey',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Bourne_woods_windy_2020-05-05_0753.mp3',
    },
    overlayAudioAttribution: {
      author: 'Luisalvaz',
      license: 'CC BY-SA 4.0',
      sourceName: 'Wikimedia Commons',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Grillo_%28Cricket%29.ogg',
    },
  },
  aurora: {
    id: 'aurora',
    label: 'Aurora Lights',
    imageSrc: '/backgrounds/aurora.jpg',
    imageAlt:
      'Green and purple aurora borealis over snow-capped mountains in Tromsø, Norway',
    audioSrc: '/audio/aurora.mp3',
    audioLabel: 'Arctic breeze ambient sound',
    attribution: {
      photographer: 'Lightscape',
      sourceName: 'Unsplash',
      sourceUrl:
        'https://unsplash.com/photos/northern-lights-over-snow-capped-mountian-LtnPejWDSAY',
    },
    audioAttribution: {
      author: 'Escoitar.org',
      license: 'Public Domain',
      sourceName: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Vento_fisterra.ogg',
    },
  },
}

export const ENVIRONMENT_LIST = [
  ENVIRONMENTS.plain,
  ENVIRONMENTS.snowfall,
  ENVIRONMENTS.rainfall,
  ENVIRONMENTS.midnight,
  ENVIRONMENTS.aurora,
]

export const DEFAULT_ENVIRONMENT = 'snowfall'
