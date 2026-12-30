const productPrices = { bot: 200, landing: 250, bundle: 420 };
const productNames = {
  bot: "Telegram-бот",
  landing: "Лендінг",
  bundle: "Сайт + Telegram-бот",
};

const featureSets = {
  bot: [
    ["payments", "Онлайн-оплата", "Прийом платежів прямо в боті", 120],
    ["booking", "Запис і бронювання", "Календар, слоти та нагадування", 90],
    ["crm", "Інтеграція з CRM", "Синхронізація контактів і заявок", 150],
    ["ai", "AI-асистент", "Відповіді на типові запитання 24/7", 200],
    ["notifications", "Сповіщення команді", "Заявки одразу у ваш робочий чат", 60],
  ],
  landing: [
    ["design", "Індивідуальний дизайн", "Візуальна система під ваш бренд", 120],
    ["analytics", "Аналітика та події", "Вимірювання ключових конверсій", 80],
    ["seo", "Базова SEO-оптимізація", "Метадані, sitemap і швидке завантаження", 100],
    ["motion", "Анімації та взаємодія", "Легкі ефекти для живого інтерфейсу", 90],
    ["locales", "Друга мова", "Перемикач локалізації для сайту", 80],
  ],
  bundle: [
    ["payments", "Онлайн-оплата", "Прийом платежів на сайті чи в боті", 120],
    ["booking", "Запис і бронювання", "Календар, слоти та нагадування", 90],
    ["crm", "Інтеграція з CRM", "Синхронізація контактів і заявок", 150],
    ["ai", "AI-асистент", "Відповіді на типові запитання 24/7", 200],
    ["analytics", "Аналітика та події", "Вимірювання ключових конверсій", 80],
  ],
};

const calcSteps = [...document.querySelectorAll(".calc-step")];
const stepLabels = [...document.querySelectorAll("[data-step-label]")];
const featureOptions = document.querySelector("#feature-options");
const basePrice = document.querySelector("#base-price");
let currentStep = 1;
let currentProduct = "bot";

function formatPrice(value) {
  return `$${value.toLocaleString("en-US")}`;
}

function selectedTotal() {
  const features = [...document.querySelectorAll("#feature-options input:checked")]
    .reduce((sum, input) => sum + Number(input.value), 0);
  const extras = [...document.querySelectorAll(".extra-options input:checked")]
    .reduce((sum, input) => sum + Number(input.value), 0);
  return productPrices[currentProduct] + features + extras;
}

function renderFeatures() {
  featureOptions.replaceChildren();
  for (const [id, title, description, price] of featureSets[currentProduct]) {
    const label = document.createElement("label");
    label.className = "feature-option";
    label.innerHTML = `
      <input type="checkbox" value="${price}" name="feature-${id}" />
      <span class="custom-check">✓</span>
      <span><b>${title}</b><small>${description}</small></span>
      <strong>+$${price}</strong>
    `;
    featureOptions.append(label);
  }
}

function updateTotals() {
  document.querySelectorAll(".live-total").forEach((node) => {
    node.textContent = formatPrice(selectedTotal());
  });
  basePrice.textContent = formatPrice(productPrices[currentProduct]);
}

function updateEstimate() {
  const lines = document.querySelector("#estimate-lines");
  lines.replaceChildren();
  const items = [[
    currentLocale === "en" ? englishProducts[currentProduct] : productNames[currentProduct],
    productPrices[currentProduct],
  ]];
  document.querySelectorAll("#feature-options input:checked").forEach((input) => {
    items.push([input.closest("label").querySelector("b").textContent, Number(input.value)]);
  });
  document.querySelectorAll(".extra-options input:checked").forEach((input) => {
    items.push([input.closest("label").querySelector("b").textContent, Number(input.value)]);
  });
  for (const [name, price] of items) {
    const row = document.createElement("div");
    row.className = "estimate-line";
    const label = document.createElement("span");
    label.textContent = name;
    const amount = document.createElement("span");
    amount.textContent = formatPrice(price);
    row.append(label, amount);
    lines.append(row);
  }
  document.querySelector("#estimate-total").textContent = `від ${formatPrice(selectedTotal())}`;
  document.querySelector("#estimate-contact").dataset.estimate = formatPrice(selectedTotal());
  updateTotals();
}

