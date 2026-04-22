const yearElement = document.getElementById("year");
if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}

const siteHeader = document.getElementById("site-header");
const heroImage = document.querySelector(".hero-image");

if (heroImage instanceof HTMLElement) {
  requestAnimationFrame(() => {
    heroImage.classList.add("is-settled");
  });
}

const updateHeaderState = () => {
  if (!siteHeader) return;
  siteHeader.classList.toggle("header-scrolled", window.scrollY > 8);
};

updateHeaderState();
window.addEventListener("scroll", updateHeaderState, { passive: true });

const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const parallaxLayers = Array.from(
  document.querySelectorAll("[data-parallax-speed]")
).filter((layer) => layer instanceof HTMLElement);

const applyParallax = () => {
  if (!parallaxLayers.length) return;

  if (reducedMotionQuery.matches) {
    parallaxLayers.forEach((layer) => {
      layer.style.setProperty("--parallax-offset", "0px");
    });
    return;
  }

  const viewportHeight = window.innerHeight;
  const viewportFactor = Math.min(1.5, Math.max(0.85, viewportHeight / 680));

  parallaxLayers.forEach((layer) => {
    const speed = Number(layer.dataset.parallaxSpeed ?? "0");
    const limit = Number(layer.dataset.parallaxLimit ?? "28");

    if (!Number.isFinite(speed) || speed === 0) return;

    const rect = layer.getBoundingClientRect();
    if (rect.bottom < -120 || rect.top > viewportHeight + 120) return;

    const distanceFromCenter = rect.top + rect.height / 2 - viewportHeight / 2;
    const offset = Math.max(
      -limit,
      Math.min(limit, -distanceFromCenter * speed * viewportFactor)
    );
    layer.style.setProperty("--parallax-offset", `${offset.toFixed(2)}px`);
  });
};

let parallaxRafId = 0;

const requestParallaxUpdate = () => {
  if (parallaxRafId) return;
  parallaxRafId = window.requestAnimationFrame(() => {
    parallaxRafId = 0;
    applyParallax();
  });
};

if (parallaxLayers.length) {
  requestParallaxUpdate();
  window.addEventListener("load", requestParallaxUpdate);
  window.addEventListener("scroll", requestParallaxUpdate, { passive: true });
  window.addEventListener("resize", requestParallaxUpdate);

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", requestParallaxUpdate);
  } else if (typeof reducedMotionQuery.addListener === "function") {
    reducedMotionQuery.addListener(requestParallaxUpdate);
  }
}

const animatedSections = document.querySelectorAll(".fade-in-section");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries, sectionObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          sectionObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2, rootMargin: "0px 0px -8% 0px" }
  );

  animatedSections.forEach((section) => observer.observe(section));
} else {
  animatedSections.forEach((section) => section.classList.add("is-visible"));
}

const revealGroups = [
  { selector: ".map-legend .legend-chip", direction: "reveal-soft", startDelay: 120, step: 60 },
  { selector: ".coverage-card", direction: "reveal-right", startDelay: 80, step: 70 },
  { selector: ".service-benefit", direction: "reveal-soft", startDelay: 40, step: 70 },
  { selector: "#serviced .service-card", direction: "reveal-soft", startDelay: 80, step: 70 },
  { selector: "#reviews .review-card", direction: "reveal-soft", startDelay: 80, step: 70 },
  { selector: "#book .book-panel", direction: "reveal-left", startDelay: 40, step: 0 },
];

const revealItems = [];

revealGroups.forEach((group) => {
  const nodes = document.querySelectorAll(group.selector);

  nodes.forEach((node, index) => {
    if (!(node instanceof HTMLElement)) return;

    node.classList.add("content-reveal");
    if (group.direction) {
      node.classList.add(group.direction);
    }

    const delay = (group.startDelay ?? 0) + index * (group.step ?? 0);
    node.style.setProperty("--reveal-delay", `${delay}ms`);
    revealItems.push(node);
  });
});

if (revealItems.length) {
  if (reducedMotionQuery.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -10% 0px" }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }
}

const hashLinks = document.querySelectorAll('a[href^="#"]');

hashLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetSelector = link.getAttribute("href");
    if (!targetSelector || targetSelector === "#") {
      event.preventDefault();
      return;
    }

    const target = document.querySelector(targetSelector);
    if (!target) return;

    event.preventDefault();

    const offset = siteHeader instanceof HTMLElement ? siteHeader.offsetHeight + 10 : 0;
    const targetTop = target.getBoundingClientRect().top + window.scrollY - offset;

    window.scrollTo({ top: targetTop, behavior: "smooth" });
    window.history.replaceState(null, "", targetSelector);
  });
});

const quoteForm = document.getElementById("quote-form");
const formFeedback = document.getElementById("form-feedback");

if (quoteForm instanceof HTMLFormElement && formFeedback instanceof HTMLElement) {
  const fieldNames = ["name", "phone", "problem"];

  quoteForm.addEventListener("submit", (event) => {
    event.preventDefault();

    let hasErrors = false;

    fieldNames.forEach((fieldName) => {
      const control = quoteForm.elements.namedItem(fieldName);
      if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)) {
        return;
      }

      control.classList.remove("form-invalid");

      if (!control.value.trim()) {
        hasErrors = true;
        control.classList.add("form-invalid");
      }
    });

    if (hasErrors) {
      formFeedback.textContent = "Please add your name, phone, and vehicle details first.";
      formFeedback.classList.remove("text-emerald-400");
      formFeedback.classList.add("text-orange-400");
      return;
    }

    const nameControl = quoteForm.elements.namedItem("name");
    const firstName =
      nameControl instanceof HTMLInputElement
        ? nameControl.value.trim().split(/\s+/)[0] || "mate"
        : "mate";

    formFeedback.textContent = `Thanks ${firstName} - quote request received. For urgent breakdowns, call 0421 78 2963 now.`;
    formFeedback.classList.remove("text-orange-400");
    formFeedback.classList.add("text-emerald-400");
    quoteForm.reset();
  });

  fieldNames.forEach((fieldName) => {
    const control = quoteForm.elements.namedItem(fieldName);
    if (!(control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement)) {
      return;
    }

    control.addEventListener("input", () => {
      if (control.value.trim()) {
        control.classList.remove("form-invalid");
      }

      if (formFeedback.classList.contains("text-orange-400")) {
        formFeedback.textContent = "";
      }
    });
  });
}
