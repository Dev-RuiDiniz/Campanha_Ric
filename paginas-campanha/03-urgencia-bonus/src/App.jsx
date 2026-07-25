import React, { useEffect, useState } from 'react'
import heroImage from './assets/hero-now.webp'
import startImage from './assets/start-now.webp'
import trainingImage from './assets/training.webp'
import { campaignDestination, trackOutbound } from '../../shared/tracking.mjs'

const DESTINATION = 'https://www.daytradedeal.com/'
const VARIANT = 'bonus'
const REGISTER_DESTINATION = campaignDestination({
  destination: 'https://www.daytradedeal.com/register',
  search: globalThis.location?.search || '',
  variant: VARIANT,
})

function Icon({ name, size = 24 }) {
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    training: <><path d="M4 19.5V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v13.5" /><path d="M2 20h20" /><path d="m9 10 2 2 4-4" /></>,
    shield: <><path d="M12 3 5 6v5c0 4.6 2.8 8 7 10 4.2-2 7-5.4 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></>,
    menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
    close: <><path d="m6 6 12 12" /><path d="m18 6-12 12" /></>,
    spark: <><path d="m12 3 1.4 4.1L17.5 8.5l-4.1 1.4L12 14l-1.4-4.1-4.1-1.4 4.1-1.4L12 3Z" /><path d="m18.5 14 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" /></>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function ActionLink({ children, className = '', label, position = 'section' }) {
  return (
    <a
      className={`action-link ${className}`}
      href={REGISTER_DESTINATION}
      onClick={() => trackOutbound(VARIANT, position)}
      aria-label={label || children}
    >
      <span>{children}</span>
      <Icon name="arrow" size={20} />
    </a>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onKey = (event) => event.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <a className="skip-link" href="#main">Ga naar de inhoud</a>

      <div className="promo-bar">
        <div className="promo-inner">
          <span className="promo-pulse" aria-hidden="true" />
          <strong>€800 STARTERBONUS</strong>
          <span>Start vanaf €200 · Actievoorwaarden kunnen wijzigen</span>
          <ActionLink className="promo-action" label="Bekijk de actuele starterbonus">
            Bekijk bonus
          </ActionLink>
        </div>
      </div>

      <header className="site-header">
        <div className="container nav-row">
          <a className="brand" href="#top" onClick={closeMenu} aria-label="DayTradeDeal, naar boven">
            <span className="brand-mark">D</span>
            <span>DAYTRADE<span>DEAL</span></span>
          </a>

          <nav id="mobile-menu" className={menuOpen ? 'nav-links is-open' : 'nav-links'} aria-label="Hoofdnavigatie">
            <a href="#bonus" onClick={closeMenu}>Bonus</a>
            <a href="#waarom-nu" onClick={closeMenu}>Waarom nu</a>
            <a href="#starten" onClick={closeMenu}>Zo start u</a>
            <a href="#training" onClick={closeMenu}>Training</a>
            <ActionLink className="nav-cta">Start vandaag</ActionLink>
          </nav>

          <button
            className="menu-button"
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Menu sluiten' : 'Menu openen'}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top">
          <img
            className="hero-image"
            src={heroImage}
            alt="Een zelfverzekerd volwassen koppel loopt doelgericht over een Europees perron"
            width="1792"
            height="872"
            fetchPriority="high"
          />
          <div className="hero-overlay" />
          <div className="hero-grid" aria-hidden="true" />
          <div className="container hero-content">
            <div className="hero-copy">
              <p className="eyebrow"><span>Uw moment is nu</span></p>
              <h1>Wacht niet op het <em>perfecte moment.</em></h1>
              <p className="hero-lead">
                Begin voordat u het opnieuw uitstelt. Start vanaf €200 en ontvang
                volgens de actuele actie mogelijk <strong>€800 extra handelskapitaal.</strong>
              </p>
              <div className="hero-actions">
                <ActionLink className="primary-action">Activeer uw start</ActionLink>
                <a className="text-action" href="#bonus">Eerst de bonus bekijken <Icon name="arrow" size={18} /></a>
              </div>
              <ul className="hero-points" aria-label="Belangrijkste voordelen">
                <li><Icon name="check" size={19} /> Heldere training</li>
                <li><Icon name="check" size={19} /> Toegankelijk platform</li>
                <li><Icon name="check" size={19} /> Begin vanaf €200</li>
              </ul>
            </div>

            <aside className="bonus-ticket" id="bonus" aria-label="Starterbonus">
              <div className="ticket-top">
                <span>STARTERBONUS</span>
                <Icon name="spark" />
              </div>
              <div className="ticket-equation">
                <div><small>UW START</small><strong>€200</strong></div>
                <span>+</span>
                <div className="bonus-number"><small>BONUS</small><strong>€800</strong></div>
              </div>
              <div className="ticket-total">
                <small>MOGELIJKE HANDELSRUIMTE</small>
                <strong>€1.000</strong>
              </div>
              <p>
                Promotioneel handelskapitaal. Geen gegarandeerde winst en niet
                direct opneembaar. Actievoorwaarden zijn van toepassing.
              </p>
              <ActionLink className="ticket-action">Bekijk actuele voorwaarden</ActionLink>
            </aside>
          </div>
          <div className="signal-strip" aria-hidden="true">
            <div>BONUS <b>•</b> TRAINING <b>•</b> PLATFORM <b>•</b> START VANDAAG <b>•</b> BONUS <b>•</b> TRAINING <b>•</b> PLATFORM</div>
          </div>
        </section>

        <section className="delay-section section" id="waarom-nu">
          <div className="container">
            <div className="section-heading split-heading">
              <div>
                <p className="eyebrow dark">Niet kiezen is óók een keuze</p>
                <h2>Uitstellen heeft een prijs.</h2>
              </div>
              <p>
                Niet omdat u vandaag winst misloopt — dat kan niemand beloven.
                Wel omdat kennis, routine en ervaring pas beginnen zodra u de eerste stap zet.
              </p>
            </div>

            <div className="delay-grid">
              <article className="delay-card">
                <span className="card-index">01</span>
                <Icon name="clock" size={30} />
                <h3>Weer een maand niets geleerd</h3>
                <p>De markt beweegt dagelijks. Uw inzicht groeit alleen wanneer u begint te kijken, leren en oefenen.</p>
              </article>
              <article className="delay-card featured">
                <span className="card-index">02</span>
                <Icon name="spark" size={30} />
                <h3>De bonus blijft niet vanzelf hetzelfde</h3>
                <p>Promoties en voorwaarden kunnen wijzigen. Bekijk vandaag welke starterbonus op dit moment geldt.</p>
              </article>
              <article className="delay-card">
                <span className="card-index">03</span>
                <Icon name="arrow" size={30} />
                <h3>Uw plan blijft een plan</h3>
                <p>Maak van nieuwsgierigheid een concrete eerste stap, met begeleiding en een beheersbaar startbedrag.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="decision-section section">
          <div className="container decision-grid">
            <div className="photo-frame action-photo">
              <img
                src={startImage}
                alt="Een volwassen vrouw begint geconcentreerd op haar laptop"
                width="1456"
                height="1092"
                loading="lazy"
              />
              <div className="photo-label">VANDAAG KIJKEN.<br />VANDAAG BESLISSEN.</div>
            </div>
            <div className="decision-copy">
              <p className="eyebrow dark">Geen omweg nodig</p>
              <h2>U hoeft niet alles te weten om te beginnen.</h2>
              <p className="large-copy">
                DayTradeDeal brengt uitleg, training en het platform samen. U kunt
                in uw eigen tempo starten, maar uw eerste beslissing hoeft niet te wachten.
              </p>
              <div className="decision-list">
                <div><span>01</span><p><strong>Laagdrempelig starten</strong>Begin vanaf €200.</p></div>
                <div><span>02</span><p><strong>Eerst begrijpen</strong>Gebruik de training om de basis te leren.</p></div>
                <div><span>03</span><p><strong>Bewust handelen</strong>Bepaal zelf uw tempo en risico.</p></div>
              </div>
              <ActionLink className="primary-action dark-button">Ik wil vandaag beginnen</ActionLink>
            </div>
          </div>
        </section>

        <section className="steps-section section" id="starten">
          <div className="container">
            <div className="section-heading centered">
              <p className="eyebrow">Van twijfel naar actie</p>
              <h2>Drie stappen. Geen ingewikkelde start.</h2>
              <p>Een duidelijk begin, met informatie op het moment dat u die nodig heeft.</p>
            </div>
            <div className="steps-grid">
              <article>
                <span className="step-number">1</span>
                <h3>Open uw account</h3>
                <p>Bekijk de actuele voorwaarden en maak uw persoonlijke account aan.</p>
              </article>
              <article>
                <span className="step-number">2</span>
                <h3>Start vanaf €200</h3>
                <p>Uw eerste storting kan volgens de actuele actie recht geven op €800 bonuskapitaal.</p>
              </article>
              <article>
                <span className="step-number">3</span>
                <h3>Volg de training</h3>
                <p>Leer de basis, ontdek het platform en bepaal daarna uw eigen handelsaanpak.</p>
              </article>
            </div>
            <ActionLink className="primary-action centered-action">Zet nu stap één</ActionLink>
          </div>
        </section>

        <section className="training-section section" id="training">
          <div className="container training-grid">
            <div className="training-copy">
              <p className="eyebrow dark">U staat er niet alleen voor</p>
              <h2>Training maakt van haast een doordachte start.</h2>
              <p className="large-copy">
                Urgentie betekent niet blind springen. Krijg uitleg over het
                platform, marktbewegingen en risicobewust handelen voordat u uw eigen keuzes maakt.
              </p>
              <ul className="check-list">
                <li><Icon name="training" /> Introductie tot het platform</li>
                <li><Icon name="shield" /> Aandacht voor risico en discipline</li>
                <li><Icon name="clock" /> Leren wanneer het u uitkomt</li>
              </ul>
              <ActionLink className="primary-action dark-button">Bekijk hoe u kunt starten</ActionLink>
            </div>
            <div className="photo-frame training-photo">
              <img
                src={trainingImage}
                alt="Een begeleider geeft een volwassen koppel praktische uitleg bij een tablet"
                width="1792"
                height="895"
                loading="lazy"
              />
              <div className="stamp" aria-hidden="true">START<br />SLIM</div>
            </div>
          </div>
        </section>

        <section className="truth-section">
          <div className="container truth-grid">
            <div>
              <p className="eyebrow">De markt wacht niet</p>
              <h2>Dagelijkse beweging is geen dagelijkse winst.</h2>
            </div>
            <p>
              Financiële markten bieden elke handelsdag beweging en leermomenten.
              Resultaten verschillen en verlies is mogelijk. Daarom staan training,
              risicobewustzijn en eigen beslissingen centraal.
            </p>
          </div>
        </section>

        <section className="faq-section section">
          <div className="container faq-grid">
            <div className="section-heading">
              <p className="eyebrow dark">Kort en duidelijk</p>
              <h2>Wat u vóór uw start wilt weten.</h2>
            </div>
            <div className="faq-list">
              <details>
                <summary>Hoe werkt de €800 starterbonus?</summary>
                <p>Bij een kwalificerende eerste storting vanaf €200 kan volgens de actuele promotie €800 bonuskapitaal beschikbaar zijn. Bekijk altijd de actuele voorwaarden op DayTradeDeal.</p>
              </details>
              <details>
                <summary>Is de bonus direct opneembaar?</summary>
                <p>Nee. Het betreft promotioneel handelskapitaal en geen contante uitbetaling. Voor gebruik en eventuele opname gelden specifieke actievoorwaarden.</p>
              </details>
              <details>
                <summary>Zijn dagelijkse winsten gegarandeerd?</summary>
                <p>Nee. Markten bewegen dagelijks, maar winst is nooit gegarandeerd. U kunt (een deel van) uw inleg verliezen. Handel alleen met geld dat u kunt missen.</p>
              </details>
              <details>
                <summary>Heb ik ervaring nodig?</summary>
                <p>Nee. De training is bedoeld om beginners kennis te laten maken met het platform en de basis. U blijft altijd zelf verantwoordelijk voor uw handelsbeslissingen.</p>
              </details>
            </div>
          </div>
        </section>

        <section className="final-section">
          <div className="container final-card">
            <div>
              <p className="eyebrow">Uw volgende stap</p>
              <h2>U kunt het opnieuw uitstellen. Of vandaag eindelijk kijken wat mogelijk is.</h2>
            </div>
            <div className="final-action">
              <ActionLink className="primary-action light-button">Bekijk de starterbonus</ActionLink>
              <p>Start vanaf €200 · Actuele actievoorwaarden gelden</p>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="container footer-grid">
          <div className="brand footer-brand">
            <span className="brand-mark">D</span>
            <span>DAYTRADE<span>DEAL</span></span>
          </div>
          <p>
            <strong>Risicowaarschuwing:</strong> Handelen in financiële producten
            brengt aanzienlijke risico's met zich mee. U kunt uw inleg geheel of
            gedeeltelijk verliezen. Bonusvoorwaarden kunnen wijzigen. Deze pagina
            bevat geen persoonlijk beleggingsadvies.
          </p>
          <a href={DESTINATION}>Naar DayTradeDeal.nl <Icon name="arrow" size={18} /></a>
        </div>
      </footer>

      <div className="mobile-cta">
        <div><small>STARTERBONUS</small><strong>mogelijk €800</strong></div>
        <ActionLink>Start nu</ActionLink>
      </div>
    </>
  )
}

export default App
