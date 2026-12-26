// Dates that update by themselves, so nothing needs editing on the day.
//
// M.Tech classes begin on 23 Jan 2027 (IIT Patna Spring 2027 calendar). From
// then on the site shows MTECH.after instead of MTECH.before, and every resume
// link opens the matching PDF in resumes/2027/. If the start moves, change
// `starts` here; nothing else needs to change.
const MTECH = {
  starts: '2027-01-23T00:00:00+05:30',
  before: 'Starting Jan 2027',
  after: '2027 – 2028 (Expected)',
};

const started = Date.now() >= Date.parse(MTECH.starts);

export const mtechDates = started ? MTECH.after : MTECH.before;

export const resumeFile = (path) =>
  started ? path.replace(/resumes\/(?!2027\/)/, 'resumes/2027/') : path;

// Static HTML: resume links, <... data-mtech-dates> and <... data-year>.
document.querySelectorAll('a[href*="resumes/"]').forEach((a) => {
  a.setAttribute('href', resumeFile(a.getAttribute('href')));
});
document.querySelectorAll('[data-mtech-dates]').forEach((el) => { el.textContent = mtechDates; });
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
