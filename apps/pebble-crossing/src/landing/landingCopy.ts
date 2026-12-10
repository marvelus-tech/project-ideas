/** RevEDU parent landing (v2). Audience: parents. No invented efficacy stats. */

export const LANDING_TITLE = 'RevEDU'

export const LANDING_META_DESCRIPTION =
  'RevEDU builds grade 1 learning products. Try Pebble Crossing, a free ten-minute playtest where sounds and sums build a creek bridge, not a separate prize game.'

export const LANDING_CANONICAL = 'https://marvelus-tech.github.io/project-ideas/revedu/'

export const PLAY_CANONICAL =
  'https://marvelus-tech.github.io/project-ideas/revedu/pebble-crossing/'

export const HERO_SUBHEAD =
  'Educational products where the skill is the action, not a toll before the fun.'

export const PRODUCT_NAME = 'Pebble Crossing'

export const PRODUCT_LINE =
  'Pebble Crossing is our grade 1 creek-building playtest: about ten minutes where the right sound and sum build the bridge.'

export const PRIMARY_CTA_LABEL = 'Try Pebble Crossing'

export const SECONDARY_NOTE = 'Free. No login. No shop. Mic optional with honest reporting.'

export type LandingFaqItem = {
  id: string
  question: string
  answer: string
  featured?: boolean
}

export const FAQ_INTRO =
  'Pebble Crossing is our grade 1 creek-building playtest: about ten minutes where the right sound and sum build the bridge. Free to try at home with no login and no shop.'

const APART_SYNTHESIS =
  'One layer, not worksheet then prize. A level that ends in about ten minutes. One honest parent sentence after each visit. No coins or child-facing upgrades in v1.'

export const FAQ_ITEMS: readonly LandingFaqItem[] = [
  {
    id: 'mission',
    question: 'What is RevEDU trying to do?',
    answer:
      'RevEDU builds one-layer learning: the phonics tap or the math fact is what changes the world. Pebble Crossing is the first public product in that line.',
  },
  {
    id: 'apart',
    question: 'What makes Pebble Crossing different?',
    answer: APART_SYNTHESIS,
  },
  {
    id: 'free',
    question: 'Is it really free?',
    answer:
      'Yes. There is no login, no shop, and no paywall. Families can open the playtest in a browser and try a full visit without creating an account.',
  },
  {
    id: 'duration',
    question: 'How long does one visit take?',
    answer:
      'Plan for about ten minutes. Each level is designed to end in one sitting, so the creek span finishes without an open-ended grind.',
  },
  {
    id: 'mic',
    question: 'Does my child need the microphone?',
    answer:
      'No. The mic is optional for speaking practice. When it is off or blocked, the game still runs and the parent report explains what was practiced without pretending the child spoke.',
  },
  {
    id: 'play',
    question: 'What does play look like?',
    featured: true,
    answer:
      'Your child helps Kit and Pip finish one creek span: listen for the sh sound, count within ten, and read one short sentence. Each correct turn adds to the bridge on screen.',
  },
] as const

export const FOOTER_LINE =
  'RevEDU builds grade 1 learning games families can try free at home.'

export const PLAY_DOCUMENT_TITLE = 'Pebble Crossing'

export const PLAY_META_DESCRIPTION =
  'Pebble Crossing Level 6 playtest. A child builds one creek span by listening for sh, counting within 10, and reading one sentence.'