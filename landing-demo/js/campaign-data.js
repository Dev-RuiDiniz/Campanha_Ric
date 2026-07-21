const CAMPAIGN_DATA = Object.freeze({
  registerUrl: "https://www.daytradedeal.com/register",
  primaryOffer: {
    plan: "PRO",
    label: "PRO Challenge",
    phases: "2 fasen",
    accountSize: "$50,000",
    fee: "$330",
    phaseOneTarget: "8%",
    phaseTwoTarget: "5%",
    maximumLoss: "10%",
    dailyLoss: "5%",
    minimumDays: "3 dagen",
    profitSplit: "tot 90%",
    withdrawal: "14 dagen",
    leverage: "tot 1:50",
    platform: "MT5"
  },
  riskNotice: "Handelen in CFD's en challenges brengt een hoog risico op verlies met zich mee. Resultaten, goedkeuring, funding en uitbetalingen zijn niet gegarandeerd.",
  plans: [
    {
      id: "pro",
      name: "PRO",
      subtitle: "2 fasen",
      target: "8% + 5%",
      loss: "10% / 5% per dag",
      profitSplit: "tot 90%",
      leverage: "tot 1:50",
      platform: "MT5",
      featured: true
    },
    {
      id: "expert",
      name: "Expert",
      subtitle: "1 fase",
      target: "10%",
      loss: "6% / 3% per dag",
      profitSplit: "tot 90%",
      leverage: "tot 1:50",
      platform: "MT5",
      featured: false
    },
    {
      id: "master-live",
      name: "Master Live",
      subtitle: "Direct",
      target: "Niet gepubliceerd",
      loss: "6% / 3% per dag",
      profitSplit: "80%",
      leverage: "tot 1:30",
      platform: "MT5",
      featured: false
    }
  ],
  accountSizes: [
    { value: "5000", label: "$5,000 - $55" },
    { value: "10000", label: "$10,000 - $110" },
    { value: "25000", label: "$25,000 - $220" },
    { value: "50000", label: "$50,000 - $330" },
    { value: "100000", label: "$100,000 - $549" },
    { value: "200000", label: "$200,000 - $999" },
    { value: "300000", label: "$300,000 - $1,499" }
  ],
  steps: [
    { number: "01", title: "Kies uw Challenge", text: "Vergelijk de accountgrootte, evaluatiefasen en verlieslimieten voordat u kiest." },
    { number: "02", title: "Maak uw account aan", text: "Ga naar het officiële registratieproces en rond de vereiste identiteitscontrole af." },
    { number: "03", title: "Start uw evaluatie", text: "Ontvang na bevestiging de instructies en handelsgegevens voor uw gekozen challenge." }
  ],
  faq: [
    { question: "Hoe werkt de PRO Challenge?", answer: "De PRO Challenge bestaat uit twee evaluatiefasen met gepubliceerde doelen van 8% en 5%. De handelsregels blijven tijdens de evaluatie van toepassing." },
    { question: "Wat zijn de verlieslimieten?", answer: "Voor PRO publiceert DayTradeDeal een maximale totale verliesgrens van 10% en een maximale dagelijkse verliesgrens van 5%." },
    { question: "Welk platform wordt gebruikt?", answer: "De openbare producttabel vermeldt MetaTrader 5 (MT5) voor de challenge-accounts." },
    { question: "Hoe werkt de winstdeling?", answer: "Voor PRO en Expert wordt een winstdeling tot 90% gepubliceerd. Het werkelijke percentage en de voorwaarden moeten in de officiële overeenkomst worden gecontroleerd." },
    { question: "Wanneer is KYC nodig?", answer: "De openbare uitleg vermeldt identiteitsverificatie als onderdeel van het proces. De exacte documenten en timing staan in het officiële registratieproces." },
    { question: "Waar rond ik de aankoop af?", answer: "Gebruik de knop Start Challenge om veilig naar de officiële registratieomgeving van DayTradeDeal te gaan." }
  ]
});

export default CAMPAIGN_DATA;