function showStep(step) {
  currentStep = Math.max(1, Math.min(4, step));
  calcSteps.forEach((element) => {
    element.classList.toggle("is-active", Number(element.dataset.step) === currentStep);
  });
  stepLabels.forEach((element) => {
    const number = Number(element.dataset.stepLabel);
    element.classList.toggle("active", number === currentStep);
    element.classList.toggle("done", number < currentStep);
  });
  if (currentStep === 4) updateEstimate();
  document.querySelector(".calculator").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

document.querySelectorAll('input[name="product"]').forEach((input) => {
  input.addEventListener("change", () => {
    currentProduct = input.value;
    document.querySelectorAll(".product-option").forEach((option) => {
      option.classList.toggle("selected", option.contains(input));
    });
    renderFeatures();
    if (currentLocale === "en") applyEnglishFeatureLabels();
    updateTotals();
  });
});

document.querySelector(".calc-body").addEventListener("change", updateTotals);
document.querySelectorAll(".calc-next").forEach((button) => {
  button.addEventListener("click", () => showStep(currentStep + 1));
});
document.querySelectorAll(".calc-back").forEach((button) => {
  button.addEventListener("click", () => showStep(currentStep - 1));
});
renderFeatures();
updateTotals();

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", currentLocale === "en"
    ? (isOpen ? "Close menu" : "Open menu")
    : (isOpen ? "Закрити меню" : "Відкрити меню"));
  mainNav.classList.toggle("is-open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
});
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", currentLocale === "en" ? "Open menu" : "Відкрити меню");
    mainNav.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  });
});

const motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!motionReduced && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  const serviceCards = [...document.querySelectorAll(".service-card")];
  document.querySelectorAll(
    ".section-heading, .service-card, .case-card, .review-card, .faq-list details, .contact-form",
  ).forEach((element, index) => {
    element.classList.add("reveal");
    const cardIndex = serviceCards.indexOf(element);
    element.style.transitionDelay = cardIndex >= 0
      ? `${cardIndex * 140}ms`
      : `${(index % 3) * 55}ms`;
    revealObserver.observe(element);
  });
}

if (!motionReduced) {
  const heroArt = document.querySelector(".hero-art");
  const parallaxLayers = [...heroArt.querySelectorAll("[data-parallax-depth]")];
  const dashboard = heroArt.querySelector(".dashboard-card");
  const pointerMotionAllowed = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  let scrollQueued = false;

  function updateParallax() {
    const bounds = heroArt.getBoundingClientRect();
    if (bounds.bottom > 0 && bounds.top < window.innerHeight) {
      const viewportCenter = window.innerHeight / 2;
      const artCenter = bounds.top + bounds.height / 2;
      const offset = Math.max(-24, Math.min(24, (viewportCenter - artCenter) * 0.1));
      parallaxLayers.forEach((layer) => {
        const depth = Number(layer.dataset.parallaxDepth) || 0;
        const y = offset * depth;
        if (layer === dashboard) {
          layer.style.setProperty("--parallax-x", `${offset * depth * 0.08}px`);
          layer.style.setProperty("--parallax-y", `${y}px`);
        } else {
          layer.style.transform = `translate3d(0, ${y}px, 0)`;
        }
      });
    } else {
      parallaxLayers.forEach((layer) => {
        if (layer === dashboard) {
          layer.style.setProperty("--parallax-x", "0px");
          layer.style.setProperty("--parallax-y", "0px");
        } else {
          layer.style.transform = "translate3d(0, 0, 0)";
        }
      });
    }
    scrollQueued = false;
  }

  function requestParallaxUpdate() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(updateParallax);
  }

  window.addEventListener("scroll", requestParallaxUpdate, { passive: true });
  window.addEventListener("resize", requestParallaxUpdate, { passive: true });
  requestParallaxUpdate();

  if (pointerMotionAllowed) {
    heroArt.addEventListener("pointermove", (event) => {
      const bounds = heroArt.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      dashboard.style.setProperty("--pointer-x", `${x * 8}px`);
      dashboard.style.setProperty("--pointer-y", `${y * 6}px`);
      dashboard.style.setProperty("--pointer-yaw", `${-7 - x * 10}deg`);
      dashboard.style.setProperty("--pointer-pitch", `${2 - y * 8}deg`);
    });
    heroArt.addEventListener("pointerleave", () => {
      dashboard.style.setProperty("--pointer-x", "0px");
      dashboard.style.setProperty("--pointer-y", "0px");
      dashboard.style.setProperty("--pointer-yaw", "-7deg");
      dashboard.style.setProperty("--pointer-pitch", "2deg");
    });
  }

  const serviceLayers = [...document.querySelectorAll("[data-service-parallax]")];
  let serviceScrollQueued = false;

  function updateServiceParallax() {
    const viewportCenter = window.innerHeight / 2;
    const viewportWidthCenter = window.innerWidth / 2;
    serviceLayers.forEach((layer) => {
      const art = layer.closest(".service-art");
      const bounds = art.getBoundingClientRect();
      const offset = bounds.bottom > 0 && bounds.top < window.innerHeight
        ? Math.max(-48, Math.min(48, (viewportCenter - (bounds.top + bounds.height / 2)) * 0.24))
        : 0;
      const horizontalOffset = bounds.bottom > 0 && bounds.top < window.innerHeight
        ? Math.max(-16, Math.min(16, (viewportWidthCenter - (bounds.left + bounds.width / 2)) * 0.08))
        : 0;
      const depth = Number(layer.dataset.serviceParallax) || 0;
      layer.style.setProperty("--service-parallax-y", `${offset * depth}px`);
      layer.style.setProperty("--service-parallax-x", `${horizontalOffset * depth}px`);
      layer.style.setProperty("--service-parallax-rotate", `${offset * depth * 0.08}deg`);
    });
    serviceScrollQueued = false;
  }

  function requestServiceParallaxUpdate() {
    if (serviceScrollQueued) return;
    serviceScrollQueued = true;
    requestAnimationFrame(updateServiceParallax);
  }

  window.addEventListener("scroll", requestServiceParallaxUpdate, { passive: true });
  window.addEventListener("resize", requestServiceParallaxUpdate, { passive: true });
  requestServiceParallaxUpdate();
}

