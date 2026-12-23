// Apply the saved theme before the page paints (prevents a dark/light flash).
// Kept as a tiny external file (not inline) so the site can use a strict Content-Security-Policy.
try {
  if (localStorage.getItem('portfolio:theme') === 'light') {
    document.documentElement.dataset.theme = 'light';
    document.querySelector('meta[name="theme-color"]').content = '#f5f8fd';
  }
} catch {
  /* storage unavailable: keep the default dark theme */
}
