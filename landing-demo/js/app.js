import { validateLead, eventPayload } from "./app.logic.mjs";
import data from "./campaign-data.js";
import { translations, getLang, setLang } from "./i18n.js";

window.dataLayer = window.dataLayer || [];

let currentLang = getLang();

export function trackEvent(name, params = {}) {
  const payload = eventPayload(name, params);
  window.dataLayer.push(payload);
  document.dispatchEvent(new CustomEvent("campaign:event", { detail: payload }));
  return payload;
}

function t(key) {
  const dict = translations[currentLang];
  return key.split(".").reduce((obj, k) => obj?.[k], dict);
}

function applyTranslations() {
  const dict = translations[currentLang];
  document.documentElement.lang = dict._meta.htmlLang;
  document.title = dict._meta.title;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const val = t(key);
    if (val != null) el.textContent = val;
  });

  document.querySelectorAll("[data-i18n-html]").forEach((el) => {
    const key = el.getAttribute("data-i18n-html");
    const val = t(key);
    if (val != null) el.innerHTML = val;
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    const val = t(key);
    if (val != null) el.setAttribute("aria-label", val);
  });

  const langToggle = document.querySelector("[data-lang-toggle]");
  if (langToggle) {
    langToggle.textContent = dict.langToggle;
    langToggle.setAttribute("aria-label", dict.langToggleAria);
  }
}

function getLocalizedData() {
  const dict = translations[currentLang];
  return {
    ...data,
    plans: data.plans.map((plan) => ({
      ...plan,
      ...dict.plans[plan.id],
      featured: plan.featured
    })),
    steps: dict.steps,
    faq: dict.faq,
    accountSizes: dict.accountSizes
  };
}

function renderPlans() {
  const loc = getLocalizedData();
  const target = document.querySelector("#plan-grid");
  target.innerHTML = loc.plans.map((plan) => `
    <article class="plan-card${plan.featured ? " featured" : ""}" data-plan="${plan.id}">
      <span class="plan-badge">${plan.featured ? t("planBadgeFeatured") : t("planBadgeAlt")}</span>
      <h3>${plan.name}</h3>
      <p class="plan-subtitle">${plan.subtitle}</p>
      <div class="plan-list">
        <div class="plan-row"><span>${t("planRowTarget")}</span><strong>${plan.target}</strong></div>
        <div class="plan-row"><span>${t("planRowLoss")}</span><strong>${plan.loss}</strong></div>
        <div class="plan-row"><span>${t("planRowProfit")}</span><strong>${plan.profitSplit}</strong></div>
        <div class="plan-row"><span>${t("planRowLeverage")}</span><strong>${plan.leverage}</strong></div>
        <div class="plan-row"><span>${t("planRowPlatform")}</span><strong>${plan.platform}</strong></div>
      </div>
      <button class="button" type="button" data-plan-select="${plan.id}">${t("planButton")}</button>
    </article>
  `).join("");
}

function renderSteps() {
  const loc = getLocalizedData();
  document.querySelector("#step-list").innerHTML = loc.steps.map((step) => `
    <article class="step-item">
      <span class="step-number">${step.number}</span>
      <div><h3>${step.title}</h3><p>${step.text}</p></div>
    </article>
  `).join("");
}

function renderFaq() {
  const loc = getLocalizedData();
  document.querySelector("#faq-list").innerHTML = loc.faq.map((item) => `
    <details class="faq-item">
      <summary>${item.question}</summary>
      <p>${item.answer}</p>
    </details>
  `).join("");
}

const dialog = document.querySelector("#lead-dialog");
const form = document.querySelector("#lead-form");
const success = document.querySelector("#form-success");
const accountSelect = document.querySelector("#lead-account");

function populateAccountOptions() {
  const loc = getLocalizedData();
  accountSelect.innerHTML = `<option value="">${t("accountPlaceholder")}</option>`;
  accountSelect.insertAdjacentHTML("beforeend", loc.accountSizes.map((option) => (
    `<option value="${option.value}">${option.label}</option>`
  )).join(""));
}

