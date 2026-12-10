"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import HeroScene from "./HeroScene";
import ParticleField from "./ParticleField";

const navItems = [
  { label: "Work", href: "#work" },
  { label: "Collaboration", href: "#collaboration" },
  { label: "Projects", href: "#projects" },
  { label: "Background", href: "#background" },
  { label: "Toolkit", href: "#toolkit" },
  { label: "Contact", href: "#contact" },
];

const skillAreas = [
  {
    id: "software",
    index: "01",
    name: "Software development",
    short: "Building the application",
    detail: "Java, object-oriented programming, JavaFX, collections, file handling and Java Streams. Applied in desktop learning projects with a clear separation between interface, services and data access.",
    proof: "Restaurant Delivery System · Car Rental System",
  },
  {
    id: "quality",
    index: "02",
    name: "Software quality",
    short: "Checking how it behaves",
    detail: "Workflow behaviour validation, regression checks, failure and retry paths, cancellation scenarios, worker-loss behaviour and release-readiness verification.",
    proof: "Ordanis contribution",
  },
  {
    id: "networking",
    index: "03",
    name: "Networking",
    short: "Understanding connected systems",
    detail: "TCP/IP, the OSI model, Ethernet, IP addressing, switching and routing fundamentals, supported by Cisco Networking Academy coursework.",
    proof: "CCNAv7 · Introduction to Networks",
  },
  {
    id: "foundations",
    index: "04",
    name: "Computer science",
    short: "The underlying foundations",
    detail: "Data structures and algorithms, C++, functional programming with SML, databases and computer architecture. Heap Sort is currently in progress.",
    proof: "University coursework and ongoing practice",
  },
  {
    id: "tools",
    index: "05",
    name: "Tools & workflow",
    short: "Turning ideas into working code",
    detail: "Git and Maven, alongside structured project organisation, source control and iterative development workflows.",
    proof: "Used across Java and portfolio projects",
  },
  {
    id: "languages",
    index: "06",
    name: "Languages",
    short: "Communicating across contexts",
    detail: "Urdu and English, with beginner-level Italian.",
    proof: "Personal and academic communication",
  },
];

