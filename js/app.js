/* =========================================================
   ECOPAW — APP.JS
   Navbar state, counters, parallax, filters, FAQ, forms,
   carousel indicators, back-to-top. Vanilla JS, no deps
   beyond AOS + Bootstrap bundle (loaded in index.html).
   ========================================================= */

(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------------------------------------
     1. Page loader — fade out once everything is ready
  --------------------------------------------------------- */
  window.addEventListener("load", () => {
    const loader = document.querySelector(".page-loader");
    if (loader) {
      setTimeout(() => loader.classList.add("is-done"), 250);
    }
  });

  /* ---------------------------------------------------------
     2. AOS init (scroll fade-up reveals)
  --------------------------------------------------------- */
  if (window.AOS) {
    AOS.init({
      duration: 700,
      easing: "ease-out-cubic",
      once: true,
      offset: 60,
      disable: reduceMotion,
    });
  }

  /* ---------------------------------------------------------
     3. Floating navbar — blur/opacity on scroll + active link
  --------------------------------------------------------- */
  const navWrap = document.querySelector(".nav-wrap");
  const navLinks = document.querySelectorAll(".nav-links a, .mobile-nav a");
  const sections = document.querySelectorAll("main section[id]");

  const onScroll = () => {
    if (!navWrap) return;
    navWrap.classList.toggle("is-scrolled", window.scrollY > 40);

    const backToTop = document.querySelector(".back-to-top");
    if (backToTop) backToTop.classList.toggle("show", window.scrollY > 600);
  };
  document.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              link.classList.toggle(
                "active",
                link.getAttribute("href") === `#${entry.target.id}`
              );
            });
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => navObserver.observe(s));
  }

  /* ---------------------------------------------------------
     4. Mobile nav toggle
  --------------------------------------------------------- */
  const navToggle = document.querySelector(".nav-toggle");
  const mobileNav = document.querySelector(".mobile-nav");
  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", () => {
      mobileNav.classList.toggle("open");
      const icon = navToggle.querySelector("i");
      const isOpen = mobileNav.classList.contains("open");
      icon.className = isOpen ? "fa-solid fa-xmark" : "fa-solid fa-bars";
    });
    mobileNav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        mobileNav.classList.remove("open");
        navToggle.querySelector("i").className = "fa-solid fa-bars";
      })
    );
  }

  /* ---------------------------------------------------------
     5. Smooth scroll with fixed-nav offset
  --------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = 96;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* ---------------------------------------------------------
     6. Counter animation for stats
  --------------------------------------------------------- */
  const counters = document.querySelectorAll(".stat-num[data-count]");
  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0;
    const duration = 1600;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent = `${prefix}${value.toFixed(decimals)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
      else el.classList.add("in-view");
    };
    requestAnimationFrame(tick);
  };

  if (counters.length) {
    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  /* ---------------------------------------------------------
     7. Mouse parallax on hero illustration
  --------------------------------------------------------- */
  const heroVisual = document.querySelector(".hero-visual");
  if (heroVisual && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    let frame = null;
    document.querySelector(".hero").addEventListener("mousemove", (e) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const rect = heroVisual.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = (e.clientX - cx) / rect.width;
        const dy = (e.clientY - cy) / rect.height;
        heroVisual.style.transform = `translate(${dx * 16}px, ${dy * 16}px)`;
        frame = null;
      });
    });
    document.querySelector(".hero").addEventListener("mouseleave", () => {
      heroVisual.style.transform = "translate(0,0)";
    });
  }

  /* ---------------------------------------------------------
     8. Featured pets — category filter
  --------------------------------------------------------- */
  const filterButtons = document.querySelectorAll(".pet-filters [data-filter]");
  const petCards = document.querySelectorAll(".pet-card");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      petCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  /* ---------------------------------------------------------
     9. Pet favorite (heart) toggle — local UI state only
  --------------------------------------------------------- */
  document.querySelectorAll(".pet-fav").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.toggle("liked");
      const icon = btn.querySelector("i");
      icon.classList.toggle("fa-regular");
      icon.classList.toggle("fa-solid");
    });
  });

  /* ---------------------------------------------------------
     10. FAQ accordion (custom, single-open)
  --------------------------------------------------------- */
  document.querySelectorAll(".faq-item").forEach((item) => {
    const q = item.querySelector(".faq-q");
    const a = item.querySelector(".faq-a");
    q.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach((openItem) => {
        if (openItem !== item) {
          openItem.classList.remove("open");
          openItem.querySelector(".faq-a").style.maxHeight = null;
        }
      });
      item.classList.toggle("open", !isOpen);
      a.style.maxHeight = !isOpen ? `${a.scrollHeight}px` : null;
    });
  });

  /* ---------------------------------------------------------
     11. Testimonial carousel — custom indicator sync
  --------------------------------------------------------- */
  const tCarousel = document.querySelector("#testimonialCarousel");
  if (tCarousel && window.bootstrap) {
    const dots = document.querySelectorAll(".carousel-indicators-custom button");
    tCarousel.addEventListener("slide.bs.carousel", (e) => {
      dots.forEach((d) => d.classList.remove("active"));
      if (dots[e.to]) dots[e.to].classList.add("active");
    });
    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        bootstrap.Carousel.getInstance(tCarousel).to(parseInt(dot.dataset.slide, 10));
      });
    });
  }

  /* ---------------------------------------------------------
     12. Contact form — front-end validation + fake submit
  --------------------------------------------------------- */
  const form = document.querySelector("#contactForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const status = form.querySelector(".form-status");
      const required = form.querySelectorAll("[required]");
      let valid = true;

      required.forEach((field) => {
        field.classList.remove("error-border");
        if (!field.value.trim()) {
          valid = false;
          field.classList.add("error-border");
        }
      });

      if (!valid) {
        status.textContent = "Please fill in all required fields before sending.";
        status.className = "form-status error";
        return;
      }

      const btn = form.querySelector("button[type='submit']");
      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending…';
      status.textContent = "";
      status.className = "form-status";

      setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = originalText;
        status.textContent = "Message sent — we typically reply within one business day.";
        status.className = "form-status success";
        form.reset();
      }, 1200);
    });
  }

  /* ---------------------------------------------------------
     13. Newsletter form — fake subscribe confirmation
  --------------------------------------------------------- */
  const newsletter = document.querySelector("#newsletterForm");
  if (newsletter) {
    newsletter.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = newsletter.querySelector("input");
      const btn = newsletter.querySelector("button");
      if (!input.value.trim()) return;
      btn.innerHTML = '<i class="fa-solid fa-check"></i>';
      input.value = "";
      setTimeout(() => {
        btn.innerHTML = '<i class="fa-solid fa-arrow-right"></i>';
      }, 2200);
    });
  }

  /* ---------------------------------------------------------
     14. Back-to-top click
  --------------------------------------------------------- */
  const backToTop = document.querySelector(".back-to-top");
  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }
})();
