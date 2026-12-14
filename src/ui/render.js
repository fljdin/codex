import { STATUS, isSolved } from '../game/state.js';

export function renderProgress(view, index, total) {
  view.progress.textContent = `Manche ${index + 1} / ${total}`;
}

export function renderPrompt(view, round) {
  const spoken = round.prompt
    .map(({ unit, hidden }) => (hidden ? 'syllabe manquante' : unit))
    .join(', ');

  view.prompt.setAttribute('aria-label', `Nom à compléter : ${spoken}`);
  view.prompt.replaceChildren(
    ...round.prompt.map(({ unit, hidden }) => {
      const span = document.createElement('span');
      span.className = hidden ? 'syllable is-hidden' : 'syllable';
      span.textContent = hidden ? '?' : unit;
      span.setAttribute('aria-hidden', 'true');
      return span;
    }),
  );
}

export function renderChoices(view, round, state, onChoose) {
  view.choices.replaceChildren(
    ...round.choices.map((choice) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'choice';
      button.textContent = choice;
      button.dataset.choice = choice;
      button.disabled = isSolved(state);

      if (state.selected === choice) {
        const correct = state.status === STATUS.CORRECT;
        button.classList.add(correct ? 'is-correct' : 'is-wrong');
        button.setAttribute(
          'aria-label',
          `${choice}, ${correct ? 'bonne réponse' : 'mauvaise réponse'}`,
        );
      }

      button.addEventListener('click', () => onChoose(choice));
      return button;
    }),
  );
}

export function renderFeedback(view, message, tone = '') {
  view.feedback.textContent = message;
  view.feedback.dataset.tone = tone;
}

export function renderSolved(view, solved, name) {
  view.spriteWrapper.classList.toggle('is-silhouette', !solved);
  view.spriteWrapper.classList.toggle('is-revealed', solved);
  view.sprite.alt = solved && name ? name : '';
}

export function renderCompletion(view) {
  view.choices.replaceChildren();
  view.progress.textContent = 'Terminé';
  renderFeedback(view, 'Bravo, tu as retrouvé toutes les syllabes !', 'success');
  view.next.hidden = true;
  view.replay.hidden = false;
}
