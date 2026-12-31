import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, BatteryFull, Download, Mail, Search, SignalHigh, Wifi } from "lucide-react";
import { apps, mobileDockApps, mobileHomeApps } from "#constants";
import useUiStore from "#store/ui";
import useWindowStore, { selectFocusedKey } from "#store/window";
import { useNow } from "../../hooks/useNow";
import { useBackLayer } from "../../hooks/useBackLayer";
import { openApp, openProject, openWindow } from "../../lib/actions";
import { prefersReducedMotion } from "../../lib/motion";
import { WeatherWidget } from "../desktop/Widgets";
import GitHubWidget from "../desktop/GitHubWidget";
import ControlCenter from "../menubar/ControlCenter";
import { formatDate, useLocale, useT } from "../../i18n";
import { useContent } from "../../i18n/content";

const byId = Object.fromEntries(apps.map((a) => [a.id, a]));
// On the phone, Finder is "Files", like iOS.
const MOBILE_NAMES = { finder: "app.files" };
const PULL_DISTANCE = 72;

const AppIcon = ({ id, showLabel = true }) => {
  const app = byId[id];
  const t = useT();
  const name = t(MOBILE_NAMES[id] ?? `app.${id}`);
  return (
    <button
      type="button"
      className="ios-app"
      onClick={() => openApp(id)}
      aria-label={app.href ? t("app.newTab", { name }) : name}
    >
      <img src={app.icon} alt="" width="60" height="60" draggable="false" />
      {showLabel && <span aria-hidden="true">{name}</span>}
    </button>
  );
};

// Pull down from the top of the home screen to search, like iOS.
const usePullToSearch = (ref) => {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let startY = null;
    const onStart = (e) => {
      startY = e.touches.length === 1 && el.scrollTop <= 0 ? e.touches[0].clientY : null;
    };
    const onMove = (e) => {
      if (startY === null) return;
      const dy = e.touches[0].clientY - startY;
      el.style.setProperty("--pull", `${Math.max(0, Math.min(dy, PULL_DISTANCE)) / 3}px`);
      if (dy >= PULL_DISTANCE) {
        startY = null;
        el.style.removeProperty("--pull");
        useUiStore.getState().openSpotlight();
      }
    };
    const onEnd = () => {
      startY = null;
      el.style.removeProperty("--pull");
    };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: true });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [ref]);
};

const MobileHome = () => {
  const now = useNow();
  const t = useT();
  const locale = useLocale();
  const { profile, projects } = useContent();
  const rootRef = useRef(null);
  const homeRef = useRef(null);
  usePullToSearch(homeRef);
  const { controlCenterOpen, toggleControlCenter, closeControlCenter, openSpotlight } =
    useUiStore();
  useBackLayer(controlCenterOpen, closeControlCenter);

  useEffect(() => {
    if (!controlCenterOpen) return;
    const onKey = (e) => e.key === "Escape" && closeControlCenter();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [controlCenterOpen, closeControlCenter]);
  const featured = projects.find((p) => p.id === "dofixo");
  const resumeHref = locale === "fa" ? profile.resumeFaUrl : profile.resumeUrl;
  // While an app is open full-screen, the home screen is covered: keep it
  // out of the tab order and the accessibility tree.
  const appOpen = useWindowStore((s) => selectFocusedKey(s) !== null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".ios-animate", {
        opacity: 0,
        scale: 0.9,
        y: 10,
        duration: 0.45,
        ease: "power3.out",
        stagger: 0.02,
      });
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className="ios" inert={appOpen}>
      <header className="ios-status">
        <time className="tabular-nums" dateTime={now.toISOString()}>
          {locale === "fa"
            ? formatDate(now, { hour: "numeric", minute: "2-digit", hour12: false }, locale)
            : formatDate(now, { hour: "numeric", minute: "2-digit" }, locale).replace(/\s?[AP]M/, "")}
        </time>
        <button
          type="button"
          className="ios-status-icons"
          onClick={toggleControlCenter}
          aria-label={t("menu.controlCenter")}
          aria-expanded={controlCenterOpen}
        >
          <SignalHigh aria-hidden="true" />
          <Wifi aria-hidden="true" />
          <BatteryFull aria-hidden="true" />
        </button>
      </header>

      <main id="main-content" tabIndex={-1} ref={homeRef} className="ios-home" aria-label={t("mobile.home")}>
        {/* First-screen hero CTA card: immediately visible at 360–430px */}
        <section className="ios-animate widget ios-hero-cta" aria-label={profile.name}>
          <div className="ios-profile-top">
            <img
              className="contact-avatar is-small"
              src="/images/profile/reza-128.webp"
              alt={profile.name}
              width="48"
              height="48"
              decoding="async"
            />
            <span className="availability is-compact">
              <span className="availability-dot" aria-hidden="true" />
              {t("mobile.available")}
            </span>
          </div>
          <h1 className="ios-hero-name">{profile.name}</h1>
          <p className="ios-hero-role">{profile.role}</p>
          <p className="ios-hero-sub">{profile.subtitle}</p>
          <p className="ios-hero-proof">{profile.proof.dofixoSummary}</p>
          <p className="ios-hero-loc">{profile.city} · {profile.timezoneLabel}</p>
          <div className="ios-hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => openWindow("safari", { home: Date.now() })}
            >
              {t("mobile.viewProjects")}
              <ArrowUpRight aria-hidden="true" className="rtl-flip" />
            </button>
            <a className="btn btn-secondary" href={resumeHref} download>
              <Download aria-hidden="true" />
              {t("mobile.resumePdf")}
            </a>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => openWindow("contact")}
            >
              <Mail aria-hidden="true" />
              {t("mobile.contact")}
            </button>
          </div>
        </section>

        <div className="ios-widgets-compact">
          <div className="ios-animate">
            <WeatherWidget compact />
          </div>
          {featured && (
            <button
              type="button"
              className="ios-animate widget ios-feature"
              onClick={() => openProject(featured.id)}
              style={{ backgroundImage: `url(${featured.thumbnail})` }}
              aria-label={t("mobile.buildingAria", { title: featured.title, tagline: featured.tagline })}
            >
              <span className="ios-feature-label">{t("mobile.buildingNow")}</span>
              <span className="ios-feature-title">{featured.title}</span>
            </button>
          )}
        </div>

        <ul className="ios-grid">
          {mobileHomeApps.map((id) => (
            <li key={id} className="ios-animate">
              <AppIcon id={id} />
            </li>
          ))}
        </ul>

        <GitHubWidget className="is-mobile ios-animate" weeks={20} commits={3} />

        <button type="button" className="ios-search ios-animate" onClick={openSpotlight}>
          <Search aria-hidden="true" /> {t("mobile.search")}
        </button>
      </main>

      <nav className="ios-dock" aria-label={t("dock")}>
        {mobileDockApps.map((id) => (
          <AppIcon key={id} id={id} showLabel={false} />
        ))}
      </nav>

      {controlCenterOpen && (
        // The backdrop swallows the tap, so closing never opens the app below.
        <div
          className="ios-cc-wrap"
          onClick={(e) => e.target === e.currentTarget && closeControlCenter()}
        >
          <div className="w-full max-w-[380px]">
            <ControlCenter className="is-mobile" />
          </div>
        </div>
      )}
    </div>
  );
};

export default MobileHome;
