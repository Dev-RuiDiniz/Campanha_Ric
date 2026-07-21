import { motion } from 'framer-motion';
import CountUp from './CountUp';

export default function StatsBento({ t }) {
  const stats = [
    { label: t.stats.accountLabel, value: '$50', suffix: 'K', big: true, mint: false },
    { label: t.stats.profitLabel, value: 90, suffix: '%', big: false, mint: true },
    { label: t.stats.withdrawalLabel, value: 14, suffix: '', big: false, mint: false, extra: t.stats.withdrawalSuffix },
    { label: t.stats.phasesLabel, value: 2, suffix: '', big: false, mint: false },
    { label: t.stats.target1Label, value: 8, suffix: '%', big: false, mint: false },
    { label: t.stats.target2Label, value: 5, suffix: '%', big: false, mint: false },
    { label: t.stats.lossLimitsLabel, dual: true, big: false, mint: false,
      sub: [
        { label: t.stats.maxLossLabel, value: 10, suffix: '%' },
        { label: t.stats.dailyLossLabel, value: 5, suffix: '%' },
      ],
    },
  ];

  return (
    <section className="relative py-20 px-5">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: 'easeOut' }}
              className={`glass rounded-2xl p-5 md:p-6 flex flex-col justify-between min-h-[120px] hover:bg-white/8 transition-colors ${
                stat.big ? 'col-span-2 md:col-span-2 md:row-span-1' : ''
              } ${i === 0 ? 'glow-orange' : ''}`}
            >
              <span className="text-xs md:text-sm text-signal font-medium uppercase tracking-wide">{stat.label}</span>
              <div className="mt-2">
                {stat.dual ? (
                  <div className="flex items-end gap-4">
                    {stat.sub.map((s) => (
                      <div key={s.label} className="flex flex-col">
                        <span className="text-[10px] text-signal/70 uppercase tracking-wide mb-0.5">{s.label}</span>
                        <span className="font-mono font-bold text-2xl md:text-3xl text-gradient">
                          <CountUp end={s.value} suffix={s.suffix} />
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span
                    className={`font-mono font-bold ${
                      stat.big ? 'text-5xl md:text-6xl' : 'text-3xl md:text-4xl'
                    } ${stat.mint ? 'text-gradient-mint' : 'text-gradient'}`}
                  >
                    {typeof stat.value === 'number' ? (
                      <CountUp end={stat.value} suffix={stat.suffix} />
                    ) : (
                      stat.value + (stat.suffix || '')
                    )}
                  </span>
                )}
                {stat.extra && <span className="text-sm text-signal ml-2">{stat.extra}</span>}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
