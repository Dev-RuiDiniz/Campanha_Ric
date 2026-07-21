import test from "node:test";
import assert from "node:assert/strict";
import { validateLead, eventPayload } from "../landing-demo/js/app.logic.mjs";


test("validates required lead fields", () => {
  assert.deepEqual(validateLead({ name: "", email: "x", account: "", consent: false }), {
    name: "Vul uw naam in.",
    email: "Vul een geldig e-mailadres in.",
    account: "Kies een accountgrootte.",
    consent: "Toestemming is vereist."
  });
});

test("accepts a complete lead", () => {
  assert.deepEqual(validateLead({
    name: "Sanne de Vries",
    email: "sanne@example.nl",
    account: "50000",
    consent: true
  }), {});
});

test("creates an outbound registration event", () => {
  const payload = eventPayload("outbound_register", { plan: "PRO" }, "2026-07-21T12:00:00.000Z");
  assert.deepEqual(payload, {
    event: "outbound_register",
    plan: "PRO",
    timestamp: "2026-07-21T12:00:00.000Z"
  });
});