document.querySelector(".contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const estimate = document.querySelector("#estimate-contact").dataset.estimate;
  const subject = encodeURIComponent(currentLocale === "en"
    ? `Buildora project inquiry — ${data.get("name")}`
    : `Запит на проєкт Buildora — ${data.get("name")}`);
  const body = encodeURIComponent(currentLocale === "en"
    ? `Name: ${data.get("name")}\nContact: ${data.get("contact")}\nService: ${data.get("interest")}\nDescription: ${data.get("message") || "Not provided"}\n${estimate ? `Estimated budget: from ${estimate}` : ""}`
    : `Ім’я: ${data.get("name")}\nКонтакт: ${data.get("contact")}\nПослуга: ${data.get("interest")}\nОпис: ${data.get("message") || "Не вказано"}\n${estimate ? `Орієнтовний бюджет: від ${estimate}` : ""}`);
  const toast = document.querySelector(".toast");
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 6500);
  window.location.href = `mailto:hello@buildora.io?subject=${subject}&body=${body}`;
});

document.querySelector("#estimate-contact").addEventListener("click", () => {
  const formInterest = document.querySelector('.contact-form select[name="interest"]');
  const label = currentLocale === "en"
    ? { bot: "Telegram bot", landing: "Website or online store", bundle: "Website + Telegram bot" }[currentProduct]
    : { bot: "Telegram-бот", landing: "Сайт або інтернет-магазин", bundle: "Сайт + Telegram-бот" }[currentProduct];
  formInterest.value = label;
});

document.querySelectorAll(".faq-list details").forEach((item) => {
  item.addEventListener("toggle", () => {
    if (item.open) {
      document.querySelectorAll(".faq-list details").forEach((other) => {
        if (other !== item) other.open = false;
      });
    }
  });
});

