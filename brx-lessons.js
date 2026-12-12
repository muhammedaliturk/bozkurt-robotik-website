const section = document.querySelector('#videos');
const video = section.querySelector('video');
const title = section.querySelector('.lesson-current');
const links = [...section.querySelectorAll('li a')];
const formats = [...section.querySelectorAll('[data-format]')];
const transcript = section.querySelector('.lesson-text');

const listPosition = section.querySelector('.lesson-list h3 span');
const captions = JSON.parse(section.querySelector('script[type="application/json"]').textContent);
let current = 0;
let mode = 'main';

function updateLesson(index, shouldPlay) {
  current = index;
  const link = links[index];
  const prefix = link.dataset.prefix;
  section.dataset.mode = mode;
  formats.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.format === mode)));
  links.forEach((entry,i) => {
    if (i === index) entry.setAttribute('aria-current', 'true');
    else entry.removeAttribute('aria-current');
    entry.href = entry.dataset.prefix + mode + '.mp4';
    const duration = entry.querySelector('time');
    duration.textContent = duration.dataset[mode];
  });
  listPosition.textContent = (index + 1) + ' / ' + links.length;
  title.textContent = link.dataset.name;
  video.setAttribute('aria-label', title.textContent);
  video.poster = prefix + mode + '.webp';
  if (video.src !== link.href) video.src = link.href;
  start.hidden = shouldPlay;
  start.style.backgroundImage = 'url("' + video.poster + '")';
  syncCaption();
  transcript.replaceChildren(...captions[index][mode].map(line => {
    const para = document.createElement('p');
    para.textContent = line;
    return para;
  }));
  if (shouldPlay) {
    video.play().catch(() => { /* Browser controls remain available if playback is blocked. */ });
    if (window.matchMedia('(max-width:880px)').matches) section.querySelector('.lesson-screen').scrollIntoView({block:'start'});
  }
}
links.forEach((link,index) => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  updateLesson(index, true);
}));
formats.forEach(button => button.addEventListener('click', () => {
  if (button.dataset.format === mode) return;
  mode = button.dataset.format;
  updateLesson(current, !video.paused);
}));
const start = document.createElement('button');
start.type = 'button';
start.className = 'lesson-start';
start.setAttribute('aria-label', document.documentElement.lang === 'en' ? 'Play video' : 'Videoyu oynat');
video.after(start);
start.addEventListener('click', () => {
  video.play().then(() => video.focus({preventScroll:true})).catch(() => { start.hidden = true; });
});
video.addEventListener('playing', () => { start.hidden = true; });
video.addEventListener('error', () => { start.hidden = true; });
const screenCaption = section.querySelector('.lesson-caption');
function syncCaption() {
  const cues = captions[current][mode + 'Cues'];
  let cue = cues[0][1];
  for (const [start,text] of cues) {
    if (start > video.currentTime) break;
    cue = text;
  }
  if (screenCaption.textContent !== cue) screenCaption.textContent = cue;
}
video.addEventListener('timeupdate', syncCaption);
updateLesson(0, false);
section.querySelector('details').hidden = false;
