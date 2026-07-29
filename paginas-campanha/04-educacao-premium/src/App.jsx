import React, { useEffect, useMemo, useState } from 'react'
import heroInvestors from '../../01-autoridade-profissional/src/assets/hero-investors.webp'
import { campaignDestination, trackOutbound } from '../../shared/tracking.mjs'

const PROVIDER_LINK_ENABLED = import.meta.env.VITE_PROVIDER_LINK_ENABLED === 'true'
const VARIANT = 'educatie'
const PROVIDER_DESTINATION = campaignDestination({
  destination: 'https://www.daytradedeal.com/',
  search: globalThis.location?.search || '',
  variant: VARIANT,
})

const MARKET_OPTIONS = [
  { value: 'nl', label: 'Nederland', language: 'nl' },
  { value: 'be-nl', label: 'België (NL)', language: 'nl' },
  { value: 'be-fr', label: 'Belgique (FR)', language: 'fr' },
]

const COPY = {
  nl: {
    skip: 'Ga naar de inhoud',
    brandLine: 'Kennis voor rustige beslissers',
    nav: ['Begrippen', 'Hefboom', 'Risico’s', 'Kennischeck'],
    marketLabel: 'Regio en taal',
    heroEyebrow: 'Educatieve gids · circa 7 minuten',
    heroTitle: 'Crypto en CFD’s begrijpen',
    heroAccent: 'vóór u beslist.',
    heroCopy:
      'Een rustige uitleg over eigendom, marge, hefboomwerking, kosten en mogelijk verlies. Voor mensen die liever eerst begrijpen dan snel handelen.',
    startGuide: 'Start de kennisroute',
    seeTerms: 'Bekijk de kernbegrippen',
    heroFacts: ['Geen beleggingsadvies', 'Geen handelssignalen', 'Risico vóór rendement'],
    editorialTitle: 'Eerst begrijpen. Dan pas beslissen.',
    editorialCopy:
      'Deze gids geeft algemene uitleg. We voorspellen geen koersen en adviseren geen producten. Een commerciële verwijzing, indien geactiveerd, staat altijd afzonderlijk en herkenbaar vermeld.',
    compareKicker: 'Hoofdstuk 01 · Het verschil',
    compareTitle: 'Crypto bezitten is niet hetzelfde als een crypto-CFD.',
    compareIntro:
      'Dezelfde marktnaam kan een wezenlijk ander product verbergen. Begin daarom altijd met de vraag: wat bezit ik precies?',
    cryptoTitle: 'Crypto-activa',
    cryptoLabel: 'Direct bezit of bewaring',
    cryptoPoints: [
      'U koopt of bewaart het digitale activum zelf.',
      'Bewaring kan via een aanbieder of eigen wallet verlopen.',
      'Koers-, beveiligings- en tegenpartijrisico blijven bestaan.',
    ],
    cfdTitle: 'Crypto-CFD',
    cfdLabel: 'Contract op prijsbeweging',
    cfdPoints: [
      'U bezit het onderliggende crypto-activum niet.',
      'Marge en hefboom kunnen bewegingen versterken.',
      'Kosten en snel oplopend verlies vragen extra aandacht.',
    ],
    routeKicker: 'Hoofdstuk 02 · De rustige route',
    routeTitle: 'Een financiële keuze verdient dezelfde voorbereiding als een verre reis.',
    routeCopy:
      'Niet de snelheid van vertrek, maar de kwaliteit van uw voorbereiding bepaalt hoeveel onverwachte situaties u kunt opvangen.',
    routeSteps: [
      ['01', 'Ken het product', 'Begrijp eigendom, looptijd, kosten en wie uw tegenpartij is.'],
      ['02', 'Ken het risico', 'Bekijk wat er gebeurt bij een ongunstige marktbeweging — niet alleen bij winst.'],
      ['03', 'Ken de voorwaarden', 'Lees opname-, marge- en klachtenvoorwaarden voordat u gegevens deelt.'],
    ],
    leverageKicker: 'Hoofdstuk 03 · Hefboom',
    leverageTitle: 'Hefboom is een versterker, geen snelkoppeling.',
    leverageCopy:
      'Een hefboom vergroot uw blootstelling. Daardoor kan een relatief kleine marktbeweging een veel grotere invloed op uw ingelegde bedrag hebben — positief én negatief.',
    leverageLabels: ['Marktbeweging', 'Blootstelling met hefboom', 'Mogelijke impact op marge'],
    leverageNote:
      'Dit is een conceptuele illustratie, geen rekentool en geen voorspelling van een mogelijk resultaat.',
    riskKicker: 'Hoofdstuk 04 · Risicokaart',
    riskTitle: 'Zes risico’s die in een mooie interface niet mogen verdwijnen.',
    risks: [
      ['Markt', 'Prijzen kunnen snel en onverwacht bewegen.'],
      ['Hefboom', 'Verlies kan sneller oplopen dan zonder hefboom.'],
      ['Marge', 'Posities kunnen automatisch worden gesloten.'],
      ['Tegenpartij', 'U bent afhankelijk van de aanbieder en diens uitvoering.'],
      ['Kosten', 'Spreads, financiering en andere kosten beïnvloeden het resultaat.'],
      ['Gedrag', 'Tijdsdruk en emotie kunnen rationele keuzes verstoren.'],
    ],
    quizKicker: 'Hoofdstuk 05 · Kennischeck',
    quizTitle: 'Drie vragen. Geen score om trots op te zijn — alleen inzicht om mee te nemen.',
    quizQuestions: [
      {
        q: 'Wat bezit u wanneer u een crypto-CFD opent?',
        options: ['Het crypto-activum zelf', 'Een contract op de prijsbeweging', 'Een gegarandeerd rendement'],
        correct: 1,
        explanation: 'Bij een CFD bezit u het onderliggende crypto-activum niet.',
      },
      {
        q: 'Wat doet hefboomwerking?',
        options: ['Alleen winst vergroten', 'Risico uitsluiten', 'Zowel winst als verlies versterken'],
        correct: 2,
        explanation: 'Hefboom versterkt de impact van marktbewegingen in beide richtingen.',
      },
      {
        q: 'Wat hoort vóór een keuze gecontroleerd te worden?',
        options: ['Vergunning, kosten en voorwaarden', 'Alleen het ontwerp van de app', 'Alleen recente koersen'],
        correct: 0,
        explanation: 'Identiteit, vergunning, kosten, voorwaarden en risico-informatie zijn essentieel.',
      },
    ],
    answerCorrect: 'Juist.',
    answerWrong: 'Nog niet helemaal.',
    providerNlTitle: 'Wilt u na deze gids een externe aanbieder bekijken?',
    providerNlCopy:
      'U verlaat dan deze educatieve omgeving. Controleer altijd identiteit, vergunning, kosten, voorwaarden en risicowaarschuwingen voordat u persoonsgegevens deelt of geld stort.',
    providerBeTitle: 'Voor België blijft deze gids uitsluitend educatief.',
    providerBeCopy:
      'Deze versie bevat geen commerciële doorverwijzing naar CFD-handel. Belgische bezoekers krijgen alleen algemene kennis en verwijzingen naar publieke toezichthouders.',
    providerPending: 'Commerciële verwijzing wacht op verificatie',
    providerButton: 'Bezoek de externe aanbieder',
    providerLabel: 'Commerciële verwijzing · externe website',
    checklist: ['Controleer het officiële register', 'Lees alle kosten en voorwaarden', 'Deel geen gegevens onder tijdsdruk'],
    faqKicker: 'Nog één keer helder',
    faqTitle: 'Veelgestelde vragen',
    faqs: [
      ['Geeft deze gids beleggingsadvies?', 'Nee. De inhoud is algemeen en educatief en houdt geen rekening met uw financiële situatie.'],
      ['Bevat deze pagina handelssignalen of koersvoorspellingen?', 'Nee. Er staan geen tips, signalen, technische analyses, odds of rendementsverwachtingen op deze pagina.'],
      ['Is handelen zonder risico?', 'Nee. Crypto en CFD’s kunnen sterk in waarde bewegen. Bij CFD’s kan hefboom het verlies versnellen.'],
      ['Waarom zie ik mogelijk geen link naar een aanbieder?', 'Commerciële verwijzingen blijven uitgeschakeld totdat de vereiste identiteit, vergunning en advertentieverificatie zijn aangetoond.'],
    ],
    sources: 'Publieke bronnen',
    sourceLinks: ['AFM', 'FSMA', 'ESMA'],
    footerCopy:
      'Algemene educatieve informatie. Geen persoonlijk beleggingsadvies, handelssignaal of garantie op een resultaat.',
    transparency: 'Transparantie',
    privacy: 'Deze gids vraagt geen persoonsgegevens en plaatst in de huidige preview geen advertentiecookies.',
    preview: 'Preview · niet geïndexeerd',
  },
  fr: {
    skip: 'Aller au contenu',
    brandLine: 'Comprendre avant de décider',
    nav: ['Notions', 'Effet de levier', 'Risques', 'Test de connaissances'],
    marketLabel: 'Région et langue',
    heroEyebrow: 'Guide pédagogique · environ 7 minutes',
    heroTitle: 'Comprendre les cryptos et les CFD',
    heroAccent: 'avant de décider.',
    heroCopy:
      'Une explication posée sur la propriété, la marge, l’effet de levier, les coûts et les pertes possibles. Pour celles et ceux qui préfèrent comprendre avant d’agir.',
    startGuide: 'Commencer le parcours',
    seeTerms: 'Voir les notions essentielles',
    heroFacts: ['Aucun conseil financier', 'Aucun signal de trading', 'Le risque avant le rendement'],
    editorialTitle: 'Comprendre d’abord. Décider ensuite.',
    editorialCopy:
      'Ce guide fournit des informations générales. Il ne prédit pas les cours et ne recommande aucun produit. Toute référence commerciale éventuelle est présentée séparément et clairement.',
    compareKicker: 'Chapitre 01 · La différence',
    compareTitle: 'Détenir une crypto n’est pas la même chose que négocier un CFD crypto.',
    compareIntro:
      'Un même nom de marché peut désigner des produits très différents. Commencez toujours par cette question : que détenez-vous réellement ?',
    cryptoTitle: 'Crypto-actifs',
    cryptoLabel: 'Détention directe ou conservation',
    cryptoPoints: [
      'Vous achetez ou conservez l’actif numérique lui-même.',
      'La conservation peut passer par un prestataire ou un portefeuille personnel.',
      'Les risques de cours, de sécurité et de contrepartie demeurent.',
    ],
    cfdTitle: 'CFD crypto',
    cfdLabel: 'Contrat sur une variation de prix',
    cfdPoints: [
      'Vous ne détenez pas le crypto-actif sous-jacent.',
      'La marge et le levier peuvent amplifier les mouvements.',
      'Les coûts et les pertes rapides demandent une attention particulière.',
    ],
    routeKicker: 'Chapitre 02 · Le parcours réfléchi',
    routeTitle: 'Une décision financière mérite la préparation d’un grand voyage.',
    routeCopy:
      'Ce n’est pas la vitesse du départ, mais la qualité de la préparation qui aide à faire face aux imprévus.',
    routeSteps: [
      ['01', 'Connaître le produit', 'Comprenez la propriété, la durée, les coûts et l’identité de votre contrepartie.'],
      ['02', 'Connaître le risque', 'Examinez un scénario défavorable, pas uniquement la possibilité d’un gain.'],
      ['03', 'Connaître les conditions', 'Lisez les règles de retrait, de marge et de réclamation avant de partager vos données.'],
    ],
    leverageKicker: 'Chapitre 03 · Effet de levier',
    leverageTitle: 'Le levier amplifie. Il ne raccourcit pas le chemin.',
    leverageCopy:
      'Le levier augmente votre exposition. Un mouvement de marché limité peut donc avoir un effet bien plus important sur votre marge, à la hausse comme à la baisse.',
    leverageLabels: ['Mouvement du marché', 'Exposition avec levier', 'Impact possible sur la marge'],
    leverageNote:
      'Illustration conceptuelle uniquement : il ne s’agit ni d’un calculateur ni d’une prévision.',
    riskKicker: 'Chapitre 04 · Carte des risques',
    riskTitle: 'Six risques qu’une belle interface ne doit jamais masquer.',
    risks: [
      ['Marché', 'Les prix peuvent évoluer rapidement et de façon imprévisible.'],
      ['Levier', 'Les pertes peuvent s’accélérer par rapport à une position sans levier.'],
      ['Marge', 'Des positions peuvent être clôturées automatiquement.'],
      ['Contrepartie', 'Vous dépendez du prestataire et de la qualité de son exécution.'],
      ['Coûts', 'Spreads, financement et autres frais influencent le résultat.'],
      ['Comportement', 'L’urgence et l’émotion peuvent altérer une décision rationnelle.'],
    ],
    quizKicker: 'Chapitre 05 · Test de connaissances',
    quizTitle: 'Trois questions. Pas de score à afficher — seulement des notions à retenir.',
    quizQuestions: [
      {
        q: 'Que détenez-vous lorsque vous ouvrez un CFD crypto ?',
        options: ['Le crypto-actif lui-même', 'Un contrat sur sa variation de prix', 'Un rendement garanti'],
        correct: 1,
        explanation: 'Avec un CFD, vous ne détenez pas le crypto-actif sous-jacent.',
      },
      {
        q: 'Quel est l’effet du levier ?',
        options: ['Il augmente uniquement les gains', 'Il élimine le risque', 'Il amplifie gains et pertes'],
        correct: 2,
        explanation: 'Le levier amplifie les conséquences des mouvements dans les deux sens.',
      },
      {
        q: 'Que faut-il vérifier avant toute décision ?',
        options: ['Agrément, coûts et conditions', 'Uniquement le design', 'Uniquement les cours récents'],
        correct: 0,
        explanation: 'Identité, agrément, frais, conditions et avertissements sont essentiels.',
      },
    ],
    answerCorrect: 'Exact.',
    answerWrong: 'Pas tout à fait.',
    providerNlTitle: 'Souhaitez-vous consulter un prestataire externe après ce guide ?',
    providerNlCopy:
      'Vous quitterez l’environnement éducatif. Vérifiez toujours identité, agrément, frais, conditions et avertissements avant de partager des données ou de déposer des fonds.',
    providerBeTitle: 'Pour la Belgique, ce guide reste strictement pédagogique.',
    providerBeCopy:
      'Cette version ne comporte aucun renvoi commercial vers le trading de CFD. Elle fournit uniquement des connaissances générales et des liens vers les autorités publiques.',
    providerPending: 'Référence commerciale en attente de vérification',
    providerButton: 'Consulter le prestataire externe',
    providerLabel: 'Référence commerciale · site externe',
    checklist: ['Vérifier le registre officiel', 'Lire tous les frais et conditions', 'Ne jamais agir sous pression'],
    faqKicker: 'Une dernière clarification',
    faqTitle: 'Questions fréquentes',
    faqs: [
      ['Ce guide fournit-il des conseils en investissement ?', 'Non. Son contenu est général et éducatif et ne tient pas compte de votre situation financière.'],
      ['Cette page contient-elle des signaux ou des prévisions ?', 'Non. Elle ne contient ni conseils de trading, ni analyse technique, ni probabilités, ni promesses de rendement.'],
      ['Le trading est-il sans risque ?', 'Non. Les cryptos et les CFD peuvent fortement fluctuer. Le levier peut accélérer une perte sur CFD.'],
      ['Pourquoi le lien vers un prestataire peut-il être absent ?', 'Les renvois commerciaux restent désactivés tant que l’identité, l’agrément et la vérification publicitaire ne sont pas démontrés.'],
    ],
    sources: 'Sources publiques',
    sourceLinks: ['FSMA', 'ESMA', 'AFM'],
    footerCopy:
      'Informations pédagogiques générales. Aucun conseil personnalisé, signal de trading ou garantie de résultat.',
    transparency: 'Transparence',
    privacy: 'Ce guide ne collecte aucune donnée personnelle et la preview actuelle ne dépose aucun cookie publicitaire.',
    preview: 'Preview · non indexée',
  },
}

