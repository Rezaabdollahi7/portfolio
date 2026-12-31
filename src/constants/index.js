export * from "./profile";
export * from "./projects";
export * from "./apps";
export * from "./notes";
export * from "./finder";
export * from "./vscode";

// Neutral fallback before live Tehran weather arrives — never flashes fake
// values like "24° Clear" that could contradict the fetched forecast.
export const weatherFallback = {
  city: "Tehran",
  temperature: null,
  high: null,
  low: null,
  condition: null,
  code: null,
  live: false,
};
