const passcode = '2203';
const screens = [...document.querySelectorAll('.screen')];
const passcodeForm = document.querySelector('#passcode-form');
const code = document.querySelector('#code');
const codeEntry = document.querySelector('.code-entry');
const codeSlots = [...document.querySelectorAll('.code-slots span')];
const errorMessage = document.querySelector('#code-error');
const chapterStatus = document.querySelector('#chapter-status');
const albumViewer = document.querySelector('.album-viewer');
const viewerPhoto = albumViewer.querySelector('img');
const keepsakeField = document.querySelector('.keepsake-field');

let unlocked = false;
let clusterIsOpening = false;

function clearFeedback() {
  code.removeAttribute('aria-invalid');
  codeEntry.removeAttribute('data-invalid');
  errorMessage.textContent = '';
  document.body.classList.remove('code-miss');
}

function updateCode() {
  code.value = code.value.replace(/\D/g, '').slice(0, 4);
  codeSlots.forEach((slot, index) => {
    slot.textContent = code.value[index] ? '•' : '';
  });
}

function showScreen(id) {
  if (!unlocked && id !== 'intro' && id !== 'passcode') return;

  const next = document.getElementById(id);
  screens.forEach(screen => { screen.hidden = screen !== next; });
  document.body.dataset.screen = id;

  const chapterLabel = next.dataset.chapter;
  chapterStatus.hidden = !chapterLabel;
  chapterStatus.textContent = chapterLabel || '';

  if (id === 'intro') {
    unlocked = false;
    code.value = '';
    updateCode();
    clearFeedback();
    document.querySelectorAll('details[open]').forEach(details => { details.open = false; });
  }

  window.scrollTo(0, 0);
  next.querySelector('h1').focus({ preventScroll: true });
}

const memories = [...document.querySelectorAll('.memory')];
memories.forEach((memory, index) => {
  const previous = memories[index - 1];
  const next = memories[index + 1];
  memory.querySelector('[data-memory-back]').dataset.go = previous?.id ?? 'welcome';

  const nextButton = memory.querySelector('[data-memory-next]');
  if (next) {
    nextButton.dataset.go = next.id;
    nextButton.hidden = false;
  }
});

document.querySelectorAll('[data-go]').forEach(button => {
  button.addEventListener('click', () => showScreen(button.dataset.go));
});

keepsakeField.querySelectorAll('.album-cluster').forEach(cluster => {
  cluster.addEventListener('click', async () => {
    const album = document.getElementById(cluster.getAttribute('aria-controls'));
    if (clusterIsOpening || album.open) return;

    cluster.focus({ preventScroll: true });
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const field = keepsakeField.getBoundingClientRect();
      const card = cluster.getBoundingClientRect();
      const dx = field.left + field.width / 2 - card.left - card.width / 2;
      const dy = field.top + field.height / 2 - card.top - card.height / 2;

      clusterIsOpening = true;
      cluster.classList.add('is-zooming');
      const zoom = cluster.animate([
        { transform: 'translate(0, 0) scale(1)' },
        { transform: `translate(${dx}px, ${dy}px) scale(1.4)` },
      ], { duration: 320, easing: 'cubic-bezier(.22, .7, .26, 1)' });
      await zoom.finished;
      cluster.classList.remove('is-zooming');
      clusterIsOpening = false;
    }

    if (document.body.dataset.screen === 'life-with-you') album.showModal();
  });
});

document.querySelectorAll('.album-photo').forEach(button => {
  button.addEventListener('click', () => {
    const photo = button.querySelector('img');
    viewerPhoto.src = photo.src;
    viewerPhoto.alt = photo.alt;
    albumViewer.showModal();
  });
});

const secretAlbum = document.querySelector('.secret-album');
const secretSections = [...secretAlbum.querySelectorAll('.secret-part')];
const secretButtons = [...secretAlbum.querySelectorAll('.secret-switch button')];

secretButtons.forEach(button => {
  button.addEventListener('click', () => {
    const sectionId = button.getAttribute('aria-controls');
    secretButtons.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    secretSections.forEach(section => { section.hidden = section.id !== sectionId; });
    secretAlbum.scrollTop = 0;
  });
});