function subscribeToTheme(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function getThemeSnapshot(): "light" | "dark" {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerThemeSnapshot(): "light" | "dark" {
  return "light";
}

export default function Portfolio() {
  const theme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);
  const [menuOpen, setMenuOpen] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const [activeSection, setActiveSection] = useState("work");
  const [activeSkill, setActiveSkill] = useState("software");
  const selectedSkill = skillAreas.find((skill) => skill.id === activeSkill) ?? skillAreas[0];
  const [showIntro, setShowIntro] = useState(true);
  const [introExiting, setIntroExiting] = useState(false);
  const [typedName, setTypedName] = useState("");
  const introName = "Mian Shehryar Hassan";

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem("msh-portfolio-entered") === "yes") {
        setShowIntro(false);
      }
    } catch {
      // The intro remains available when session storage is unavailable.
    }
  }, []);

  useEffect(() => {
    if (!showIntro) return;

    let index = 0;
    let typingTimer: number | undefined;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startTimer = window.setTimeout(() => {
      if (reducedMotion) {
        setTypedName(introName);
        return;
      }

      typingTimer = window.setInterval(() => {
        index += 1;
        setTypedName(introName.slice(0, index));
        if (index >= introName.length && typingTimer !== undefined) {
          window.clearInterval(typingTimer);
        }
      }, 125);
    }, reducedMotion ? 0 : 420);

    return () => {
      window.clearTimeout(startTimer);
      if (typingTimer !== undefined) window.clearInterval(typingTimer);
    };
  }, [showIntro, introName]);

  useEffect(() => {
    if (!showIntro) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showIntro]);


  useEffect(() => {
    const sections = navItems
      .map((item) => document.querySelector<HTMLElement>(item.href))
      .filter((section): section is HTMLElement => section !== null);

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: "-28% 0px -38% 0px", threshold: [0, 0.12, 0.25, 0.4, 0.6] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let lastY = window.scrollY;
    let downTravel = 0;
    let upTravel = 0;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastY;

      if (currentY <= 24 || menuOpen) {
        setNavVisible(true);
        downTravel = 0;
        upTravel = 0;
      } else if (delta > 0) {
        downTravel += delta;
        upTravel = 0;
        if (downTravel >= 14) setNavVisible(false);
      } else if (delta < 0) {
        upTravel += Math.abs(delta);
        downTravel = 0;
        if (upTravel >= 9) setNavVisible(true);
      }

      lastY = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [menuOpen]);

  useEffect(() => {
    const chapters = Array.from(document.querySelectorAll<HTMLElement>(".chapter-section"));
    if (!("IntersectionObserver" in window)) {
      chapters.forEach((chapter) => chapter.classList.add("is-inview"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-inview", entry.isIntersecting);
        });
      },
      { rootMargin: "-8% 0px -8% 0px", threshold: 0.01 },
    );

    chapters.forEach((chapter) => observer.observe(chapter));
    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem("shehryar-theme", next);
    } catch {
      // Theme still changes for this session when storage is unavailable.
    }
  };


  const enterPortfolio = () => {
    if (typedName !== introName || introExiting) return;

    // A small synthesized confirmation tone; it only plays after the visitor clicks.
    try {
      const audio = new window.AudioContext();
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const now = audio.currentTime;

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(740, now);
      oscillator.frequency.exponentialRampToValueAtTime(520, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.028, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.onended = () => { void audio.close(); };
      oscillator.start(now);
      oscillator.stop(now + 0.21);
    } catch {
      // Audio is optional; the visual transition still works if unavailable.
    }

    try {
      window.sessionStorage.setItem("msh-portfolio-entered", "yes");
    } catch {
      // The portfolio still opens if session storage is unavailable.
    }

    setIntroExiting(true);
    window.setTimeout(() => {
      setShowIntro(false);
      window.setTimeout(() => setIntroExiting(false), 760);
    }, 520);
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <main id="top" className={`portfolio-shell${showIntro ? " has-intro" : ""}${introExiting ? " intro-revealing" : ""}`}>
      <ParticleField />

      {showIntro && (
        <section
          className={`intro-screen${introExiting ? " is-exiting" : ""}`}
          aria-label="Portfolio introduction"
          aria-busy={!introExiting}
        >
          <div className="intro-layout">
            <div className="intro-content">
              <div className="intro-monogram" aria-label="MSH">MSH<span>.</span></div>
              <p className="intro-overline">A PERSONAL PORTFOLIO</p>
              <h1 className="intro-name" aria-live="polite">
                {typedName}
                <span className="intro-caret" aria-hidden="true" />
              </h1>
              <p className="intro-subtitle">Computer Science student at the University of Trento.</p>
              <div className="intro-progress" aria-hidden="true">
                <span className={typedName === introName ? "is-complete" : ""} />
              </div>
              <button
                className="intro-enter"
                type="button"
                onClick={enterPortfolio}
                disabled={typedName !== introName || introExiting}
              >
                <span>ENTER</span>
                <span className="intro-enter-arrow" aria-hidden="true">↗</span>
              </button>
            </div>
            <div className="intro-portrait" aria-hidden="true">
              <img
                src="/assets/shehryar-portrait.png"
                alt=""
                width={480}
                height={560}
                fetchPriority="high"
              />
              <span className="intro-portrait-index">MSH / 01</span>
            </div>
          </div>
        </section>
      )}


      <header
        className={`topbar${!navVisible && !menuOpen ? " topbar-hidden" : ""}${menuOpen ? " is-menu-open" : ""}`}
        onFocusCapture={() => setNavVisible(true)}
      >
        <a className="brand" href="#top" aria-label="Mian Shehryar Hassan, back to top" onClick={closeMenu}>
          <span>MSH</span><i aria-hidden="true">.</i>
        </a>
        <nav id="main-navigation" className={menuOpen ? "navigation is-open" : "navigation"} aria-label="Main navigation">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} onClick={closeMenu}
              className={activeSection === item.href.slice(1) ? "is-active" : undefined}
              aria-current={activeSection === item.href.slice(1) ? "location" : undefined}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="topbar-actions">
          <button className="mode-button" type="button" onClick={toggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}>
            <span className="mode-icon" aria-hidden="true">{theme === "light" ? "◐" : "☼"}</span>
            {theme === "light" ? "Dark" : "Light"}
          </button>
          <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="main-navigation"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((open) => !open)}>
            <span>{menuOpen ? "Close" : "Menu"}</span><span className="menu-lines" aria-hidden="true" />
          </button>
        </div>
      </header>

      <aside className="section-rail" aria-label="Page sections">
        <span className="section-rail-track" aria-hidden="true" />
        <span className="section-rail-indicator" aria-hidden="true"
          style={{ top: `${Math.max(0, navItems.findIndex((item) => item.href === `#${activeSection}`)) / (navItems.length - 1) * 100}%` }} />
        <nav>
          {navItems.map((item, index) => (
            <a key={item.href} href={item.href}
              className={activeSection === item.href.slice(1) ? "is-active" : undefined}
              aria-label={`Go to ${item.label}`}
              aria-current={activeSection === item.href.slice(1) ? "location" : undefined}>
              <span className="section-rail-number">0{index + 1}</span>
              <span className="section-rail-label">{item.label}</span>
            </a>
          ))}
        </nav>
      </aside>

      <section className="hero-obsidian" aria-labelledby="hero-title">
        <div className="hero-ambient-grid" aria-hidden="true" />
        <div className="hero-obsidian-inner">
          <div className="hero-obsidian-copy">
            <p className="obsidian-kicker"><span className="status-pulse" /> COMPUTER SCIENCE <i>/</i> SOFTWARE <i>/</i> SYSTEMS</p>
            <h1 id="hero-title">Mian Shehryar <em>Hassan.</em></h1>
            <p className="obsidian-lede">I build software with structure, curiosity and intent.</p>
            <p className="obsidian-support">Computer Science student at the University of Trento, exploring software development, dependable systems and the details that make digital experiences work.</p>
            <div className="obsidian-actions">
              <a className="obsidian-button obsidian-button-primary" href="#work">Explore selected work <span aria-hidden="true">↗</span></a>
              <a className="obsidian-button obsidian-button-quiet" href="/Mian_Shehryar_Hassan_CV.pdf" download>Download CV <span aria-hidden="true">↓</span></a>
            </div>
            <div className="obsidian-meta">
              <div><span>BASED IN</span><strong>Trento, Italy</strong></div>
              <div><span>FOCUS</span><strong>Software & systems</strong></div>
              <div><span>STUDY</span><strong>BSc Computer Science</strong></div>
            </div>
          </div>

          <div className="hero-obsidian-visual">
            <div className="hero-portrait-orbit" aria-hidden="true">
              <span className="orbit-line orbit-line-one" />
              <span className="orbit-line orbit-line-two" />
              <span className="orbit-node orbit-node-one" />
              <span className="orbit-node orbit-node-two" />
              <span className="orbit-node orbit-node-three" />
            </div>
            <div className="hero-portrait">
              <img src="/assets/shehryar-portrait.png" alt="Portrait of Mian Shehryar Hassan" width={480} height={560} fetchPriority="high" />
            </div>
            <div className="hero-focus-tag hero-focus-code"><span>⌘</span><div><b>SOFTWARE</b><small>Development</small></div></div>
            <div className="hero-focus-tag hero-focus-quality"><span>◇</span><div><b>SOFTWARE</b><small>Quality</small></div></div>
            <div className="hero-focus-tag hero-focus-systems"><span>⌁</span><div><b>SYSTEMS</b><small>Networking</small></div></div>
            <div className="hero-3d-stage"><HeroScene /></div>
          <span className="portrait-caption">M. SHEHRYAR HASSAN <i>—</i> 01</span>
          </div>
        </div>
        <div className="hero-bottomline">
          <span>INDEPENDENT THINKING. INTENTIONAL BUILDING.</span>
          <a href="#work">SCROLL TO EXPLORE <b aria-hidden="true">↓</b></a>
        </div>
      </section>

      <section className="work-section page-width section-space chapter-section" id="work">
        <div className="section-heading-row">
          <div className="section-title">
            <p className="eyebrow">01 / Selected contribution</p>
            <h2>Work that values <em>reliability.</em></h2>
          </div>
          <p className="section-intro">A closer look at the practical work I contribute to and the behaviours I help verify.</p>
        </div>
        <article className="project-feature">
          <div className="project-identity">
            <div className="project-index">FEATURED CONTRIBUTION <span>01</span></div>
            <img src="/assets/ordanis-mark.svg" alt="Ordanis project mark" width={104} height={104} loading="lazy" decoding="async" />
            <div className="project-identity-bottom">
              <p>Quality Engineering and Release Contributor</p>
              <a href="https://nomaanmunshi.github.io/ordanis/" target="_blank" rel="noreferrer">Visit live project <span aria-hidden="true">↗</span></a>
            </div>
          </div>
          <div className="project-detail">
            <div className="project-detail-top"><span>WORKFLOW ORCHESTRATION</span><span>QUALITY / VALIDATION</span></div>
            <h3>Find the failure before it reaches the user.</h3>
            <p>I contribute to validating workflow behaviour and checking execution and interface issues before releases are considered ready.</p>
            <div className="project-methods">
              <div><span className="method-number">01</span><strong>Validate</strong><small>End-to-end workflow behaviour</small></div>
              <div><span className="method-number">02</span><strong>Exercise</strong><small>Failure, retry, cancellation and worker-loss paths</small></div>
              <div><span className="method-number">03</span><strong>Verify</strong><small>Regression results and release readiness</small></div>
            </div>
          </div>
        </article>
      </section>

      <section className="international-section section-space chapter-section" id="collaboration">
        <div className="page-width international-grid">
          <div className="international-copy">
            <p className="eyebrow">02 / International collaboration</p>
            <h2>Different disciplines. <em>One shared problem.</em></h2>
            <p>At Lodz University of Technology, I joined an international ECIU Venture Challenge team working on an ESG reporting challenge with Grupa Krotoski.</p>
            <div className="collaboration-footnote"><span>ECIU VENTURE CHALLENGE</span><span>LODZ, POLAND</span></div>
          </div>
          <article className="green-reporter-card">
            <div className="green-reporter-top"><span>TEAM CONCEPT / ESG</span><span>2025</span></div>
            <div className="green-reporter-mark" aria-hidden="true"><span>G</span><i>R</i></div>
            <p className="green-reporter-label">OUR TEAM CONCEPT</p>
            <h3>Green<br /><em>Reporter.</em></h3>
            <p className="green-reporter-description">A concept exploring how organisations can communicate ESG information more clearly and effectively, developed during the challenge with Grupa Krotoski.</p>
            <div className="collaboration-skills">
              <span>Stakeholder communication</span>
              <span>Scrum-based collaboration</span>
              <span>Business model development</span>
              <span>Pitch preparation</span>
            </div>
          </article>
        </div>
      </section>

      <section className="projects-section page-width section-space chapter-section" id="projects">
        <div className="section-heading-row">
          <div className="section-title">
            <p className="eyebrow">03 / Academic practice</p>
            <h2>Small systems. <em>Real foundations.</em></h2>
          </div>
          <p className="section-intro">Desktop application exercises developed while learning object-oriented programming, JavaFX, file handling and application structure.</p>
        </div>
        <div className="practice-grid">
          <article className="practice-card practice-featured">
            <div className="practice-card-top"><span>01 / JAVA FX · MAVEN</span><span>Practice project</span></div>
            <div className="practice-card-symbol" aria-hidden="true">01</div>
            <h3>Restaurant<br /><em>Delivery System.</em></h3>
            <p>A desktop application that loads a menu from a text file, displays food items, supports sorting and ID lookup, and creates orders using delivery-distance pricing.</p>
            <div className="practice-tags"><span>Object-oriented design</span><span>Repositories & services</span><span>Java Streams</span><span>File I/O</span></div>
            <p className="practice-note">Orders are held in memory; this is a learning project, not a production ordering platform.</p>
          </article>
          <article className="practice-card">
            <div className="practice-card-top"><span>02 / JAVA FX</span><span>Practice project</span></div>
            <div className="practice-card-symbol" aria-hidden="true">02</div>
            <h3>Car Rental<br /><em>System.</em></h3>
            <p>A desktop exercise for browsing and sorting cars, filtering by vehicle class, searching rental records and generating rental receipts.</p>
            <div className="practice-tags"><span>JavaFX TableView</span><span>Collections</span><span>Filtering & sorting</span><span>Date / time</span></div>
            <p className="practice-note">Uses supplied text files for its vehicle and rental data.</p>
          </article>
        </div>
        <div className="learning-strip">
          <span className="learning-status">In progress</span>
          <div><span className="learning-label">ALGORITHMS / DATA STRUCTURES</span><strong>Heap Sort</strong><p>Implementing and testing the algorithm as part of ongoing data structures and algorithms practice.</p></div>
          <span className="learning-arrow" aria-hidden="true">↗</span>
        </div>
      </section>

      <section className="background-section page-width section-space chapter-section" id="background">
        <div className="section-heading-row">
          <div className="section-title">
            <p className="eyebrow">04 / Education & experience</p>
            <h2>The path <em>so far.</em></h2>
          </div>
          <p className="section-intro">Academic progress, practical responsibility and a growing technical foundation.</p>
        </div>
        <div className="timeline-grid">
          <article className="timeline-item timeline-current"><span className="timeline-date">2025 — PRESENT</span><span className="timeline-dot" aria-hidden="true" /><div><p className="timeline-type">EDUCATION / ITALY</p><h3>BSc Computer Science</h3><p>University of Trento</p></div><span className="timeline-index">01</span></article>
          <article className="timeline-item"><span className="timeline-date">2021 — 2022</span><span className="timeline-dot" aria-hidden="true" /><div><p className="timeline-type">EDUCATION / UNITED KINGDOM</p><h3>Certificate of Higher Education in ICT</h3><p>University of Bedfordshire</p><strong>Distinction · EQF Level 5</strong></div><span className="timeline-index">02</span></article>
          <article className="timeline-item"><span className="timeline-date">2018 — 2020</span><span className="timeline-dot" aria-hidden="true" /><div><p className="timeline-type">EDUCATION / PAKISTAN</p><h3>Higher Secondary School Certificate</h3><p>Royal National College for Boys and Girls, Kharian</p></div><span className="timeline-index">03</span></article>
          <article className="timeline-item"><span className="timeline-date">JAN — MAR 2025</span><span className="timeline-dot" aria-hidden="true" /><div><p className="timeline-type">PROFESSIONAL EXPERIENCE / ITALY</p><h3>Production Line Worker</h3><p>Galvanove SRL, Novellara</p><strong>Production support, visual quality checks, maintenance procedures and team logistics.</strong></div><span className="timeline-index">04</span></article>
        </div>
      </section>

      <section className="toolkit-section section-space chapter-section" id="toolkit">
        <div className="page-width toolkit-layout">
          <div className="toolkit-heading">
            <p className="eyebrow">05 / Technical foundation</p>
            <h2>Explore my <em>toolkit.</em></h2>
            <p>Choose an area to see the concepts I am currently studying and applying. This is a snapshot of my learning, not a claim of mastery.</p>
            <div className="toolkit-current"><span className="toolkit-current-dot" /> CURRENT FOCUS / SOFTWARE & SYSTEMS</div>
          </div>
          <div className="skill-explorer">
            <div className="skill-map" role="group" aria-label="Select a technical skill area">
              <div className="skill-map-orbit skill-map-orbit-one" aria-hidden="true" />
              <div className="skill-map-orbit skill-map-orbit-two" aria-hidden="true" />
              <svg className="skill-circuit" viewBox="0 0 420 410" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <filter id="skill-current-glow" x="-100%" y="-100%" width="300%" height="300%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                  </filter>
                </defs>
                <path className={`skill-wire${activeSkill === "software" ? " is-live" : ""}`} d="M210 205 L210 34" />
                <path className={`skill-wire${activeSkill === "quality" ? " is-live" : ""}`} d="M210 205 L330 105" />
                <path className={`skill-wire${activeSkill === "networking" ? " is-live" : ""}`} d="M210 205 L330 305" />
                <path className={`skill-wire${activeSkill === "foundations" ? " is-live" : ""}`} d="M210 205 L210 376" />
                <path className={`skill-wire${activeSkill === "tools" ? " is-live" : ""}`} d="M210 205 L90 305" />
                <path className={`skill-wire${activeSkill === "languages" ? " is-live" : ""}`} d="M210 205 L90 105" />
                {[
                  ["software", "M210 205 L210 34"],
                  ["quality", "M210 205 L330 105"],
                  ["networking", "M210 205 L330 305"],
                  ["foundations", "M210 205 L210 376"],
                  ["tools", "M210 205 L90 305"],
                  ["languages", "M210 205 L90 105"],
                ].map(([id, path]) => (
                  <circle key={id} className={`skill-current-particle${activeSkill === id ? " is-live" : ""}`} r="3">
                    <animateMotion dur="1.05s" repeatCount="indefinite" path={path} />
                  </circle>
                ))}
              </svg>
              <span className="skill-map-core" aria-hidden="true">MSH</span>
              {skillAreas.map((skill, index) => (
                <button key={skill.id} type="button"
                  className={`skill-node skill-node-${index + 1}${activeSkill === skill.id ? " is-selected" : ""}`}
                  onClick={() => setActiveSkill(skill.id)} aria-pressed={activeSkill === skill.id}>
                  <span>{skill.index}</span><strong>{skill.name}</strong>
                </button>
              ))}
            </div>
            <article key={selectedSkill.id} className="skill-detail" aria-live="polite">
              <div className="skill-detail-top"><span>SELECTED AREA / {selectedSkill.index}</span><span className="skill-detail-pulse" /></div>
              <p className="skill-detail-short">{selectedSkill.short}</p>
              <h3>{selectedSkill.name}</h3>
              <p>{selectedSkill.detail}</p>
              <div className="skill-proof"><span>RELATED EXPERIENCE</span><strong>{selectedSkill.proof}</strong></div>
            </article>
          </div>
        </div>
      </section>

      <section className="contact-section page-width chapter-section" id="contact">
        <div className="contact-orbit" aria-hidden="true"><span /><span /><span /></div>
        <div className="contact-copy">
          <p className="eyebrow">06 / Get in touch</p>
          <h2>Good work starts<br /><em>with a conversation.</em></h2>
          <p>Open to discussing software development, quality engineering, networking and early-career opportunities.</p>
        </div>
        <div className="contact-actions">
          <a className="contact-primary" href="mailto:hassanshehryar38@yahoo.com">Email me <span aria-hidden="true">↗</span></a>
          <a href="https://github.com/Shehryar08" target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
          <a href="https://www.linkedin.com/in/mian-shehryar-hassan-60477a207/" target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
        </div>
      </section>

      <footer className="footer page-width">
        <a className="footer-brand" href="#top">MSH<span>.</span></a>
        <span>© {new Date().getFullYear()} Mian Shehryar Hassan</span>
        <span>BUILT WITH CURIOSITY & INTENT</span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </main>
  );
}
