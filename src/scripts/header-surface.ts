// At the top, share the opening section's background instead of painting a band.
// Retain the existing 50% translucent header when content scrolls underneath it.
const updateHeaderSurface = () => {
  document.body.dataset.atPageTop = String(window.scrollY <= 1);
};
updateHeaderSurface();
window.addEventListener('scroll', updateHeaderSurface, { passive: true });
window.addEventListener('pageshow', updateHeaderSurface);
