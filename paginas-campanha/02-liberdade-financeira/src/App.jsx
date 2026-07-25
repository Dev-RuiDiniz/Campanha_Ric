import React, { useState } from 'react'
import heroTravel from './assets/hero-travel.webp'
import remoteWork from './assets/remote-work.webp'
import training from './assets/training.webp'
import { campaignDestination, trackOutbound } from '../../shared/tracking.mjs'

const DESTINATION = 'https://www.daytradedeal.com/'
const VARIANT = 'liberdade'
const REGISTER_DESTINATION = campaignDestination({
  destination: 'https://www.daytradedeal.com/register',
  search: globalThis.location?.search || '',
  variant: VARIANT,
})

function Icon({ name, size = 22 }) {
  const paths = {
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m14 7 5 5-5 5" />
      </>
    ),
    check: <path d="m5 12.5 4.2 4.2L19 7" />,
    plane: (
      <>
        <path d="m22 2-9.4 9.4" />
        <path d="m22 2-6 19-3.4-9.6L3 8l19-6Z" />
      </>
    ),
    laptop: (
      <>
        <rect x="4" y="4" width="16" height="12" rx="2" />
        <path d="M2 20h20M9 20v-1h6v1" />
      </>
    ),
    heart: (
      <path d="M20.8 5.6a5.4 5.4 0 0 0-7.6 0L12 6.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 22l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z" />
    ),
    book: (
      <>
        <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H11v18H6.5A2.5 2.5 0 0 0 4 22V4.5Z" />
        <path d="M20 4.5A2.5 2.5 0 0 0 17.5 2H13v18h4.5A2.5 2.5 0 0 1 20 22V4.5Z" />
      </>
    ),
    people: (
      <>
        <circle cx="9" cy="8" r="3" />
        <path d="M3 20a6 6 0 0 1 12 0" />
        <circle cx="17" cy="9" r="2.4" />
        <path d="M16 15.3a5 5 0 0 1 5 4.7" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
        <path d="m8 15 2 2 5-5" />
      </>
    ),
    shield: (
      <>
        <path d="M12 3 4.8 6.2v4.9c0 4.6 3 8.2 7.2 9.9 4.2-1.7 7.2-5.3 7.2-9.9V6.2L12 3Z" />
        <path d="m9.3 12 1.8 1.8 3.8-4" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
      </>
    ),
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function Cta({ children, className = '', ariaLabel, position = 'section' }) {
  return (
    <a
      href={REGISTER_DESTINATION}
      onClick={() => trackOutbound(VARIANT, position)}
      className={`button ${className}`.trim()}
      aria-label={ariaLabel || children}
    >
      <span>{children}</span>
      <Icon name="arrow" size={19} />
    </a>
  )
}

const faqItems = [
  {
    q: 'Hoe werkt de bonus bij de eerste storting?',
    a: 'Bij een eerste storting vanaf € 200 kan volgens de promotie een bonus van € 800 worden toegevoegd, zodat u met € 1.000 handelsruimte start. De bonus is promotioneel handelskapitaal, geen gegarandeerde winst of direct opneembaar bedrag. Controleer altijd de actuele actievoorwaarden op Day Trade Deal.',
  },
  {
    q: 'Moet ik al ervaring met handelen hebben?',
    a: 'Nee. De introductietrainingen en stapsgewijze uitleg zijn juist bedoeld om de basis eerst begrijpelijk te maken. Ervaring neemt het risico echter niet weg.',
  },
  {
    q: 'Kan ik vanaf mijn reisbestemming inloggen?',
    a: 'De online omgeving is ontworpen voor mobiel, tablet en laptop. Beschikbaarheid kan afhangen van uw verbinding, locatie en de lokale voorwaarden.',
  },
  {
    q: 'Zijn er iedere dag winsten?',
    a: 'Nee. Markten bieden dagelijks beweging en mogelijke kansen, maar winst is nooit gegarandeerd. Er kunnen ook verliesdagen zijn en u kunt uw inleg verliezen.',
  },
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)

  return (
    <div className="page">
      <a className="skip-link" href="#inhoud">Ga naar de inhoud</a>

      <div className="promo-bar">
        <span>Starteractie</span>
        <strong>Start met € 200 en ontvang mogelijk € 800 bonus*</strong>
        <a href="#bonus">Bekijk de voorwaarden</a>
      </div>

      <header className="header">
        <a className="brand" href={DESTINATION} aria-label="Day Trade Deal homepage">
          <span className="brand-mark">D</span>
          <span>Day Trade <strong>Deal</strong></span>
        </a>
        <nav className={`nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Hoofdnavigatie">
          <a href="#vrijheid" onClick={() => setMenuOpen(false)}>Uw vrijheid</a>
          <a href="#bonus" onClick={() => setMenuOpen(false)}>Starterbonus</a>
          <a href="#training" onClick={() => setMenuOpen(false)}>Training</a>
          <a href="#vragen" onClick={() => setMenuOpen(false)}>Vragen</a>
          <Cta className="nav-cta">Begin uw ontdekking</Cta>
        </nav>
        <button
          type="button"
          className="menu-button"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Menu sluiten' : 'Menu openen'}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
      </header>

      <main id="inhoud">
        <section className="hero">
          <img
            className="hero-image"
            src={heroTravel}
            alt="Een volwassen stel geniet samen van een zonnige reis aan zee"
            width="1536"
            height="1024"
            fetchPriority="high"
          />
          <div className="hero-wash" />
          <div className="container hero-inner">
            <div className="hero-copy">
              <span className="eyebrow"><i /> Vrijheid begint met een plan</span>
              <h1>Meer ruimte om te <em>leven, reizen en kiezen.</em></h1>
              <p>
                Ontdek hoe u met training, begeleiding en een toegankelijk handelsplatform
                een nieuwe vaardigheid kunt opbouwen — vanuit huis of onderweg.
              </p>
              <div className="hero-actions">
                <Cta>Ontdek uw mogelijkheden</Cta>
                <a className="soft-link" href="#vrijheid">Bekijk wat u krijgt <span>↓</span></a>
              </div>
              <div className="hero-notes">
                <span><Icon name="check" size={18} /> Online trainingen</span>
                <span><Icon name="check" size={18} /> Start in uw eigen tempo</span>
                <span><Icon name="check" size={18} /> Toegang vanaf meerdere apparaten</span>
              </div>
            </div>
          </div>
        </section>

        <section className="possibility-strip" aria-label="Belangrijkste mogelijkheden">
          <div className="container possibility-grid">
            <div><Icon name="plane" /><span><strong>Vrijer reizen</strong>Blijf online waar u ook bent</span></div>
            <div><Icon name="laptop" /><span><strong>Flexibel werken</strong>Op laptop, tablet of mobiel</span></div>
            <div><Icon name="heart" /><span><strong>Meer leven</strong>Bouw kennis op in uw tempo</span></div>
          </div>
        </section>

        <section className="section freedom-section" id="vrijheid">
          <div className="container">
            <div className="section-heading split-heading">
              <div>
                <span className="kicker">Een leven met meer mogelijkheden</span>
                <h2>Niet gebonden aan één plek. Wel verbonden met uw doelen.</h2>
              </div>
              <p>
                Vrijheid gaat niet over snel rijk worden. Het gaat over nieuwe kennis,
                bewuste keuzes en de mogelijkheid om uw tijd anders in te richten.
              </p>
            </div>

            <div className="freedom-grid">
              <article className="image-card remote-card">
                <img
                  src={remoteWork}
                  alt="Een volwassen vrouw werkt ontspannen op haar laptop aan zee"
                  width="1450"
                  height="1086"
                  loading="lazy"
                />
                <div className="image-card-copy">
                  <span>Werken waar het leven u brengt</span>
                  <h3>Uw omgeving verandert. Uw toegang reist mee.</h3>
                </div>
              </article>

              <article className="freedom-card peach">
                <span className="round-icon"><Icon name="globe" /></span>
                <p className="card-label">Locatievrij</p>
                <h3>Van de keukentafel tot een zonnig terras.</h3>
                <p>Log in via uw vertrouwde apparaat en houd uw overzicht binnen bereik.</p>
              </article>

              <article className="freedom-card blue">
                <span className="round-icon"><Icon name="calendar" /></span>
                <p className="card-label">Uw eigen ritme</p>
                <h3>Een project dat in uw agenda past.</h3>
                <p>Leer stap voor stap en bepaal zelf hoeveel tijd u aan uw ontwikkeling besteedt.</p>
              </article>
            </div>

            <div className="center-action">
              <Cta>Bekijk Day Trade Deal</Cta>
            </div>
          </div>
        </section>

        <section className="section bonus-section" id="bonus">
          <div className="sun-orbit orbit-one" />
          <div className="sun-orbit orbit-two" />
          <div className="container bonus-layout">
            <div className="bonus-copy">
              <span className="kicker dark-kicker">Speciale starteractie</span>
              <h2>Een ruimere eerste stap om de omgeving te leren kennen.</h2>
              <p>
                Begin vanaf € 200 en ontvang volgens de actuele promotie € 800 bonus als
                aanvullend handelskapitaal.
              </p>
              <div className="bonus-checks">
                <span><Icon name="check" /> Eenmalige bonus bij de eerste storting</span>
                <span><Icon name="check" /> Geldig vanaf een storting van € 200</span>
                <span><Icon name="check" /> Actuele voorwaarden zijn van toepassing</span>
              </div>
              <Cta className="button-dark">Bekijk de starteractie</Cta>
            </div>

            <div className="bonus-calculation" aria-label="Voorbeeld van de starterbonus">
              <div className="calc-card">
                <span>Uw eerste storting</span>
                <strong>€ 200</strong>
              </div>
              <span className="calc-symbol">+</span>
              <div className="calc-card accent-card">
                <span>Promotionele bonus</span>
                <strong>€ 800</strong>
              </div>
              <span className="calc-symbol">=</span>
              <div className="calc-card total-card">
                <span>Beschikbare handelsruimte</span>
                <strong>€ 1.000</strong>
              </div>
              <small>
                *De bonus is geen gegarandeerde winst en kan aan handels- en
                opnamevoorwaarden onderhevig zijn. Controleer de actuele voorwaarden.
              </small>
            </div>
          </div>
        </section>

        <section className="section training-section" id="training">
          <div className="container training-layout">
            <div className="training-visual">
              <img
                src={training}
                alt="Een volwassen stel volgt samen een online training"
                width="1450"
                height="1086"
                loading="lazy"
              />
              <div className="training-badge">
                <Icon name="book" />
                <span><strong>Stap voor stap</strong>Begin met de basis</span>
              </div>
            </div>

            <div className="training-copy">
              <span className="kicker">U hoeft het niet alleen uit te zoeken</span>
              <h2>Training die moeilijke onderwerpen begrijpelijk maakt.</h2>
              <p>
                De introductie helpt u vertrouwd te raken met het platform, marktbegrippen
                en risicobeheer voordat u zelfstandig beslissingen neemt.
              </p>

              <ol className="learning-steps">
                <li>
                  <span>01</span>
                  <div><strong>Start met de basis</strong><p>Leer de belangrijkste begrippen en risico’s kennen.</p></div>
                </li>
                <li>
                  <span>02</span>
                  <div><strong>Ontdek het platform</strong><p>Bekijk hoe orders, marges en marktinformatie worden weergegeven.</p></div>
                </li>
                <li>
                  <span>03</span>
                  <div><strong>Bouw routine op</strong><p>Volg de markt en ontwikkel stap voor stap uw eigen aanpak.</p></div>
                </li>
              </ol>
              <Cta>Begin met de introductie</Cta>
            </div>
          </div>
        </section>

        <section className="section daily-section">
          <div className="container daily-layout">
            <div className="daily-heading">
              <span className="kicker">De markt beweegt elke dag</span>
              <h2>Dagelijks inzicht. Dagelijkse mogelijkheden. Geen loze beloftes.</h2>
              <p>
                Forex, crypto en internationale markten bieden vrijwel iedere dag beweging.
                Dat kan kansen opleveren, maar ook verlies. Day Trade Deal helpt u de
                informatie overzichtelijk te volgen.
              </p>
            </div>
            <div className="market-rhythm">
              <div className="rhythm-line" />
              {[
                ['08:00', 'Europa opent', 'Nieuwe marktinformatie wordt zichtbaar.'],
                ['14:30', 'VS komt in beweging', 'Meer activiteit en vaak meer schommelingen.'],
                ['24/7', 'Cryptomarkt', 'Altijd actief — dus ook altijd risico.'],
              ].map(([time, title, text]) => (
                <article key={time}>
                  <span className="time">{time}</span>
                  <i />
                  <div><strong>{title}</strong><p>{text}</p></div>
                </article>
              ))}
            </div>
          </div>
          <div className="container honesty-note">
            <Icon name="shield" />
            <p>
              <strong>Belangrijk:</strong> dagelijkse marktactiviteit betekent niet dat er
              iedere dag winst is. Resultaten variëren en u kunt uw inleg verliezen.
            </p>
          </div>
        </section>

        <section className="section faq-section" id="vragen">
          <div className="container faq-layout">
            <div className="faq-copy">
              <span className="kicker">Goed om te weten</span>
              <h2>Vragen vóór u begint.</h2>
              <p>Een bewuste beslissing begint met duidelijke informatie.</p>
              <Cta className="button-outline">Lees meer op Day Trade Deal</Cta>
            </div>
            <div className="faq-list">
              {faqItems.map((item, index) => {
                const isOpen = openFaq === index
                return (
                  <div className={`faq-item ${isOpen ? 'is-open' : ''}`} key={item.q}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    >
                      <span>{item.q}</span>
                      <i aria-hidden="true">{isOpen ? '−' : '+'}</i>
                    </button>
                    <div className="faq-answer" hidden={!isOpen}>
                      <p>{item.a}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="closing-section">
          <img src={heroTravel} alt="" width="1536" height="1024" loading="lazy" />
          <div className="closing-overlay" />
          <div className="container closing-content">
            <span className="kicker light-kicker">Uw volgende hoofdstuk</span>
            <h2>Meer vrijheid begint met de moed om iets nieuws te leren.</h2>
            <p>
              Ontdek het platform, bekijk de trainingen en bepaal rustig of Day Trade Deal
              bij uw plannen past.
            </p>
            <Cta>Ontdek Day Trade Deal</Cta>
            <small>Handelen brengt risico’s met zich mee. Winst is niet gegarandeerd.</small>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-top">
          <a className="brand" href={DESTINATION}>
            <span className="brand-mark">D</span>
            <span>Day Trade <strong>Deal</strong></span>
          </a>
          <p>
            Deze pagina bevat algemene informatie en geen persoonlijk beleggingsadvies.
            CFD’s zijn complexe instrumenten met een hoog risico op snel geld verliezen
            door de hefboomwerking.
          </p>
          <a className="footer-link" href={DESTINATION}>Officiële website <Icon name="arrow" size={16} /></a>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Day Trade Deal</span>
          <span>Leer. Begrijp. Handel bewust.</span>
        </div>
      </footer>

      <div className="mobile-cta">
        <Cta>Ontdek uw mogelijkheden</Cta>
      </div>
    </div>
  )
}

export default App
