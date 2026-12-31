import { create } from "zustand";
import { safeStorage } from "../lib/storage";

export const LOCALES = ["en", "fa"];
const KEY = "portfolio:locale";

// URL is authoritative (/fa/ is Persian, / is English). Never hard-redirect
// visitors or search engines from / to /fa/ based on a stored preference or
// navigator.language.
const initialLocale = () => {
  if (typeof window === "undefined") return "en";
  return /^\/fa(\/|$)/.test(window.location.pathname) ? "fa" : "en";
};

const pathFor = (locale) => (locale === "fa" ? "/fa/" : "/");

// Only update the address bar when the user explicitly toggles the language.
const syncPath = (locale) => {
  const { pathname, search, hash } = window.location;
  if (pathname === pathFor(locale)) return;
  window.history.replaceState(window.history.state, "", pathFor(locale) + search + hash);
};

const useLocaleStore = create((set) => ({
  locale: initialLocale(),
  setLocale: (locale) => {
    if (!LOCALES.includes(locale)) return;
    safeStorage.setItem(KEY, locale);
    syncPath(locale);
    set({ locale });
  },
}));

export const useLocale = () => useLocaleStore((s) => s.locale);
export const getLocale = () => useLocaleStore.getState().locale;
export const setLocale = (locale) => useLocaleStore.getState().setLocale(locale);
export const toggleLocale = () => setLocale(getLocale() === "fa" ? "en" : "fa");

export default useLocaleStore;
