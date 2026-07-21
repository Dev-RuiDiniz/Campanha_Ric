import { motion } from 'framer-motion';

export default function PlanComparison({ t, onOpenLead }) {
  const planIds = ['pro', 'standard', 'instant'];
  const plans = planIds.map((id) => ({ id, ...t.plans[id], featured: id === 'pro' }));

  return (
    <section id="compare" className="relative py-24 px-5 bg-void-light/50">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-14"
        >
          <span className="inline-block text-xs font-bold tracking-widest text-orange uppercase mb-3">{t.compare.eyebrow}</span>
          <h2 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4">{t.compare.title}</h2>
          <p className="text-lg text-signal max-w-2xl mx-auto">{t.compare.desc}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: i * 0.12, duration: 0.5 }}
              whileHover={{ y: -6, scale: 1.02 }}
              className={`relative rounded-2xl p-7 flex flex-col ${
                plan.featured ? 'glass-orange glow-orange' : 'glass'
              }`}
            >
              {plan.featured && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-orange text-white text-xs font-bold">
                  {t.compare.badgeFeatured}
                </span>
              )}
              <div className="mb-5">
                <h3 className="text-2xl font-extrabold text-white">{plan.name}</h3>
                <p className="text-sm text-signal mt-1">{plan.subtitle}</p>
              </div>
              <div className="flex flex-col gap-3 mb-6 flex-1">
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-sm text-signal">{t.compare.rowTarget}</span>
                  <span className="font-mono text-sm font-bold text-white">{plan.target}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-sm text-signal">{t.compare.rowLoss}</span>
                  <span className="font-mono text-sm font-bold text-white">{plan.loss}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-sm text-signal">{t.compare.rowProfit}</span>
                  <span className="font-mono text-sm font-bold text-mint">{plan.profitSplit}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-sm text-signal">{t.compare.rowLeverage}</span>
                  <span className="font-mono text-sm font-bold text-white">{plan.leverage}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-signal">{t.compare.rowPlatform}</span>
                  <span className="font-mono text-sm font-bold text-white">{plan.platform}</span>
                </div>
              </div>
              <button
                onClick={() => onOpenLead(plan.id === 'pro' ? '50000' : '', `plan_${plan.id}`)}
                className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all ${
                  plan.featured
                    ? 'bg-orange text-white hover:bg-orange/90'
                    : 'glass text-white hover:bg-white/10'
                }`}
              >
                {t.compare.button}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
