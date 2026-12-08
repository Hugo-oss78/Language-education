import { getLanguage, LANGUAGES } from '../../data/languages.js';
import { flag, icon } from '../icons.js';
import { activeProfile, profiles } from '../profiles.js';
import { downloadBackup, isFullBackup, lastBackup, restoreFull } from '../backup.js';
import { importJson, resetAll, save, store, today } from '../storage.js';
import { rankVoices, savedVoiceId, saveVoiceId, voiceId, voiceLabel } from '../voices.js';
import { app, banner, esc, interleave, pageHead, render, setActiveTab, setTheme, toast } from '../ui/core.js';
import { getVoices, Recognition, speak, voiceFor } from '../ui/speech.js';

// ---------- Réglages ----------

let settingsShown = false; // les réglages ont déjà été affichés (on peut les redessiner sans risque)
window.addEventListener('lingua:voices', () => {
  if (settingsShown && location.hash.startsWith('#/settings')) viewSettings();
});

function viewSettings() {
  setActiveTab('settings');
  setTheme('#82d0c0');
  const s = store.settings;
  const me = activeProfile();
  render(`
    ${banner(interleave(LANGUAGES.map((l) => l.code), [{ icon: 'sliders', hue: '#82d0c0' }, { icon: 'headphones', hue: '#c79bf2' }]))}
    ${pageHead({ eyebrow: 'Carnet de langues', mark: icon('sliders'), title: 'Réglages', lede: 'Adapte les séances à ton rythme.' })}
    <a class="add-word glass" href="#/profiles" id="profiles-link" style="--rim:${me.hue}">
      <span class="orb" style="--hue:${me.hue}">${icon('users')}</span>
      <span class="hero-body"><strong>Profil : ${esc(me.name)}</strong><span class="muted small">${profiles().length > 1 ? `${profiles().length} profils sur cet appareil · changer ou en ajouter` : 'Ajouter un profil pour une autre personne'}</span></span>
      ${icon('arrow')}
    </a>
    <form id="settings" class="settings glass">
      <fieldset>
        <legend>Type d’exercices</legend>
        <label><input type="radio" name="mode" value="auto" ${s.mode !== 'flash' ? 'checked' : ''}> Varié et progressif (recommandé)</label>
        <label><input type="radio" name="mode" value="flash" ${s.mode === 'flash' ? 'checked' : ''}> Cartes à retourner uniquement</label>
      </fieldset>
      <label class="row">Nouveaux mots par jour et par langue
        <input type="number" name="newPerDay" min="0" max="100" value="${s.newPerDay}">
      </label>
      <label class="row switch"><span>Prononcer automatiquement</span>
        <input type="checkbox" name="autoSpeak" ${s.autoSpeak ? 'checked' : ''}>
      </label>
      <label class="row switch"><span>Reconnaissance vocale (exercices « À toi de le dire »)
        <small class="muted">${Recognition
          ? 'Selon le navigateur, ta voix peut être envoyée au service de Google ou d’Apple pour être transcrite. Désactivée par défaut.'
          : 'Non disponible dans ce navigateur : tu t’auto-évalues après avoir répété.'}</small></span>
        <input type="checkbox" name="recognition" ${s.recognition ? 'checked' : ''} ${Recognition ? '' : 'disabled'}>
      </label>
    </form>

    <h2 class="section-title">Voix sur cet appareil</h2>
    <p class="muted small">Lingua choisit la voix la plus naturelle de ton appareil. Tu peux en essayer d’autres : la qualité varie beaucoup d’une voix à l’autre, surtout sur les phrases.</p>
    <ul class="voices glass" id="voices">
      ${LANGUAGES.map((l) => {
        const ranked = rankVoices(getVoices(), l.tts);
        if (!ranked.length) return `<li><span class="lang-flag sm">${flag(l.code)}</span><span>${l.name}</span><span class="chip">Aucune : pas d’exercices d’écoute</span></li>`;
        const chosen = savedVoiceId(l.code);
        return `<li class="voice-row">
          <span class="lang-flag sm">${flag(l.code)}</span>
          <label class="voice-pick"><span>${l.name}</span>
            <select data-voice="${l.code}" aria-label="Voix pour ${l.name.toLowerCase()}">
              <option value="">Automatique · ${esc(voiceLabel(ranked[0]))}</option>
              ${ranked.map((v) => `<option value="${esc(voiceId(v))}" ${chosen === voiceId(v) ? 'selected' : ''}>${esc(voiceLabel(v))}</option>`).join('')}
            </select>
          </label>
          <button type="button" class="icon-btn" data-try="${l.code}" aria-label="Écouter la voix ${l.name.toLowerCase()}">${icon('speaker')}</button>
        </li>`;
      }).join('')}
    </ul>
    <p class="muted small voice-help">${icon('lightbulb')} <b>Pour une voix plus naturelle sur iPhone</b> : Réglages → Accessibilité → Contenu énoncé → Voix,
      choisis la langue puis télécharge une voix marquée « Améliorée » ou « Premium » (le chemin peut varier selon la version d’iOS).
      Elle apparaîtra ensuite dans la liste ci-dessus. Sur Android, les voix se gèrent dans les réglages de « Synthèse vocale ».</p>

    <h2 class="section-title">Sauvegarde</h2>
    <p class="muted small">Tout est enregistré uniquement sur cet appareil. La sauvegarde complète réunit dans un seul fichier
      tous les profils et leur progression, les TOEIC blancs, le Mode Enfant et les voix choisies.
      Garde-la à l’abri (Fichiers, iCloud, e-mail…) pour tout retrouver sur un autre appareil.</p>
    <p class="small" id="last-backup">${lastBackup() ? `${icon('check')} Dernière sauvegarde : ${new Date(lastBackup()).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}` : `${icon('lightbulb')} Aucune sauvegarde pour l’instant.`}</p>
    <div class="btn-row">
      <button class="btn primary" id="export">${icon('check')} Sauvegarder tout</button>
      <label class="btn">Restaurer<input type="file" id="import" accept="application/json,.json" hidden></label>
      <button class="btn danger" id="reset">Effacer ce profil</button>
    </div>
    <p class="muted small about">Lingua · tes données restent sur ton appareil (sauf l’audio, si tu actives la reconnaissance vocale).</p>
  `);

  app.querySelector('#settings').addEventListener('change', (e) => {
    const f = e.currentTarget;
    s.mode = f.mode.value;
    s.newPerDay = Math.max(0, Math.min(100, parseInt(f.newPerDay.value, 10) || 0));
    s.autoSpeak = f.autoSpeak.checked;
    s.recognition = f.recognition.checked;
    toast(save() ? 'Réglages enregistrés' : 'Impossible d’enregistrer sur cet appareil');
  });

  settingsShown = true;

  // Voix : choix enregistré par langue, et essai sur une phrase (c'est sur les phrases que la différence s'entend).
  const SAMPLES = {
    en: 'Hello! I was wondering if you could help me find the station.',
    es: '¡Hola! ¿Me podría decir dónde está la estación, por favor?',
    id: 'Halo! Permisi, stasiunnya di mana, ya?',
    ne: 'नमस्ते! बस बिसौनी कहाँ छ?',
    ar: 'مرحبا! من فضلك، أين محطة القطار؟',
  };
  app.querySelectorAll('[data-voice]').forEach((sel) => sel.addEventListener('change', () => {
    saveVoiceId(sel.dataset.voice, sel.value || null);
    const v = voiceFor(sel.dataset.voice);
    toast(`Voix ${getLanguage(sel.dataset.voice).name.toLowerCase()} : ${v ? v.name : 'aucune'}`);
    speak(SAMPLES[sel.dataset.voice] || '', sel.dataset.voice);
  }));
  app.querySelectorAll('[data-try]').forEach((b) => b.addEventListener('click', () => speak(SAMPLES[b.dataset.try] || '', b.dataset.try)));

  app.querySelector('#export').addEventListener('click', () => {
    downloadBackup(today());
    toast('Sauvegarde complète téléchargée');
    viewSettings();
  });

  // Restaurer : une sauvegarde complète remplace tout (après confirmation) ;
  // une ancienne sauvegarde (un seul profil) remplace la progression du profil en cours.
  app.querySelector('#import').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (isFullBackup(parsed)) {
        if (!confirm('Remplacer toutes les données de cet appareil (profils, Mode Enfant, TOEIC) par celles de la sauvegarde ?')) return;
        restoreFull(parsed);
        location.hash = '#/';
        location.reload();
        return;
      }
      importJson(text);
      toast('Sauvegarde importée dans ce profil');
      viewSettings();
    } catch (err) {
      toast(`Import impossible : ${err instanceof SyntaxError ? 'fichier illisible' : err.message}`);
    }
  });

  app.querySelector('#reset').addEventListener('click', () => {
    if (!confirm(`Effacer la progression, les réglages et les mots perso du profil « ${me.name} » ?`)) return;
    resetAll();
    toast('Tout a été effacé');
    viewSettings();
  });
}

export {
  viewSettings,
};
