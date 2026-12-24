const passcode = '2203';
const screens = [...document.querySelectorAll('.screen')];
const passcodeForm = document.querySelector('#passcode-form');
const code = document.querySelector('#code');
const codeEntry = document.querySelector('.code-entry');
const codeSlots = [...document.querySelectorAll('.code-slots span')];
const errorMessage = document.querySelector('#code-error');
const chapterStatus = document.querySelector('#chapter-status');

let unlocked = false;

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
