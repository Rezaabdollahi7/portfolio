// App registry: what lives in the dock, on the iOS home screen and in Spotlight.
// `window` = which window key the app opens; `href` = external link instead.

export const apps = [
  {
    id: "finder",
    name: "Finder",
    icon: "/images/finder.png",
    window: "finder",
    keywords: "files folders projects browse",
  },
  {
    id: "safari",
    name: "Projects",
    icon: "/images/safari.png",
    window: "safari",
    keywords: "work portfolio case studies safari",
  },
  {
    id: "notes",
    name: "Notes",
    icon: "/images/Notes.png",
    window: "notes",
    keywords: "about me bio now notes experience",
  },
  {
    id: "blog",
    name: "Blog",
    icon: "/images/blog.png",
    window: "blog",
    keywords: "blog posts writing articles weblog وبلاگ نوشته مقاله",
  },
  {
    id: "music",
    name: "Music",
    icon: "/images/music.png",
    window: "music",
    keywords: "music player songs playlist phonk spotify listen موزیک آهنگ پخش",
  },
  {
    id: "photos",
    name: "Photos",
    icon: "/images/photos.png",
    window: "photos",
    keywords: "screenshots gallery images",
  },
  {
    id: "terminal",
    name: "Terminal",
    icon: "/images/terminal.png",
    window: "terminal",
    keywords: "shell skills command line",
  },
  {
    id: "vscode",
    name: "VS Code",
    icon: "/images/microsoft_visual_studio_code.png",
    window: "vscode",
    keywords: "code editor source",
  },
  {
    id: "contact",
    name: "Contacts",
    icon: "/images/contact.webp",
    window: "contact",
    keywords: "contact email phone hire linkedin",
  },
  {
    id: "resume",
    name: "Resume",
    icon: "/images/pdf.png",
    window: "resume",
    keywords: "cv resume download pdf",
  },
  {
    id: "settings",
    name: "Settings",
    icon: "/images/settings.png",
    window: "settings",
    keywords: "preferences wallpaper appearance dark mode",
  },
  {
    id: "mail",
    name: "Mail",
    icon: "/images/mail.webp",
    window: "mail",
    keywords: "email write message contact form",
  },
  {
    id: "github",
    name: "GitHub",
    icon: "/images/github.webp",
    href: "https://github.com/Rezaabdollahi7",
    keywords: "source repositories code",
  },
  {
    id: "telegram",
    name: "Telegram",
    icon: "/images/telegram.png",
    href: "https://t.me/rezaabdollahi7",
    keywords: "message chat",
  },
  {
    id: "trash",
    name: "Trash",
    icon: "/images/trash.png",
    window: "finder",
    data: { location: "trash" },
    keywords: "old deleted",
  },
];

export const getApp = (id) => apps.find((a) => a.id === id);

// macOS dock order. "|" renders a separator.
export const dockLayout = [
  "finder",
  "safari",
  "notes",
  "blog",
  "music",
  "photos",
  "terminal",
  "vscode",
  "contact",
  "resume",
  "settings",
  "|",
  "mail",
  "github",
  "telegram",
  "|",
  "trash",
];

// iOS home screen.
export const mobileHomeApps = [
  "safari",
  "notes",
  "music",
  "photos",
  "finder",
  "terminal",
  "vscode",
  "resume",
  "blog",
  "settings",
  "github",
  "telegram",
  "trash",
];
export const mobileDockApps = ["safari", "notes", "contact", "mail"];

// Labels come from ui.js (menu.<id>).
export const menuLinks = [
  { id: "about", window: "notes" },
  { id: "projects", window: "safari" },
  { id: "blog", window: "blog" },
  { id: "resume", window: "resume" },
  { id: "contact", window: "contact" },
];

// Window titles shown in the menu bar when the window is focused.
export const windowTitles = {
  welcome: "Welcome",
  finder: "Finder",
  safari: "Safari",
  notes: "Notes",
  blog: "Blog",
  music: "Music",
  photos: "Photos",
  terminal: "Terminal",
  vscode: "Code",
  contact: "Contacts",
  resume: "Preview",
  settings: "System Settings",
  txtfile: "TextEdit",
  imgfile: "Preview",
  mail: "Mail",
};

// Which dock app a window belongs to (for running indicators).
export const windowToApp = {
  finder: "finder",
  safari: "safari",
  notes: "notes",
  blog: "blog",
  music: "music",
  photos: "photos",
  terminal: "terminal",
  vscode: "vscode",
  contact: "contact",
  resume: "resume",
  settings: "settings",
  mail: "mail",
};

export const WINDOW_KEYS = Object.keys(windowTitles);

export const wallpapers = [
  {
    id: "default",
    name: "Ventura",
    light: "/images/wallpapers/wallpaper.webp",
    dark: "/images/wallpapers/dark-default.webp",
  },
  {
    id: "nature",
    name: "Nature",
    light: "/images/wallpapers/light1.webp",
    dark: "/images/wallpapers/dark1.webp",
  },
  {
    id: "tech",
    name: "Tech",
    light: "/images/wallpapers/light2.webp",
    dark: "/images/wallpapers/dark2.webp",
  },
  {
    id: "abstract",
    name: "Abstract",
    light: "/images/wallpapers/light3.webp",
    dark: "/images/wallpapers/dark3.webp",
  },
];
