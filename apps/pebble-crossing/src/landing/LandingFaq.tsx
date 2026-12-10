import { useId, useState } from 'react'
import { Link } from 'react-router-dom'

import { FAQ_INTRO, FAQ_ITEMS, PRIMARY_CTA_LABEL } from './landingCopy'
import './LandingFaq.css'

const base = import.meta.env.BASE_URL
const FEATURED_IMAGE_SRC = `${base}world/creek_base_morning.webp`

function FaqPlusIcon({ open }: { open: boolean }) {
  return (
    <span className={`landing-faq__icon${open ? ' landing-faq__icon--open' : ''}`} aria-hidden="true">
      +
    </span>
  )
}

function FaqArrowChip() {
  return (
    <span className="landing-faq__cta-chip" aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M3 7h8M8 4l3 3-3 3"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

function FaqAnswerBody({ text }: { text: string }) {
  const blocks = text.split('\n\n').filter(Boolean)
  return (
    <>
      {blocks.map((block, index) => (
        <p key={index}>{block}</p>
      ))}
    </>
  )
}

export function LandingFaq() {
  const titleId = useId()
  const [openId, setOpenId] = useState<string | null>(null)

  function toggle(id: string) {
    setOpenId((prev) => (prev === id ? null : id))
  }

  return (
    <section className="landing-faq" aria-labelledby={titleId}>
      <h2 id={titleId} className="landing-faq__title">
        Questions families ask
      </h2>
      <p className="landing-faq__intro">{FAQ_INTRO}</p>

      <div className="landing-faq__list">
        {FAQ_ITEMS.map((item) => {
          const isOpen = openId === item.id
          const panelId = `landing-faq-panel-${item.id}`
          const buttonId = `landing-faq-button-${item.id}`

          return (
            <div
              key={item.id}
              className={`landing-faq__row${item.featured ? ' landing-faq__row--featured' : ''}${
                isOpen ? ' landing-faq__row--open' : ''
              }`}
            >
              <h3 className="landing-faq__question-heading">
                <button
                  type="button"
                  id={buttonId}
                  className="landing-faq__trigger"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => toggle(item.id)}
                >
                  <span className="landing-faq__question">{item.question}</span>
                  <span className="landing-faq__toggle">
                    <FaqPlusIcon open={isOpen} />
                  </span>
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="landing-faq__panel"
                hidden={!isOpen}
              >
                {item.featured ? (
                  <div className="landing-faq__featured">
                    <div className="landing-faq__featured-copy">
                      <FaqAnswerBody text={item.answer} />
                      <Link className="landing-faq__cta" to="/pebble-crossing">
                        {PRIMARY_CTA_LABEL}
                        <FaqArrowChip />
                      </Link>
                    </div>
                    <img
                      className="landing-faq__featured-image"
                      src={FEATURED_IMAGE_SRC}
                      alt="Morning creek scene from Pebble Crossing with bridge work in progress"
                      width={560}
                      height={420}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                ) : (
                  <div className="landing-faq__answer">
                    <FaqAnswerBody text={item.answer} />
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}