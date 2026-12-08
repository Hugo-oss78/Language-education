import { LANGUAGES } from '../../data/languages.js';
import { flag, icon } from '../icons.js';
import { backupDue, downloadBackup, lastBackup, snoozeReminder } from '../backup.js';
import { activeProfile, profiles } from '../profiles.js';
import { store, streak, today } from '../storage.js';
import {
  banner, counts, DEFAULT_HUE, esc, interleave, langAttrs, loadLanguage, newLeftToday, pageHead, pct,
  plural, progressBar, render, setActiveTab, setTheme,
} from '../ui/core.js';

// ---------- Accueil ----------

async function viewHome() {
  setActiveTab('home');
  setTheme(DEFAULT_HUE);
  const rows = await Promise.all(LANGUAGES.map(async (l) => {
    const { decks } = await loadLanguage(l.code);
    return { l, c: counts(decks.flatMap((d) => d.cards)) };
  }));
  const s = streak();
  const me = activeProfile();
  const seenCount = Object.values(store.progress).filter((st) => st?.seen).length;
  const last = rows.find((r) => r.l.code === store.settings.lastLang);

  render(`
    ${banner(interleave(LANGUAGES.map((l) => l.code), [
      { icon: 'chat', hue: '#f09a6a' }, { icon: 'book', hue: '#7fb6d9' }, { icon: 'plane', hue: '#82d0c0' }, { icon: 'star', hue: '#f4c76b' },
    ]))}
    ${pageHead({
      eyebrow: 'Carnet de langues',
      title: 'Lingua',
      lede: 'Un mot à la fois, un peu plus loin chaque jour.',
      saved: s ? `<b class="gold">${plural(s, 'jour')} d’affilée</b> · sauvegardé sur cet appareil` : 'Sauvegardé sur cet appareil',
    })}
    ${backupDue(seenCount) ? `
      <div class="notice glass backup-reminder" id="backup-reminder">
        ${icon('lightbulb')}
        <span><b>Pense à sauvegarder.</b> ${lastBackup() ? 'Ta dernière sauvegarde date de plus d’un mois.' : 'Ta progression n’existe que sur cet appareil.'}
          Un fichier suffit pour tout retrouver si tu changes de téléphone.
          <span class="btn-row"><button type="button" class="btn small primary" id="backup-now">Sauvegarder</button><button type="button" class="btn small" id="backup-later">Plus tard</button></span></span>
      </div>` : ''}
    ${profiles().length > 1 ? `
      <a class="profile-chip glass" href="#/profiles" id="profile-chip" style="--hue:${me.hue}">
        <span class="avatar small">${esc([...me.name][0]?.toUpperCase() || '?')}</span>
        <span>Profil : <b>${esc(me.name)}</b></span>
        <span class="muted small">changer</span>
      </a>` : ''}
    ${last ? `
      <a class="hero glass" href="#/session/${last.l.code}/all" style="--rim:var(--gold)">
        <span class="lang-flag">${flag(last.l.code)}</span>
        <span class="hero-body">
          <span class="kicker">Reprendre</span>
          <strong>${last.l.name}</strong>
          <span class="muted small">${last.c.due ? `<b class="gold">${last.c.due} à revoir</b> · ` : ''}${plural(Math.min(newLeftToday(last.l.code), last.c.fresh), 'nouveau mot', 'nouveaux mots')}</span>
        </span>
        <span class="hero-go">${icon('arrow')}</span>
      </a>` : ''}
    <h2 class="section-title">Quelle langue aujourd’hui ?</h2>
    <section class="lang-list">
      ${rows.map(({ l, c }) => `
        <a class="lang-card glass" href="#/lang/${l.code}" style="--rim:${l.hue}">
          <span class="lang-flag">${flag(l.code)}</span>
          <span class="lang-info">
            <strong>${l.name}</strong>
            <span class="muted" ${langAttrs(l)}>${l.native}</span>
            ${progressBar(pct(c.seen, c.total), `${l.name} : mots vus`)}
          </span>
          <span class="badges">
            ${c.due ? `<span class="badge due">${c.due} à revoir</span>` : ''}
            <span class="badge">${c.seen}/${c.total}</span>
          </span>
        </a>`).join('')}
    </section>
    <a class="method-link glass toeic-link" href="#/toeic" style="--rim:#7fb6d9">
      <span class="orb" style="--hue:#7fb6d9">${icon('trophy')}</span>
      <span class="hero-body"><strong>TOEIC blanc</strong><span class="muted small">Teste ton anglais au format TOEIC : score estimé et niveau</span></span>
      ${icon('arrow')}
    </a>
    <a class="method-link glass kids-link" href="#/kids" style="--rim:#7fd1c7">
      <span class="orb" style="--hue:#7fd1c7">${icon('users')}</span>
      <span class="hero-body"><strong>Mode Enfant</strong><span class="muted small">Premiers mots pour les 2–5 ans, en 5 langues, avec un parent</span></span>
      ${icon('arrow')}
    </a>
    <a class="method-link glass" href="#/method" style="--rim:#c79bf2">
      <span class="orb" style="--hue:#c79bf2">${icon('lightbulb')}</span>
      <span class="hero-body"><strong>La méthode</strong><span class="muted small">Pourquoi Lingua te fait travailler comme ça</span></span>
      ${icon('arrow')}
    </a>
  `);
  document.getElementById('backup-now')?.addEventListener('click', () => {
    downloadBackup(today());
    document.getElementById('backup-reminder')?.remove();
  });
  document.getElementById('backup-later')?.addEventListener('click', () => {
    snoozeReminder(7);
    document.getElementById('backup-reminder')?.remove();
  });
}

export {
  viewHome,
};
