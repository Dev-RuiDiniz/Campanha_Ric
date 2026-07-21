import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import ParticleField from './ParticleField';

export default function FinalCTA({ t, onOpenLead }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [50, -50]);

  return (
    <section ref={ref} className="relative py-32 px-5 overflow-hidden">
      <div className="absolute inset-0 z-0">
        <ParticleField count={40} color="rgba(255, 102, 0, 0.4)" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-orange/5 to-transparent" />
      </div>

      <motion.div
        style={{ y }}
        className="relative z-10 max-w-3xl mx-auto text-center"
      >
        <motion.span
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="inline-block text-xs font-bold tracking-widest text-orange uppercase mb-4"
        >
          {t.finalCta.eyebrow}
        </motion.span>

        <motion.h2
          initial={{ opacity: 0, filter: 'blur(10px)' }}
          whileInView={{ opacity: 1, filter: 'blur(0px)' }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-4xl md:text-6xl font-extrabold text-white tracking-tight mb-5"
        >
          {t.finalCta.title}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="text-lg text-signal mb-10"
        >
          {t.finalCta.desc}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            href="https://www.daytradedeal.com/register"
            data-track="outbound_register"
            className="inline-flex items-center px-8 py-4 rounded-xl bg-orange text-white text-base font-bold hover:bg-orange/90 transition-all hover:scale-105 hover:glow-orange"
          >
            {t.finalCta.primary}
          </a>
          <button
            onClick={onOpenLead}
            className="inline-flex items-center px-8 py-4 rounded-xl glass text-white text-base font-bold hover:bg-white/10 transition-all"
          >
            {t.finalCta.secondary}
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}
