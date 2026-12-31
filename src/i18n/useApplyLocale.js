import { useEffect } from "react";
import { useLocale } from "./locale";

const META = {
  en: {
    title: "Reza Abdollahi · Full-Stack Software Engineer",
    description:
      "Reza Abdollahi is a Full-Stack Software Engineer in Tehran, Iran — AI-augmented product development and Persian-first SaaS. Explore Dofixo, YouTube Learner, Finora and more.",
  },
  fa: {
    title: "رضا عبداللهی · مهندس نرم‌افزار فول‌استک",
    description:
      "رضا عبداللهی، مهندس نرم‌افزار فول‌استک در تهران — توسعه محصول با کمک هوش مصنوعی و SaaS فارسی‌محور. پروژه‌های دوفیکسو، یوتیوب‌لرنر، Finora و سایر کارها را ببینید.",
  },
};

// Keeps <html lang/dir>, the title and the description in sync with the
// chosen language. Mount once.
export const useApplyLocale = () => {
  const locale = useLocale();
  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = locale === "fa" ? "rtl" : "ltr";
    document.title = META[locale].title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", META[locale].description);
  }, [locale]);
};
