import React, { useState } from 'react'
import heroInvestors from './assets/hero-investors.webp'
import { campaignDestination, trackOutbound } from '../../shared/tracking.mjs'

const DESTINATION = 'https://www.daytradedeal.com/'
const VARIANT = 'profissional'
const REGISTER_DESTINATION = campaignDestination({
  destination: 'https://www.daytradedeal.com/register',
  search: globalThis.location?.search || '',
  variant: VARIANT,
})

function Icon({ name, size = 22 }) {
  const paths = {
    shield: (
      <>
        <path d="M12 3 4.8 6.2v4.9c0 4.6 3 8.2 7.2 9.9 4.2-1.7 7.2-5.3 7.2-9.9V6.2L12 3Z" />
        <path d="m9.3 12 1.8 1.8 3.8-4" />
      </>
    ),
    eye: (
      <>
        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
        <circle cx="12" cy="12" r="2.6" />
      </>
    ),
    support: (
      <>
        <path d="M5 14v-2a7 7 0 0 1 14 0v2" />
        <path d="M5 14H3.5A1.5 1.5 0 0 0 2 15.5v2A1.5 1.5 0 0 0 3.5 19H5v-5Zm14 0h1.5a1.5 1.5 0 0 1 1.5 1.5v2a1.5 1.5 0 0 1-1.5 1.5H19v-5Z" />
        <path d="M19 19c0 1.1-.9 2-2 2h-3" />
      </>
    ),
    check: <path d="m5 12.5 4.2 4.2L19 7" />,
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m14 7 5 5-5 5" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    lock: (
      <>
        <rect x="5" y="10" width="14" height="10" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
    chart: (
      <>
        <path d="M4 19V9m6 10V5m6 14v-7m4 7H2" />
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
      className={`button ${className}`.trim()}
      href={REGISTER_DESTINATION}
      onClick={() => trackOutbound(VARIANT, position)}
      aria-label={ariaLabel || children}
    >
      <span>{children}</span>
      <Icon name="arrow" size={19} />
    </a>
  )
}

const faqs = [
  {
    q: 'Is Day Trade Deal ook geschikt voor beginners?',
    a: 'De omgeving is opgezet om informatie en handelingen helder te presenteren. Neem altijd eerst de tijd om de werking en de risico’s van CFD’s en handelen met hefboom te begrijpen.',
  },
  {
    q: 'Kan ik het platform op mijn telefoon gebruiken?',
    a: 'Ja. De handelsomgeving is ontworpen voor desktop, tablet en mobiele apparaten, zodat u uw overzicht ook onderweg kunt raadplegen.',
  },
  {
    q: 'Welke markten kan ik verkennen?',
    a: 'Day Trade Deal biedt toegang tot informatie over onder meer forex, crypto, indices, grondstoffen en aandelen-CFD’s. Beschikbaarheid kan per product en regio verschillen.',
  },
  {
    q: 'Is handelen zonder risico?',
    a: 'Nee. Handelen brengt risico’s met zich mee en u kunt (een deel van) uw inleg verliezen. Gebruik alleen geld dat u kunt missen en lees vóór deelname de risicomelding op Day Trade Deal.',
  },
]

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [openFaq, setOpenFaq] = useState(0)

  return (
    <div className="site-shell">
      <a className="skip-link" href="#inhoud">
        Ga naar de inhoud
      </a>

      <header className="header">
        <a className="brand" href={DESTINATION} aria-label="Day Trade Deal homepage">
          <span className="brand-mark">D</span>
          <span>
            Day Trade <strong>Deal</strong>
          </span>
        </a>
        <nav className={`nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Hoofdnavigatie">
          <a href="#werkwijze" onClick={() => setMenuOpen(false)}>Zo werkt het</a>
          <a href="#platform" onClick={() => setMenuOpen(false)}>Platform</a>
          <a href="#zekerheid" onClick={() => setMenuOpen(false)}>Duidelijkheid</a>
          <a href="#vragen" onClick={() => setMenuOpen(false)}>Vragen</a>
          <Cta className="nav-cta">Bekijk het platform</Cta>
        </nav>
        <button
          className="menu-button"
          type="button"
          aria-label={menuOpen ? 'Menu sluiten' : 'Menu openen'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
      </header>

      <main id="inhoud">
        <section className="hero">
          <div className="hero-image" aria-hidden="true">
            <img
              src={heroInvestors}
              alt=""
              width="1536"
              height="1024"
              fetchPriority="high"
            />
          </div>
          <div className="hero-scrim" />
          <div className="hero-content container">
            <div className="eyebrow">
              <span className="pulse" />
              Voor beleggers die helderheid waarderen
            </div>
            <h1>
              Uw volgende stap in handelen, <em>met overzicht.</em>
            </h1>
            <p className="hero-copy">
              Ontdek een professionele handelsomgeving die complexe markten begrijpelijk
              presenteert — voor wie rustig, geïnformeerd en zelfstandig wil beginnen.
            </p>
            <div className="hero-actions">
              <Cta>Ontdek Day Trade Deal</Cta>
              <a className="text-link" href="#werkwijze">
                Eerst zien hoe het werkt
                <span aria-hidden="true">↓</span>
              </a>
            </div>
            <div className="hero-assurance" aria-label="Belangrijkste voordelen">
              <span><Icon name="check" size={18} /> Heldere stappen</span>
              <span><Icon name="check" size={18} /> Mobiel toegankelijk</span>
              <span><Icon name="check" size={18} /> Risico’s zichtbaar</span>
            </div>
          </div>
        </section>

        <section className="trust-band" aria-label="Platformkenmerken">
          <div className="container trust-grid">
            <div><Icon name="shield" /><span><strong>Bewust beginnen</strong>Informatie vóór actie</span></div>
            <div><Icon name="eye" /><span><strong>Altijd overzicht</strong>Een rustige interface</span></div>
            <div><Icon name="support" /><span><strong>Menselijke service</strong>Hulp wanneer nodig</span></div>
          </div>
        </section>

        <section className="section light" id="werkwijze">
          <div className="container">
            <div className="section-intro">
              <span className="kicker">Eenvoud zonder simplificatie</span>
              <h2>In drie duidelijke stappen van interesse naar inzicht.</h2>
              <p>
                Geen overdaad aan vakjargon. U krijgt een logisch pad, duidelijke informatie
                en de ruimte om in uw eigen tempo te beslissen.
              </p>
            </div>
            <div className="steps">
              {[
                ['01', 'Verken de mogelijkheden', 'Bekijk welke markten, instrumenten en platformfuncties bij uw interesse passen.'],
                ['02', 'Begrijp wat u doet', 'Lees de productinformatie en risico’s voordat u een beslissing neemt.'],
                ['03', 'Start wanneer u klaar bent', 'Maak zelfstandig uw keuze en houd uw posities overzichtelijk in beeld.'],
              ].map(([number, title, text]) => (
                <article className="step-card" key={number}>
                  <span className="step-number">{number}</span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
            <div className="center-action">
              <Cta>Bekijk uw mogelijkheden</Cta>
            </div>
          </div>
        </section>

        <section className="section platform-section" id="platform">
          <div className="container platform-layout">
            <div className="platform-copy">
              <span className="kicker orange">Gebouwd voor rustig overzicht</span>
              <h2>Professionele informatie, zonder onnodige ruis.</h2>
              <p>
                Markten bewegen snel. Uw interface hoeft dat niet te doen. Day Trade Deal
                brengt kerninformatie, posities en marktbewegingen samen in één helder beeld.
              </p>
              <ul className="feature-list">
                <li><Icon name="check" /> Duidelijke markt- en positieoverzichten</li>
                <li><Icon name="check" /> Beschikbaar op mobiel, tablet en desktop</li>
                <li><Icon name="check" /> Inzicht in risico en marge vóór een handeling</li>
              </ul>
              <Cta className="button-outline">Bekijk het echte platform</Cta>
            </div>
            <div className="dashboard-wrap">
              <div className="dashboard-label">Voorbeeldweergave</div>
              <div className="dashboard" aria-label="Voorbeeld van een professioneel handelsoverzicht">
                <div className="dash-top">
                  <div className="mini-brand"><span>D</span> Overzicht</div>
                  <div className="dash-status"><i /> Markten open</div>
                </div>
                <div className="dash-grid">
                  <div className="balance-card">
                    <span>Portefeuille-overzicht</span>
                    <strong>€ 24.860,00</strong>
                    <small>Demo-interface</small>
                  </div>
                  <div className="metric"><span>Beschikbaar</span><strong>€ 8.420</strong></div>
                  <div className="metric"><span>Marge</span><strong>32%</strong></div>
                  <div className="chart-card">
                    <div className="chart-head"><span>Marktontwikkeling</span><strong>30 dagen</strong></div>
                    <svg viewBox="0 0 600 220" role="img" aria-label="Illustratieve stijgende marktlijn">
                      <defs>
                        <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#ff6600" stopOpacity=".32" />
                          <stop offset="100%" stopColor="#ff6600" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      {[40, 90, 140, 190].map((y) => <line key={y} x1="0" y1={y} x2="600" y2={y} className="grid-line" />)}
                      <path className="area" d="M0 178 C55 155 80 164 120 137 S205 154 250 115 330 129 370 88 440 105 478 65 555 83 600 36 L600 220 L0 220Z" />
                      <path className="chart-line" d="M0 178 C55 155 80 164 120 137 S205 154 250 115 330 129 370 88 440 105 478 65 555 83 600 36" />
                    </svg>
                  </div>
                  <div className="watchlist">
                    <div><span>BTC / EUR</span><b className="up">+1,28%</b></div>
                    <div><span>EUR / USD</span><b className="down">−0,14%</b></div>
                    <div><span>Goud / USD</span><b className="up">+0,62%</b></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section light confidence-section" id="zekerheid">
          <div className="container confidence-layout">
            <div className="confidence-visual">
              <img
                src={heroInvestors}
                alt="Een volwassen stel bekijkt samen rustig informatie op een tablet"
                width="1536"
                height="1024"
                loading="lazy"
              />
              <div className="visual-quote">
                <Icon name="eye" />
                <span><strong>Rust in uw scherm.</strong> Ruimte in uw beslissing.</span>
              </div>
            </div>
            <div className="confidence-copy">
              <span className="kicker">Voor ervaren én nieuwsgierige beleggers</span>
              <h2>U houdt de regie. De technologie ondersteunt.</h2>
              <p>
                Een professioneel platform moet niet indrukwekkend lijken; het moet u helpen
                beter te begrijpen wat u ziet. Daarom staat controle centraal in elke stap.
              </p>
              <div className="benefit-stack">
                <div><span><Icon name="lock" /></span><p><strong>Uw keuzes blijven van u</strong>U bepaalt zelf of, wanneer en hoeveel u handelt.</p></div>
                <div><span><Icon name="chart" /></span><p><strong>Informatie in context</strong>Belangrijke gegevens staan logisch bij elkaar.</p></div>
                <div><span><Icon name="support" /></span><p><strong>Bereikbare ondersteuning</strong>Een duidelijke route naar hulp en uitleg.</p></div>
              </div>
              <Cta>Ga naar Day Trade Deal</Cta>
            </div>
          </div>
        </section>

        <section className="section faq-section" id="vragen">
          <div className="container faq-layout">
            <div className="faq-intro">
              <span className="kicker orange">Veelgestelde vragen</span>
              <h2>Goed beginnen start met de juiste vragen.</h2>
              <p>
                Neem de tijd om het platform, de producten en de mogelijke risico’s te
                begrijpen voordat u handelt.
              </p>
              <Cta className="button-outline">Meer informatie bekijken</Cta>
            </div>
            <div className="faq-list">
              {faqs.map((item, index) => {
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

        <section className="closing">
          <div className="closing-glow" />
          <div className="container closing-content">
            <span className="kicker orange">Uw tempo. Uw beslissing.</span>
            <h2>Klaar om het platform zelf te ontdekken?</h2>
            <p>
              Bekijk Day Trade Deal en bepaal rustig of de handelsomgeving bij u past.
            </p>
            <Cta>Bezoek Day Trade Deal</Cta>
            <small>Handelen brengt risico’s met zich mee. U kunt uw inleg verliezen.</small>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-main">
          <a className="brand" href={DESTINATION}>
            <span className="brand-mark">D</span>
            <span>Day Trade <strong>Deal</strong></span>
          </a>
          <p>
            Deze pagina biedt algemene informatie en vormt geen persoonlijk
            beleggingsadvies. CFD’s zijn complexe instrumenten en brengen door de
            hefboomwerking een hoog risico met zich mee om snel geld te verliezen.
          </p>
          <a href={DESTINATION}>Naar de officiële website <Icon name="arrow" size={16} /></a>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Day Trade Deal</span>
          <span>Handel bewust. Begrijp het risico.</span>
        </div>
      </footer>

      <div className="mobile-cta">
        <Cta>Ontdek het platform</Cta>
      </div>
    </div>
  )
}

export default App