const letterScreen = document.querySelector('.letter-memory');
const envelope = letterScreen.querySelector('.letter-envelope');
const envelopeScene = letterScreen.querySelector('.letter-envelope-scene');
const photoBurst = letterScreen.querySelector('.letter-burst');
const letterPaper = letterScreen.querySelector('.letter-paper');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const art = envelope.querySelector('.envelope-art');
const garden = letterScreen.querySelector('.letter-garden');
for (let i = 0; i < 26; i++) {
  const petal = document.createElement('span');
  petal.textContent = ['♡', '✦', '❀', '♥'][i % 4];
  petal.style.cssText = `left:${(i * 37) % 99}%;top:${i * 3.9}%;font-size:${12 + i % 5 * 5}px;animation-delay:-${i * .73}s`;
  garden.append(petal);
}

envelope.addEventListener('pointermove', event => {
  if (reducedMotion.matches || envelope.disabled) return;
  const rect = envelope.getBoundingClientRect();
  art.style.rotate = `${((event.clientX - rect.left) / rect.width - .5) * 8}deg`;
});
envelope.addEventListener('pointerleave', () => art.style.removeProperty('rotate'));

async function playPhotoBurst() {
  const scrapbookImages = document.querySelectorAll('.memory img[src], .memory[data-memory-photo]');
  const photoUrls = new Set([...scrapbookImages].map(item => new URL(
    item.dataset.memoryPhoto || item.getAttribute('src'), document.baseURI,
  ).href));
  const loadedPhotos = [...photoUrls].map(src => new Promise(resolve => {
    const photo = new Image();
    photo.alt = '';
    photo.addEventListener('load', () => resolve(photo), { once: true });
    photo.addEventListener('error', () => resolve(null), { once: true });
    photo.src = src;
  }));

  const [photos] = await Promise.all([
    Promise.all(loadedPhotos),
    new Promise(resolve => window.setTimeout(resolve, 650)),
  ]);
  if (document.body.dataset.screen !== letterScreen.id) return;

  const scene = envelopeScene.getBoundingClientRect();
  const seal = art.getBoundingClientRect();
  const originX = seal.left + seal.width / 2 - scene.left;
  const originY = seal.top + seal.height * .2 - scene.top;
  const spreadX = Math.min(originX, scene.width - originX) - 30;
  const readyPhotos = photos.filter(Boolean);
  photoBurst.append(...readyPhotos);

  const animations = readyPhotos.map((photo, index) => {
    const angle = index * 2.39996;
    const spread = 0.57 + (index % 8) * 0.057;
    const dx = Math.cos(angle) * spreadX * spread;
    const dy = Math.sin(angle) * scene.height * .36 * spread + 40;
    const twist = (index % 7 - 3) * 9;
    photo.style.left = `${originX}px`;
    photo.style.top = `${originY}px`;

    return photo.animate([
      { opacity: 0, transform: 'translate(-50%, -50%) scale(.16)' },
      { opacity: 1, transform: `translate(calc(-50% + ${dx * .62}px), calc(-50% + ${dy * .62}px)) rotate(${twist * .75}deg)`, offset: .38 },
      { opacity: 1, transform: `translate(calc(-50% + ${dx * .85}px), calc(-50% + ${dy * .86}px)) rotate(${twist}deg)`, offset: .73 },
      { opacity: 0, transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${twist}deg) scale(.65)` },
    ], { duration: 1350, delay: index * 26, easing: 'ease-out' });
  });

  await Promise.allSettled(animations.map(animation => animation.finished));
  photoBurst.replaceChildren();
}

envelope.addEventListener('click', async () => {
  envelope.disabled = true;
  envelope.classList.add('is-opening');

  art.style.removeProperty('rotate');
  let start;
  if (!reducedMotion.matches) {
    await playPhotoBurst();
    if (document.body.dataset.screen === letterScreen.id) {
      const note = art.querySelector('.folded-note');
      const lift = note.animate([
        { transform: 'translateY(0)' },
        { transform: 'translateY(-116%) rotate(-4deg)', offset: .68 },
        { transform: 'translateY(-116%) scale(1.13)' },
      ], { duration: 920, easing: 'ease-in-out', fill: 'forwards' });
      envelope.animate({ translate: ['0 0', '0 27%'] }, {
        duration: 920, easing: 'ease-in-out', fill: 'forwards',
      });
      await lift.finished;
      start = note.getBoundingClientRect();
    }
  }

  envelope.setAttribute('aria-expanded', 'true');
  envelopeScene.hidden = true;
  letterPaper.hidden = false;
  if (document.body.dataset.screen === letterScreen.id) {
    letterPaper.querySelector('h2').focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (start?.width && !reducedMotion.matches) {
      const end = letterPaper.getBoundingClientRect();
      const scale = start.width / end.width;
      const crop = Math.max(0, end.height - start.height / scale);
      letterPaper.animate([
        { transform: `translate(${start.left - end.left}px, ${start.top - end.top}px) scale(${scale})`, clipPath: `inset(0 0 ${crop}px)` },
        { transform: 'translate(0,0) scale(1)', clipPath: 'inset(0 0 0px)' },
      ], { duration: 1050, easing: 'cubic-bezier(.22,.7,.2,1)' });
    }
  }
});

const replies = letterScreen.querySelector('.letter-replies');
const love = replies.querySelector('.love-reply');
const hearts = letterScreen.querySelector('.reply-hearts');
replies.querySelector('.tease-reply').addEventListener('click', () => {
  const before = love.getBoundingClientRect().left;
  replies.classList.toggle('swapped');
  const distance = before - love.getBoundingClientRect().left;
  if (!reducedMotion.matches) {
    for (const button of replies.querySelectorAll('button')) {
      button.animate({ translate: [`${button === love ? distance : -distance}px 0`, '0 0'] },
        { duration: 280, easing: 'ease-out' });
    }
  }
  love.focus({ preventScroll: true });
  if (reducedMotion.matches) love.click();
  else window.setTimeout(() => {
    if (!hug.open && !letterScreen.hidden) love.click();
  }, 300);
});
const hug = document.querySelector('.hug');
const pair = hug.querySelector('.hug-pair');
for (const bear of document.querySelectorAll('.mascot .bear')) {
  pair.append(bear.cloneNode(true));
}
for (const bear of pair.querySelectorAll('.bear')) {
  const sleeve = document.createElement('div');
  sleeve.className = 'hug-sleeve ' + bear.classList[1];
  pair.append(sleeve);
}
function playHug() {
  hug.querySelectorAll('.hug-spark').forEach(spark => spark.remove());
  for (const animation of hug.querySelector('.hug-scene').getAnimations({ subtree: true })) {
    animation.currentTime = 0;
    animation.play();
  }
  if (reducedMotion.matches) return;
  for (let i = -8; i <= 8; i++) {
    const spark = document.createElement('span');
    spark.className = 'hug-spark';
    spark.textContent = i % 2 ? '♥' : '✦';
    hug.querySelector('.hug-scene').append(spark);
    const angle = i * .19;
    spark.animate([
      { transform: 'scale(.2)', opacity: 0 },
      { opacity: 1, offset: .25 },
      { transform: `translate(${Math.sin(angle)*18}em,${-Math.cos(angle)*16}em) rotate(${i*6}deg)`, opacity: 0 },
    ], { delay: 1100 + Math.abs(i)*35, duration: 1600, easing: 'ease-out' })
      .finished.then(() => spark.remove(), () => spark.remove());
  }
}
hug.querySelector('.hug-again').addEventListener('click', playHug);
love.addEventListener('click', () => {
  hearts.textContent = '💞';
  love.classList.add('chosen');
  hug.showModal();
  playHug();
});

code.addEventListener('input', () => {
  updateCode();
  clearFeedback();
});

document.querySelector('.keypad').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;

  if (button.hasAttribute('data-clear')) {
    code.value = '';
  } else if (button.hasAttribute('data-delete')) {
    code.value = code.value.slice(0, -1);
  } else if (code.value.length < 4) {
    code.value += button.dataset.digit;
  }

  updateCode();
  clearFeedback();
});

passcodeForm.addEventListener('submit', event => {
  event.preventDefault();
  clearFeedback();

  if (code.value === passcode) {
    unlocked = true;
    code.value = '';
    updateCode();
    showScreen('welcome');
    return;
  }

  code.setAttribute('aria-invalid', 'true');
  codeEntry.setAttribute('data-invalid', '');

  if (code.value.length < 4) {
    errorMessage.textContent = 'Four little digits, sona. ♡';
    return;
  }

  code.value = '';
  updateCode();
  errorMessage.textContent = 'Password jno na , bohut mar khabe';
  document.body.classList.add('code-miss');
});
