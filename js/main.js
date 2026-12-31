/* Ridgeline Roofing: page behaviour. GSAP ScrollTrigger drives the process timeline only. */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animate = !reduceMotion && "IntersectionObserver" in window;

  /* Format checks only. They do not confirm that a number or address exists. */
  const UK_PHONE = /^(?:\+44|0044|0)0?(?:[1235789]\d{8,9})$/;
  const UK_POSTCODE = /^(?:GIR0AA|(?:[A-PR-UWYZ](?:\d{1,2}|[A-HK-Y]\d(?:\d|[ABEHMNPRV-Y])?|\d[A-HJKPSTUW]))\d[ABD-HJLNP-UW-Z]{2})$/i;
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* message: "" marks a field valid, text marks it invalid, null clears it. Returns validity. */
  function setFieldState(input, errorElement, message) {
    const invalid = Boolean(message);
    if (message === null) input.removeAttribute("aria-invalid");
    else input.setAttribute("aria-invalid", String(invalid));
    input.classList.toggle("is-valid", message === "");
    if (errorElement) {
      errorElement.textContent = message || "";
      errorElement.hidden = !invalid;
    }
    return !invalid;
  }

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
  function countUp(element, target, duration = 1000) {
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
    onceVisible($("#compare-card"), { threshold: 0.25 }, () => setTimeout(() =>
      counters.forEach((counter) => countUp(counter, Number(counter.dataset.count))), 250));

    const checkins = $$(".checkin");
    const fill = $("#progress-fill");
    const percent = $("[data-progress-count]");
    if (fill && percent) {
      [...checkins, fill].forEach((element) => element.classList.add("is-pending"));
      percent.textContent = "0";
      onceVisible($("#tracker-card"), { threshold: 0.5 }, () => {
        fill.classList.remove("is-pending");
        checkins.forEach((step, index) => setTimeout(() => step.classList.remove("is-pending"), index * 150));
        setTimeout(() => countUp(percent, Number(percent.dataset.progressCount)), 300);
      });
    }

    /* Content below the fold fades up as it arrives, and neighbours follow one
       another. Focus reveals it early for keyboard users. */
    const show = (element, delay = 0) => {
      if (element.style.opacity !== "0") return;
      element.style.opacity = "";
      element.animate(
        [{ opacity: 0, transform: "translateY(28px)" }, { opacity: 1, transform: "none" }],
        { duration: 700, delay, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
      );
    };
    const reveal = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach((entry, index) => {
        show(entry.target, index * 110);
        reveal.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8%" });
    $$("[data-reveal], .section__head, .service, .card, .site-footer__grid > *")
      .filter((element) => element.getBoundingClientRect().top >= innerHeight)
      .forEach((element) => {
        element.style.animation = "none";
        element.style.opacity = "0";
        element.addEventListener("focusin", () => show(element));
        reveal.observe(element);
      });
  }

  /* Process timeline: progress follows the scroll position in both directions.
     Without GSAP, or with reduced motion, the finished orange state stays. */
  const steps = $("#steps");
  if (steps && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    const items = $$(".step", steps);
    const fills = $$(".step__fill", steps);
    const build = (axis, start, end) => {
      const mark = (progress) => items.forEach((item, index) =>
        item.classList.toggle("is-active", progress > 0 && progress >= index / fills.length - 0.005));
      steps.classList.add("is-scrubbed");
      mark(0);
      const timeline = gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: { trigger: steps, start, end, scrub: 0.5 },
        onUpdate: () => mark(timeline.progress()),
      });
      fills.forEach((fill) => timeline.fromTo(fill, { [axis]: 0 }, { [axis]: 1 }));
      return () => {
        steps.classList.remove("is-scrubbed");
        items.forEach((item) => item.classList.remove("is-active"));
      };
    };
    const media = gsap.matchMedia();
    media.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => build("scaleX", "top 78%", "top 28%"));
    media.add("(max-width: 767.98px) and (prefers-reduced-motion: no-preference)", () => build("scaleY", "top 70%", "bottom 65%"));
  }

  /* FAQs: animate the native <details> height ----------------------------- */
  if (!reduceMotion && Element.prototype.animate) {
    $$(".faq").forEach((faq) => {
      const body = $(".faq__body", faq);
      let motion = null;
      $("summary", faq).addEventListener("click", (event) => {
        event.preventDefault();
        const opening = !faq.open || faq.classList.contains("is-closing");
        const from = faq.open ? body.offsetHeight : 0;
        motion?.cancel();
        faq.open = true;
        faq.classList.toggle("is-closing", !opening);
        motion = body.animate(
          { height: [`${from}px`, `${opening ? body.scrollHeight : 0}px`], opacity: [from ? 1 : 0, opening ? 1 : 0] },
          { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
        motion.onfinish = () => {
          if (!opening) faq.open = false;
          faq.classList.remove("is-closing");
        };
      });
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
    addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || menu.hidden) return;
      setMenu(false);
      toggle.focus();
    });
  }

  /* Booking popup --------------------------------------------------------- */
  const modal = $("#booking");
  const form = $("#booking-form");
  if (modal && form) {
    const formView = $("#booking-form-view");
    const success = $("#booking-success");
    const showSuccess = (done) => { formView.hidden = done; success.hidden = !done; };
    let opener = null;

    const open = (trigger) => {
      opener = trigger;
      showSuccess(false);
      modal.showModal();
      document.documentElement.classList.add("is-locked");
      $("#booking-title").focus();
    };

    /* "close" fires for the buttons, the backdrop and the Escape key alike. */
    modal.addEventListener("close", () => {
      document.documentElement.classList.remove("is-locked");
      resetForm();
      opener?.focus({ preventScroll: true });
    });
    $$("[data-close-modal]").forEach((button) => button.addEventListener("click", () => modal.close()));
    modal.addEventListener("click", (event) => { if (event.target === modal) modal.close(); });

    /* Openers are links, so the popup still opens if this script never runs. */
    $$("[data-open-modal]").forEach((link) => {
      link.setAttribute("role", "button");
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", (event) => { event.preventDefault(); open(link); });
      link.addEventListener("keydown", (event) => {
        if (event.key === " ") { event.preventDefault(); open(link); }
      });
    });
    if (location.hash === "#booking") {
      history.replaceState(null, "", location.pathname);
      open(null);
    }

    /* Keep Tab inside the popup rather than letting it reach the browser toolbar. */
    modal.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const stops = $$("button:not(:disabled), input, select, a[href]", modal).filter((item) => item.offsetParent);
      const first = stops[0];
      const last = stops[stops.length - 1];
      if (event.shiftKey && (document.activeElement === first || !stops.includes(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    /* Demonstration validation. Entries are checked here in the browser only. */
    const status = $("#booking-status");
    const rules = {
      "lead-name": (value) => {
        if (!value) return "Enter a name, or use the sample details.";
        return value.length < 2 ? "Enter at least 2 characters." : "";
      },
      "lead-phone": (value) => {
        if (!value) return "Enter a UK phone number.";
        return UK_PHONE.test(value.replace(/[\s().-]/g, "")) ? "" : "Enter a UK number, such as 01632 960123.";
      },
      "lead-postcode": (value) => {
        if (!value) return "Enter a postcode.";
        return UK_POSTCODE.test(value.replace(/\s/g, "")) ? "" : "Enter a full UK postcode, such as AA1 1AA.";
      },
    };
    const inputs = Object.keys(rules).map((id) => $(`#${id}`));
    const check = (input) => setFieldState(input, $(`#${input.id}-error`), rules[input.id](input.value.trim()));
    const resetForm = () => {
      form.reset();
      status.textContent = "";
      inputs.forEach((input) => setFieldState(input, $(`#${input.id}-error`), null));
    };

    /* Check a field when the visitor leaves it, then keep the message up to date. */
    inputs.forEach((input) => {
      input.addEventListener("blur", () => { if (input.value.trim()) check(input); });
      input.addEventListener("input", () => { if (input.getAttribute("aria-invalid") === "true") check(input); });
    });

    $("#fill-sample").addEventListener("click", () => {
      const sample = { "lead-name": "Sample Homeowner", "lead-phone": "01632 960123", "lead-postcode": "AA1 1AA" };
      inputs.forEach((input) => { input.value = sample[input.id]; check(input); });
      status.textContent = "Sample details added.";
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const invalid = inputs.filter((input) => !check(input));
      if (invalid.length) {
        status.textContent = `${invalid.length} ${invalid.length === 1 ? "field needs" : "fields need"} attention.`;
        invalid[0].focus();
        return;
      }
      resetForm();
      showSuccess(true);
      $("#booking-success-title").focus();
    });
  }

  /* Newsletter demonstration ---------------------------------------------- */
  const newsletter = $("#newsletter-form");
  if (newsletter) {
    const email = $("#newsletter-email");
    const message = $("#newsletter-status");
    newsletter.addEventListener("submit", (event) => {
      event.preventDefault();
      const valid = EMAIL.test(email.value.trim());
      setFieldState(email, null, valid ? null : "invalid");
      message.className = valid ? "is-success" : "is-error";
      message.textContent = valid
        ? "Demo complete. No email was sent and nothing was stored."
        : "Enter an email address in the format name@example.com.";
      if (valid) newsletter.reset();
      else email.focus();
    });
  }

  /* Submit buttons start disabled, so nothing can be sent without this script. */
  $$("[data-needs-js]").forEach((button) => { button.disabled = false; });
})();
