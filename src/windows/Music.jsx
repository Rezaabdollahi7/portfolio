import { useMemo, useState } from "react";
import clsx from "clsx";
import {
  ChevronDown,
  Clock3,
  Heart,
  House,
  Library,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import WindowHeader from "../components/window/WindowHeader";
import { useWindowContext } from "../components/window/WindowContext";
import useMusicStore, { tracks } from "#store/music";
import { localizeDigits, useT } from "../i18n";
import { useBackLayer } from "../hooks/useBackLayer";

// A streaming-style music player for the songs in src/store/music.js.
// Shares its state with the Control Center player.

const ALL = tracks.map((_, i) => i);

const clock = (seconds) => {
  const s = Math.max(0, Math.floor(seconds || 0));
  return localizeDigits(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);
};

const greetingKey = (hour = new Date().getHours()) =>
  hour < 5 ? "music.night" : hour < 12 ? "music.morning" : hour < 18 ? "music.afternoon" : "music.evening";

const totalMinutes = (list) => Math.max(1, Math.round(list.reduce((n, i) => n + tracks[i].duration, 0) / 60));

// ── Small pieces ──────────────────────────────────────────────────────────

const Bars = () => (
  <span className="music-bars" aria-hidden="true">
    <i />
    <i />
    <i />
  </span>
);

const MixCover = ({ className }) => (
  <span className={clsx("music-mix-cover", className)} aria-hidden="true">
    {tracks.slice(0, 4).map((tr) => (
      <img key={tr.id} src={tr.cover} alt="" />
    ))}
  </span>
);

const LikedCover = ({ className }) => (
  <span className={clsx("music-liked-cover", className)} aria-hidden="true">
    <Heart fill="currentColor" />
  </span>
);

const LikeButton = ({ id, size = "sm" }) => {
  const t = useT();
  const liked = useMusicStore((s) => s.liked.includes(id));
  const toggleLike = useMusicStore((s) => s.toggleLike);
  return (
    <button
      type="button"
      className={clsx("music-icon-btn music-like", `is-${size}`, liked && "is-on")}
      aria-pressed={liked}
      aria-label={t(liked ? "music.unlike" : "music.like")}
      title={t(liked ? "music.unlike" : "music.like")}
      onClick={(e) => {
        e.stopPropagation();
        toggleLike(id);
      }}
    >
      <Heart aria-hidden="true" fill={liked ? "currentColor" : "none"} />
    </button>
  );
};

const PlayButton = ({ list, label, className }) => {
  const t = useT();
  const { index, isPlaying, playTrack, toggle } = useMusicStore();
  const inList = list.includes(index);
  const playing = inList && isPlaying;
  return (
    <button
      type="button"
      className={clsx("music-play-big", className)}
      disabled={!list.length}
      aria-label={t(playing ? "music.pauseX" : "music.playX", { title: label })}
      onClick={(e) => {
        e.stopPropagation();
        if (inList) toggle();
        else playTrack(list[0]);
      }}
    >
      {playing ? <Pause aria-hidden="true" fill="currentColor" /> : <Play aria-hidden="true" fill="currentColor" />}
    </button>
  );
};

// ── Track list ────────────────────────────────────────────────────────────

const TrackList = ({ list, showHeader = true }) => {
  const t = useT();
  const { index, isPlaying, playTrack } = useMusicStore();
  return (
    <div className="music-tracks" role="list">
      {showHeader && (
        <div className="music-track music-track-head" aria-hidden="true">
          <span>#</span>
          <span>{t("music.titleCol")}</span>
          <span />
          <Clock3 className="music-clock" />
        </div>
      )}
      {list.map((i, n) => {
        const track = tracks[i];
        const current = i === index;
        return (
          <div
            key={track.id}
            role="listitem"
            className={clsx("music-track", current && "is-current")}
            onDoubleClick={() => playTrack(i)}
          >
            <span className="music-track-num">
              <span className="music-num">{current && isPlaying ? <Bars /> : localizeDigits(n + 1)}</span>
              <button
                type="button"
                className="music-row-play"
                aria-label={t(current && isPlaying ? "music.pauseX" : "music.playX", { title: track.title })}
                onClick={() => playTrack(i)}
              >
                {current && isPlaying ? (
                  <Pause aria-hidden="true" fill="currentColor" />
                ) : (
                  <Play aria-hidden="true" fill="currentColor" />
                )}
              </button>
            </span>
            <button type="button" className="music-track-main" onClick={() => playTrack(i)} tabIndex={-1}>
              <img src={track.cover} alt="" width="40" height="40" loading="lazy" />
              <span className="min-w-0">
                <span className="music-track-title truncate">{track.title}</span>
                <span className="music-track-artist truncate">{track.artist}</span>
              </span>
            </button>
            <LikeButton id={track.id} />
            <span className="music-track-time">{clock(track.duration)}</span>
          </div>
        );
      })}
    </div>
  );
};

// ── Views ─────────────────────────────────────────────────────────────────

const PlaylistView = ({ kind }) => {
  const t = useT();
  const liked = useMusicStore((s) => s.liked);
  const toggleShuffle = useMusicStore((s) => s.toggleShuffle);
  const shuffle = useMusicStore((s) => s.shuffle);
  const isLiked = kind === "liked";
  const list = isLiked ? ALL.filter((i) => liked.includes(tracks[i].id)) : ALL;
  const name = t(isLiked ? "music.liked" : "music.mix");
  const accent = isLiked ? "#5038a0" : tracks[0].accent;

  return (
    <div className="music-view" style={{ "--hero": accent }}>
      <header className="music-hero">
        {isLiked ? <LikedCover className="music-hero-cover" /> : <MixCover className="music-hero-cover" />}
        <div className="min-w-0">
          <p className="music-eyebrow">{t("music.playlist")}</p>
          <h3 className="music-hero-title">{name}</h3>
          {!isLiked && <p className="music-hero-desc">{t("music.mixDesc")}</p>}
          <p className="music-hero-meta">
            <img src="/images/profile/reza-256.webp" alt="" width="24" height="24" />
            <strong>{t("music.owner")}</strong>
            <span className="music-dot" aria-hidden="true" />
            <span>{t("music.songs", { count: list.length })}</span>
            {list.length > 0 && (
              <>
                <span className="music-dot" aria-hidden="true" />
                <span>{t("music.minutes", { count: totalMinutes(list) })}</span>
              </>
            )}
          </p>
        </div>
      </header>

      <div className="music-actions">
        <PlayButton list={list} label={name} />
        <button
          type="button"
          className={clsx("music-icon-btn is-lg", shuffle && "is-on")}
          aria-pressed={shuffle}
          aria-label={t("music.shuffle")}
          title={t("music.shuffle")}
          onClick={toggleShuffle}
        >
          <Shuffle aria-hidden="true" />
        </button>
      </div>

      {list.length ? (
        <TrackList list={list} />
      ) : (
        <div className="music-empty">
          <Heart aria-hidden="true" />
          <p className="music-empty-title">{t("music.likedEmpty")}</p>
          <p>{t("music.likedEmptyHint")}</p>
        </div>
      )}
    </div>
  );
};

const HomeView = ({ go }) => {
  const t = useT();
  const liked = useMusicStore((s) => s.liked);
  const playTrack = useMusicStore((s) => s.playTrack);
  const index = useMusicStore((s) => s.index);
  const likedList = ALL.filter((i) => liked.includes(tracks[i].id));

  return (
    <div className="music-view" style={{ "--hero": tracks[index].accent }}>
      <div className="music-home-top">
        <h3 className="music-greeting">{t(greetingKey())}</h3>
        <div className="music-quick">
          <div className="music-quick-tile">
            <MixCover />
            <button type="button" className="music-stretch truncate" onClick={() => go("mix")}>
              {t("music.mix")}
            </button>
            <PlayButton list={ALL} label={t("music.mix")} className="is-sm" />
          </div>
          <div className="music-quick-tile">
            <LikedCover />
            <button type="button" className="music-stretch truncate" onClick={() => go("liked")}>
              {t("music.liked")}
            </button>
            <PlayButton list={likedList} label={t("music.liked")} className="is-sm" />
          </div>
          {tracks.map((track, i) => (
            <div key={track.id} className="music-quick-tile">
              <img src={track.cover} alt="" />
              <button type="button" className="music-stretch truncate" onClick={() => playTrack(i)}>
                {track.title}
              </button>
              <PlayButton list={[i]} label={track.title} className="is-sm" />
            </div>
          ))}
        </div>
      </div>

      <section className="music-shelf">
        <h4>{t("music.forCoding")}</h4>
        <div className="music-cards">
          {tracks.map((track, i) => (
            <div key={track.id} className="music-card">
              <span className="music-card-art">
                <img src={track.cover} alt="" loading="lazy" />
                <PlayButton list={[i]} label={track.title} className="is-sm music-card-play" />
              </span>
              <button type="button" className="music-stretch music-card-title truncate" onClick={() => playTrack(i)}>
                {track.title}
              </button>
              <span className="music-card-sub truncate">{track.artist}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="music-shelf">
        <h4>{t("music.yourPlaylists")}</h4>
        <div className="music-cards">
          <div className="music-card">
            <span className="music-card-art">
              <MixCover />
            </span>
            <button type="button" className="music-stretch music-card-title truncate" onClick={() => go("mix")}>
              {t("music.mix")}
            </button>
            <span className="music-card-sub truncate">{t("music.mixDesc")}</span>
          </div>
          <div className="music-card">
            <span className="music-card-art">
              <LikedCover />
            </span>
            <button type="button" className="music-stretch music-card-title truncate" onClick={() => go("liked")}>
              {t("music.liked")}
            </button>
            <span className="music-card-sub truncate">{t("music.songs", { count: likedList.length })}</span>
          </div>
        </div>
      </section>
    </div>
  );
};

const SearchView = () => {
  const t = useT();
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const results = ALL.filter((i) =>
    `${tracks[i].title} ${tracks[i].artist}`.toLowerCase().includes(query),
  );
  return (
    <div className="music-view">
      <label className="music-search">
        <Search aria-hidden="true" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("music.searchPlaceholder")}
          aria-label={t("music.search")}
          autoFocus
        />
        {q && (
          <button type="button" className="music-icon-btn" aria-label={t("music.clear")} onClick={() => setQ("")}>
            <X aria-hidden="true" />
          </button>
        )}
      </label>
      <h4 className="music-section-title">{query ? t("music.songsHeading") : t("music.browseAll")}</h4>
      {results.length ? (
        <TrackList list={results} showHeader={false} />
      ) : (
        <p className="music-empty">{t("music.noResults", { q: q.trim() })}</p>
      )}
    </div>
  );
};

// ── Player ────────────────────────────────────────────────────────────────

const Seek = ({ className }) => {
  const t = useT();
  const { currentTime, duration, seek } = useMusicStore();
  const pct = duration ? (currentTime / duration) * 100 : 0;
  return (
    <div className={clsx("music-seek", className)} dir="ltr">
      <span>{clock(currentTime)}</span>
      <input
        type="range"
        className="music-range"
        min="0"
        max={Math.round(duration) || 1}
        step="1"
        value={Math.round(currentTime)}
        onChange={(e) => seek(Number(e.target.value))}
        aria-label={t("music.seek")}
        aria-valuetext={`${clock(currentTime)} / ${clock(duration)}`}
        style={{ "--p": `${pct}%` }}
      />
      <span>{clock(duration)}</span>
    </div>
  );
};

const Controls = ({ big = false }) => {
  const t = useT();
  const { isPlaying, toggle, next, prev, shuffle, toggleShuffle, repeat, cycleRepeat } = useMusicStore();
  const RepeatIcon = repeat === "one" ? Repeat1 : Repeat;
  return (
    <div className={clsx("music-controls", big && "is-big")} dir="ltr">
      <button
        type="button"
        className={clsx("music-icon-btn", shuffle && "is-on")}
        aria-pressed={shuffle}
        aria-label={t("music.shuffle")}
        title={t("music.shuffle")}
        onClick={toggleShuffle}
      >
        <Shuffle aria-hidden="true" />
      </button>
      <button type="button" className="music-icon-btn is-strong" aria-label={t("cc.prev")} title={t("cc.prev")} onClick={prev}>
        <SkipBack aria-hidden="true" fill="currentColor" />
      </button>
      <button
        type="button"
        className="music-play"
        aria-label={t(isPlaying ? "cc.pause" : "cc.play")}
        title={t(isPlaying ? "cc.pause" : "cc.play")}
        onClick={toggle}
      >
        {isPlaying ? <Pause aria-hidden="true" fill="currentColor" /> : <Play aria-hidden="true" fill="currentColor" />}
      </button>
      <button type="button" className="music-icon-btn is-strong" aria-label={t("cc.next")} title={t("cc.next")} onClick={next}>
        <SkipForward aria-hidden="true" fill="currentColor" />
      </button>
      <button
        type="button"
        className={clsx("music-icon-btn", repeat !== "off" && "is-on")}
        aria-label={t(`music.repeat.${repeat}`)}
        title={t(`music.repeat.${repeat}`)}
        onClick={cycleRepeat}
      >
        <RepeatIcon aria-hidden="true" />
      </button>
    </div>
  );
};

const Volume = () => {
  const t = useT();
  const { volume, muted, setVolume, toggleMute } = useMusicStore();
  const level = muted ? 0 : volume;
  const Icon = level === 0 ? VolumeX : level < 50 ? Volume1 : Volume2;
  return (
    <div className="music-volume" dir="ltr">
      <button
        type="button"
        className="music-icon-btn"
        aria-label={t(muted ? "music.unmute" : "music.mute")}
        title={t(muted ? "music.unmute" : "music.mute")}
        onClick={toggleMute}
      >
        <Icon aria-hidden="true" />
      </button>
      <input
        type="range"
        className="music-range"
        min="0"
        max="100"
        value={level}
        onChange={(e) => setVolume(Number(e.target.value))}
        aria-label={t("cc.sound")}
        style={{ "--p": `${level}%` }}
      />
    </div>
  );
};

const NowPlayingPanel = ({ onClose }) => {
  const t = useT();
  const { index, order, playTrack } = useMusicStore();
  const track = tracks[index];
  const pos = order.indexOf(index);
  const upcoming = [...order.slice(pos + 1), ...order.slice(0, pos)];
  return (
    <aside className="music-now" aria-label={t("music.nowPlaying")} style={{ "--hero": track.accent }}>
      <div className="music-now-head">
        <p>{t("music.mix")}</p>
        <button type="button" className="music-icon-btn" aria-label={t("music.hideNow")} onClick={onClose}>
          <X aria-hidden="true" />
        </button>
      </div>
      <img className="music-now-cover" src={track.cover} alt="" />
      <div className="music-now-title">
        <span className="min-w-0">
          <span className="music-now-name truncate">{track.title}</span>
          <span className="music-now-artist truncate">{track.artist}</span>
        </span>
        <LikeButton id={track.id} size="md" />
      </div>
      <div className="music-queue">
        <p className="music-queue-title">{t("music.nextUp")}</p>
        {upcoming.map((i) => (
          <button key={tracks[i].id} type="button" className="music-queue-item" onClick={() => playTrack(i)}>
            <img src={tracks[i].cover} alt="" width="40" height="40" />
            <span className="min-w-0">
              <span className="music-track-title truncate">{tracks[i].title}</span>
              <span className="music-track-artist truncate">{tracks[i].artist}</span>
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
};

const PlayerBar = ({ nowOpen, onToggleNow }) => {
  const t = useT();
  const index = useMusicStore((s) => s.index);
  const track = tracks[index];
  return (
    <footer className="music-bar" aria-label={t("music.player")}>
      <div className="music-bar-track">
        <img src={track.cover} alt="" width="56" height="56" />
        <span className="min-w-0">
          <span className="music-track-title truncate">{track.title}</span>
          <span className="music-track-artist truncate">{track.artist}</span>
        </span>
        <LikeButton id={track.id} />
      </div>
      <div className="music-bar-center">
        <Controls />
        <Seek />
      </div>
      <div className="music-bar-end">
        <button
          type="button"
          className={clsx("music-icon-btn", nowOpen && "is-on")}
          aria-pressed={nowOpen}
          aria-label={t("music.nowPlaying")}
          title={t("music.nowPlaying")}
          onClick={onToggleNow}
        >
          <ListMusic aria-hidden="true" />
        </button>
        <Volume />
      </div>
    </footer>
  );
};

// Phones: a mini player above the tab bar that opens a full-screen player.
const MiniPlayer = ({ onOpen }) => {
  const t = useT();
  const { index, isPlaying, toggle, currentTime, duration } = useMusicStore();
  const track = tracks[index];
  return (
    <div className="music-mini" style={{ "--hero": track.accent }}>
      <button type="button" className="music-mini-open" onClick={onOpen} aria-label={t("music.openPlayer")}>
        <img src={track.cover} alt="" width="40" height="40" />
        <span className="min-w-0">
          <span className="music-track-title truncate">{track.title}</span>
          <span className="music-track-artist truncate">{track.artist}</span>
        </span>
      </button>
      <LikeButton id={track.id} size="md" />
      <button
        type="button"
        className="music-icon-btn is-strong is-md"
        aria-label={t(isPlaying ? "cc.pause" : "cc.play")}
        onClick={toggle}
      >
        {isPlaying ? <Pause aria-hidden="true" fill="currentColor" /> : <Play aria-hidden="true" fill="currentColor" />}
      </button>
      <span className="music-mini-progress" dir="ltr" style={{ "--p": `${duration ? (currentTime / duration) * 100 : 0}%` }} />
    </div>
  );
};

const FullPlayer = ({ onClose }) => {
  const t = useT();
  const index = useMusicStore((s) => s.index);
  const track = tracks[index];
  useBackLayer(true, onClose);
  return (
    <div className="music-full" role="dialog" aria-label={t("music.nowPlaying")} style={{ "--hero": track.accent }}>
      <div className="music-full-head">
        <button type="button" className="music-icon-btn is-md" aria-label={t("music.closePlayer")} onClick={onClose}>
          <ChevronDown aria-hidden="true" />
        </button>
        <span>
          <span className="music-eyebrow">{t("music.playingFrom")}</span>
          <strong>{t("music.mix")}</strong>
        </span>
        <span className="music-full-spacer" />
      </div>
      <img className="music-full-cover" src={track.cover} alt="" />
      <div className="music-now-title">
        <span className="min-w-0">
          <span className="music-now-name truncate">{track.title}</span>
          <span className="music-now-artist truncate">{track.artist}</span>
        </span>
        <LikeButton id={track.id} size="lg" />
      </div>
      <Seek className="is-full" />
      <Controls big />
    </div>
  );
};

const LibraryList = ({ view, go, className }) => {
  const t = useT();
  const liked = useMusicStore((s) => s.liked);
  const index = useMusicStore((s) => s.index);
  const isPlaying = useMusicStore((s) => s.isPlaying);
  const library = [
    { id: "liked", name: t("music.liked"), sub: t("music.songs", { count: liked.length }), cover: <LikedCover /> },
    { id: "mix", name: t("music.mix"), sub: `${t("music.playlist")} • ${t("music.owner")}`, cover: <MixCover /> },
  ];
  return (
    <div className={clsx("music-library", className)}>
      <p className="music-library-title">
        <Library aria-hidden="true" />
        {t("music.library")}
      </p>
      {library.map((item) => (
        <button
          key={item.id}
          type="button"
          className={clsx("music-lib-item", view === item.id && "is-active")}
          aria-current={view === item.id ? "page" : undefined}
          onClick={() => go(item.id)}
        >
          {item.cover}
          <span className="min-w-0">
            <span className="music-track-title truncate">{item.name}</span>
            <span className="music-track-artist truncate">{item.sub}</span>
          </span>
          {item.id === "mix" && isPlaying && <Bars />}
        </button>
      ))}
      <p className="music-lib-label">{t("music.artists")}</p>
      {tracks.map((track, i) => (
        <button
          key={track.id}
          type="button"
          className={clsx("music-lib-item", i === index && "is-playing")}
          onClick={() => useMusicStore.getState().playTrack(i)}
        >
          <img src={track.cover} alt="" className="is-round" width="40" height="40" loading="lazy" />
          <span className="min-w-0">
            <span className="music-track-title truncate">{track.artist}</span>
            <span className="music-track-artist truncate">{t("music.artist")}</span>
          </span>
        </button>
      ))}
    </div>
  );
};

// ── Window ────────────────────────────────────────────────────────────────

const NAV = [
  { id: "home", icon: House, label: "music.home" },
  { id: "search", icon: Search, label: "music.search" },
];

const Music = ({ data }) => {
  const t = useT();
  const { isMobile } = useWindowContext();
  const [view, setView] = useState("home");
  const [nowOpen, setNowOpen] = useState(true);
  const [fullOpen, setFullOpen] = useState(false);

  // Opened from a link with a view (e.g. #/music/liked): adjust during render.
  const [seenNonce, setSeenNonce] = useState(null);
  if (data?.view && data.nonce !== seenNonce) {
    setSeenNonce(data.nonce);
    setView(data.view);
  }

  const main = useMemo(() => {
    if (view === "search") return <SearchView />;
    if (view === "mix" || view === "liked") return <PlaylistView kind={view} />;
    if (view === "library") return <LibraryList view={view} go={setView} />;
    return <HomeView go={setView} />;
  }, [view]);

  return (
    <>
      <WindowHeader title={t("music.title")} className="music-header" />
      <div className="window-body music-shell">
        <div className={clsx("music", isMobile && "is-mobile", nowOpen && !isMobile && "has-now")}>
          {!isMobile && (
            <nav className="music-side" aria-label={t("music.title")}>
              <div className="music-panel music-nav">
                {NAV.map(({ id, icon: Icon, label }) => (
                  <button
                    key={id}
                    type="button"
                    className={clsx("music-nav-item", view === id && "is-active")}
                    aria-current={view === id ? "page" : undefined}
                    onClick={() => setView(id)}
                  >
                    <Icon aria-hidden="true" />
                    {t(label)}
                  </button>
                ))}
              </div>
              <LibraryList view={view} go={setView} className="music-panel" />
            </nav>
          )}

          <main className="music-main music-panel" key={view}>
            {main}
          </main>

          {!isMobile && nowOpen && <NowPlayingPanel onClose={() => setNowOpen(false)} />}

          {isMobile ? (
            <div className="music-mobile-foot">
              <MiniPlayer onOpen={() => setFullOpen(true)} />
              <nav className="music-tabs" aria-label={t("music.title")}>
                {[...NAV, { id: "library", icon: Library, label: "music.library" }].map(({ id, icon: Icon, label }) => (
                  <button
                    key={id}
                    type="button"
                    className={clsx(
                      "music-tab",
                      (view === id || (id === "library" && (view === "mix" || view === "liked"))) && "is-active",
                    )}
                    aria-current={view === id ? "page" : undefined}
                    onClick={() => setView(id)}
                  >
                    <Icon aria-hidden="true" />
                    {t(label)}
                  </button>
                ))}
              </nav>
            </div>
          ) : (
            <PlayerBar nowOpen={nowOpen} onToggleNow={() => setNowOpen((v) => !v)} />
          )}

          {isMobile && fullOpen && <FullPlayer onClose={() => setFullOpen(false)} />}
        </div>
      </div>
    </>
  );
};

export default Music;
