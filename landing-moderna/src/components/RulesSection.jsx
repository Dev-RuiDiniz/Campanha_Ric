import { motion } from 'framer-motion';

export default function RulesSection({ t }) {
  return (
    <section id="rules" className="relative py-24 px-5">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="inline-block text-xs font-bold tracking-widest text-orange uppercase mb-3">{t.rules.eyebrow}</span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4">{t.rules.title}</h2>
          <p className="text-lg text-signal max-w-2xl mx-auto">{t.rules.desc}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {t.rules.items.map((rule, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              whileHover={{ y: -4 }}
              className="glass rounded-2xl p-6 hover:bg-white/8 transition-colors group"
            >
              <span className="font-mono text-3xl text-orange/30 font-bold group-hover:text-orange/60 transition-colors">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="text-xl font-bold text-white mt-3 mb-2">{rule.title}</h3>
              <p className="text-signal text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: rule.text }} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
