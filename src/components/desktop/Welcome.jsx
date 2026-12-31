import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Download, Mail } from "lucide-react";
import { openWindow } from "../../lib/actions";
import { prefersReducedMotion } from "../../lib/motion";
import { useLocale, useT } from "../../i18n";
import { useContent } from "../../i18n/content";

const WEIGHTS = {
  subtitle: { min: 100, max: 400, base: 100 },
  title: { min: 400, max: 900, base: 400 },
};

const renderText = (text, className, weight) =>
  [...text].map((char, i) => (
    <span
      key={i}
      aria-hidden="true"
      className={className}
      style={{ fontVariationSettings: `'wght' ${weight}` }}
    >
      {char === " " ? " " : char}
    </span>
  ));

// Letters swell toward the cursor (variable font weight). Latin only: split
// into spans, Persian letters would lose their joining forms.
const setupHover = (container, type) => {
  if (!container) return () => {};
  const letters = [...container.querySelectorAll("span[aria-hidden]")];
  const { min, max, base } = WEIGHTS[type];
  const to = (el, w, duration = 0.25) =>
    gsap.to(el, { duration, ease: "power2.out", fontVariationSettings: `'wght' ${w}` });

  const onMove = (e) => {
    letters.forEach((letter) => {
      const r = letter.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      to(letter, min + (max - min) * Math.exp(-(d ** 2) / 2000));
    });
  };
  const onLeave = () => letters.forEach((l) => to(l, base, 0.3));

  container.addEventListener("pointermove", onMove);
  container.addEventListener("pointerleave", onLeave);
  return () => {
    container.removeEventListener("pointermove", onMove);
    container.removeEventListener("pointerleave", onLeave);
  };
};

const Welcome = () => {
  const titleRef = useRef(null);
  const subtitleRef = useRef(null);
  const rootRef = useRef(null);
  const t = useT();
  const locale = useLocale();
  const { profile } = useContent();
  const sub = t("welcome.sub", { name: profile.firstName });
  const title = t("welcome.title");
  const split = locale !== "fa";
  const resumeHref = locale === "fa" ? profile.resumeFaUrl : profile.resumeUrl;

  useGSAP(() => {
    if (!prefersReducedMotion()) {
      gsap.from(rootRef.current.children, {
        opacity: 0,
        y: 18,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.12,
        delay: 0.15,
      });
    }
    if (!split) return;
    const a = setupHover(titleRef.current, "title");
    const b = setupHover(subtitleRef.current, "subtitle");
    return () => {
      a();
      b();
    };
  }, [split]);

  return (
    <section ref={rootRef} className="welcome" aria-labelledby="welcome-title">
      <img
        className="welcome-photo"
        src="/images/profile/reza-256.webp"
        alt=""
        width="88"
        height="88"
        decoding="async"
      />
      <p ref={subtitleRef} className="welcome-sub">
        {split ? (
          <>
            <span className="sr-only">{sub}</span>
            {renderText(sub, "", 100)}
          </>
        ) : (
          sub
        )}
      </p>
      <h1 id="welcome-title" ref={titleRef} className="welcome-title">
        {/* Read by search engines and screen readers: the name, not just "portfolio". */}
        <span className="sr-only">{t("welcome.heading", { name: profile.name })} · </span>
        {split ? renderText(title, "", 400) : <span aria-hidden="true">{title}</span>}
      </h1>
      <p className="welcome-role">
        {profile.role} · {profile.city}
      </p>
      <p className="welcome-subtitle-line">{profile.subtitle}</p>
      <p className="welcome-proof-line">{profile.proof.dofixoSummary}</p>
      <p className="welcome-status-line">
        <span className="availability-dot" aria-hidden="true" />
        {profile.availability}
      </p>
      <div className="welcome-ctas">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => openWindow("safari", { home: Date.now() })}
        >
          {t("welcomeWin.viewProjects")}
          <ArrowUpRight aria-hidden="true" className="rtl-flip" />
        </button>
        <a className="btn welcome-cta-secondary" href={resumeHref} download>
          <Download aria-hidden="true" />
          {t("welcomeWin.resumePdf")}
        </a>
        <button
          type="button"
          className="btn welcome-cta-secondary"
          onClick={() => openWindow("contact")}
        >
          <Mail aria-hidden="true" />
          {t("welcomeWin.contact")}
        </button>
      </div>
    </section>
  );
};

export default Welcome;
