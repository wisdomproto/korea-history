export type PromoPosition = "inline" | "left" | "right";

// A banner can be scrolled into view repeatedly. Count once per mounted slot
// and route, even if the user switches tabs or resizes the window.
export function observePromo(link: HTMLAnchorElement, position: PromoPosition) {
  // GA4 Realtime cannot filter by hostname, link URL or link classes.
  if (!["gcnote.co.kr", "www.gcnote.co.kr"].includes(window.location.hostname)) return () => {};
  let inView = false;
  let finished = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  // A quiz dialog can show its own explanation banner, but covers page banners.
  const visible = () => document.visibilityState === "visible" &&
    Array.from(document.querySelectorAll("dialog[open]")).every(dialog => dialog.contains(link));

  function stopViewing() {
    finished = true;
    clearTimeout(timer);
    observer?.disconnect();
    document.removeEventListener("visibilitychange", update);
    document.removeEventListener("toggle", update, true);
    document.removeEventListener("close", update, true);
  }

  function record() {
    if (finished || !visible()) return;
    stopViewing();
    window.gtag?.("event", "pdf_banner_view_" + position);
  }

  function onClick(event: MouseEvent) {
    // An immediate interaction also confirms exposure before the timer fires.
    if (!event.isTrusted || (event.button !== 0 && event.button !== 1) || !visible()) return;
    record();
    // Only the live report uses this event. Period reports use the outbound link.
    window.gtag?.("event", "pdf_banner_click_" + position);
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
  return () => {
    stopViewing();
    link.removeEventListener("click", onClick);
    link.removeEventListener("auxclick", onClick);
  };
}
