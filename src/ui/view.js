export function createView(root) {
  root.innerHTML = `
    <main class="game">
      <header class="game-header">
        <h1 class="game-title">Codex</h1>
        <p class="progress" data-ref="progress" aria-live="polite" aria-atomic="true"></p>
      </header>
      <p class="sr-only" id="game-instructions">
        Complète le nom du Pokémon en choisissant la syllabe manquante.
      </p>
      <section class="stage" aria-label="Nom du Pokémon à compléter">
        <div class="sprite-wrapper is-silhouette" data-ref="spriteWrapper">
          <img class="sprite" data-ref="sprite" alt="" />
        </div>
        <div class="prompt" data-ref="prompt" role="group" tabindex="-1"></div>
      </section>
      <div class="choices" data-ref="choices" role="group" aria-label="Choisis le son manquant" aria-describedby="game-instructions"></div>
      <p class="feedback" data-ref="feedback" role="status" aria-live="polite" aria-atomic="true"></p>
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
