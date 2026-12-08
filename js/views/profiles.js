import { LANGUAGES } from '../../data/languages.js';
import { icon } from '../icons.js';
import {
  activeProfile, addProfile, MAX_PROFILES, profiles, profileSummary, removeProfile, renameProfile,
  switchProfile,
} from '../profiles.js';
import {
  app, banner, esc, interleave, pageHead, plural, render, setActiveTab, setTheme, toast,
} from '../ui/core.js';

// ---------- Profils adultes : « Qui apprend ? » ----------

function initial(name) {
  return esc([...name.trim()][0]?.toUpperCase() || '?');
}

function viewProfiles() {
  setActiveTab('settings');
  setTheme('#c79bf2');
  const active = activeProfile();
  const list = profiles();
  render(`
    ${banner(interleave(LANGUAGES.map((l) => l.code), [{ icon: 'users', hue: '#c79bf2' }, { icon: 'heart', hue: '#f07fa0' }]), { compact: true })}
    ${pageHead({
      back: { href: '#/settings', label: 'Réglages' },
      eyebrow: 'Profils',
      mark: icon('users'),
      title: 'Qui apprend ?',
      lede: 'Chaque profil a sa propre progression, ses réglages, ses mots et ses TOEIC blancs, sur cet appareil.',
    })}
    <section class="profile-list" id="profiles">
      ${list.map((p) => {
        const sum = profileSummary(p.id);
        const on = p.id === active.id;
        return `
        <div class="profile-card glass${on ? ' active' : ''}" style="--rim:${p.hue};--hue:${p.hue}" data-id="${p.id}">
          <span class="avatar">${initial(p.name)}</span>
          <span class="hero-body">
            <strong>${esc(p.name)}</strong>
            <span class="muted small">${plural(sum.learned, 'mot vu', 'mots vus')}${sum.lastDay ? ` · dernière séance le ${sum.lastDay.split('-').reverse().join('/')}` : ''}</span>
          </span>
          ${on ? '<span class="badge due">En cours</span>' : `<button type="button" class="btn small primary" data-use="${p.id}">Choisir</button>`}
          <span class="profile-actions">
            <button type="button" class="icon-btn small" data-rename="${p.id}" aria-label="Renommer ${esc(p.name)}">${icon('pen')}</button>
            ${on ? '' : `<button type="button" class="icon-btn small" data-remove="${p.id}" aria-label="Supprimer ${esc(p.name)}">${icon('x')}</button>`}
          </span>
        </div>`;
      }).join('')}
    </section>
    ${list.length < MAX_PROFILES ? `
      <form id="add-profile" class="settings glass">
        <label>Ajouter un profil
          <input name="name" maxlength="24" placeholder="Prénom (ex. : Marion)" autocomplete="off" required>
        </label>
        <button class="btn primary" type="submit">${icon('plus')} Ajouter</button>
      </form>` : `<p class="muted small">${MAX_PROFILES} profils au maximum.</p>`}
    <p class="notice">${icon('lightbulb')} <span>Les profils ne sont pas protégés par un mot de passe : ils servent à partager l’appareil en famille, pas à cacher sa progression.</span></p>
  `);

  const use = (id) => {
    if (!switchProfile(id)) return toast('Impossible de changer de profil.');
    // On recharge l'app pour lire les données du profil choisi.
    location.hash = '#/';
    location.reload();
  };
  app.querySelectorAll('[data-use]').forEach((b) => b.addEventListener('click', () => use(b.dataset.use)));
  app.querySelectorAll('[data-rename]').forEach((b) => b.addEventListener('click', () => {
    const p = profiles().find((x) => x.id === b.dataset.rename);
    const name = prompt('Nouveau prénom :', p?.name || '');
    if (name === null) return;
    try { renameProfile(p.id, name); viewProfiles(); } catch (err) { toast(err.message); }
  }));
  app.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => {
    const p = profiles().find((x) => x.id === b.dataset.remove);
    if (!p || !confirm(`Supprimer le profil « ${p.name} » et toute sa progression ? C’est définitif.`)) return;
    try { removeProfile(p.id); toast(`Profil « ${p.name} » supprimé`); viewProfiles(); } catch (err) { toast(err.message); }
  }));
  app.querySelector('#add-profile')?.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const id = addProfile(e.currentTarget.name.value);
      const p = profiles().find((x) => x.id === id);
      toast(`Profil « ${p.name} » créé`);
      viewProfiles();
    } catch (err) { toast(err.message); }
  });
}

export {
  viewProfiles,
};