const englishCopy = new Map([
  [".announcement > span:nth-child(2)", "Now booking new projects for January 2027"],
  [".announcement a", 'Let’s talk <span aria-hidden="true">↗</span>'],
  [".main-nav a:nth-child(1)", "Services"],
  [".main-nav a:nth-child(2)", "Calculator"],
  [".main-nav a:nth-child(3)", "Case studies"],
  [".main-nav a:nth-child(4)", "Reviews"],
  [".main-nav a:nth-child(5)", "FAQ"],
  [".header-actions .button", 'Start a project <span>↗</span>'],
  [".hero-copy .eyebrow", '<span class="eyebrow-line"></span> DIGITAL PRODUCTS FOR BUSINESS'],
  [".hero h1", 'Less busywork.<br /><span>More growth.</span>'],
  [".hero-description", "We build websites, Telegram bots, and automations that turn complex processes into simple solutions."],
  [".hero-actions .button", 'Discuss your project <span>↗</span>'],
  [".hero-actions .text-link", 'Explore services <span>↓</span>'],
  [".hero-proof strong", "27 solutions for your business"],
  [".hero-proof small", "From first idea to launch"],
  [".hero-bottom > span", "SMART SOLUTIONS. MEASURABLE RESULTS."],
  [".hero-bottom a", 'SCROLL TO EXPLORE <span>↓</span>'],
  [".trust-inner > div:nth-child(1) > span:last-child", 'Pricing agreed <b>up front</b>'],
  [".trust-inner > div:nth-child(2) > span:last-child", 'Pay <b>by milestone</b>'],
  [".trust-inner > div:nth-child(3) > span:last-child", 'You own the <b>code and access</b>'],
  [".trust-inner > div:nth-child(4) > span:last-child", '<b>Post-launch</b> support'],
  [".services-section > .section-heading .eyebrow", '<span class="eyebrow-line"></span> 01 / SERVICES'],
  [".services-section h2", 'Find your<br /><span>solution.</span>'],
  [".services-section .heading-aside p", "27 ready-to-go services across three focused catalogs. Choose a direction and we’ll help find the right fit."],
  [".services-section .mono-note", "CHOOSE YOUR DIRECTION ↘"],
  [".service-web .service-index", "01 — WEB"],
  [".service-bots .service-index", "02 — AUTOMATION"],
  [".service-hosting .service-index", "03 — INFRASTRUCTURE"],
  [".service-web .service-info h3", "Websites &<br />online stores"],
  [".service-bots .service-info h3", "Telegram bots<br />& automation"],
  [".service-hosting .service-info h3", "Hosting<br />& servers"],
  [".service-web .service-info p", "From landing pages to full online stores with payments and delivery."],
  [".service-bots .service-info p", "Sales, bookings, support, CRM, and AI — without the busywork."],
  [".service-hosting .service-info p", "Cloud plans and dedicated resources to keep your sites running fast."],
  [".service-web .service-meta", "<span>04 SERVICES</span><span>FROM $250</span>"],
  [".service-bots .service-meta", "<span>20 SOLUTIONS</span><span>FROM $200</span>"],
  [".service-hosting .service-meta", "<span>03 PLANS</span><span>FROM $12 / MO.</span>"],
  [".calc-intro .eyebrow", '<span class="eyebrow-line"></span> 02 / TRANSPARENT PRICING'],
  [".calc-intro h2", 'What will your<br /><span>idea cost?</span>'],
  [".calc-intro > p", "Choose a solution in four steps and get an estimate with no hidden fees."],
  [".currency-note", "<span>◎</span> All prices are in US dollars (USD)"],
  [".step-label[data-step-label='1'] i", "Product"],
  [".step-label[data-step-label='2'] i", "Features"],
  [".step-label[data-step-label='3'] i", "Options"],
  [".step-label[data-step-label='4'] i", "Estimate"],
  [".calc-step[data-step='1'] h3", "Choose a starting point"],
  [".calc-step[data-step='1'] .step-hint", "What are we building together?"],
  [".calc-step[data-step='1'] .product-option:nth-child(1) .product-copy b", "Telegram bot"],
  [".calc-step[data-step='1'] .product-option:nth-child(1) .product-copy small", "Automate processes and customer conversations"],
  [".calc-step[data-step='1'] .product-option:nth-child(2) .product-copy b", "Landing page"],
  [".calc-step[data-step='1'] .product-option:nth-child(2) .product-copy small", "A modern one-page site to attract new customers"],
  [".calc-step[data-step='1'] .product-option:nth-child(3) .product-copy b", "Website + Telegram bot"],
  [".calc-step[data-step='1'] .product-option:nth-child(3) .product-copy small", "A complete solution for your business, bundled"],
  [".calc-step[data-step='1'] .calc-footer > span", "Starting price: "],
  [".calc-step[data-step='1'] .calc-next", 'Choose features <span>→</span>'],
  [".calc-step[data-step='2'] h3", "Which features do you need?"],
  [".calc-step[data-step='2'] .step-hint", "Pick any that fit — your estimate updates automatically."],
  [".calc-step[data-step='2'] .calc-back", "← Back"],
  [".calc-step[data-step='2'] .calc-footer > span", "Subtotal: "],
  [".calc-step[data-step='2'] .calc-next", 'Add options <span>→</span>'],
  [".calc-step[data-step='3'] h3", "Add optional services"],
  [".calc-step[data-step='3'] .step-hint", "Extra support for your product after launch."],
  [".extra-options .check-option:nth-child(1) b", "Content upload"],
  [".extra-options .check-option:nth-child(1) small", "We’ll prepare and upload your materials"],
  [".extra-options .check-option:nth-child(2) b", "Analytics and events"],
  [".extra-options .check-option:nth-child(2) small", "Track your key conversion events"],
  [".extra-options .check-option:nth-child(3) b", "Priority support"],
  [".extra-options .check-option:nth-child(3) small", "30 days of support after launch"],
  [".calc-step[data-step='3'] .calc-back", "← Back"],
  [".calc-step[data-step='3'] .calc-footer > span", "Subtotal: "],
  [".calc-step[data-step='3'] .calc-next", 'View estimate <span>→</span>'],
  [".calc-step[data-step='4'] h3", "Your project estimate"],
  [".calc-step[data-step='4'] .step-hint", "We’ll confirm the exact price after a short conversation."],
  [".estimate-total > span", "Estimated project cost"],
  [".calc-step[data-step='4'] .calc-back", "← Edit selections"],
  [".calc-step[data-step='4'] .button", 'Discuss your project <span>↗</span>'],
  [".cases-section > .section-heading .eyebrow", '<span class="eyebrow-line"></span> 03 / REAL RESULTS'],
  [".cases-section h2", 'Ideas turned into<br /><span>results.</span>'],
  [".cases-section .heading-aside p", "Real projects delivering measurable revenue, lower costs, and higher conversion."],
  [".cases-section .heading-aside .text-link", 'Discuss a similar project <span>↗</span>'],
  [".case-coffee .case-category", "ONLINE STORE • SUBSCRIPTIONS"],
  [".case-coffee .case-content h3", "Zerno Coffee<br />Supply"],
  [".case-coffee .case-content > p", "An automated online store with courier delivery, Apple Pay, and a Telegram bot that sends orders to the roastery every day."],
  [".case-coffee .case-stats > div:first-child span", "ORDER GROWTH"],
  [".case-coffee .case-stats > div:last-child span", "TO FIRST PAYMENT"],
  [".case-barber .case-category", "AUTOMATED BOOKINGS • DEPOSITS"],
  [".case-barber .case-content h3", "Boroda<br />Barbershop"],
  [".case-barber .case-content > p", "Customers pick a barber, choose a time, and pay a deposit in Telegram — no calls to the receptionist."],
  [".case-barber .case-stats > div:first-child span", "FEWER RECEPTION CALLS"],
  [".case-barber .case-stats > div:last-child span", "NO-SHOWS WITH DEPOSITS"],
  [".case-logistics .case-category", "CORPORATE PORTAL • DISPATCH"],
  [".case-logistics .case-content h3", "Omni Trans<br />Logistics"],
  [".case-logistics .case-content > p", "A portal with a freight calculator that sends new requests directly to a private Telegram dispatch channel."],
  [".case-logistics .case-stats > div:first-child span", "TO THE DISPATCHER"],
  [".case-logistics .case-stats > div:last-child span", "MORE REQUESTS HANDLED"],
  [".case-content .case-link", 'Read the case study <span>↗</span>'],
  [".cases-bottom > span", "EXPLORE THE ARCHITECTURE, ROI, AND TECHNOLOGY"],
  [".cases-bottom .button", 'See all case studies <span>↗</span>'],
  [".review-heading .eyebrow", '<span class="eyebrow-line"></span> 04 / REVIEWS'],
  [".review-heading h2", 'Trusted by people.<br /><span>Growing businesses.</span>'],
  [".review-heading > p", "The people we work with and the results they achieve speak for themselves."],
  [".review-card:nth-child(1) blockquote", "“The site and bot launched in just four days. Pricing was clear from our first call — no hidden fees or surprises.”"],
  [".review-card:nth-child(1) .review-person span:not(.review-mark)", "Co-owner of a coffee roastery and cafés"],
  [".review-card:nth-child(2) blockquote", "“Buildora’s Telegram bot automated over 70% of routine questions and bookings. Our admins can focus on the customers in the shop.”"],
  [".review-card:nth-child(2) .review-person span:not(.review-mark)", "Operations lead, Boroda Barbershop"],
  [".review-card:nth-child(3) blockquote", "“Fast hosting, a flawless mobile experience, and no outages during ad campaigns. Excellent technical work.”"],
  [".review-card:nth-child(3) .review-person span:not(.review-mark)", "Growth marketing lead, Omni Logistics"],
  [".faq-intro .eyebrow", '<span class="eyebrow-line"></span> 05 / FAQ'],
  [".faq-intro h2", 'Questions?<br /><span>We have answers.</span>'],
  [".faq-intro > p", "Still have questions? Get in touch and we’ll help you find the right approach."],
  [".faq-intro .text-link", 'Ask us on Telegram <span>↗</span>'],
  [".faq-list details:nth-child(1) summary", "How much does a project cost?"],
  [".faq-list details:nth-child(1) p", "It depends on the scope and features. The calculator gives you a starting estimate; we agree on the exact price before work begins, with no hidden fees."],
  [".faq-list details:nth-child(2) summary", "How long does development take?"],
  [".faq-list details:nth-child(2) p", "A landing page usually takes 1–2 weeks; a Telegram bot, 1–3 weeks. We’ll confirm a timeline for your project before starting."],
  [".faq-list details:nth-child(3) summary", "How does payment work?"],
  [".faq-list details:nth-child(3) p", "We work in milestones: agree on the scope and price, break the work into clear stages, and pay as each stage is delivered."],
  [".faq-list details:nth-child(4) summary", "Who owns the code and accounts?"],
  [".faq-list details:nth-child(4) p", "When the project is complete, we hand over the source code, access, and documentation. You own the product and its materials."],
  [".faq-list details:nth-child(5) summary", "Do you provide support after launch?"],
  [".faq-list details:nth-child(5) p", "Yes. We can support and grow your product after release, and help select hosting and set up monitoring."],
  [".contact-copy .eyebrow", '<span class="eyebrow-line"></span> 06 / YOUR NEXT STEP'],
  [".contact-copy h2", 'Let’s build<br /><span>something useful.</span>'],
  [".contact-copy > p", "Tell us about your idea. We’ll get back to you within one business day with a clear timeline and proposal."],
  [".contact-direct a:first-child small", "MESSAGE US ON TELEGRAM"],
  [".contact-direct a:last-child small", "OR SEND AN EMAIL"],
  [".form-heading > span", "TELL US ABOUT YOUR IDEA"],
  [".contact-form label:nth-of-type(1)", "Your name"],
  [".contact-form label:nth-of-type(2)", "Telegram or phone number"],
  [".contact-form label:nth-of-type(3)", "What do you need?"],
  [".contact-form label:nth-of-type(4)", "A short project description"],
  [".contact-form .submit-button", 'Send your request <span>↗</span>'],
  [".form-privacy", "By submitting, you agree to the processing of your personal data."],
  [".footer-main > p", "Digital solutions that<br />give you room to grow."],
  [".footer-main nav a:nth-child(1)", "Services"],
  [".footer-main nav a:nth-child(2)", "Calculator"],
  [".footer-main nav a:nth-child(3)", "Case studies"],
  [".footer-main nav a:nth-child(4)", "FAQ"],
  [".footer-up", 'BACK TO TOP <span>↑</span>'],
  [".footer-bottom > span:first-child", "© 2026 BUILDORA TECHNOLOGIES. ALL RIGHTS RESERVED."],
  [".footer-bottom > span:nth-child(2)", 'MADE WITH CARE FOR THE DETAILS <i>✳</i>'],
  [".toast", '<span>✓</span> Thanks! Your request is ready — send it to us by email.'],
]);

