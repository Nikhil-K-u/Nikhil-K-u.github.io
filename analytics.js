// Privacy-friendly visitor stats with GoatCounter (no cookies, no banner).
//
// To turn it on: sign up free at https://www.goatcounter.com/signup, pick a
// code (for example "nikhil-k-u"), and put it below. Leave it empty to keep
// analytics off. Stats are then at https://<code>.goatcounter.com
export const GOATCOUNTER_CODE = 'nikhilnkup';

// only count the real site, not local runs or branch previews
const enabled = !!GOATCOUNTER_CODE && location.hostname === 'nikhil-k-u.github.io';

if (enabled) {
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.dataset.goatcounter = `https://${GOATCOUNTER_CODE}.goatcounter.com/count`;
  document.head.appendChild(s);
}

// Record an event such as "path/ai" or "resume/security". Safe to call
// before the script loads or when analytics is off.
export function track(name) {
  if (!enabled) return;
  const send = () => window.goatcounter.count({ path: `event/${name}`, title: name, event: true });
  if (window.goatcounter && window.goatcounter.count) send();
  else setTimeout(() => window.goatcounter && window.goatcounter.count && send(), 1500);
}

// Count resume downloads and story reads anywhere on the page.
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a) return;
  const href = a.getAttribute('href') || '';
  if (href.endsWith('.pdf')) track(`resume/${href.split('/').pop().replace('.pdf', '')}`);
  else if (href.startsWith('stories/')) track(`story/${href.split('/').pop().replace('.html', '')}`);
  else if (href.startsWith('mailto:')) track('contact/email');
  else if (href.includes('linkedin.com')) track('contact/linkedin');
  else if (href.includes('github.com')) track('contact/github');
});