export function openLeadDialog(account = "50000", source = "secondary_cta") {
  if (account) accountSelect.value = account;
  success.hidden = true;
  trackEvent("generate_lead_start", { source, account_size: account || "not_selected" });
  dialog.showModal();
  requestAnimationFrame(() => document.querySelector("#lead-name").focus());
}

export function closeLeadDialog() {
  dialog.close();
}

function setErrors(errors) {
  for (const name of ["name", "email", "account", "consent"]) {
    const errorTarget = form.querySelector(`[data-error="${name}"]`);
    const field = form.elements[name];
    errorTarget.textContent = errors[name] || "";
    field.setAttribute("aria-invalid", errors[name] ? "true" : "false");
  }
}

function handleSubmit(event) {
  event.preventDefault();
  success.hidden = true;
  const formData = new FormData(form);
  const lead = {
    name: String(formData.get("name") || ""),
    email: String(formData.get("email") || ""),
    account: String(formData.get("account") || ""),
    consent: formData.get("consent") === "on"
  };
  const errors = validateLead(lead, translations[currentLang]);
  setErrors(errors);
  if (Object.keys(errors).length) {
    const firstInvalid = form.querySelector('[aria-invalid="true"]');
    firstInvalid?.focus();
    return;
  }
  trackEvent("generate_lead", { account_size: lead.account, mode: "demo_no_transmission" });
  form.reset();
  accountSelect.value = "50000";
  setErrors({});
  success.hidden = false;
}

function bindEvents() {
  document.querySelectorAll("[data-open-lead]").forEach((button) => {
    button.addEventListener("click", () => openLeadDialog("50000", "secondary_cta"));
  });
  document.querySelector("[data-close-lead]").addEventListener("click", closeLeadDialog);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeLeadDialog();
  });
  form.addEventListener("submit", handleSubmit);

  document.querySelectorAll("[data-track='outbound_register']").forEach((link) => {
    link.addEventListener("click", () => trackEvent("outbound_register", {
      plan: data.primaryOffer.plan,
      account_size: data.primaryOffer.accountSize,
      destination: data.registerUrl
    }));
  });

  document.querySelectorAll("[data-plan-select]").forEach((button) => {
    button.addEventListener("click", () => {
      const plan = button.dataset.planSelect;
      trackEvent("select_item", { item_id: plan });
      openLeadDialog(plan === "pro" ? "50000" : "", `plan_${plan}`);
    });
  });

  document.querySelector("[data-lang-toggle]").addEventListener("click", () => {
    currentLang = currentLang === "nl" ? "en" : "nl";
    setLang(currentLang);
    applyTranslations();
    renderPlans();
    renderSteps();
    renderFaq();
    populateAccountOptions();
    bindPlanEvents();
    bindFaqEvents();
    trackEvent("language_change", { language: currentLang });
  });

  const menu = document.querySelector("#primary-nav");
  const menuToggle = document.querySelector(".menu-toggle");
  menuToggle.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    menu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
}

function bindPlanEvents() {
  document.querySelectorAll("[data-plan-select]").forEach((button) => {
    button.addEventListener("click", () => {
      const plan = button.dataset.planSelect;
      trackEvent("select_item", { item_id: plan });
      openLeadDialog(plan === "pro" ? "50000" : "", `plan_${plan}`);
    });
  });
}

function bindFaqEvents() {
  document.querySelectorAll(".faq-item").forEach((item, index) => {
    item.addEventListener("toggle", () => {
      if (item.open) trackEvent("faq_open", { index, question: getLocalizedData().faq[index].question });
    });
  });
}

applyTranslations();
renderPlans();
renderSteps();
renderFaq();
populateAccountOptions();
bindEvents();
trackEvent("view_landing", { language: currentLang, campaign: "pro_50k" });
trackEvent("view_item", { item_id: "pro", account_size: "$50,000", fee: "$330" });
