(() => {
  const header = document.querySelector("body.notes-page > .notes-header");
  if (!header) return;

  // Keep anchor targets and sticky side navigation clear of the wrapped header.
  const updateOffset = () => {
    document.documentElement.style.setProperty("--notes-header-offset", `${header.offsetHeight}px`);
  };

  updateOffset();
  new ResizeObserver(updateOffset).observe(header);

  header.addEventListener("click", event => {
    const trigger = event.target.closest('.notes-header-action[aria-haspopup="dialog"][aria-controls]');
    if (!trigger || event.defaultPrevented || event.button !== 0) return;
    if (trigger.matches("a") && (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)) return;

    const dialog = document.getElementById(trigger.getAttribute("aria-controls"));
    if (!dialog?.showModal || dialog.open) return;

    event.preventDefault();
    // The native dialog restores focus to the trigger when dismissed.
    trigger.focus({ preventScroll: true });
    dialog.showModal();
  });

  // The reading edition's Sources link becomes a button when enhanced.
  header.addEventListener("keydown", event => {
    const trigger = event.target.closest('a.notes-header-action[role="button"]');
    if (!trigger || event.key !== " ") return;
    event.preventDefault();
    if (!event.repeat) trigger.click();
  });
})();
