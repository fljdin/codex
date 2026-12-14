import { GEN1_CORPUS } from '../data/gen1.js';
import { buildSession } from '../game/session.js';
import { choose, createRoundState, isSolved } from '../game/state.js';
import { createAudio } from '../services/audio.js';
import { createView } from './view.js';
import { preloadSprite } from './sprite-loader.js';
import {
  renderChoices,
  renderCompletion,
  renderFeedback,
  renderProgress,
  renderPrompt,
  renderSolved,
} from './render.js';
import './styles.css';

const view = createView(document.querySelector('#app'));
const audio = createAudio();

document.addEventListener('pointerdown', () => audio.unlock(), { once: true, passive: true });

let session = [];
let roundIndex = 0;
let roundState = null;
let roundToken = 0;

const currentRound = () => session[roundIndex];

function applySprite(url) {
  view.sprite.alt = '';
  if (url) {
    view.sprite.src = url;
  } else {
    view.sprite.removeAttribute('src');
  }
}

async function showRound() {
  const token = ++roundToken;
  const round = currentRound();
  roundState = createRoundState(round);
  view.next.disabled = true;

  const spriteUrl = await preloadSprite(round.entry);
  if (token !== roundToken) {
    return;
  }

  applySprite(spriteUrl);
  renderProgress(view, roundIndex, session.length);
  renderPrompt(view, round);
  renderChoices(view, round, roundState, handleChoose);
  renderSolved(view, false);
  renderFeedback(view, '');

  view.next.hidden = true;
  view.replay.hidden = true;
  view.next.disabled = false;

  const nextEntry = session[roundIndex + 1]?.entry;
  if (nextEntry) {
    preloadSprite(nextEntry);
  }
}

function handleChoose(choice) {
  const previous = roundState;
  roundState = choose(roundState, choice);
  if (roundState === previous) {
    return;
  }

  const round = currentRound();

  if (isSolved(roundState)) {
    renderSolved(view, true, round.entry.name);
    renderFeedback(view, 'Bravo !', 'success');
    renderChoices(view, round, roundState, handleChoose);
    audio.playSuccess();
    view.next.hidden = false;
    view.next.textContent = roundIndex === session.length - 1 ? 'Terminer' : 'Suivant';
    view.next.focus();
  } else {
    renderFeedback(view, 'Essaie encore…', 'nudge');
    renderChoices(view, round, roundState, handleChoose);
    audio.playNudge();
    findChoice(view, choice)?.focus();
  }
}

async function handleNext() {
  if (view.next.disabled) {
    return;
  }
  view.next.disabled = true;

  if (roundIndex < session.length - 1) {
    roundIndex += 1;
    await showRound();
    view.prompt.focus();
  } else {
    renderCompletion(view);
    view.replay.focus();
  }
}

function findChoice(view, choice) {
  return Array.from(view.choices.children).find(
    (button) => button.dataset.choice === choice,
  );
}

async function startGame({ focusPrompt = false } = {}) {
  session = buildSession(GEN1_CORPUS, { level: 1 });
  roundIndex = 0;
  view.replay.disabled = true;
  await showRound();
  view.replay.disabled = false;
  if (focusPrompt) {
    view.prompt.focus();
  }
}

view.next.addEventListener('click', handleNext);
view.replay.addEventListener('click', () => startGame({ focusPrompt: true }));

startGame();
