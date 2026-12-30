export type PromoPosition = "inline" | "left" | "right";

// A banner can be scrolled into view repeatedly. Count once per mounted slot
// and route, even if the user switches tabs or resizes the window.
export function observePromo(link: HTMLAnchorElement, position: PromoPosition) {
  let inView = false;
  let finished = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const visible = () => document.visibilityState === "visible" && !document.querySelector("dialog[open]");

  function cleanup() {
    finished = true;
    clearTimeout(timer);
    observer?.disconnect();
    document.removeEventListener("visibilitychange", update);
    document.removeEventListener("toggle", update, true);
    document.removeEventListener("close", update, true);
    link.removeEventListener("click", onClick);
    link.removeEventListener("auxclick", onClick);
  }

  function record() {
    if (finished || !visible()) return;
    cleanup();
    // GA4 Enhanced Measurement already sends the outbound click.
    window.gtag?.("event", "pdf_banner_view_" + position);
  }

  function onClick(event: MouseEvent) {
    // An immediate interaction also confirms exposure before the timer fires.
    if (event.isTrusted && (event.button === 0 || event.button === 1)) record();
  }

  function update() {
    clearTimeout(timer);
    if (!finished && inView && visible()) timer = setTimeout(record, 1000);
  }

  const observer = typeof IntersectionObserver === "undefined" ? null :
    new IntersectionObserver(entries => {
      for (const entry of entries) {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.5 &&
          entry.boundingClientRect.width > 0 && entry.boundingClientRect.height > 0;
        update();
      }
    }, { threshold: [0, 0.5] });
  observer?.observe(link);
  document.addEventListener("visibilitychange", update);
  document.addEventListener("toggle", update, true);
  document.addEventListener("close", update, true);
  link.addEventListener("click", onClick);
  link.addEventListener("auxclick", onClick);
  return cleanup;
}