function Icon({ name, size = 22 }) {
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m14 7 5 5-5 5" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 0 4 22Z" /><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v17h4.5A2.5 2.5 0 0 1 20 22Z" /></>,
    compass: <><circle cx="12" cy="12" r="9" /><path d="m15.2 8.8-1.7 4.7-4.7 1.7 1.7-4.7Z" /></>,
    shield: <><path d="M12 3 5 6v5c0 4.3 2.8 7.7 7 9.5 4.2-1.8 7-5.2 7-9.5V6Z" /><path d="m9 12 2 2 4-5" /></>,
    scale: <><path d="M12 3v18M6 6h12M5 6l-3 6h6ZM19 6l-3 6h6Z" /><path d="M2 12a3 3 0 0 0 6 0M16 12a3 3 0 0 0 6 0M8 21h8" /></>,
    check: <path d="m5 12.5 4.2 4.2L19 7" />,
    alert: <><path d="M12 3 2.8 20h18.4Z" /><path d="M12 9v5M12 17.3v.2" /></>,
    external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 13v6H5V6h6" /></>,
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function Quiz({ copy }) {
  const [answers, setAnswers] = useState({})
  return (
    <div className="quiz-grid">
      {copy.quizQuestions.map((item, index) => {
        const answer = answers[index]
        const answered = Number.isInteger(answer)
        const correct = answer === item.correct
        return (
          <article className="quiz-card" key={item.q}>
            <span className="quiz-number">0{index + 1}</span>
            <h3>{item.q}</h3>
            <div className="quiz-options">
              {item.options.map((option, optionIndex) => (
                <button
                  type="button"
                  key={option}
                  className={answered && optionIndex === answer ? (correct ? 'selected correct' : 'selected wrong') : ''}
                  onClick={() => setAnswers((current) => ({ ...current, [index]: optionIndex }))}
                >
                  <span>{String.fromCharCode(65 + optionIndex)}</span>
                  {option}
                </button>
              ))}
            </div>
            {answered && (
              <p className={`quiz-feedback ${correct ? 'is-correct' : 'is-wrong'}`}>
                <strong>{correct ? copy.answerCorrect : copy.answerWrong}</strong> {item.explanation}
              </p>
            )}
          </article>
        )
      })}
    </div>
  )
}

function App() {
  const params = useMemo(() => new URLSearchParams(globalThis.location?.search || ''), [])
  const requestedMarket = params.get('market')
  const [market, setMarket] = useState(
    MARKET_OPTIONS.some((option) => option.value === requestedMarket) ? requestedMarket : 'nl',
  )
  const [openFaq, setOpenFaq] = useState(0)
  const marketConfig = MARKET_OPTIONS.find((option) => option.value === market)
  const copy = COPY[marketConfig.language]
  const isBelgium = market.startsWith('be-')
  const canRefer = market === 'nl' && PROVIDER_LINK_ENABLED

  useEffect(() => {
    document.documentElement.lang = marketConfig.language
    const url = new URL(globalThis.location.href)
    url.searchParams.set('market', market)
    globalThis.history.replaceState({}, '', url)
  }, [market, marketConfig.language])

  return (
    <div className="site-shell">
      <a className="skip-link" href="#inhoud">{copy.skip}</a>

      <header className="header">
        <a className="brand" href="#inhoud" aria-label="Marktwijs">
          <span className="brand-mark"><Icon name="compass" size={21} /></span>
          <span><strong>Marktwijs</strong><small>{copy.brandLine}</small></span>
        </a>
        <nav aria-label="Hoofdnavigatie">
          <a href="#begrippen">{copy.nav[0]}</a>
          <a href="#hefboom">{copy.nav[1]}</a>
          <a href="#risicos">{copy.nav[2]}</a>
          <a href="#kennischeck">{copy.nav[3]}</a>
        </nav>
        <label className="market-select">
          <span>{copy.marketLabel}</span>
          <select value={market} onChange={(event) => setMarket(event.target.value)}>
            {MARKET_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
      </header>

      <main id="inhoud">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span />{copy.heroEyebrow}</div>
            <h1>{copy.heroTitle} <em>{copy.heroAccent}</em></h1>
            <p>{copy.heroCopy}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#begrippen">
                {copy.startGuide}<Icon name="arrow" size={19} />
              </a>
              <a className="button button-quiet" href="#begrippen">{copy.seeTerms}</a>
            </div>
            <div className="hero-facts">
              {copy.heroFacts.map((fact) => <span key={fact}><Icon name="check" size={16} />{fact}</span>)}
            </div>
          </div>
          <div className="hero-visual">
            <img src={heroInvestors} alt="" width="1536" height="1024" fetchPriority="high" />
            <div className="image-caption">
              <span>AMS</span><i />
              <span>ANR</span><i />
              <span>BRU</span>
            </div>
            <div className="edition-stamp">Editie<br /><strong>40+</strong></div>
          </div>
        </section>

        <section className="editorial-note">
          <div className="section-number">00</div>
          <Icon name="book" size={28} />
          <div>
            <h2>{copy.editorialTitle}</h2>
            <p>{copy.editorialCopy}</p>
          </div>
        </section>

        <section className="section compare-section" id="begrippen">
          <div className="section-heading">
            <span className="kicker">{copy.compareKicker}</span>
            <h2>{copy.compareTitle}</h2>
            <p>{copy.compareIntro}</p>
          </div>
          <div className="compare-grid">
            <article className="product-card crypto-card">
              <div className="card-topline"><span>01A</span><Icon name="compass" /></div>
              <small>{copy.cryptoLabel}</small>
              <h3>{copy.cryptoTitle}</h3>
              <ul>{copy.cryptoPoints.map((point) => <li key={point}><Icon name="check" size={17} />{point}</li>)}</ul>
            </article>
            <article className="product-card cfd-card">
              <div className="card-topline"><span>01B</span><Icon name="scale" /></div>
              <small>{copy.cfdLabel}</small>
              <h3>{copy.cfdTitle}</h3>
              <ul>{copy.cfdPoints.map((point) => <li key={point}><Icon name="alert" size={17} />{point}</li>)}</ul>
            </article>
          </div>
        </section>

        <section className="section route-section">
          <div className="route-heading">
            <span className="kicker">{copy.routeKicker}</span>
            <h2>{copy.routeTitle}</h2>
            <p>{copy.routeCopy}</p>
          </div>
          <div className="route-map" aria-hidden="true"><span /><i /><span /><i /><span /></div>
          <div className="route-steps">
            {copy.routeSteps.map(([number, title, text]) => (
              <article key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section leverage-section" id="hefboom">
          <div className="leverage-copy">
            <span className="kicker">{copy.leverageKicker}</span>
            <h2>{copy.leverageTitle}</h2>
            <p>{copy.leverageCopy}</p>
            <div className="concept-note"><Icon name="alert" size={18} />{copy.leverageNote}</div>
          </div>
          <div className="leverage-visual" aria-label={copy.leverageTitle}>
            {copy.leverageLabels.map((label, index) => (
              <div className={`exposure-row exposure-${index + 1}`} key={label}>
                <span>{label}</span>
                <i><b /></i>
              </div>
            ))}
            <div className="amplify-line"><span>×</span></div>
          </div>
        </section>

        <section className="section risk-section" id="risicos">
          <div className="section-heading">
            <span className="kicker">{copy.riskKicker}</span>
            <h2>{copy.riskTitle}</h2>
          </div>
          <div className="risk-grid">
            {copy.risks.map(([title, text], index) => (
              <article key={title}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section quiz-section" id="kennischeck">
          <div className="section-heading light-heading">
            <span className="kicker">{copy.quizKicker}</span>
            <h2>{copy.quizTitle}</h2>
          </div>
          <Quiz copy={copy} key={marketConfig.language} />
        </section>

        <section className={`section provider-section ${isBelgium ? 'belgium-mode' : ''}`}>
          <div className="provider-copy">
            <span className="kicker">{copy.providerLabel}</span>
            <h2>{isBelgium ? copy.providerBeTitle : copy.providerNlTitle}</h2>
            <p>{isBelgium ? copy.providerBeCopy : copy.providerNlCopy}</p>
            <ul>{copy.checklist.map((item) => <li key={item}><Icon name="shield" size={19} />{item}</li>)}</ul>
          </div>
          <div className="provider-action">
            {canRefer ? (
              <a
                className="button button-primary"
                href={PROVIDER_DESTINATION}
                target="_blank"
                rel="sponsored nofollow noopener noreferrer"
                onClick={() => trackOutbound(VARIANT, 'provider-gate')}
              >
                {copy.providerButton}<Icon name="external" size={18} />
              </a>
            ) : (
              <div className="pending-card" role="status">
                <Icon name={isBelgium ? 'book' : 'shield'} size={30} />
                <strong>{isBelgium ? copy.providerBeTitle : copy.providerPending}</strong>
              </div>
            )}
          </div>
        </section>

        <section className="section faq-section">
          <div className="faq-heading">
            <span className="kicker">{copy.faqKicker}</span>
            <h2>{copy.faqTitle}</h2>
            <div className="source-links" aria-label={copy.sources}>
              <span>{copy.sources}</span>
              <a href="https://www.afm.nl/" target="_blank" rel="noopener noreferrer">AFM</a>
              <a href="https://www.fsma.be/" target="_blank" rel="noopener noreferrer">FSMA</a>
              <a href="https://www.esma.europa.eu/" target="_blank" rel="noopener noreferrer">ESMA</a>
            </div>
          </div>
          <div className="faq-list">
            {copy.faqs.map(([question, answer], index) => {
              const isOpen = openFaq === index
              return (
                <article className={`faq-item ${isOpen ? 'is-open' : ''}`} key={question}>
                  <button type="button" onClick={() => setOpenFaq(isOpen ? -1 : index)} aria-expanded={isOpen}>
                    <span>{question}</span><i>{isOpen ? '−' : '+'}</i>
                  </button>
                  <div hidden={!isOpen}><p>{answer}</p></div>
                </article>
              )
            })}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-brand">
          <span className="brand-mark"><Icon name="compass" size={20} /></span>
          <strong>Marktwijs</strong>
        </div>
        <p>{copy.footerCopy}</p>
        <div className="footer-meta">
          <span><strong>{copy.transparency}:</strong> {copy.privacy}</span>
          <span className="preview-status">{copy.preview}</span>
        </div>
      </footer>
    </div>
  )
}

export default App
