(() => {
  "use strict";

  const path = location.pathname.replace(/\/index\.html$/, "/").replace(/^\/notes$/, "/notes/");
  const live = location.protocol === "https:" &&
    location.hostname === "davidlamas.github.io" && path.startsWith("/notes/");
  const page = path === "/notes/" ? "home" : path.slice(7).replace(/\/$/, "");
  const events = [
    ["Explore", '[data-mode="explore"], [data-mode="exploration"], #view-switch [href="?view=explore"], .notes-tab[href="#explore"]'],
    ["Timeline", '#view-switch [href="?view=timeline"], .notes-tab[data-view="route"]'],
    ["Resources", '.notes-tab[data-view="resources"]'],
    ["Sources", '#sources-open, [data-open-sources]'],
    ["Research goal", '[data-concept][href="?view=explore&sel=cycle-goal"][aria-expanded="false"]'],
    ["Democracy Labs", '.notes-tab[data-mode="labs"]'],
    ["Download", 'a[download], button[data-template], #irp-download, [data-export-role]']
  ];

  window.goatcounter = {
    path: () => live ? path : null,
    referrer(referrer) {
      try {
        const url = new URL(referrer);
        if (url.origin !== location.origin && ["http:", "https:"].includes(url.protocol)) return url.origin;
      } catch {
        // A direct visit has no referrer.
      }
      return "";
    }
  };

  if (!live) return;

  document.addEventListener("click", event => {
    const target = event.target instanceof Element && event.target.closest("a, button");
    if (!target || target.matches(':disabled, [aria-current="page"], [aria-pressed="true"]')) return;

    const bibliography = target.matches("a[href]") && target.closest("#sources-dialog") &&
      /^https?:/.test(target.href) && new URL(target.href).origin !== location.origin;
    const label = bibliography ? "Bibliography link" : events.find(([, selector]) => target.matches(selector))?.[0];
    if (!label) return;

    const action = label.toLowerCase().replaceAll(" ", "-");
    window.goatcounter.count?.({
      path: () => `notes/${page}/${action}`,
      title: `${label} · ${document.title}`,
      event: true
    });
  }, { capture: true });
})();
