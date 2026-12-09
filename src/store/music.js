import { create } from "zustand";
import { safeStorage } from "../lib/storage";

// To add a song: put the MP3 in public/music/ and a square cover in
// public/images/music/, then add it here. `duration` (seconds) is only used
// before the file has loaded; `accent` tints the Music app around its cover.
export const tracks = [
  {
    id: "incoming-phonk",
    title: "incoming phonk",
    artist: "MC Orsen",
    src: "/music/incoming-phonk.mp3",
    cover: "/images/music/music-1.webp",
    duration: 149,
    accent: "#9b5fc9",
  },
  {
    id: "ghost",
    title: "GHOST",
    artist: "phonk me, KIIXSHI",
    src: "/music/ghost.mp3",
    cover: "/images/music/music-2.webp",
    duration: 121,
    accent: "#b3261e",
  },
  {
    id: "dead-inside-phonk",
    title: "dead inside phonk",
    artist: "Unknown Artist",
    src: "/music/dead-inside-phonk.mp3",
    cover: "/images/music/music-3.webp",
    duration: 125,
    accent: "#5b6472",
  },
];

const KEY = "portfolio:music";
const saved = (() => {
  try {
    return JSON.parse(safeStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
})();
const save = (state) =>
  safeStorage.setItem(
    KEY,
    JSON.stringify({
      volume: state.volume,
      liked: state.liked,
      shuffle: state.shuffle,
      repeat: state.repeat,
    }),
  );

// The order tracks play in: the list as is, or shuffled with the current
// track first.
const makeOrder = (shuffle, first) => {
  const ids = tracks.map((_, i) => i);
  if (!shuffle) return ids;
  const rest = ids.filter((i) => i !== first);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [first, ...rest];
};

// One <audio> for the whole app, created on first play so nothing
// downloads until someone actually presses play.
let audio = null;
const getAudio = (get, set) => {
  if (!audio) {
    audio = new Audio();
    audio.preload = "none";
    audio.addEventListener("ended", () => get().onEnded());
    audio.addEventListener("timeupdate", () => set({ currentTime: audio.currentTime }));
    audio.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(audio.duration)) set({ duration: audio.duration });
    });
    audio.addEventListener("pause", () => set({ isPlaying: false }));
    audio.addEventListener("play", () => set({ isPlaying: true }));
    audio.addEventListener("waiting", () => set({ isLoading: true }));
    audio.addEventListener("playing", () => set({ isLoading: false }));
  }
  return audio;
};

// Lock screen, headphones and the OS media keys.
const updateMediaSession = (get) => {
  if (!("mediaSession" in navigator)) return;
  const track = tracks[get().index];
  try {
    navigator.mediaSession.metadata = new window.MediaMetadata({
      title: track.title,
      artist: track.artist,
      album: "Reza's coding mix",
      artwork: [{ src: track.cover, sizes: "160x160", type: "image/webp" }],
    });
    const handlers = {
      play: () => get().play(),
      pause: () => get().pause(),
      previoustrack: () => get().prev(),
      nexttrack: () => get().next(),
      seekto: (e) => get().seek(e.seekTime),
    };
    for (const [action, fn] of Object.entries(handlers)) {
      navigator.mediaSession.setActionHandler(action, fn);
    }
  } catch {
    /* unsupported action */
  }
};

const startIndex = 0;

const useMusicStore = create((set, get) => ({
  index: startIndex,
  isPlaying: false,
  isLoading: false,
  currentTime: 0,
  duration: tracks[startIndex].duration,
  volume: saved.volume ?? 60,
  muted: false,
  shuffle: saved.shuffle ?? false,
  repeat: saved.repeat ?? "all", // "off" | "all" | "one"
  liked: Array.isArray(saved.liked) ? saved.liked.filter((id) => tracks.some((t) => t.id === id)) : [],
  order: makeOrder(saved.shuffle ?? false, startIndex),

  play: () => {
    const a = getAudio(get, set);
    const track = tracks[get().index];
    if (!a.src.endsWith(track.src)) {
      a.src = track.src;
      set({ currentTime: 0, duration: track.duration, isLoading: true });
    }
    a.volume = get().volume / 100;
    a.muted = get().muted;
    updateMediaSession(get);
    a.play().then(
      () => set({ isPlaying: true, isLoading: false }),
      () => set({ isPlaying: false, isLoading: false }),
    );
  },
  pause: () => {
    audio?.pause();
    set({ isPlaying: false });
  },
  toggle: () => (get().isPlaying ? get().pause() : get().play()),

  // Play a given track (from a list): starts it, or toggles it if current.
  playTrack: (index) => {
    if (index === get().index && audio?.src) return get().toggle();
    set((s) => ({ index, order: s.shuffle ? makeOrder(true, index) : s.order }));
    get().play();
  },

  next: () => {
    const { order, index } = get();
    const pos = order.indexOf(index);
    set({ index: order[(pos + 1) % order.length] });
    get().play();
  },
  // Like most players: back restarts the song unless it has just started.
  prev: () => {
    if (get().currentTime > 3) return get().seek(0);
    const { order, index } = get();
    const pos = order.indexOf(index);
    set({ index: order[(pos - 1 + order.length) % order.length] });
    get().play();
  },
  onEnded: () => {
    const { repeat, order, index } = get();
    if (repeat === "one") {
      audio.currentTime = 0;
      return get().play();
    }
    const last = order.indexOf(index) === order.length - 1;
    if (last && repeat === "off") {
      set({ index: order[0], isPlaying: false, currentTime: 0 });
      audio.src = "";
      return;
    }
    get().next();
  },

  seek: (time) => {
    const a = audio;
    if (!a?.src) return;
    a.currentTime = Math.max(0, Math.min(time, get().duration || time));
    set({ currentTime: a.currentTime });
  },

  setVolume: (volume) => {
    if (audio) {
      audio.volume = volume / 100;
      audio.muted = false;
    }
    set({ volume, muted: false });
    save(get());
  },
  toggleMute: () => {
    const muted = !get().muted;
    if (audio) audio.muted = muted;
    set({ muted });
  },
  toggleShuffle: () => {
    const shuffle = !get().shuffle;
    set({ shuffle, order: makeOrder(shuffle, get().index) });
    save(get());
  },
  cycleRepeat: () => {
    const repeat = { off: "all", all: "one", one: "off" }[get().repeat];
    set({ repeat });
    save(get());
  },
  toggleLike: (id) => {
    const liked = get().liked.includes(id) ? get().liked.filter((x) => x !== id) : [...get().liked, id];
    set({ liked });
    save(get());
  },
}));

export default useMusicStore;
