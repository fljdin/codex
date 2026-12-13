export function createView(root) {
  root.innerHTML = `
    <main class="game">
      <header class="game-header">
        <h1 class="game-title">Codex</h1>
        <p class="progress" data-ref="progress"></p>
      </header>
      <section class="stage" aria-label="Nom du Pokémon à compléter">
        <div class="sprite-wrapper is-silhouette" data-ref="spriteWrapper">
          <img class="sprite" data-ref="sprite" alt="Pokémon mystère" />
        </div>
        <div class="prompt" data-ref="prompt"></div>
      </section>
      <div class="choices" data-ref="choices" role="group" aria-label="Choisis le son manquant"></div>
      <p class="feedback" data-ref="feedback" aria-live="polite"></p>
      <button class="next" data-ref="next" type="button" hidden>Suivant</button>
      <button class="replay" data-ref="replay" type="button" hidden>Rejouer</button>
    </main>
  `;

  const byRef = (name) => root.querySelector(`[data-ref="${name}"]`);

  return {
    progress: byRef('progress'),
    spriteWrapper: byRef('spriteWrapper'),
    sprite: byRef('sprite'),
    prompt: byRef('prompt'),
    choices: byRef('choices'),
    feedback: byRef('feedback'),
    next: byRef('next'),
    replay: byRef('replay'),
  };
}