const englishAttributes = new Map([
  ['.contact-form input[name="name"]', ["placeholder", "e.g. Alex"]],
  ['.contact-form input[name="contact"]', ["placeholder", "@username or +1 (555) 000-0000"]],
  ['.contact-form textarea', ["placeholder", "Briefly describe your project or what you need..."]],
]);
const originalMarkup = new Map([...englishCopy.keys()].map((selector) => [
  selector,
  [...document.querySelectorAll(selector)].map((element) => element.innerHTML),
]));
const textOnlySelectors = new Set([
  ".faq-list details:nth-child(1) summary",
  ".faq-list details:nth-child(2) summary",
  ".faq-list details:nth-child(3) summary",
  ".faq-list details:nth-child(4) summary",
  ".faq-list details:nth-child(5) summary",
  ".calc-step[data-step='1'] .calc-footer > span",
  ".calc-step[data-step='2'] .calc-footer > span",
  ".calc-step[data-step='3'] .calc-footer > span",
  ".contact-form label:nth-of-type(1)",
  ".contact-form label:nth-of-type(2)",
  ".contact-form label:nth-of-type(3)",
  ".contact-form label:nth-of-type(4)",
]);
const originalText = new Map([...textOnlySelectors].map((selector) => [
  selector,
  [...document.querySelectorAll(selector)].map((element) =>
    [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE)?.textContent ?? ""),
]));
const originalAttributes = new Map([...englishAttributes].map(([selector, [attribute]]) => [
  selector,
  [...document.querySelectorAll(selector)].map((element) => element.getAttribute(attribute)),
]));
const originalOptions = [...document.querySelectorAll('.contact-form select option')].map((option) => option.textContent);
const englishOptions = ["Telegram bot", "Website or online store", "Website + Telegram bot", "Hosting and servers", "Other / not sure yet"];
let currentLocale = "uk";

