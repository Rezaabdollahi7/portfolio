import { useEffect } from "react";
import { projects } from "#constants";
import useWindowStore from "#store/window";
import { openPost, openProject, openWindow } from "../lib/actions";
import { getPostMeta } from "../lib/blog";

// #/projects, #/projects/<slug>, #/blog, #/blog/<slug>, #/about, #/notes/<id>,
// #/resume, #/contact, #/music, #/music/liked. Also used by links inside blog posts.
export const openFromHash = (hash) => {
  const [section, id] = hash.replace(/^#\/?/, "").split("/");
  switch (section) {
    case "projects": {
      const project = projects.find((p) => p.slug === id || p.id === id);
      return project ? openProject(project.id) : openWindow("safari", { home: Date.now() });
    }
    case "blog":
      return id && getPostMeta(id) ? openPost(id) : openWindow("blog", { home: Date.now() });
    case "music":
      return openWindow("music", id ? { view: id, nonce: Date.now() } : undefined);
    case "about":
      return openWindow("notes", { noteId: "about" });
    case "notes":
      return openWindow("notes", id ? { noteId: id } : undefined);
    case "resume":
    case "contact":
    case "terminal":
    case "photos":
    case "settings":
      return openWindow(section);
    default:
  }
};

export const useDeepLink = () => {
  useEffect(() => {
    // Only on load: later hash changes come from our own history entries
    // (Safari's URL, back navigation) and must not reopen anything.
    if (window.location.hash) openFromHash(window.location.hash);

    // Closing Safari or the Blog clears its #/projects or #/blog URL.
    const unsub = useWindowStore.subscribe((state, prev) => {
      const closed = (key, prefix) =>
        prev.windows[key].isOpen &&
        !state.windows[key].isOpen &&
        window.location.hash.startsWith(prefix);
      if (closed("safari", "#/projects") || closed("blog", "#/blog")) {
        window.history.replaceState(
          window.history.state,
          "",
          window.location.pathname + window.location.search,
        );
      }
    });

    return unsub;
  }, []);
};
