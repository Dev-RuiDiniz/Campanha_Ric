export function validateLead({ name, email, account, consent }, dict) {
  const errors = {};
  const d = dict || { errName: "Vul uw naam in.", errEmail: "Vul een geldig e-mailadres in.", errAccount: "Kies een accountgrootte.", errConsent: "Toestemming is vereist." };
  if (!name?.trim()) errors.name = d.errName;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) {
    errors.email = d.errEmail;
  }
  if (!account) errors.account = d.errAccount;
  if (!consent) errors.consent = d.errConsent;
  return errors;
}

export function eventPayload(name, params = {}, timestamp = new Date().toISOString()) {
  return { event: name, ...params, timestamp };
}
