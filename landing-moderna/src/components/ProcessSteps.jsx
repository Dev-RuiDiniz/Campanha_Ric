import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import ParticleField from './ParticleField';

export default function ProcessSteps({ t, onOpenLead }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const lineHeight = useTransform(scrollYProgress, [0.1, 0.9], ['0%', '100%']);

  return (
    <section id="process" ref={ref} className="relative py-24 px-5 overflow-hidden">
      <ParticleField count={30} color="rgba(0, 240, 181, 0.3)" />
      <div className="relative max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="inline-block text-xs font-bold tracking-widest text-mint uppercase mb-3">{t.process.eyebrow}</span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4">{t.process.title}</h2>
          <p className="text-lg text-signal max-w-2xl mx-auto mb-8">{t.process.desc}</p>
          <button
            onClick={onOpenLead}
            className="inline-flex items-center px-6 py-3 rounded-xl glass text-white font-bold text-sm hover:bg-white/10 transition-colors"
          >
            {t.process.button}
          </button>
        </motion.div>

        <div className="relative pl-8 md:pl-0">
          {/* Vertical line */}
          <div className="absolute left-3 md:left-1/2 top-0 bottom-0 w-px bg-white/10 md:-translate-x-1/2">
            <motion.div
              style={{ height: lineHeight }}
              className="w-full bg-gradient-to-b from-orange to-mint"
            />
          </div>

          {t.process.steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: i % 2 === 0 ? -40 : 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className={`relative flex items-center gap-6 mb-12 ${
                i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
              }`}
            >
              <div className="absolute left-3 md:left-1/2 w-3 h-3 rounded-full bg-orange ring-4 ring-void md:-translate-x-1/2 z-10" />
              <div className={`flex-1 pl-8 md:pl-0 ${i % 2 === 0 ? 'md:text-right md:pr-12' : 'md:pl-12'}`}>
                <div className="glass rounded-2xl p-6 inline-block w-full">
                  <span className="font-mono text-2xl text-orange/40 font-bold">0{i + 1}</span>
                  <h3 className="text-xl font-bold text-white mt-2 mb-2">{step.title}</h3>
                  <p className="text-sm text-signal leading-relaxed">{step.text}</p>
                </div>
              </div>
              <div className="hidden md:block flex-1" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
