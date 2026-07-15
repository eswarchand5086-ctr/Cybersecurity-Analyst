/* ============================================================
   Eswar Chand — portfolio interactions
   1. Simulated SIEM alert feed (hero signature element)
   2. Animated metric counters
   3. Scroll-reveal for sections
   All effects respect prefers-reduced-motion.
   ============================================================ */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 1. Simulated SIEM alert feed ---------- */

const FEED_LINES = [
  { time: "02:14:07", sev: "HIGH",  cls: "sev-high", text: "Impossible travel — sign-in from 2 countries in 11 min" },
  { time: "02:14:09", sev: "INFO",  cls: "sev-info", text: "Analyst assigned: eswar.chand — investigating" },
  { time: "02:15:31", sev: "MED",   cls: "sev-med",  text: "MFA fatigue pattern — 14 push prompts / 3 min" },
  { time: "02:16:02", sev: "INFO",  cls: "sev-info", text: "KQL hunt: SigninLogs | privilege escalation review" },
  { time: "02:17:48", sev: "OK",    cls: "sev-ok",   text: "Account contained · session revoked · IOC logged" },
  { time: "02:18:00", sev: "OK",    cls: "sev-ok",   text: "False positives down 30% — detections tuned" },
  { time: "NOW",      sev: "OK",    cls: "sev-ok",   text: "STATUS: analyst open to new opportunities ▌" },
];

function buildLine({ time, sev, cls, text }) {
  const line = document.createElement("div");
  line.className = "log-line";
  line.innerHTML =
    `<span class="log-time">[${time}]</span> ` +
    `<span class="${cls}">${sev.padEnd(4, " ")}</span> ${text}`;
  return line;
}

function runFeed() {
  const feed = document.getElementById("alert-feed");
  if (!feed) return;

  // Reduced motion: render everything instantly, no typing.
  if (reducedMotion) {
    FEED_LINES.forEach((l) => feed.appendChild(buildLine(l)));
    return;
  }

  let i = 0;
  const cursor = document.createElement("span");
  cursor.className = "cursor";
  feed.appendChild(cursor);

  function next() {
    if (i >= FEED_LINES.length) return; // feed complete, cursor keeps blinking
    const line = buildLine(FEED_LINES[i]);
    feed.insertBefore(line, cursor);
    i += 1;
    // Irregular timing reads more like a real feed than a metronome.
    const delay = 550 + Math.random() * 700;
    setTimeout(next, delay);
  }

  setTimeout(next, 600);
}

/* ---------- 2. Metric counters ---------- */

function animateCounter(el) {
  const target = parseInt(el.dataset.count, 10);
  const suffix = el.dataset.suffix || "";

  if (reducedMotion) {
    el.textContent = target + suffix;
    return;
  }

  const duration = 900;
  const start = performance.now();

  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    // ease-out
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ---------- 3. Scroll reveal + counter trigger ---------- */

function setupObservers() {
  const sections = document.querySelectorAll(".section, .metric, .job, .skill-card, .project");
  sections.forEach((el) => el.classList.add("reveal"));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  sections.forEach((el) => revealObserver.observe(el));

  const counters = document.querySelectorAll(".metric-value");
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((el) => counterObserver.observe(el));
}

/* ---------- Init ---------- */

document.addEventListener("DOMContentLoaded", () => {
  runFeed();
  setupObservers();
});