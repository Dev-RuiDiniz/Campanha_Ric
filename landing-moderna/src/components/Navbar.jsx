import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import LangToggle from './LangToggle';

export default function Navbar({ lang, toggle, t, onOpenLead }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '#rules', label: t.nav.rules },
    { href: '#compare', label: t.nav.compare },
    { href: '#process', label: t.nav.process },
    { href: '#faq', label: t.nav.faq },
  ];

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'glass-strong py-2' : 'bg-transparent py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 flex items-center justify-between gap-6">
          <a href="#" className="flex items-center gap-2 text-lg font-bold tracking-tight text-white whitespace-nowrap">
            <span className="text-orange text-xl font-extrabold">▲</span>
            DayTrade<span className="text-orange">Deal</span>
          </a>

          <nav className="hidden md:flex items-center gap-7">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-semibold text-signal hover:text-orange transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <LangToggle lang={lang} toggle={toggle} t={t} />
            <button
              onClick={onOpenLead}
              className="hidden sm:inline-flex items-center px-5 py-2.5 rounded-xl bg-orange text-white text-sm font-bold hover:bg-orange/90 transition-colors"
            >
              {t.nav.cta}
            </button>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-white p-2"
              aria-label="Menu"
              aria-expanded={menuOpen}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {menuOpen ? <path d="M18 6L6 18M6 6l12 12" /> : <path d="M3 12h18M3 6h18M3 18h18" />}
              </svg>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-16 left-4 right-4 z-40 md:hidden glass-strong rounded-2xl p-4 flex flex-col gap-2"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="px-4 py-3 text-sm font-semibold text-signal hover:text-orange transition-colors"
              >
                {link.label}
              </a>
            ))}
            <button
              onClick={() => { setMenuOpen(false); onOpenLead(); }}
              className="mt-2 px-5 py-3 rounded-xl bg-orange text-white text-sm font-bold"
            >
              {t.nav.cta}
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
