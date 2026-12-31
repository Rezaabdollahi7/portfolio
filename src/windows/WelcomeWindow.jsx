import { ArrowUpRight, Download, Mail } from "lucide-react";
import WindowHeader from "../components/window/WindowHeader";
import useWindowStore from "#store/window";
import { openWindow } from "../lib/actions";
import { useContent } from "../i18n/content";
import { useLocale, useT } from "../i18n";

const WelcomeWindow = () => {
  const t = useT();
  const locale = useLocale();
  const { profile } = useContent();
  const closeWindow = useWindowStore((s) => s.closeWindow);
  const resumeHref = locale === "fa" ? profile.resumeFaUrl : profile.resumeUrl;

  const openProjects = () => {
    closeWindow("welcome");
    openWindow("safari", { home: Date.now() });
  };

  const openContact = () => {
    closeWindow("welcome");
    openWindow("contact");
  };

  return (
    <>
      <WindowHeader title={t("welcomeWin.title")} />
      <div className="window-body welcome-win">
        <div className="welcome-win-hero">
          <img
            className="welcome-win-avatar"
            src="/images/profile/reza-256.webp"
            alt={profile.name}
            width="84"
            height="84"
            decoding="async"
          />
          <div className="welcome-win-intro">
            <h1 className="welcome-win-name">{profile.name}</h1>
            <p className="welcome-win-role">{profile.role}</p>
            <p className="welcome-win-subtitle">{profile.subtitle}</p>
          </div>
        </div>

        <p className="welcome-win-proof">{profile.proof.dofixoSummary}</p>
        <p className="welcome-win-location">{profile.location}</p>
        <p className="welcome-win-availability">
          <span className="availability-dot" aria-hidden="true" />
          {profile.availability}
        </p>

        <div className="welcome-win-actions">
          <button
            type="button"
            className="btn btn-primary"
            data-autofocus
            onClick={openProjects}
          >
            {t("welcomeWin.viewProjects")}
            <ArrowUpRight aria-hidden="true" className="rtl-flip" />
          </button>
          <a className="btn btn-secondary" href={resumeHref} download>
            <Download aria-hidden="true" />
            {t("welcomeWin.resumePdf")}
          </a>
          <button type="button" className="btn btn-secondary" onClick={openContact}>
            <Mail aria-hidden="true" />
            {t("welcomeWin.contact")}
          </button>
        </div>

        <p className="welcome-win-hint">{t("welcomeWin.hint")}</p>
      </div>
    </>
  );
};

export default WelcomeWindow;
