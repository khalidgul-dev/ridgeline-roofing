/* Ridgeline Roofing: page behaviour. No dependencies. */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animate = !reduceMotion && "IntersectionObserver" in window;

  /* Runs a callback once, the first time an element is on screen. */
  function onceVisible(element, options, callback) {
    if (!element) return;
    new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      callback();
    }, options).observe(element);
  }

  /* Counts from 0 to target with an ease-out curve. */
  function countUp(element, target, duration = 500) {
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      element.textContent = Math.round(target * (1 - (1 - progress) ** 3)).toLocaleString("en-GB");
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* Scroll progress ------------------------------------------------------ */
  const bar = $("#scroll-progress");
  if (bar && !reduceMotion) {
    let queued = false;
    const update = () => {
      const { scrollHeight, clientHeight } = document.documentElement;
      const range = scrollHeight - clientHeight;
      bar.style.transform = `scaleX(${range > 0 ? Math.min(Math.max(scrollY / range, 0), 1) : 0})`;
      queued = false;
    };
    addEventListener("scroll", () => {
      if (!queued) requestAnimationFrame(update);
      queued = true;
    }, { passive: true });
    update();
  }

  /* Scroll-triggered details --------------------------------------------- */
  if (animate) {
    const counters = $$("[data-count]");
    counters.forEach((counter) => { counter.textContent = "0"; });
    onceVisible($("#compare-card"), { threshold: 0.25 }, () =>
      counters.forEach((counter) => countUp(counter, Number(counter.dataset.count))));

    const steps = $$(".checkin");
    const fill = $("#progress-fill");
    const percent = $("[data-progress-count]");
    if (fill && percent) {
      [...steps, fill].forEach((element) => element.classList.add("is-pending"));
      percent.textContent = "0";
      onceVisible($("#tracker-card"), { threshold: 0.5 }, () => {
        fill.classList.remove("is-pending");
        steps.forEach((step, index) => setTimeout(() => step.classList.remove("is-pending"), index * 150));
        setTimeout(() => countUp(percent, Number(percent.dataset.progressCount)), 300);
      });
    }

    /* Sections below the fold fade up. Focus reveals them early for keyboard users. */
    const show = (element, delay = 0) => {
      if (element.style.opacity !== "0") return;
      element.style.opacity = "";
      element.animate(
        [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "none" }],
        { duration: 450, delay, easing: "ease-out", fill: "backwards" },
      );
    };
    const reveal = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry, index) => {
        show(entry.target, index * 100);
        reveal.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -40px" });
    $$("[data-reveal], .service, .card, .site-footer__grid > *")
      .filter((element) => element.getBoundingClientRect().top >= innerHeight)
      .forEach((element) => {
        element.style.opacity = "0";
        element.addEventListener("focusin", () => show(element));
        reveal.observe(element);
      });
  }

  /* Primary buttons lean towards the pointer ------------------------------ */
  if (!reduceMotion && matchMedia("(pointer: fine)").matches) {
    $$(".btn--primary").forEach((button) => {
      let box;
      button.addEventListener("pointerenter", () => { box = button.getBoundingClientRect(); });
      button.addEventListener("pointermove", (event) => {
        if (box) button.style.setProperty("--mx", `${((event.clientX - box.left) / box.width - 0.5) * 6}px`);
      });
      button.addEventListener("pointerleave", () => button.style.removeProperty("--mx"));
    });
  }

  /* Mobile menu ---------------------------------------------------------- */
  const toggle = $("#menu-toggle");
  const menu = $("#mobile-menu");
  if (toggle && menu) {
    const setMenu = (open) => {
      menu.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", () => setMenu(menu.hidden));
    menu.addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });
  }

  /* Booking popup --------------------------------------------------------- */
  const modal = $("#booking");
  const form = $("#booking-form");
  if (modal && form) {
    const formView = $("#booking-form-view");
    const success = $("#booking-success");
    const showSuccess = (done) => { formView.hidden = done; success.hidden = !done; };
    const close = () => { modal.hidden = true; };

    $$("[data-open-modal]").forEach((opener) => opener.addEventListener("click", () => {
      showSuccess(false);
      modal.hidden = false;
    }));
    $$("[data-close-modal]").forEach((closer) => closer.addEventListener("click", close));
    modal.addEventListener("click", (event) => { if (event.target === modal) close(); });
    addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      $("#booking-message").textContent = `Thanks, ${$("#lead-name").value.trim()}! We received your request for "${$("#lead-issue").value}". A Ridgeline Roofing specialist will call you within 15 minutes to confirm your free inspection slot.`;
      showSuccess(true);
      form.reset();
    });
  }

  /* Newsletter ------------------------------------------------------------ */
  const newsletter = $("#newsletter-form");
  if (newsletter) {
    newsletter.addEventListener("submit", (event) => {
      event.preventDefault();
      const status = $("#newsletter-status");
      status.textContent = "Sent! Check your inbox for the pre-storm roof checklist.";
      status.classList.add("is-success");
      newsletter.reset();
    });
  }
})();
