import { describe, expect, it } from 'vitest'

import {
  FAQ_INTRO,
  FAQ_ITEMS,
  FOOTER_LINE,
  HERO_SUBHEAD,
  LANDING_CANONICAL,
  LANDING_META_DESCRIPTION,
  LANDING_TITLE,
  PLAY_CANONICAL,
  PRIMARY_CTA_LABEL,
  PRODUCT_LINE,
  SECONDARY_NOTE,
} from './landingCopy'

const USER_FACING = [
  LANDING_TITLE,
  HERO_SUBHEAD,
  PRODUCT_LINE,
  SECONDARY_NOTE,
  PRIMARY_CTA_LABEL,
  LANDING_META_DESCRIPTION,
  FOOTER_LINE,
  FAQ_INTRO,
  ...FAQ_ITEMS.flatMap((item) => [item.question, item.answer]),
]

describe('landing copy v2', () => {
  it('uses RevEDU as the landing brand title', () => {
    expect(LANDING_TITLE).toBe('RevEDU')
  })

  it('keeps primary CTA short enough for mobile pill buttons', () => {
    expect(PRIMARY_CTA_LABEL).toBe('Try Pebble Crossing')
    expect(PRIMARY_CTA_LABEL.length).toBeLessThanOrEqual(24)
    expect(PRIMARY_CTA_LABEL).not.toMatch(/playtest/i)
  })

  it('has no em dashes in parent-facing strings', () => {
    for (const line of USER_FACING) {
      expect(line).not.toMatch(/\u2014/)
    }
  })

  it('keeps meta description within a typical SEO snippet length', () => {
    expect(LANDING_META_DESCRIPTION.length).toBeLessThanOrEqual(160)
  })

  it('points canonical URLs at the revedu Pages slug', () => {
    expect(LANDING_CANONICAL).toBe('https://marvelus-tech.github.io/project-ideas/revedu/')
    expect(PLAY_CANONICAL).toBe(
      'https://marvelus-tech.github.io/project-ideas/revedu/pebble-crossing/',
    )
  })

  it('defines six FAQ items with one featured play row', () => {
    expect(FAQ_ITEMS).toHaveLength(6)
    expect(FAQ_ITEMS.filter((item) => item.featured)).toHaveLength(1)
    expect(FAQ_ITEMS.find((item) => item.featured)?.id).toBe('play')
  })
})