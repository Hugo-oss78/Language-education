import { getLanguage } from '../../data/languages.js';
import { icon } from '../icons.js';
import { store } from '../storage.js';
import { alternatives } from '../text.js';
import { pickVoice } from '../voices.js';
import { esc, toast } from './core.js';

// ---------- Voix ----------

let voices = [];
function refreshVoices() {
  const before = voices.length;
  try { voices = window.speechSynthesis?.getVoices() || []; } catch { voices = []; }
  // Les voix arrivent parfois après l'affichage des réglages : on prévient la page (voir settings.js).
  if (voices.length !== before) window.dispatchEvent(new Event('lingua:voices'));
}
if ('speechSynthesis' in window) {
  refreshVoices();
  speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}

// Safari iOS ne laisse parler la synthèse vocale qu'après un premier appui de l'utilisateur :
// au premier contact, on prononce une phrase vide et muette, ce qui autorise ensuite la voix partout
// (prononciation automatique des cartes, Mode Enfant, TOEIC).
function unlockSpeech() {
  document.removeEventListener('touchend', unlockSpeech, true);
  document.removeEventListener('click', unlockSpeech, true);
  try {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
  } catch { /* pas de synthèse vocale */ }
}
if ('speechSynthesis' in window) {
  document.addEventListener('touchend', unlockSpeech, true);
  document.addEventListener('click', unlockSpeech, true);
}

// La meilleure voix de l'appareil pour cette langue (ou celle choisie dans les réglages) : voir voices.js.
function getVoices() {
  return voices;
}

function voiceFor(code) {
  return pickVoice(voices, getLanguage(code)?.tts || code, code);
}

function canSpeak(code) {
  return !!voiceFor(code);
}

const warnedNoVoice = new Set();
function speak(text, code, onend) {
  if (!('speechSynthesis' in window)) {
    onend?.();
    return toast('La synthèse vocale n’est pas disponible ici.');
  }
  const voice = voiceFor(code);
  if (!voice && !warnedNoVoice.has(code)) {
    warnedNoVoice.add(code);
    toast(`Pas de voix ${getLanguage(code)?.name.toLowerCase()} sur cet appareil : la prononciation peut être fausse.`);
  }
  // Un souci audio ne doit jamais bloquer un exercice.
  try {
    const utter = new SpeechSynthesisUtterance(alternatives(text)[0].replace(/…/g, ''));
    // Safari (iPhone) ignore la voix choisie si la langue indiquée ne correspond pas exactement à la sienne.
    utter.lang = voice?.lang || getLanguage(code)?.tts || code;
    if (voice) utter.voice = voice;
    utter.rate = 0.92;
    if (onend) utter.onend = utter.onerror = onend;
    speechSynthesis.cancel();
    speechSynthesis.speak(utter);
  } catch (err) {
    console.warn('Synthèse vocale indisponible', err);
    onend?.();
  }
}

// Lit une suite de phrases l'une après l'autre (chaque étape reçoit l'index en cours).
function speakSequence(texts, code, onStep) {
  let i = 0;
  let stopped = false;
  const step = () => {
    if (stopped || i >= texts.length) return onStep?.(-1);
    onStep?.(i);
    // Filet de sécurité si le navigateur ne signale jamais la fin.
    const guard = setTimeout(advance, 1500 + texts[i].length * 120);
    function advance() { clearTimeout(guard); i++; setTimeout(step, 350); }
    speak(texts[i], code, advance);
  };
  step();
  return () => { stopped = true; try { speechSynthesis.cancel(); } catch { /* rien */ } };
}

// Reconnaissance vocale (facultative, désactivée par défaut) : selon le navigateur,
// l'audio peut être envoyé au service de reconnaissance de Google ou d'Apple.
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

function canRecognize() {
  return !!Recognition && !!store.settings.recognition;
}

function recognizeOnce(code) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (v) => { if (!settled) { settled = true; resolve(v); } };
    try {
      const r = new Recognition();
      r.lang = getLanguage(code)?.tts || code;
      r.interimResults = false;
      r.maxAlternatives = 3;
      r.onresult = (e) => done([...e.results[0]].map((a) => a.transcript));
      r.onerror = () => done(null);
      r.onend = () => done(null);
      r.start();
      setTimeout(() => { try { r.stop(); } catch { /* rien */ } }, 8000);
    } catch {
      done(null);
    }
  });
}

function speakBtn(text, cls = '') {
  return `<button type="button" class="icon-btn speak ${cls}" data-say="${esc(text)}" aria-label="Écouter">${icon('speaker')}</button>`;
}

function bindSpeak(root, code) {
  root.querySelectorAll('[data-say]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    e.preventDefault();
    speak(b.dataset.say, code);
  }));
}

export {
  refreshVoices, unlockSpeech, getVoices, voiceFor, canSpeak, speak, speakSequence, Recognition,
  canRecognize, recognizeOnce, speakBtn, bindSpeak,
};
