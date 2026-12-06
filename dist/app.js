const $ = (selector) => document.querySelector(selector);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const music = $('#backgroundMusic');
const musicButton = $('#musicButton');
const musicLabel = $('#musicLabel');
const cover = $('#cover');

const params = new URLSearchParams(location.search);
const guest = (params.get('to') || '').trim().slice(0, 65).replace(/[<>]/g, '');
if (guest && guest.toLowerCase() !== 'guest') {
  $('#coverGuest').textContent = `Especially for ${guest}`;
  $('#heroGuest').textContent = `Dear ${guest}, we would love to celebrate with you.`;
}

function setMusicState(isPlaying) {
  musicButton.setAttribute('aria-pressed', String(isPlaying));
  musicButton.setAttribute('aria-label', isPlaying ? 'Pause music' : 'Play music');
  musicLabel.textContent = isPlaying ? 'Sound on' : 'Sound off';
}
async function playMusic() {
  music.volume = .16;
  try { await music.play(); setMusicState(true); } catch { setMusicState(false); }
}
musicButton.addEventListener('click', () => {
  if (music.paused) playMusic();
  else { music.pause(); setMusicState(false); }
});

document.body.classList.add('covered');
$('#openButton').addEventListener('click', async () => {
  cover.classList.add('opened');
  document.body.classList.remove('covered');
  await playMusic();
  window.setTimeout(() => { cover.hidden = true; }, reducedMotion ? 20 : 1250);
  window.scrollTo({top:0,behavior:'instant'});
  $('.site-header .brand').focus({preventScroll:true});
}, {once:true});

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, {rootMargin:'0px 0px -7% 0px',threshold:.08});
document.querySelectorAll('.reveal').forEach((element, i) => {
  if (reducedMotion) element.classList.add('visible');
  else { element.style.transitionDelay = `${Math.min(i % 4 * 95, 285)}ms`; observer.observe(element); }
});

// The photo travels more slowly than the page, giving the opening a quiet, cinematic depth.
let ticking = false;
function updateScroll() {
  ticking = false;
  if (reducedMotion) return;
  const y = Math.min(window.scrollY, window.innerHeight);
  $('.hero-photo').style.transform = `scale(1.08) translate3d(0,${y * .13}px,0)`;
  const heroCopy = $('.hero-inner');
  heroCopy.style.transform = `translate3d(0,${y * .08}px,0)`;
  heroCopy.style.opacity = String(Math.max(.25, 1 - y / window.innerHeight));
}
window.addEventListener('scroll', () => {
  if (!ticking) { ticking = true; requestAnimationFrame(updateScroll); }
}, {passive:true});

const gallery = $('#galleryDialog');
const galleryImage = gallery.querySelector('img');
const photoOrder = [3,1,4,2,5];
let photoIndex = 0;
function showPhoto(index) {
  photoIndex = (index + photoOrder.length) % photoOrder.length;
  galleryImage.src = `assets/photo-${photoOrder[photoIndex]}.webp`;
  galleryImage.alt = `Mohit and Pooja, photograph ${photoIndex + 1} of ${photoOrder.length}`;
  $('#photoCounter').textContent = `${photoIndex + 1} / ${photoOrder.length}`;
}
document.querySelectorAll('.gallery-item').forEach((item, index) => item.addEventListener('click', () => {
  showPhoto(index);
  gallery.showModal();
}));
$('#previousPhoto').addEventListener('click', () => showPhoto(photoIndex - 1));
$('#nextPhoto').addEventListener('click', () => showPhoto(photoIndex + 1));
gallery.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showPhoto(photoIndex - 1);
  if (event.key === 'ArrowRight') showPhoto(photoIndex + 1);
});

[gallery].forEach(dialog => {
  dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
});

$('#shareButton').addEventListener('click', async () => {
  const url = new URL('/', location.href).href;
  try {
    await navigator.clipboard.writeText(url);
    $('#shareStatus').textContent = 'Website link copied — ready to share.';
  } catch {
    const input = document.createElement('textarea');
    input.value = url; input.style.position = 'fixed'; input.style.opacity = '0';
    document.body.append(input); input.select();
    const copied = document.execCommand('copy'); input.remove();
    $('#shareStatus').textContent = copied ? 'Website link copied — ready to share.' : url;
  }
});
