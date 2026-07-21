export default function Footer({ t }) {
  return (
    <footer className="relative py-12 px-5 border-t border-white/5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2 text-lg font-bold text-white">
          <span className="text-orange text-xl font-extrabold">▲</span>
          DayTrade<span className="text-orange">Deal</span>
        </div>
        <p className="text-sm text-signal text-center">{t.footer.text}</p>
        <nav className="flex items-center gap-5" aria-label="Legal links">
          <a href="https://www.daytradedeal.com/terms" className="text-sm text-signal hover:text-orange transition-colors">{t.footer.terms}</a>
          <a href="https://www.daytradedeal.com/privacy" className="text-sm text-signal hover:text-orange transition-colors">{t.footer.privacy}</a>
          <a href="https://www.daytradedeal.com/cookies" className="text-sm text-signal hover:text-orange transition-colors">{t.footer.cookies}</a>
        </nav>
      </div>
    </footer>
  );
}
