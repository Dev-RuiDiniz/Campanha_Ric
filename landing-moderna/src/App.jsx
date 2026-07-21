import { useState, useEffect } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useLanguage } from './hooks/useLanguage.js';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import StatsBento from './components/StatsBento.jsx';
import RulesSection from './components/RulesSection.jsx';
import PlanComparison from './components/PlanComparison.jsx';
import ProcessSteps from './components/ProcessSteps.jsx';
import ProofSection from './components/ProofSection.jsx';
import FAQ from './components/FAQ.jsx';
import FinalCTA from './components/FinalCTA.jsx';
import Footer from './components/Footer.jsx';
import LeadDialog from './components/LeadDialog.jsx';

function App() {
  const { lang, toggle, t } = useLanguage();
  const [leadOpen, setLeadOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progressWidth = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

  useEffect(() => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'view_landing', language: lang, campaign: 'pro_50k' });
  }, [lang]);

  const openLead = () => setLeadOpen(true);
  const closeLead = () => setLeadOpen(false);

  return (
    <>
      <motion.div
        style={{ scaleX: progressWidth }}
        className="fixed top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-orange to-mint z-[60] origin-left"
      />

      <Navbar lang={lang} toggle={toggle} t={t} onOpenLead={openLead} />

      <main>
        <Hero t={t} onOpenLead={openLead} />
        <StatsBento t={t} />
        <RulesSection t={t} />
        <PlanComparison t={t} onOpenLead={openLead} />
        <ProcessSteps t={t} onOpenLead={openLead} />
        <ProofSection t={t} />
        <FAQ t={t} />
        <FinalCTA t={t} onOpenLead={openLead} />
      </main>

      <Footer t={t} />
      <LeadDialog open={leadOpen} onClose={closeLead} t={t} />
    </>
  );
}

export default App;
