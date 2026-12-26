(() => {
  const header = document.querySelector("body.notes-page > .notes-header");
  if (!header) return;

  // Keep anchor targets and sticky side navigation clear of the wrapped header.
  const updateOffset = () => {
    document.documentElement.style.setProperty("--notes-header-offset", `${header.offsetHeight}px`);
  };

  updateOffset();
  new ResizeObserver(updateOffset).observe(header);

  // Native dialogs return focus to the control that had it when opened.
  header.addEventListener("click", event => {
    const trigger = event.target.closest('.notes-header-action[aria-haspopup="dialog"]');
    if (!trigger || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    trigger.focus({ preventScroll: true });
  }, { capture: true });

  // The reading edition's Sources link becomes a button when enhanced.
  header.addEventListener("keydown", event => {
    const trigger = event.target.closest('a.notes-header-action[role="button"]');
    if (!trigger || event.key !== " ") return;
    event.preventDefault();
    if (!event.repeat) trigger.click();
  });
})();