const englishProducts = {
  bot: "Telegram bot",
  landing: "Landing page",
  bundle: "Website + Telegram bot",
};
const englishFeatures = {
  payments: ["Online payments", "Accept payments directly in your bot"],
  booking: ["Bookings and scheduling", "Calendar, time slots, and reminders"],
  crm: ["CRM integration", "Sync contacts and customer requests"],
  ai: ["AI assistant", "Answer common questions around the clock"],
  notifications: ["Team notifications", "Get new requests in your team chat"],
  design: ["Custom design", "A visual identity built around your brand"],
  analytics: ["Analytics and events", "Measure your key conversions"],
  seo: ["SEO essentials", "Metadata, sitemap, and fast page loads"],
  motion: ["Motion and interactions", "Subtle effects for a lively interface"],
  locales: ["Second language", "Add another language to your site"],
};

function applyEnglishFeatureLabels() {
  document.querySelectorAll("#feature-options input").forEach((input) => {
    const copy = englishFeatures[input.name.replace("feature-", "")];
    if (copy) {
      const label = input.closest("label");
      label.querySelector("b").textContent = copy[0];
      label.querySelector("small").textContent = copy[1];
    }
  });
}

function setLocalizedMarkup(selector, english) {
  document.querySelectorAll(selector).forEach((element, index) => {
    if (textOnlySelectors.has(selector)) {
      const textNode = [...element.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
      if (textNode) {
        textNode.textContent = currentLocale === "en"
          ? english
          : originalText.get(selector)?.[index] ?? "";
      }
      return;
    }
    element.innerHTML = currentLocale === "en" ? english : originalMarkup.get(selector)?.[index] ?? "";
  });
}

function setLocale(locale) {
  currentLocale = locale;
  document.documentElement.lang = locale;
  for (const [selector, english] of englishCopy) setLocalizedMarkup(selector, english);
  for (const [selector, [attribute, english]] of englishAttributes) {
    document.querySelectorAll(selector).forEach((element, index) => {
      element.setAttribute(attribute, locale === "en"
        ? english
        : originalAttributes.get(selector)?.[index] ?? "");
    });
  }
  document.querySelectorAll(".contact-form select option").forEach((option, index) => {
    option.textContent = locale === "en" ? englishOptions[index] : originalOptions[index];
  });
  document.querySelector(".language-switch").innerHTML = locale === "en" ? "EN <span>/ UA</span>" : "UA <span>/ EN</span>";
  document.querySelector(".language-switch").setAttribute(
    "aria-label",
    locale === "en" ? "Site language: English" : "Мова сайту: українська",
  );
  document.title = locale === "en"
    ? "Buildora — Digital products for business growth"
    : "Buildora — цифрові продукти для зростання бізнесу";
  document.querySelectorAll(".calc-step[data-step='1'] .product-copy b").forEach((element, index) => {
    element.textContent = locale === "en"
      ? [englishProducts.bot, englishProducts.landing, englishProducts.bundle][index]
      : ["Telegram-бот", "Лендінг", "Сайт + Telegram-бот"][index];
  });
  renderFeatures();
  if (locale === "en") applyEnglishFeatureLabels();
  updateTotals();
  if (currentStep === 4) updateEstimate();
}

document.querySelector(".language-switch").addEventListener("click", () => {
  setLocale(currentLocale === "uk" ? "en" : "uk");
});
