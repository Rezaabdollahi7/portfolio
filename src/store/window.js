import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { WINDOW_KEYS } from "#constants/apps.js";
import { safeStorage } from "../lib/storage";

const BASE_Z = 100;
export const MAX_VISIBLE_WINDOWS = 3;
export const WELCOME_SEEN_KEY = "portfolio:welcome-seen";

const createWindow = () => ({
  isOpen: false,
  isMinimized: false,
  isMaximized: false,
  // "left" | "right" when tiled to half the screen.
  snap: null,
  data: null,
  // Bumped on every open so content can react to "open again with new data".
  openCount: 0,
});

const bringToFront = (state, key) => {
  state.order = state.order.filter((k) => k !== key);
  state.order.push(key);
};

// Keep the desktop uncluttered: minimize oldest visible windows beyond the cap.
const enforceWindowCap = (state) => {
  const visible = state.order.filter((k) => state.windows[k].isOpen && !state.windows[k].isMinimized);
  const excess = visible.length - MAX_VISIBLE_WINDOWS;
  if (excess <= 0) return;
  for (let i = 0; i < excess; i++) {
    state.windows[visible[i]].isMinimized = true;
  }
};

const useWindowStore = create(
  immer((set) => ({
    windows: Object.fromEntries(WINDOW_KEYS.map((key) => [key, createWindow()])),
    // Stacking order, bottom → top. Only open windows are listed.
    order: [],
    // Windows hidden by "Show Desktop", restored by the next toggle.
    desktopHidden: [],
    // Bumped by "Reset desktop" so dragged desktop icons snap back to default slots.
    desktopResetCount: 0,

    openWindow: (key, data) =>
      set((state) => {
        const win = state.windows[key];
        if (!win) return;
        win.isOpen = true;
        win.isMinimized = false;
        win.openCount += 1;
        if (data !== undefined) win.data = data;
        bringToFront(state, key);
        if (key !== "welcome") enforceWindowCap(state);
      }),

    closeWindow: (key) =>
      set((state) => {
        const win = state.windows[key];
        if (!win) return;
        if (key === "welcome") safeStorage.setItem(WELCOME_SEEN_KEY, "1");
        Object.assign(win, createWindow(), { openCount: win.openCount });
        state.order = state.order.filter((k) => k !== key);
      }),

    focusWindow: (key) =>
      set((state) => {
        const win = state.windows[key];
        if (!win?.isOpen) return;
        if (state.order[state.order.length - 1] === key && !win.isMinimized) return;
        win.isMinimized = false;
        bringToFront(state, key);
        enforceWindowCap(state);
      }),

    minimizeWindow: (key) =>
      set((state) => {
        const win = state.windows[key];
        if (!win?.isOpen) return;
        win.isMinimized = true;
      }),

    toggleMaximize: (key) =>
      set((state) => {
        const win = state.windows[key];
        if (!win?.isOpen) return;
        win.isMaximized = !win.isMaximized;
        win.snap = null;
        bringToFront(state, key);
      }),

    snapWindow: (key, side) =>
      set((state) => {
        const win = state.windows[key];
        if (!win?.isOpen) return;
        win.snap = side;
        win.isMaximized = false;
        bringToFront(state, key);
      }),

    // ⌥` : send the front window to the back, so the next one comes forward.
    cycleWindows: () =>
      set((state) => {
        const visible = state.order.filter((k) => !state.windows[k].isMinimized);
        if (visible.length < 2) return;
        const front = visible[visible.length - 1];
        state.order = [front, ...state.order.filter((k) => k !== front)];
      }),

    toggleShowDesktop: () =>
      set((state) => {
        const visible = state.order.filter((k) => !state.windows[k].isMinimized);
        if (visible.length) {
          visible.forEach((k) => (state.windows[k].isMinimized = true));
          state.desktopHidden = visible;
        } else {
          const toRestore = state.desktopHidden.slice(-MAX_VISIBLE_WINDOWS);
          toRestore.forEach((k) => {
            if (state.windows[k].isOpen) state.windows[k].isMinimized = false;
          });
          state.desktopHidden = [];
        }
      }),

    closeAll: () =>
      set((state) => {
        for (const key of WINDOW_KEYS) {
          Object.assign(state.windows[key], createWindow(), {
            openCount: state.windows[key].openCount,
          });
        }
        state.order = [];
        state.desktopHidden = [];
      }),

    resetDesktop: () =>
      set((state) => {
        safeStorage.removeItem(WELCOME_SEEN_KEY);
        for (const key of WINDOW_KEYS) {
          Object.assign(state.windows[key], createWindow(), {
            openCount: state.windows[key].openCount,
          });
        }
        state.order = [];
        state.desktopHidden = [];
        state.desktopResetCount += 1;
        state.windows.welcome.isOpen = true;
        state.windows.welcome.openCount += 1;
        bringToFront(state, "welcome");
      }),
  })),
);

// Top-most visible window, or null.
export const selectFocusedKey = (state) => {
  for (let i = state.order.length - 1; i >= 0; i--) {
    const key = state.order[i];
    if (!state.windows[key].isMinimized) return key;
  }
  return null;
};

export const selectZIndex = (key) => (state) => {
  const index = state.order.indexOf(key);
  return index === -1 ? BASE_Z : BASE_Z + index + 1;
};

export default useWindowStore;
