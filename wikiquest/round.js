const questions = [
  ['Albert Einstein', 'I was born in Germany and worked in a Swiss patent office. I developed the theory of relativity.', 'My most famous equation is E = mc².'],
  ['Serena Williams', 'I won 23 Grand Slam singles titles. My sister and I also won Olympic gold together in doubles.', 'My sister’s name is Venus.'],
  ['Leonardo da Vinci', 'I filled notebooks with sketches of flying machines and painted The Last Supper.', 'You can see my Mona Lisa at the Louvre.']
];
const form = document.querySelector('#round');
const input = form.querySelector('input');
const get = id => document.getElementById(id);
let index = 0, lives, finished;

function showLives() {
  get('lives').textContent = '♥'.repeat(lives) + '♡'.repeat(3 - lives);
  get('lives').setAttribute('aria-label', lives + ' lives left');
}
function start() {
  finished = false;
  lives = 3;
  showLives();
  get('clue').textContent = questions[index][1];
  get('status').textContent = '';
  get('hint').disabled = false;
  get('hint').textContent = 'Use hint (1)';
  get('skip').textContent = 'Give up';
  form.querySelector('.entry').hidden = false;
  input.value = '';
}
function end(message) {
  finished = true;
  get('status').textContent = message + ' ' + questions[index][0] + '.';
  form.querySelector('.entry').hidden = true;
  get('hint').disabled = true;
  get('skip').textContent = 'Next question →';
  get('skip').focus({preventScroll:true});
}
get('skip').onclick = () => {
  if (!finished) return end('The answer was');
  index = (index + 1) % questions.length;
  start();
  input.focus();
};
get('hint').onclick = () => {
  get('clue').textContent += ' ' + questions[index][2];
  get('hint').textContent = 'Hint used (0)';
  get('hint').disabled = true;
  input.focus();
};
function clean(name) {
  return name.toLowerCase().replace(/[^a-z]/g, '');
}
// Allow one insertion, deletion, substitution or adjacent swap.
function closeEnough(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (a[i] === b[i]) i++;
  const tail = a.slice(i + 1);
  return tail === b.slice(i) || a.slice(i) === b.slice(i + 1) ||
    tail === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
form.onsubmit = event => {
  event.preventDefault();
  if (finished) return;
  const guess = clean(input.value);
  const name = questions[index][0];
  if (!guess) {
    get('status').textContent = 'Enter a name to guess.';
    return input.focus();
  }
  if ([name, name.slice(name.indexOf(' ') + 1)].some(n => closeEnough(guess, clean(n)))) {
    return end('Thank you for your contribution! It’s');
  }
  lives--;
  showLives();
  if (!lives) return end('Out of lives! It was');
  get('status').textContent = 'Try again. ' + (lives === 1 ? 'One life left.' : 'Two lives left.');
  input.focus();
  input.select();
};
start();
form.hidden = false;


const demoLink = document.querySelector('.tabs a[href="#round"]');
get('dismiss').onclick = () => {
  form.hidden = true;
  demoLink.focus({preventScroll:true});
  if (location.hash === '#round') history.replaceState(null, '', location.pathname + location.search);
};
document.querySelectorAll('a[href="#round"]').forEach(link => {
  link.addEventListener('click', () => {
    form.hidden = false;
    (finished ? get('skip') : input).focus({preventScroll:true});
  });
});
