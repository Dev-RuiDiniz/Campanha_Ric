import { motion } from 'framer-motion';

export default function ProofSection({ t }) {
  return (
    <section className="relative py-24 px-5 bg-void-light/50">
      {/* Ticker */}
      <div className="overflow-hidden mb-20 py-4 border-y border-white/5">
        <div className="flex gap-16 animate-ticker whitespace-nowrap">
          {[...t.proof.ticker, ...t.proof.ticker, ...t.proof.ticker].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="font-mono text-2xl font-bold text-gradient">{item.value}</span>
              <span className="text-sm text-signal">{item.label}</span>
              <span className="text-orange/30 text-2xl">•</span>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block text-xs font-bold tracking-widest text-orange uppercase mb-3">{t.proof.eyebrow}</span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">{t.proof.title}</h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="flex flex-col gap-3"
          >
            {t.proof.points.map((point, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.4 }}
                className="flex items-center gap-3 glass rounded-xl px-5 py-4"
              >
                <span className="text-mint text-lg flex-shrink-0">✓</span>
                <span className="text-sm text-white/90">{point}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
