// The hero paints and animates with HTML and CSS alone (see "intro" in style.css).
// Scroll motion, sliders and cursor load once the page has loaded and is idle, or at the first interaction.
let started = false;
const events = ['pointerdown', 'wheel', 'touchstart', 'keydown'];
function start() {
  if (started) return;
  started = true;
  events.forEach((e) => removeEventListener(e, start));
  import('./motion.js');
}
events.forEach((e) => addEventListener(e, start, { passive: true }));
const idle = () => (window.requestIdleCallback ? requestIdleCallback(start, { timeout: 1200 }) : setTimeout(start, 200));
if (document.readyState === 'complete') idle();
else addEventListener('load', idle);
