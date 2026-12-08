import { LANGUAGES } from '../../data/languages.js';
import { icon } from '../icons.js';
import { banner, interleave, pageHead, render, setActiveTab, setTheme } from '../ui/core.js';

// ---------- Méthode ----------

function viewMethod() {
  setActiveTab('method');
  setTheme('#c79bf2');
  const P = (ic, title, text) => `
    <article class="principle glass">
      <span class="orb" style="--hue:var(--theme)">${icon(ic)}</span>
      <div><h3>${title}</h3><p>${text}</p></div>
    </article>`;
  render(`
    ${banner(interleave(LANGUAGES.map((l) => l.code), [{ icon: 'lightbulb', hue: '#c79bf2' }, { icon: 'target', hue: '#f4c76b' }, { icon: 'clock', hue: '#82d0c0' }]))}
    ${pageHead({ eyebrow: 'Comment ça marche', mark: icon('lightbulb'), title: 'La méthode', lede: 'Lingua s’appuie sur les techniques d’apprentissage les mieux étayées par la recherche.' })}
    <section class="principles">
      ${P('target', 'Se tester plutôt que relire', 'Aller chercher une réponse dans sa mémoire la renforce bien plus que relire une liste. Presque tout est donc un exercice, même les nouveaux mots, testés juste après leur découverte.')}
      ${P('clock', 'Espacer les révisions', 'Chaque mot revient juste avant que tu l’oublies : dans 2 jours, puis une semaine, quelques semaines, des mois… L’app estime pour chaque mot ta mémoire et sa difficulté (algorithme libre FSRS) : les mots faciles reviennent de moins en moins, les difficiles plus souvent.')}
      ${P('layers', 'Difficulté progressive', 'Reconnaître un mot (QCM), le retrouver dans une phrase, puis l’écrire ou le comprendre à l’oral. Plus l’effort de rappel est grand, plus le mot s’ancre, tant qu’il reste à ta portée.')}
      ${P('shuffle', 'Mélanger les thèmes', 'La séance du jour alterne les paquets au lieu de les enchaîner : il faut reconnaître le bon mot, pas réciter une liste dans l’ordre.')}
      ${P('quote', 'Toujours du contexte', 'Chaque mot vient avec une phrase d’exemple traduite, et l’audio quand ton appareil a la voix. On retient mieux ce qu’on comprend en situation.')}
      ${P('bolt', 'Correction immédiate', 'Tu vois tout de suite la bonne réponse, l’exemple et les pièges. Les petites fautes de frappe sont tolérées et tu peux faire accepter un synonyme.')}
    </section>
    <p class="notice">${icon('chat')} <span><b>Pour parler couramment</b>, une appli ne suffit pas : Lingua construit ton vocabulaire et tes automatismes. Combine-la avec de vraies conversations (tandem, cours, voyages), des séries et des podcasts. Une courte séance chaque jour vaut mieux qu’une longue par semaine.</span></p>
    <h2 class="section-title">Sources</h2>
    <ul class="sources glass">
      <li>Dunlosky et al. (2013), « Improving Students’ Learning With Effective Learning Techniques », <i>Psychological Science in the Public Interest</i>. Le test et l’espacement y sont jugés les techniques les plus utiles. <a href="https://journals.sagepub.com/doi/abs/10.1177/1529100612453266" rel="noopener" target="_blank">Lien</a></li>
      <li>Roediger & Karpicke (2006), « Test-Enhanced Learning », <i>Psychological Science</i>, 17, 249-255. <a href="https://journals.sagepub.com/doi/10.1111/j.1467-9280.2006.01693.x" rel="noopener" target="_blank">Lien</a></li>
      <li>Cepeda et al. (2006), « Distributed Practice in Verbal Recall Tasks », <i>Psychological Bulletin</i>, 132(3), 354-380. <a href="https://digitalcommons.usf.edu/psy_facpub/1771/" rel="noopener" target="_blank">Lien</a></li>
    </ul>
  `);
}

export {
  viewMethod,
};
