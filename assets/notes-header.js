(() => {
  const header = document.querySelector("body.notes-page > .notes-header");
  if (!header) return;

  // Keep anchor targets and sticky side navigation clear of the wrapped header.
  const updateOffset = () => {
    document.documentElement.style.setProperty("--notes-header-offset", `${header.offsetHeight}px`);
  };

  updateOffset();
  new ResizeObserver(updateOffset).observe(header);
})();
