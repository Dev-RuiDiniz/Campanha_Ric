import { motion } from 'framer-motion';

export default function LangToggle({ lang, toggle, t }) {
  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-label={t.langToggleAria}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="relative inline-flex items-center justify-center min-w-[42px] min-h-[36px] px-3 py-1.5 rounded-lg border border-orange/40 text-orange text-[13px] font-extrabold tracking-wide cursor-pointer transition-colors hover:bg-orange/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange/40 focus-visible:ring-offset-2 focus-visible:ring-offset-void"
    >
      {t.langToggle}
    </motion.button>
  );
}
