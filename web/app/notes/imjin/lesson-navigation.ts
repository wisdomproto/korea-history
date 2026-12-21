type Layer = "quiz" | "source" | "evidence" | "material";
type Changes = Record<string, string | number | null>;
export const clearQuiz = { quiz: null, pair: null, enlarge: null, review: null, material: null, compare: null };

export function navigate(changes: Changes, layer?: Layer, replace = false) {
  const url = new URL(window.location.href);
  url.hash = "";
  for (const [key, value] of Object.entries(changes)) {
    if (value === null) url.searchParams.delete(key);
    else url.searchParams.set(key, String(value));
  }
  const method = replace ? "replaceState" : "pushState";
  window.history[method]({ imjinLayer: layer }, "", url);
}

export function dismiss(layer: Layer, fallback: Changes) {
  // Shared links may open a dialog without any underlying entry in this tab.
  if (window.history.state?.imjinLayer === layer) window.history.back();
  else navigate(fallback, undefined, true);
}
