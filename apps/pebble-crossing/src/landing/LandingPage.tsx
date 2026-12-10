import { Link } from 'react-router-dom'

import { usePageMeta } from '../lib/usePageMeta'
import {
  FAQ_ITEMS,
  FOOTER_LINE,
  HERO_SUBHEAD,
  LANDING_META_DESCRIPTION,
  LANDING_TITLE,
  PRIMARY_CTA_LABEL,
} from './landingCopy'
import { LandingFaq } from './LandingFaq'
import { OpenHeadHero } from './OpenHeadHero'
import './LandingPage.css'

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map((item) => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer.replace(/\n\n/g, ' '),
    },
  })),
}

export function LandingPage() {
  usePageMeta({ title: LANDING_TITLE, description: LANDING_META_DESCRIPTION })

  return (
    <main className="landing">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="landing-nav" aria-label="Site">
        <span className="landing-nav__mark" aria-hidden="true">
          ◫
        </span>
        <span className="landing-nav__brand">RevEDU</span>
        <Link className="landing-nav__link" to="/parent">
          Parent report
        </Link>
      </header>

      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero__copy">
          <h1 id="landing-title">{LANDING_TITLE}</h1>
          <p className="landing-hero__lede">{HERO_SUBHEAD}</p>
          <div className="landing-hero__ctas">
            <Link className="landing-btn landing-btn--primary" to="/pebble-crossing">
              {PRIMARY_CTA_LABEL}
            </Link>
          </div>
        </div>

        <OpenHeadHero />
      </section>

      <section className="landing-below">
        <LandingFaq />
      </section>

      <footer className="landing-foot">
        <p>{FOOTER_LINE}</p>
      </footer>
    </main>
  )
}