// ============================
// Intro video sequence + UI unlock
// ============================
class HeroVideoSequence {
  constructor() {
    this.hero = document.querySelector(".hero");
    this.videoMain = document.querySelector("#heroVideoMain");
    this.videoBeat = document.querySelector("#heroVideoHeartbeat");

    this.onMainEnded = this.onMainEnded.bind(this);
    this.init();
  }

  init() {
    if (!this.hero || !this.videoMain || !this.videoBeat) return;

    // Ensure no controls + autoplay behavior
    this.videoMain.controls = false;
    this.videoMain.loop = false;
    this.videoMain.muted = true;
    this.videoMain.playsInline = true;

    this.videoBeat.controls = false;
    this.videoBeat.loop = true;
    this.videoBeat.muted = true;
    this.videoBeat.playsInline = true;

    // Beat starts paused
    this.videoBeat.pause();
    this.videoBeat.currentTime = 0;

    // If autoplay gets blocked, user must interact; but muted autoplay should work.
    this.videoMain.play().catch(() => {});

    this.videoMain.addEventListener("ended", this.onMainEnded);
  }

  async onMainEnded() {
    // Fade-out outro for main video
    this.hero.classList.add("main-fade-out");

    // Start beat while fading (it is behind main)
    try {
      this.videoBeat.currentTime = 0;
      await this.videoBeat.play();
    } catch (_) {}

    // Unlock UI after fade duration (must match CSS .8s)
    setTimeout(() => {
      document.body.classList.remove("intro-mode");
      document.body.classList.add("intro-ended");
    }, 800);
  }
}

// ============================
// Smooth Scroll (Learn more + indicator)
// ============================
class SmoothScroll {
  constructor() {
    this.init();
  }

  init() {
    const button = document.querySelector(".scroll-to-content");
    const indicator = document.querySelector(".scroll-indicator");

    [button, indicator].forEach((el) => {
      if (!el) return;
      el.addEventListener("click", (e) => {
        e.preventDefault();
        // Default target: about section if exists, else next section
        const target = document.querySelector("#about") ? "#about" : "#bpm-intro";
        this.scrollTo(target);
      });
    });

    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const href = a.getAttribute("href");
        if (!href || href === "#") return;
        const targetEl = document.querySelector(href);
        if (!targetEl) return;
        e.preventDefault();
        this.scrollTo(href);
      });
    });
  }

  scrollTo(hash) {
    const el = document.querySelector(hash);
    if (!el) return;

    const header = document.querySelector(".main-header");
    const headerOffset = header ? header.offsetHeight : 0;
    const top = el.getBoundingClientRect().top + window.scrollY - headerOffset - 8;

    window.scrollTo({ top, behavior: "smooth" });
  }
}

// ============================
// ScrollSpy (active nav link)
// ============================
class ScrollSpy {
  constructor() {
    this.header = document.querySelector(".main-header");
    this.links = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    this.sections = this.links
      .map((a) => document.querySelector(a.getAttribute("href")))
      .filter(Boolean);

    this.onScroll = this.onScroll.bind(this);
    this.onResize = this.onResize.bind(this);

    this.headerOffset = 0;
    this.init();
  }

  init() {
    if (!this.links.length || !this.sections.length) return;

    this.updateHeaderOffset();
    window.addEventListener("scroll", this.onScroll, { passive: true });
    window.addEventListener("resize", this.onResize);

    this.onScroll();
  }

  onResize() {
    this.updateHeaderOffset();
    this.onScroll();
  }

  updateHeaderOffset() {
    this.headerOffset = this.header ? this.header.offsetHeight : 0;
  }

  onScroll() {
    const y = window.scrollY + this.headerOffset + 12;

    let current = this.sections[0];
    for (const section of this.sections) {
      if (section.offsetTop <= y) current = section;
    }

    this.setActive(`#${current.id}`);
  }

  setActive(hash) {
    this.links.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === hash);
    });
  }
}

// ============================
// Transparent header on hero
// ============================
class HeaderController {
  constructor() {
    this.header = document.querySelector(".main-header");
    this.hero = document.querySelector("#home");
    this.init();
  }

  init() {
    if (!this.header || !this.hero) return;
    this.header.classList.add("transparent");

    window.addEventListener("scroll", () => {
      const heroHeight = this.hero.offsetHeight;
      if (window.scrollY > heroHeight - 100) this.header.classList.remove("transparent");
      else this.header.classList.add("transparent");
    }, { passive: true });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new HeaderController();
  new HeroVideoSequence();
  new SmoothScroll();
  new ScrollSpy();
});