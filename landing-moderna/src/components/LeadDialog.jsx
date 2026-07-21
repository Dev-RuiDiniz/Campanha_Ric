import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LeadDialog({ open, onClose, t }) {
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const formRef = useRef(null);
  const nameRef = useRef(null);

  useEffect(() => {
    if (open && nameRef.current) {
      setTimeout(() => nameRef.current.focus(), 100);
    }
    if (open) {
      setErrors({});
      setSuccess(false);
    }
  }, [open]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && open) onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(formRef.current);
    const lead = {
      name: String(formData.get('name') || ''),
      email: String(formData.get('email') || ''),
      account: String(formData.get('account') || ''),
      consent: formData.get('consent') === 'on',
    };
    const newErrors = {};
    if (!lead.name.trim()) newErrors.name = t.dialog.errName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) newErrors.email = t.dialog.errEmail;
    if (!lead.account) newErrors.account = t.dialog.errAccount;
    if (!lead.consent) newErrors.consent = t.dialog.errConsent;
    setErrors(newErrors);
    if (Object.keys(newErrors).length === 0) {
      setSuccess(true);
      formRef.current.reset();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        >
          <div className="absolute inset-0 bg-void/80 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="relative glass-strong rounded-2xl p-7 md:p-8 w-full max-w-md max-h-[90vh] overflow-y-auto scrollbar-hide"
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <span className="text-xs font-bold tracking-widest text-orange uppercase">{t.dialog.eyebrow}</span>
                <h2 className="text-2xl font-extrabold text-white mt-1">{t.dialog.title}</h2>
              </div>
              <button
                onClick={onClose}
                aria-label={t.dialog.close}
                className="text-signal hover:text-white text-2xl leading-none p-1"
              >
                ×
              </button>
            </div>

            <p className="text-sm text-signal mb-5">{t.dialog.intro}</p>

            {success ? (
              <div className="py-8 text-center">
                <div className="text-mint text-4xl mb-3">✓</div>
                <p className="text-white font-bold">{t.dialog.success}</p>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                <div>
                  <label htmlFor="lead-name" className="block text-sm font-semibold text-white mb-1.5">{t.dialog.fieldName}</label>
                  <input
                    ref={nameRef}
                    id="lead-name"
                    name="name"
                    autoComplete="name"
                    required
                    aria-invalid={!!errors.name}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-orange focus:outline-none transition-colors"
                  />
                  {errors.name && <span className="text-xs text-red-400 mt-1 block">{errors.name}</span>}
                </div>
                <div>
                  <label htmlFor="lead-email" className="block text-sm font-semibold text-white mb-1.5">{t.dialog.fieldEmail}</label>
                  <input
                    id="lead-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    aria-invalid={!!errors.email}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-orange focus:outline-none transition-colors"
                  />
                  {errors.email && <span className="text-xs text-red-400 mt-1 block">{errors.email}</span>}
                </div>
                <div>
                  <label htmlFor="lead-account" className="block text-sm font-semibold text-white mb-1.5">{t.dialog.fieldAccount}</label>
                  <select
                    id="lead-account"
                    name="account"
                    required
                    aria-invalid={!!errors.account}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:border-orange focus:outline-none transition-colors"
                  >
                    <option value="">{t.dialog.accountPlaceholder}</option>
                    {t.accountSizes.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-void">{opt.label}</option>
                    ))}
                  </select>
                  {errors.account && <span className="text-xs text-red-400 mt-1 block">{errors.account}</span>}
                </div>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input name="consent" type="checkbox" required className="mt-1 accent-orange" />
                  <span className="text-xs text-signal leading-relaxed">{t.dialog.consent}</span>
                </label>
                {errors.consent && <span className="text-xs text-red-400 -mt-2 block">{errors.consent}</span>}
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-orange text-white font-bold text-sm hover:bg-orange/90 transition-colors mt-2"
                >
                  {t.dialog.submit}
                </button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
