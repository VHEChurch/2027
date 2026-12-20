/* Calendrier 2027 · Love Expression Assembly
   Site statique ; données dans Supabase (tables cal_*). Lecture libre, écriture avec le code des serviteurs. */
(() => {
'use strict';
const CFG = window.CAL_CONFIG;
const API = CFG.supabaseUrl + '/rest/v1';
const ANNEE = 2027;

const GEMS = ['GEM Amour', 'GEM Patience', 'GEM Joie', 'GEM Bonté', 'GEM Fidélité'];
const DEPTS = ['Accueil et gestion du culte', 'Amis des Nouveaux', 'Bloom (jeunesse)', 'Classe de baptême et Académie',
  'Cœur d’Honneur (social)', 'Communication et médias', 'Comptabilité', 'Ecodim', 'Eden', 'Évangélisation',
  'Événements spéciaux', 'Intercession', 'Mobilisation', 'Protocole', 'Sainte-Cène', 'Sonorisation',
  'The Voice of Love', 'Traduction'];
const ORGAS = ['Pastorale', ...GEMS, ...DEPTS];
const PUBLICS = { hommes: 'Hommes', femmes: 'Femmes', enfants: 'Enfants', jeunesse: 'Jeunesse' };
const NIVEAUX = { eglise: 'Toute l’Église', groupe: 'Groupe précis', cible: 'Public ciblé' };
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const JC = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const H0 = 7, H1 = 23, PX = 48; // grille horaire : de 7 h à 23 h, 52 px par heure

const IC = {
  cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  heure: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  lieu: '<svg viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/></svg>',
  pers: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.6c2.4.1 4 1.6 4.5 4.4"/></svg>',
  orga: '<svg viewBox="0 0 24 24"><path d="M4 20V9l8-5 8 5v11"/><path d="M9.5 20v-5.5h5V20"/></svg>',
  rep: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 13.6-5.7L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.6 5.7L4 15.5M4 20v-4.5h4.5"/></svg>',
  g: '<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>',
  d: '<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  ok: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/></svg>',
  suppr: '<svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/></svg>',
  dl: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg>',
  lien: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  etoile: '<svg viewBox="0 0 24 24"><path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/></svg>',
};

/* ---------- utilitaires ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d, 12)); };
const isoD = (dt) => iso(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
const ajoute = (s, n) => { const d = parse(s); d.setUTCDate(d.getUTCDate() + n); return isoD(d); };
const jourSem = (s) => parse(s).getUTCDay();
const lundi = (s) => ajoute(s, -((jourSem(s) + 6) % 7));
const finMois = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
// Heure d'Edmonton : UTC−6 fixe (l'Alberta reste à UTC−6 depuis le 1er novembre 2026).
const maintenant = () => new Date(Date.now() - 6 * 3600e3);
const aujourdhui = () => isoD(maintenant());
const hm = (t) => { if (!t) return ''; const [h, m] = t.split(':'); return `${+h} h${m !== '00' ? ' ' + m : ''}`; };
const minutes = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const dateLongue = (s, annee = true) => { const d = parse(s); return `${JOURS[d.getUTCDay()]} ${d.getUTCDate() === 1 ? '1er' : d.getUTCDate()} ${MOIS[d.getUTCMonth()]}${annee ? ' ' + d.getUTCFullYear() : ''}`; };
const dateCourte = (s) => { const d = parse(s); return `${d.getUTCDate()} ${MOIS[d.getUTCMonth()].slice(0, 4).replace(/\.$/, '')}${MOIS[d.getUTCMonth()].length > 4 ? '.' : ''}`; };
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));
const debutAnnee = () => { const a = aujourdhui(); return a.startsWith(String(ANNEE)) ? a : `${ANNEE}-01-01`; };
const stock = {
  lire(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  ecrire(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage bloqué */ } },
};

/* ---------- données ---------- */
const S = { acts: [], charge: false, erreur: null, filtres: stock.lire('cal27-filtres', { cat: '', niv: '', pub: '', grp: '' }), jourSel: null };

async function api(chemin, opts = {}) {
  const r = await fetch(API + chemin, { ...opts, headers: { apikey: CFG.cle, Authorization: 'Bearer ' + CFG.cle, 'Content-Type': 'application/json', ...(opts.headers || {}) } });
  const t = await r.text();
  const j = t ? JSON.parse(t) : null;
  if (!r.ok) { const e = new Error((j && (j.message || j.hint)) || r.statusText); e.code = j && j.message; throw e; }
  return j;
}
async function charger() {
  try {
    S.acts = await api('/cal_activites?select=*&order=date_debut.asc.nullslast,heure_debut.asc.nullsfirst&limit=5000');
    S.charge = true; S.erreur = null;
  } catch (e) { S.erreur = e.message; }
}
const rpc = (f, corps) => api('/rpc/' + f, { method: 'POST', body: JSON.stringify(corps) });

/* ---------- filtres et sélection ---------- */
function passe(a) {
  const f = S.filtres;
  if (f.cat && a.categorie !== f.cat) return false;
  if (f.niv && a.niveau !== f.niv) return false;
  if (f.pub && !(a.niveau === 'cible' && (a.publics || []).includes(f.pub))) return false;
  if (f.grp && a.groupe !== f.grp && a.organisateur !== f.grp) return false;
  return true;
}
const visibles = () => S.acts.filter(passe);
const leJour = (d, liste = visibles()) => liste.filter((a) => a.date_debut && a.date_debut <= d && (a.date_fin || a.date_debut) >= d).sort(ordre);
function ordre(a, b) {
  const pa = a.date_fin && a.date_fin !== a.date_debut ? 0 : a.heure_debut ? 2 : 1;
  const pb = b.date_fin && b.date_fin !== b.date_debut ? 0 : b.heure_debut ? 2 : 1;
  if (pa !== pb) return pa - pb;
  if ((a.heure_debut || '') !== (b.heure_debut || '')) return (a.heure_debut || '').localeCompare(b.heure_debut || '');
  if (a.categorie !== b.categorie) return a.categorie === 'majeure' ? -1 : 1;
  return a.titre.localeCompare(b.titre, 'fr');
}
const serieDe = (a) => (a.serie ? S.acts.filter((x) => x.serie === a.serie).sort((x, y) => (x.date_debut || '').localeCompare(y.date_debut || '')) : [a]);
const classeEv = (a) => `ev ${a.categorie}${a.categorie === 'mineure' && a.niveau === 'groupe' ? ' groupe' : ''}${a.categorie === 'majeure' && a.type ? ' t-' + a.type : ''}`;
const couleur = (a) => a.categorie === 'mineure' ? (a.niveau === 'groupe' ? '#6a4f93' : 'var(--terra)') :
  ({ champions: '#2d2240', jeune: '#c9a35a', seminaire: 'var(--terra)', camp: '#8a5f1e', gospel: '#8a5f1e', couples: '#8a5f1e', integration: '#8a5f1e', bapteme: '#8a5f1e', academie: '#8a5f1e' }[a.type] || 'var(--vin)');
function horaire(a) {
  if (!a.heure_debut) return a.date_fin && a.date_fin !== a.date_debut ? 'Toute la journée' : 'Horaire à préciser';
  return hm(a.heure_debut) + (a.heure_fin ? ' – ' + hm(a.heure_fin) : '');
}
function quandTexte(a) {
  if (!a.date_debut) return a.mois ? `Date à préciser · ${MOIS[a.mois - 1]} ${ANNEE}` : 'Date à préciser';
  if (a.date_fin && a.date_fin !== a.date_debut) {
    const d1 = parse(a.date_debut), d2 = parse(a.date_fin);
    const memeMois = d1.getUTCMonth() === d2.getUTCMonth();
    return `Du ${JOURS[d1.getUTCDay()]} ${d1.getUTCDate() === 1 ? '1er' : d1.getUTCDate()}${memeMois ? '' : ' ' + MOIS[d1.getUTCMonth()]} au ${dateLongue(a.date_fin)}`;
  }
  return dateLongue(a.date_debut).replace(/^./, (c) => c.toUpperCase());
}
function publicTexte(a) {
  if (a.niveau === 'groupe') return `${a.groupe || 'Groupe précis'} · réservé à ses membres`;
  if (a.niveau === 'cible') return `Toute l’Église · ${(a.publics || []).map((p) => PUBLICS[p] || p).join(', ') || 'public ciblé'}`;
  return 'Toute l’Église';
}
function badges(a) {
  const b = [`<span class="badge ${a.categorie === 'majeure' ? 'maj' : 'min'}">${a.categorie === 'majeure' ? 'Activité majeure' : 'Activité mineure'}</span>`];
  if (a.niveau === 'groupe') b.push(`<span class="badge grp">${esc(a.groupe || 'Groupe')}</span>`);
  if (a.niveau === 'cible') (a.publics || []).forEach((p) => b.push(`<span class="badge or">${esc(PUBLICS[p] || p)}</span>`));
  if (a.niveau === 'eglise') b.push('<span class="badge">Toute l’Église</span>');
  return `<div class="badges">${b.join('')}</div>`;
}
const pastille = (a, d) => {
  const multi = a.date_fin && a.date_fin !== a.date_debut;
  let suffixe = '';
  if (multi && d) { const n = Math.round((parse(d) - parse(a.date_debut)) / 864e5) + 1; const t = Math.round((parse(a.date_fin) - parse(a.date_debut)) / 864e5) + 1; suffixe = ` · ${n}/${t}`; }
  return `<button class="${classeEv(a)}" data-act="${a.id}" title="${esc(a.titre)}">${a.heure_debut ? `<span class="h">${hm(a.heure_debut)}</span>` : ''}<span class="t">${esc(a.titre)}${suffixe}</span></button>`;
};

/* ---------- routeur ---------- */
const app = $('#app');
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const [vue, arg] = h.split('/');
  return { vue: vue || 'mois', arg };
}
function aller(h) { if (location.hash === h) rendre(); else location.hash = h; }
window.addEventListener('hashchange', () => rendre(true));

function rendre(defiler) {
  const { vue, arg } = route();
  $$('.onglets a').forEach((a) => a.classList.toggle('actif', (a.dataset.onglet === 'ajout') === (vue === 'ajouter' || vue === 'modifier')));
  if (vue === 'ajouter') return pageForm(null, arg);
  if (vue === 'modifier') { const a = S.acts.find((x) => x.id === arg); return pageForm(a || null, null, a ? (route().mode || stock.lire('cal27-mode-' + arg, 'une')) : null); }
  pageCal(vue, arg);
  if (vue === 'activite' && arg) { const a = S.acts.find((x) => x.id === arg); if (a) fiche(a); }
  if (defiler && vue !== 'activite') window.scrollTo({ top: 0 });
}

/* ---------- page calendrier ---------- */
function pageCal(vue, arg) {
  if (!S.charge) { app.innerHTML = S.erreur ? `<div class="page"><div class="vide">Le calendrier n’a pas pu se charger (${esc(S.erreur)}). Vérifiez la connexion, puis rechargez la page.</div></div>` : '<div class="page"><div class="chargement">Chargement du calendrier…</div></div>'; return; }
  if (vue === 'activite') vue = stock.lire('cal27-vue', 'mois');
  if (!['annee', 'mois', 'semaine', 'jour', 'liste'].includes(vue)) vue = 'mois';
  stock.ecrire('cal27-vue', vue);
  let d = arg && /^\d{4}-\d{2}(-\d{2})?$/.test(arg) ? (arg.length === 7 ? arg + '-01' : arg) : (stock.lire('cal27-date') || debutAnnee());
  if (!d.startsWith(String(ANNEE))) d = d < `${ANNEE}` ? `${ANNEE}-01-01` : `${ANNEE}-12-31`;
  stock.ecrire('cal27-date', d);
  
  app.innerHTML = `<div class="page">
    <div class="entete-page">
      <div>
        <div class="kicker">Église Vases d’Honneur <i>✦</i> Edmonton</div>
        <h1>L’année <em>2027</em>, ensemble</h1>
        <p class="chapo">Toutes les activités de l’Église pour 2027 : mois par mois, semaine par semaine, jour par jour, avec les heures. Les grands rendez-vous sont déjà programmés ; chaque département ajoute les siens.</p>
      </div>
      <a class="btn primaire" href="#/ajouter">${IC.plus}Ajouter une activité</a>
    </div>
    ${barreOutils(vue, d)}
    ${barreFiltres()}
    <div class="cle-ev"><span><i style="background:var(--vin)"></i>Activité majeure</span><span><i style="background:#2d2240"></i>Mercredis des Champions</span><span><i style="background:#c9a35a"></i>Jeûne</span><span><i style="background:var(--terra)"></i>Séminaire du jeûne</span><span><i style="background:var(--terra-pale);box-shadow:inset 3px 0 0 var(--terra)"></i>Activité mineure</span><span><i style="background:#6a4f93"></i>Groupe précis</span></div>
    <div id="vue">${({ annee: vueAnnee, mois: vueMois, semaine: vueSemaine, jour: vueJour, liste: vueListe })[vue](d)}</div>
    ${blocAPreciser()}
  </div>`;
  brancherCal(vue, d);
}
function periode(vue, d) {
  const dt = parse(d);
  if (vue === 'annee') return `Année <em>${ANNEE}</em>`;
  if (vue === 'mois' || vue === 'liste') return `${MOIS[dt.getUTCMonth()]} <em>${dt.getUTCFullYear()}</em>`;
  if (vue === 'semaine') { const l = lundi(d), dim = ajoute(l, 6); const a = parse(l), b = parse(dim); return a.getUTCMonth() === b.getUTCMonth() ? `${a.getUTCDate()} – ${b.getUTCDate()} ${MOIS[b.getUTCMonth()]}` : `${a.getUTCDate()} ${MOIS[a.getUTCMonth()].slice(0, 4)}. – ${b.getUTCDate()} ${MOIS[b.getUTCMonth()].slice(0, 4)}.`; }
  return dateLongue(d, false);
}
function voisin(vue, d, s) {
  const dt = parse(d);
  if (vue === 'mois' || vue === 'liste') { let m = dt.getUTCMonth() + 1 + s, y = dt.getUTCFullYear(); if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } return iso(y, m, 1); }
  if (vue === 'semaine') return ajoute(lundi(d), 7 * s);
  if (vue === 'jour') return ajoute(d, s);
  return d;
}
function barreOutils(vue, d) {
  const p = voisin(vue, d, -1), n = voisin(vue, d, 1);
  const horsAnnee = (x) => !x.startsWith(String(ANNEE)) && !(vue === 'semaine' && ajoute(x, 6).startsWith(String(ANNEE)));
  const vues = [['annee', 'Année'], ['mois', 'Mois'], ['semaine', 'Semaine'], ['jour', 'Jour'], ['liste', 'Liste']];
  return `<div class="outils">
    <div class="nav-date">
      ${vue !== 'annee' ? `<a class="btn icone" href="#/${vue}/${p}" aria-label="Période précédente" ${horsAnnee(p) ? 'aria-disabled="true" tabindex="-1" style="opacity:.3;pointer-events:none"' : ''}>${IC.g}</a>` : ''}
      <h2 class="titre-periode">${periode(vue, d)}</h2>
      ${vue !== 'annee' ? `<a class="btn icone" href="#/${vue}/${n}" aria-label="Période suivante" ${horsAnnee(n) ? 'aria-disabled="true" tabindex="-1" style="opacity:.3;pointer-events:none"' : ''}>${IC.d}</a>` : ''}
      ${vue !== 'annee' ? `<a class="btn discret" href="#/${vue}/${debutAnnee()}">${aujourdhui().startsWith(String(ANNEE)) ? 'Aujourd’hui' : 'Début de l’année'}</a>` : ''}
    </div>
    <nav class="vues" aria-label="Affichage">${vues.map(([k, l]) => `<a href="#/${k}/${d}" class="${k === vue ? 'actif' : ''}">${l}</a>`).join('')}</nav>
  </div>`;
}
function barreFiltres() {
  const f = S.filtres;
  const p = (k, v, l, pt) => `<button class="puce ${f[k] === v ? 'on' : ''}" data-f="${k}" data-v="${v}">${pt ? `<i class="pt" style="background:${pt}"></i>` : ''}${l}</button>`;
  const groupes = [...new Set([...GEMS, ...DEPTS, ...S.acts.map((a) => a.groupe).filter(Boolean)])];
  return `<div class="filtres" role="group" aria-label="Filtres">
    <span class="lib">Afficher</span>
    ${p('cat', '', 'Tout')}${p('cat', 'majeure', 'Majeures', 'var(--vin)')}${p('cat', 'mineure', 'Mineures', 'var(--terra)')}
    <span class="sep-v"></span>
    <select data-fs="niv" class="${f.niv ? 'on' : ''}" aria-label="Niveau"><option value="">Tous les niveaux</option>${Object.entries(NIVEAUX).map(([k, l]) => `<option value="${k}" ${f.niv === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <select data-fs="pub" class="${f.pub ? 'on' : ''}" aria-label="Public"><option value="">Tous les publics</option>${Object.entries(PUBLICS).map(([k, l]) => `<option value="${k}" ${f.pub === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
    <select data-fs="grp" class="${f.grp ? 'on' : ''}" aria-label="GEM ou département"><option value="">GEM et départements</option>
      <optgroup label="GEM">${GEMS.map((g) => `<option ${f.grp === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</optgroup>
      <optgroup label="Départements et autres">${groupes.filter((g) => !GEMS.includes(g)).sort((a, b) => a.localeCompare(b, 'fr')).map((g) => `<option ${f.grp === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</optgroup></select>
    ${f.cat || f.niv || f.pub || f.grp ? '<button class="raz" data-raz>Effacer les filtres</button>' : ''}
  </div>`;
}
function brancherCal(vue, d) {
  $$('[data-f]', app).forEach((b) => b.addEventListener('click', () => { S.filtres[b.dataset.f] = b.dataset.v; stock.ecrire('cal27-filtres', S.filtres); rendre(); }));
  $$('[data-fs]', app).forEach((s) => s.addEventListener('change', () => { S.filtres[s.dataset.fs] = s.value; stock.ecrire('cal27-filtres', S.filtres); rendre(); }));
  const raz = $('[data-raz]', app); if (raz) raz.addEventListener('click', () => { S.filtres = { cat: '', niv: '', pub: '', grp: '' }; stock.ecrire('cal27-filtres', S.filtres); rendre(); });
  $$('[data-act]', app).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const a = S.acts.find((x) => x.id === b.dataset.act); if (a) fiche(a); }));
  $$('.case[data-d]', app).forEach((c) => c.addEventListener('click', () => {
    if (matchMedia('(max-width: 760px)').matches) { S.jourSel = c.dataset.d; $$('.case.sel', app).forEach((x) => x.classList.remove('sel')); c.classList.add('sel'); $('#liste-jour', app).innerHTML = listeJourMobile(c.dataset.d); brancherCal(vue, d); $('#liste-jour', app).scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    else aller('#/jour/' + c.dataset.d);
  }));
  $$('.case .plus', app).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); aller('#/jour/' + b.dataset.d); }));
  const corps = $('.ag-corps', app);
  if (corps && !corps.dataset.defile) { corps.dataset.defile = 1; const evs = $$('.ag-ev', corps); const top = evs.length ? Math.min(...evs.map((e) => e.offsetTop)) - 30 : (9 - H0) * PX; corps.scrollTop = Math.max(0, Math.min(top, (17 - H0) * PX)); }
}

/* ---------- vues ---------- */
function vueAnnee() {
  const liste = visibles();
  return `<div class="annee">${MOIS.map((nom, i) => {
    const m = i + 1, premier = iso(ANNEE, m, 1), decal = (jourSem(premier) + 6) % 7, nbJ = finMois(ANNEE, m);
    let cases = JC.map((j) => `<div class="j">${j[0]}</div>`).join('') + '<div></div>'.repeat(decal);
    for (let j = 1; j <= nbJ; j++) {
      const evs = leJour(iso(ANNEE, m, j), liste);
      const maj = evs.some((a) => a.categorie === 'majeure' && !['culte', 'champions', 'jeune', 'seminaire'].includes(a.type));
      const jeune = evs.some((a) => a.type === 'jeune');
      const min = evs.some((a) => a.categorie === 'mineure');
      cases += `<div class="d ${maj ? 'maj' : jeune ? 'jeune' : ''} ${min ? 'min' : ''}">${j}</div>`;
    }
    const forts = liste.filter((a) => a.date_debut && a.date_debut.startsWith(`${ANNEE}-${pad(m)}`) && (a.categorie === 'mineure' || !['culte', 'champions', 'seminaire'].includes(a.type))).sort(ordre).sort((a, b) => a.date_debut.localeCompare(b.date_debut));
    const nb = liste.filter((a) => a.date_debut && a.date_debut.startsWith(`${ANNEE}-${pad(m)}`)).length;
    return `<a class="mini" href="#/mois/${premier}"><h3>${nom}<small>${nb} date${nb > 1 ? 's' : ''}</small></h3><div class="mini-grille">${cases}</div>
      <ul class="mini-forts">${forts.slice(0, 4).map((a) => `<li><b>${parse(a.date_debut).getUTCDate()}${a.date_fin && a.date_fin !== a.date_debut ? '–' + parse(a.date_fin).getUTCDate() : ''}</b><span>${esc(a.titre)}</span></li>`).join('') || '<li><span style="color:var(--doux)">Cultes et Mercredis des Champions</span></li>'}${forts.length > 4 ? `<li><span style="color:var(--doux)">et ${forts.length - 4} autre${forts.length - 4 > 1 ? 's' : ''}…</span></li>` : ''}</ul></a>`;
  }).join('')}</div>`;
}
function vueMois(d) {
  const dt = parse(d), y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1;
  const debut = lundi(iso(y, m, 1)), fin = ajoute(lundi(iso(y, m, finMois(y, m))), 6);
  const liste = visibles(), auj = aujourdhui();
  let html = '';
  for (let x = debut; x <= fin; x = ajoute(x, 1)) {
    const evs = leJour(x, liste), hors = parse(x).getUTCMonth() + 1 !== m;
    const max = 3;
    html += `<div class="case ${hors ? 'hors' : ''} ${x === auj ? 'auj' : ''} ${x === S.jourSel ? 'sel' : ''}" data-d="${x}">
      <div class="num"><b>${parse(x).getUTCDate()}</b></div>
      ${evs.slice(0, max).map((a) => pastille(a, x)).join('')}
      ${evs.length > max ? `<button class="plus" data-d="${x}">+ ${evs.length - max} autre${evs.length - max > 1 ? 's' : ''}</button>` : ''}
      <div class="points">${evs.slice(0, 6).map((a) => `<i class="${a.categorie === 'mineure' ? 'min' : a.type === 'jeune' ? 'jeune' : a.type === 'champions' ? 'champions' : ''}"></i>`).join('')}</div>
    </div>`;
  }
  if (!S.jourSel || !S.jourSel.startsWith(`${y}-${pad(m)}`)) S.jourSel = (auj.startsWith(`${y}-${pad(m)}`) ? auj : (liste.filter((a) => a.date_debut && a.date_debut.startsWith(`${y}-${pad(m)}`)).sort((a, b) => a.date_debut.localeCompare(b.date_debut))[0] || {}).date_debut) || iso(y, m, 1);
  return `<div class="mois"><div class="mois-tete">${JC.map((j) => `<div>${j}</div>`).join('')}</div><div class="mois-grille">${html}</div></div>
    <div class="liste-jour-mobile" id="liste-jour">${listeJourMobile(S.jourSel)}</div>`;
}
function listeJourMobile(d) {
  const evs = leJour(d);
  return `<h3>${dateLongue(d, false).replace(/^./, (c) => c.toUpperCase())}</h3>${evs.length ? `<div class="items">${evs.map(itemListe).join('')}</div>` : '<div class="vide">Aucune activité ce jour-là.</div>'}`;
}
function itemListe(a) {
  const h = a.heure_debut ? `${hm(a.heure_debut)}${a.heure_fin ? `<small>→ ${hm(a.heure_fin)}</small>` : ''}` : (a.date_fin && a.date_fin !== a.date_debut ? 'Journée<small>plusieurs jours</small>' : 'Horaire<small>à préciser</small>');
  return `<button class="item" data-act="${a.id}"><span class="heure">${h}</span><span class="quoi"><b>${esc(a.titre)}</b><span>${esc(publicTexte(a))}${a.organisateur ? ' · ' + esc(a.organisateur) : ''}</span></span><span class="barre" style="background:${couleur(a)}"></span></button>`;
}
function vueListe(d) {
  const dt = parse(d), y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1, liste = visibles();
  let html = '';
  for (let j = 1; j <= finMois(y, m); j++) {
    const x = iso(y, m, j), evs = leJour(x, liste);
    if (!evs.length) continue;
    html += `<div class="jour-bloc"><a class="quand" href="#/jour/${x}"><small>${JOURS[jourSem(x)].slice(0, 3)}.</small><b>${j}</b><span>${MOIS[m - 1]}</span></a><div class="items">${evs.map(itemListe).join('')}</div></div>`;
  }
  return `<div class="liste">${html || '<div class="vide">Aucune activité ce mois-ci avec ces filtres.</div>'}</div>`;
}
function grille(jours, classe) {
  const liste = visibles(), auj = aujourdhui();
  const tete = `<div class="ag-tete"><div></div>${jours.map((x) => `<a href="#/jour/${x}" class="${x === auj ? 'auj' : ''}"><small>${JOURS[jourSem(x)].slice(0, 3)}.</small><b>${parse(x).getUTCDate()}</b></a>`).join('')}</div>`;
  const journee = `<div class="ag-journee"><div class="lbl">Journée</div>${jours.map((x) => `<div>${leJour(x, liste).filter((a) => !a.heure_debut).map((a) => pastille(a, x)).join('')}</div>`).join('')}</div>`;
  let heures = '<div class="ag-heures">'; for (let h = H0; h < H1; h++) heures += `<div>${h} h</div>`; heures += '</div>';
  const cols = jours.map((x) => {
    const evs = leJour(x, liste).filter((a) => a.heure_debut).map((a) => {
      const s = Math.max(minutes(a.heure_debut), H0 * 60), e = Math.min(a.heure_fin && minutes(a.heure_fin) > minutes(a.heure_debut) ? minutes(a.heure_fin) : s + 60, H1 * 60);
      return { a, s, e: Math.max(e, s + 30) };
    }).sort((p, q) => p.s - q.s);
    // voies pour les chevauchements
    const fins = []; evs.forEach((v) => { let k = fins.findIndex((f) => f <= v.s); if (k < 0) { k = fins.length; fins.push(0); } fins[k] = v.e; v.k = k; });
    evs.forEach((v) => { v.n = Math.max(...evs.filter((w) => w.s < v.e && w.e > v.s).map((w) => w.k)) + 1; });
    let maint = '';
    if (x === auj) { const t = maintenant(); const mn = t.getUTCHours() * 60 + t.getUTCMinutes(); if (mn > H0 * 60 && mn < H1 * 60) maint = `<div class="maintenant" style="top:${(mn - H0 * 60) / 60 * PX}px"></div>`; }
    return `<div class="ag-col" style="height:${(H1 - H0) * PX}px">${maint}${evs.map((v) => `<button class="${classeEv(v.a)} ag-ev" data-act="${v.a.id}" style="top:${(v.s - H0 * 60) / 60 * PX + 1}px;height:${(v.e - v.s) / 60 * PX - 3}px;left:calc(${v.k / v.n * 100}% + 3px);width:calc(${100 / v.n}% - 6px)"><span class="h">${horaire(v.a)}</span><span class="t">${esc(v.a.titre)}</span>${v.a.niveau !== 'eglise' ? `<span class="o">${esc(v.a.niveau === 'groupe' ? v.a.groupe || '' : (v.a.publics || []).map((p) => PUBLICS[p]).join(', '))}</span>` : ''}</button>`).join('')}</div>`;
  }).join('');
  return `<div class="agenda ${classe}" style="--n:${jours.length}">${tete}${journee}<div class="ag-corps">${heures}${cols}</div></div>`;
}
function vueSemaine(d) {
  const l = lundi(d), jours = [0, 1, 2, 3, 4, 5, 6].map((i) => ajoute(l, i));
  if (matchMedia('(max-width: 760px)').matches) {
    const liste = visibles();
    return `<div class="liste">${jours.map((x) => { const evs = leJour(x, liste); return `<div class="jour-bloc"><a class="quand" href="#/jour/${x}"><small>${JOURS[jourSem(x)].slice(0, 3)}.</small><b>${parse(x).getUTCDate()}</b><span>${MOIS[parse(x).getUTCMonth()]}</span></a><div class="items">${evs.length ? evs.map(itemListe).join('') : '<span style="color:var(--doux);font-size:13px">Rien de prévu</span>'}</div></div>`; }).join('')}</div>`;
  }
  return grille(jours, 'semaine');
}
function vueJour(d) {
  const evs = leJour(d);
  return `${grille([d], 'jour')}${evs.length ? `<div class="items" style="margin-top:18px">${evs.map(itemListe).join('')}</div>` : '<div class="vide" style="margin-top:18px">Aucune activité ce jour-là.</div>'}`;
}
function blocAPreciser() {
  const l = visibles().filter((a) => !a.date_debut).sort((a, b) => (a.mois || 13) - (b.mois || 13) || (a.categorie === 'majeure' ? -1 : 1) || a.titre.localeCompare(b.titre, 'fr'));
  if (!l.length) return '';
  return `<section class="a-preciser"><div class="kicker">À dater</div><h2>Dates <em>à préciser</em></h2><p class="chapo">Ces activités sont prévues en 2027. Touchez-en une pour lui donner sa date.</p>
    <div class="cartes">${l.map((a) => `<button class="carte" data-act="${a.id}">${badges(a)}<b>${esc(a.titre)}</b><small>${esc(quandTexte(a))}${a.organisateur ? ' · ' + esc(a.organisateur) : ''}</small></button>`).join('')}</div></section>`;
}

/* ---------- fiche d'une activité ---------- */
const modale = $('#modale');
function ouvrirModale(html, apres) {
  modale.innerHTML = `<div class="boite" role="dialog" aria-modal="true">${html}</div>`;
  modale.hidden = false; document.body.style.overflow = 'hidden';
  $$('[data-fermer]', modale).forEach((b) => b.addEventListener('click', fermerModale));
  if (apres) apres($('.boite', modale));
  const f = $('button, a, input', modale); if (f) f.focus({ preventScroll: true });
}
function fermerModale() {
  modale.hidden = true; modale.innerHTML = ''; document.body.style.overflow = '';
  if (route().vue === 'activite') history.replaceState(null, '', '#/' + stock.lire('cal27-vue', 'mois') + '/' + stock.lire('cal27-date', debutAnnee()));
}
modale.addEventListener('click', (e) => { if (e.target === modale) fermerModale(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modale.hidden) fermerModale(); });

function fiche(a) {
  const serie = serieDe(a), n = serie.filter((x) => x.date_debut).length;
  const autres = serie.filter((x) => x.date_debut && x.date_debut > (a.date_debut || '')).slice(0, 3);
  ouvrirModale(`
    <div class="boite-tete ${a.categorie}"><div class="kick">${a.categorie === 'majeure' ? 'Activité majeure' : 'Activité mineure'}</div><h2>${esc(a.titre)}</h2><button class="fermer" data-fermer aria-label="Fermer">${IC.x}</button></div>
    <div class="boite-corps">
      ${badges(a)}
      <div class="ligne-info">${IC.cal}<div>${esc(quandTexte(a))}${n > 1 ? `<small>Activité répétée · ${n} dates en ${ANNEE}${autres.length ? ` · prochaines : ${autres.map((x) => dateCourte(x.date_debut)).join(', ')}` : ''}</small>` : ''}</div></div>
      <div class="ligne-info">${IC.heure}<div>${esc(horaire(a))}</div></div>
      ${a.lieu ? `<div class="ligne-info">${IC.lieu}<div>${esc(a.lieu)}</div></div>` : ''}
      <div class="ligne-info">${IC.pers}<div>${esc(publicTexte(a))}</div></div>
      ${a.organisateur ? `<div class="ligne-info">${IC.orga}<div>${esc(a.organisateur)}<small>Organisateur</small></div></div>` : ''}
      ${a.description ? `<p class="desc">${esc(a.description)}</p>` : ''}
    </div>
    <div class="boite-pied">
      ${a.date_debut ? `<button class="btn" data-ics>${IC.dl}Mon agenda</button>` : ''}
      <button class="btn discret" data-lien>${IC.lien}Lien</button>
      <div class="droite"><button class="btn danger" data-suppr>${IC.suppr}Supprimer</button><button class="btn primaire" data-modif>${IC.edit}Modifier</button></div>
    </div>`, (b) => {
    const ics = $('[data-ics]', b); if (ics) ics.addEventListener('click', () => telechargerIcs(a));
    $('[data-lien]', b).addEventListener('click', async () => { const u = location.origin + location.pathname + '#/activite/' + a.id; try { await navigator.clipboard.writeText(u); toast('Lien copié'); } catch { prompt('Lien de l’activité', u); } });
    $('[data-modif]', b).addEventListener('click', () => choisirPortee(a, 'modifier'));
    $('[data-suppr]', b).addEventListener('click', () => choisirPortee(a, 'supprimer'));
  });
  if (route().vue !== 'activite') history.replaceState(null, '', '#/activite/' + a.id);
}
function choisirPortee(a, action) {
  const serie = serieDe(a).filter((x) => !x.supprime);
  if (serie.length <= 1) return action === 'modifier' ? ouvrirModif(a, 'une') : confirmerSuppr(a, [a]);
  const futures = serie.filter((x) => !x.date_debut || x.date_debut >= (a.date_debut || ''));
  ouvrirModale(`
    <div class="boite-tete ${a.categorie}"><div class="kick">${action === 'modifier' ? 'Modifier' : 'Supprimer'}</div><h2>${esc(a.titre)}</h2><button class="fermer" data-fermer aria-label="Fermer">${IC.x}</button></div>
    <div class="boite-corps"><p style="margin:0;color:var(--texte)">Cette activité revient ${serie.length} fois en ${ANNEE}. Que voulez-vous ${action === 'modifier' ? 'modifier' : 'supprimer'} ?</p>
      <div class="choix">
        <button data-p="une"><b>Cette date seulement</b><span>${esc(a.date_debut ? dateLongue(a.date_debut) : 'Date à préciser')}</span></button>
        ${futures.length > 1 && futures.length < serie.length ? `<button data-p="suite"><b>Cette date et les suivantes</b><span>${futures.length} dates</span></button>` : ''}
        <button data-p="toutes"><b>Toutes les dates</b><span>${serie.length} dates en ${ANNEE}</span></button>
      </div></div>
    <div class="boite-pied"><button class="btn discret" data-fermer>Annuler</button></div>`, (b) => {
    $$('[data-p]', b).forEach((x) => x.addEventListener('click', () => {
      const p = x.dataset.p;
      const cibles = p === 'une' ? [a] : p === 'suite' ? futures : serie;
      if (action === 'modifier') ouvrirModif(a, p); else confirmerSuppr(a, cibles);
    }));
  });
}
function ouvrirModif(a, portee) { stock.ecrire('cal27-mode-' + a.id, portee); fermerModale(); location.hash = '#/modifier/' + a.id; }
function confirmerSuppr(a, cibles) {
  ouvrirModale(`
    <div class="boite-tete ${a.categorie}"><div class="kick">Supprimer</div><h2>${esc(a.titre)}</h2><button class="fermer" data-fermer aria-label="Fermer">${IC.x}</button></div>
    <div class="boite-corps"><p style="margin:0">Retirer ${cibles.length > 1 ? `ces <b>${cibles.length} dates</b>` : 'cette activité'} du calendrier ? Elle${cibles.length > 1 ? 's' : ''} reste${cibles.length > 1 ? 'nt' : ''} gardée${cibles.length > 1 ? 's' : ''} dans l’historique et peu${cibles.length > 1 ? 'vent' : 't'} être remise${cibles.length > 1 ? 's' : ''} par la pastorale.</p></div>
    <div class="boite-pied"><button class="btn discret" data-fermer>Annuler</button><div class="droite"><button class="btn primaire" data-ok>${IC.suppr}Supprimer</button></div></div>`, (b) => {
    $('[data-ok]', b).addEventListener('click', async (e) => {
      const id = await identite(); if (!id) return;
      e.target.disabled = true;
      try { await rpc('cal_supprimer', { p_code: id.code, p_qui: id.nom, p_ids: cibles.map((x) => x.id) }); await charger(); fermerModale(); rendre(); toast(cibles.length > 1 ? `${cibles.length} dates supprimées` : 'Activité supprimée'); }
      catch (err) { e.target.disabled = false; gererErreur(err); }
    });
  });
}
function telechargerIcs(a) {
  const f = (d, t) => d.replace(/-/g, '') + (t ? 'T' + t.slice(0, 5).replace(':', '') + '00' : '');
  const fin = a.heure_debut ? f(a.date_debut, a.heure_fin || (pad(Math.min(23, +a.heure_debut.slice(0, 2) + 1)) + a.heure_debut.slice(2))) : f(ajoute(a.date_fin || a.date_debut, 1));
  const txt = (s) => String(s || '').replace(/[,;\\]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Love Expression Assembly//Calendrier 2027//FR', 'BEGIN:VTIMEZONE', 'TZID:Edmonton', 'BEGIN:STANDARD', 'DTSTART:20261101T000000', 'TZOFFSETFROM:-0600', 'TZOFFSETTO:-0600', 'TZNAME:MST', 'END:STANDARD', 'END:VTIMEZONE', 'BEGIN:VEVENT',
    'UID:' + a.id + '@2027.vhechurch.ca', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z',
    a.heure_debut ? 'DTSTART;TZID=Edmonton:' + f(a.date_debut, a.heure_debut) : 'DTSTART;VALUE=DATE:' + f(a.date_debut),
    a.heure_debut ? 'DTEND;TZID=Edmonton:' + fin : 'DTEND;VALUE=DATE:' + fin,
    'SUMMARY:' + txt(a.titre), 'LOCATION:' + txt(a.lieu || CFG.adresse), 'DESCRIPTION:' + txt([a.description, publicTexte(a), a.heure_debut ? '' : 'Horaire à préciser'].filter(Boolean).join('\n')),
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const u = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  const l = document.createElement('a'); l.href = u; l.download = a.titre.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 40) + '.ics'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 2000);
}

/* ---------- identité du serviteur (nom + code) ---------- */
function identite(forcer) {
  const id = stock.lire('cal27-id');
  if (id && id.code && id.nom && !forcer) return Promise.resolve(id);
  return new Promise((ok) => {
    const prec = modale.hidden ? null : modale.innerHTML;
    ouvrirModale(`
      <div class="boite-tete"><div class="kick">Serviteurs de l’Église</div><h2>Qui ajoute cette activité ?</h2><button class="fermer" data-fermer aria-label="Fermer">${IC.x}</button></div>
      <form class="boite-corps" id="f-id">
        <div class="champ"><label for="id-nom">Votre prénom et votre nom</label><input type="text" id="id-nom" autocomplete="name" required value="${esc(id?.nom || '')}"></div>
        <div class="champ"><label for="id-code">Code des serviteurs <small>(donné par la pastorale)</small></label><input type="text" id="id-code" autocomplete="off" autocapitalize="off" spellcheck="false" required></div>
        <p class="aide">Votre nom est gardé avec chaque modification. Cet appareil s’en souviendra.</p>
        <p class="erreur" id="id-err" hidden></p>
        <div class="boite-pied" style="padding:6px 0 18px"><button type="button" class="btn discret" data-fermer>Annuler</button><div class="droite"><button class="btn primaire" type="submit">${IC.ok}Continuer</button></div></div>
      </form>`, (b) => {
      $$('[data-fermer]', b).forEach((x) => x.addEventListener('click', () => ok(null)));
      $('#f-id', b).addEventListener('submit', async (e) => {
        e.preventDefault();
        const nom = $('#id-nom', b).value.trim(), code = $('#id-code', b).value.trim();
        const bt = $('button[type=submit]', b); bt.disabled = true;
        try {
          const bon = await rpc('cal_verifier', { p_code: code });
          if (!bon) { bt.disabled = false; const er = $('#id-err', b); er.textContent = 'Ce code n’est pas le bon. Demandez-le à la pastorale.'; er.hidden = false; return; }
          const v = { nom, code }; stock.ecrire('cal27-id', v);
          if (prec) { modale.innerHTML = prec; } else fermerModale();
          ok(v);
        } catch (err) { bt.disabled = false; gererErreur(err); }
      });
    });
  });
}
function gererErreur(err) {
  if (String(err.message).includes('code_invalide')) { stock.ecrire('cal27-id', null); toast('Le code des serviteurs a changé : saisissez-le de nouveau.'); return; }
  toast('Impossible d’enregistrer : ' + err.message + '. Vérifiez la connexion.');
}

/* ---------- formulaire ---------- */
function pageForm(a, dateInit, portee) {
  if (!S.charge) { app.innerHTML = '<div class="page"><div class="chargement">Chargement…</div></div>'; return; }
  const modif = !!a;
  portee = modif ? (portee || 'une') : null;
  const serie = modif ? serieDe(a) : [];
  const multiDates = modif && portee !== 'une' && serie.length > 1;
  const v = a || { niveau: 'eglise', categorie: 'mineure', publics: [], lieu: '' };
  const dInit = dateInit && /^\d{4}-\d{2}-\d{2}$/.test(dateInit) ? dateInit : '';
  const mode = modif ? (a.date_debut ? (a.date_fin && a.date_fin !== a.date_debut ? 'plusieurs' : 'une') : 'preciser') : 'une';
  const groupeAutre = v.groupe && ![...GEMS, ...DEPTS].includes(v.groupe);
  const optGroupes = (val) => `<option value="">Choisir…</option><optgroup label="GEM">${GEMS.map((g) => `<option ${val === g ? 'selected' : ''}>${g}</option>`).join('')}</optgroup><optgroup label="Départements">${DEPTS.map((g) => `<option ${val === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</optgroup><option value="__autre" ${groupeAutre ? 'selected' : ''}>Autre…</option>`;
  const seg = (nom, val, cur, titre, sous) => `<div class="seg"><input type="radio" name="${nom}" id="${nom}-${val}" value="${val}" ${cur === val ? 'checked' : ''}><label for="${nom}-${val}"><b>${titre}</b>${sous ? `<span>${sous}</span>` : ''}</label></div>`;
  const porteeTexte = { une: 'cette date seulement', suite: 'cette date et les suivantes', toutes: `toutes les dates (${serie.length})` }[portee];

  app.innerHTML = `<div class="page">
    <div class="entete-page"><div>
      <div class="kicker">${modif ? 'Modifier une activité' : 'Nouvelle activité'} <i>✦</i> 2027</div>
      <h1>${modif ? `Modifier <em>l’activité</em>` : `Ajouter <em>une activité</em>`}</h1>
      <p class="chapo">${modif ? `Vous modifiez <b>${esc(a.titre)}</b> : ${porteeTexte}.` : 'Remplissez la fiche, puis validez : l’activité apparaît tout de suite dans le calendrier de l’Église.'}</p>
    </div></div>
    <div class="form-page">
      <form class="form" id="f" novalidate>
        <section class="bloc"><div class="titre-bloc"><i>01</i>L’activité</div>
          <div class="champ"><label for="f-titre">Nom de l’activité</label><input type="text" id="f-titre" maxlength="140" required value="${esc(v.titre || '')}" placeholder="Ex. : Atelier de formation des intercesseurs"></div>
          <div class="champ"><span class="lbl">Importance</span>
            <div class="segments compact">${seg('cat', 'majeure', v.categorie, 'Activité majeure', 'Grand rendez-vous de l’Église, mis en valeur')}${seg('cat', 'mineure', v.categorie, 'Activité mineure', 'Atelier, formation, évangélisation…')}</div></div>
        </section>

        <section class="bloc"><div class="titre-bloc"><i>02</i>Pour qui ?</div>
          <div class="segments" style="--n:3">${seg('niv', 'eglise', v.niveau, 'Toute l’Église', 'Tout le monde est invité')}${seg('niv', 'groupe', v.niveau, 'Un groupe précis', 'Un GEM ou un département, pour ses membres')}${seg('niv', 'cible', v.niveau, 'Un public ciblé', 'Toute l’Église, mais pour les hommes, les femmes…')}</div>
          <div class="champ" id="z-groupe"><label for="f-groupe">Quel groupe ?</label><select id="f-groupe">${optGroupes(groupeAutre ? '__autre' : v.groupe)}</select>
            <input type="text" id="f-groupe-autre" placeholder="Nom du groupe" value="${groupeAutre ? esc(v.groupe) : ''}" ${groupeAutre ? '' : 'hidden'} style="margin-top:8px"></div>
          <div class="champ" id="z-cible"><span class="lbl">Quel public ?</span><div class="cases">${Object.entries(PUBLICS).map(([k, l]) => `<label><input type="checkbox" name="pub" value="${k}" ${(v.publics || []).includes(k) ? 'checked' : ''}>${l}</label>`).join('')}</div></div>
          <div class="champ"><label for="f-orga">Département ou groupe organisateur</label><input type="text" id="f-orga" list="l-orgas" value="${esc(v.organisateur || '')}" placeholder="Ex. : Intercession, GEM Joie, Pastorale"><datalist id="l-orgas">${ORGAS.map((o) => `<option value="${esc(o)}">`).join('')}</datalist></div>
        </section>

        <section class="bloc"><div class="titre-bloc"><i>03</i>Quand ?</div>
          ${multiDates ? `<p class="apercu-dates">Les <b>${portee === 'suite' ? serie.filter((x) => !x.date_debut || x.date_debut >= (a.date_debut || '')).length : serie.length} dates</b> de cette activité gardent leur jour. Vous pouvez changer l’horaire et tout le reste. Pour déplacer une seule date, modifiez « cette date seulement ».</p>` : `
          <div class="segments" style="--n:${modif ? 3 : 4}">
            ${seg('mode', 'une', mode, 'Une date', '')}${seg('mode', 'plusieurs', mode, 'Plusieurs jours', 'Ex. : un camp')}
            ${modif ? '' : seg('mode', 'repete', mode, 'Se répète', 'Chaque semaine, chaque mois…')}
            ${seg('mode', 'preciser', mode, 'Date à préciser', 'On la fixera plus tard')}</div>
          <div class="rangee" id="z-une"><div class="champ"><label for="f-date">Date</label><input type="date" id="f-date" min="${ANNEE}-01-01" max="${ANNEE}-12-31" value="${esc(v.date_debut || dInit)}"></div></div>
          <div class="rangee" id="z-plusieurs"><div class="champ"><label for="f-d1">Du</label><input type="date" id="f-d1" min="${ANNEE}-01-01" max="${ANNEE}-12-31" value="${esc(v.date_debut || dInit)}"></div><div class="champ"><label for="f-d2">Au</label><input type="date" id="f-d2" min="${ANNEE}-01-01" max="${ANNEE}-12-31" value="${esc(v.date_fin || '')}"></div></div>
          <div id="z-repete" class="bloc" style="gap:12px">
            <div class="segments" style="--n:3">${seg('rep', 'hebdo', 'hebdo', 'Chaque semaine', '')}${seg('rep', 'mensuel', 'hebdo', 'Chaque mois', '')}${seg('rep', 'liste', 'hebdo', 'Dates choisies', '')}</div>
            <div class="rangee trois" id="z-rep-regle">
              <div class="champ" id="z-rang"><label for="f-rang">Quelle semaine ?</label><select id="f-rang"><option value="1">Le 1er</option><option value="2">Le 2e</option><option value="3">Le 3e</option><option value="4">Le 4e</option><option value="-1">Le dernier</option></select></div>
              <div class="champ"><label for="f-jsem">Jour</label><select id="f-jsem">${[1, 2, 3, 4, 5, 6, 0].map((j) => `<option value="${j}">${JOURS[j]}</option>`).join('')}</select></div>
              <div class="champ"><label for="f-tous">Toutes les</label><select id="f-tous"><option value="1">semaines</option><option value="2">2 semaines</option><option value="3">3 semaines</option><option value="4">4 semaines</option></select></div>
            </div>
            <div class="rangee deux-tel" id="z-rep-bornes"><div class="champ"><label for="f-r1">À partir du</label><input type="date" id="f-r1" min="${ANNEE}-01-01" max="${ANNEE}-12-31" value="${dInit || ANNEE + '-01-01'}"></div><div class="champ"><label for="f-r2">Jusqu’au</label><input type="date" id="f-r2" min="${ANNEE}-01-01" max="${ANNEE}-12-31" value="${ANNEE}-12-31"></div></div>
            <div id="z-rep-liste" class="champ"><label for="f-ajd">Ajouter une date</label><div style="display:flex;gap:8px"><input type="date" id="f-ajd" min="${ANNEE}-01-01" max="${ANNEE}-12-31" style="flex:1"><button type="button" class="btn" id="b-ajd">${IC.plus}Ajouter</button></div><div class="dates-choisies" id="dates-ch"></div></div>
            <p class="apercu-dates" id="apercu-rep"></p>
          </div>
          <div class="champ" id="z-preciser"><label for="f-mois">Mois envisagé <small>(facultatif)</small></label><select id="f-mois"><option value="">Pas encore connu</option>${MOIS.map((m, i) => `<option value="${i + 1}" ${v.mois === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select></div>`}
        </section>

        <section class="bloc"><div class="titre-bloc"><i>04</i>Horaire</div>
          <label class="interrupteur"><input type="checkbox" id="f-sansh" ${modif && !v.heure_debut ? 'checked' : ''}>Horaire à préciser</label>
          <div class="rangee deux-tel" id="z-heures"><div class="champ"><label for="f-h1">Début</label><input type="time" id="f-h1" step="300" value="${esc((v.heure_debut || '').slice(0, 5))}"></div><div class="champ"><label for="f-h2">Fin</label><input type="time" id="f-h2" step="300" value="${esc((v.heure_fin || '').slice(0, 5))}"></div></div>
        </section>

        <section class="bloc"><div class="titre-bloc"><i>05</i>Détails</div>
          <div class="champ"><label for="f-lieu">Lieu</label><input type="text" id="f-lieu" value="${esc(modif ? v.lieu || '' : CFG.adresse)}" placeholder="${esc(CFG.adresse)}"></div>
          <div class="champ"><label for="f-desc">Description <small>(facultatif)</small></label><textarea id="f-desc" maxlength="2000" placeholder="Ce qu’il faut savoir : thème, orateur, à apporter, contact…">${esc(v.description || '')}</textarea></div>
        </section>

        <p class="erreur" id="f-err" hidden></p>
        <div class="form-actions">
          <button class="btn primaire" type="submit">${IC.ok}${modif ? 'Enregistrer les modifications' : 'Valider et ajouter au calendrier'}</button>
          <a class="btn discret" href="#/${stock.lire('cal27-vue', 'mois')}/${stock.lire('cal27-date', debutAnnee())}">Annuler</a>
        </div>
      </form>
      <aside class="cote">
        <div class="apercu"><div class="kick">Aperçu</div><div id="apercu"></div></div>
        <div class="encart"><h3>Bon à savoir</h3><ul>
          <li><b>Majeure</b> : les grands rendez-vous de toute l’Église.</li>
          <li><b>Mineure</b> : ateliers, formations des départements, évangélisations. La date peut rester « à préciser ».</li>
          <li>Les activités d’un <b>groupe précis</b> s’affichent pour tous, marquées « réservé à ses membres ».</li>
          <li>Pour changer ou retirer une activité, ouvrez-la dans le calendrier : <b>Modifier</b> ou <b>Supprimer</b>.</li></ul></div>
      </aside>
    </div>
  </div>`;
  brancherForm(a, portee, serie);
  window.scrollTo({ top: 0 });
}

function brancherForm(a, portee, serie) {
  const f = $('#f'), val = (s) => ($(s, f) ? $(s, f).value.trim() : '');
  const radio = (n) => ($(`input[name=${n}]:checked`, f) || {}).value;
  const choisies = new Set();
  const montrer = () => {
    const niv = radio('niv'), mode = radio('mode'), rep = radio('rep');
    $('#z-groupe').hidden = niv !== 'groupe'; $('#z-cible').hidden = niv !== 'cible';
    $('#f-groupe-autre').hidden = $('#f-groupe').value !== '__autre';
    if (mode) {
      ['une', 'plusieurs', 'repete', 'preciser'].forEach((k) => { const z = $('#z-' + k); if (z) z.hidden = k !== mode; });
      if (mode === 'repete') {
        $('#z-rep-regle').hidden = rep === 'liste'; $('#z-rep-bornes').hidden = rep === 'liste'; $('#z-rep-liste').hidden = rep !== 'liste';
        $('#z-rang').hidden = rep !== 'mensuel'; $('#f-tous').closest('.champ').hidden = rep !== 'hebdo';
      }
    }
    $('#z-heures').hidden = $('#f-sansh').checked;
    const dates = datesForm();
    const ap = $('#apercu-rep');
    if (ap) ap.innerHTML = dates.length ? `<b>${dates.length} date${dates.length > 1 ? 's' : ''}</b> : ${dates.slice(0, 8).map(dateCourte).join(', ')}${dates.length > 8 ? '…' : ''}` : 'Aucune date pour l’instant.';
    apercu();
  };
  function datesForm() {
    if (radio('mode') !== 'repete') return [];
    const rep = radio('rep');
    if (rep === 'liste') return [...choisies].sort();
    const d1 = val('#f-r1') || `${ANNEE}-01-01`, d2 = val('#f-r2') || `${ANNEE}-12-31`, js = +val('#f-jsem');
    const out = [];
    if (rep === 'hebdo') {
      let x = d1; while (jourSem(x) !== js) x = ajoute(x, 1);
      const pas = 7 * (+val('#f-tous') || 1);
      for (; x <= d2; x = ajoute(x, pas)) out.push(x);
    } else {
      const rang = +val('#f-rang');
      for (let m = 1; m <= 12; m++) {
        let x;
        if (rang > 0) { x = iso(ANNEE, m, 1); while (jourSem(x) !== js) x = ajoute(x, 1); x = ajoute(x, 7 * (rang - 1)); if (!x.startsWith(`${ANNEE}-${pad(m)}`)) continue; }
        else { x = iso(ANNEE, m, finMois(ANNEE, m)); while (jourSem(x) !== js) x = ajoute(x, -1); }
        if (x >= d1 && x <= d2) out.push(x);
      }
    }
    return out.filter((x) => x.startsWith(String(ANNEE)));
  }
  function lire() {
    const niv = radio('niv');
    const groupe = niv === 'groupe' ? ($('#f-groupe').value === '__autre' ? val('#f-groupe-autre') : $('#f-groupe').value) : null;
    const sansh = $('#f-sansh').checked;
    return {
      titre: val('#f-titre'), categorie: radio('cat'), niveau: niv, groupe,
      publics: niv === 'cible' ? $$('input[name=pub]:checked', f).map((x) => x.value) : [],
      organisateur: val('#f-orga'), lieu: val('#f-lieu'), description: val('#f-desc'),
      heure_debut: sansh ? '' : val('#f-h1'), heure_fin: sansh ? '' : val('#f-h2'),
    };
  }
  function apercu() {
    const l = lire(), mode = radio('mode');
    const faux = { ...l, id: 'x', date_debut: mode === 'une' ? val('#f-date') : mode === 'plusieurs' ? val('#f-d1') : mode === 'repete' ? datesForm()[0] : (portee && portee !== 'une' ? a.date_debut : null), date_fin: mode === 'plusieurs' ? val('#f-d2') : null, mois: mode === 'preciser' ? +val('#f-mois') || null : null, type: a?.type };
    if (!faux.date_debut) faux.date_debut = null;
    $('#apercu').innerHTML = `${badges(faux)}<div style="font-family:var(--titre);font-size:26px;font-weight:700;color:#481b21;margin:10px 0 6px;line-height:1.1">${esc(l.titre || 'Nom de l’activité')}</div>
      <div class="ligne-info" style="font-size:14px">${IC.cal}<div>${esc(mode === 'repete' ? `${datesForm().length} dates en ${ANNEE}` : quandTexte(faux))}</div></div>
      <div class="ligne-info" style="font-size:14px;margin-top:6px">${IC.heure}<div>${esc(l.heure_debut ? hm(l.heure_debut) + (l.heure_fin ? ' – ' + hm(l.heure_fin) : '') : 'Horaire à préciser')}</div></div>
      <div class="ligne-info" style="font-size:14px;margin-top:6px">${IC.pers}<div>${esc(publicTexte(faux))}</div></div>`;
  }
  const majChoisies = () => { $('#dates-ch').innerHTML = [...choisies].sort().map((d) => `<span class="badge or">${dateCourte(d)}<button type="button" data-ret="${d}" aria-label="Retirer">×</button></span>`).join(''); $$('[data-ret]', f).forEach((b) => b.addEventListener('click', () => { choisies.delete(b.dataset.ret); majChoisies(); montrer(); })); };
  const bAjd = $('#b-ajd'); if (bAjd) bAjd.addEventListener('click', () => { const d = val('#f-ajd'); if (d && d.startsWith(String(ANNEE))) { choisies.add(d); $('#f-ajd').value = ''; majChoisies(); montrer(); } });
  const r1 = $('#f-r1'); if (r1) { const js = $('#f-jsem'); js.value = String(jourSem(r1.value || `${ANNEE}-01-01`)); }
  f.addEventListener('input', montrer); f.addEventListener('change', montrer);
  $('#f-d1') && $('#f-d1').addEventListener('change', () => { if (!val('#f-d2') || val('#f-d2') < val('#f-d1')) $('#f-d2').value = val('#f-d1'); });
  montrer();

  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#f-err'); err.hidden = true;
    const l = lire(), mode = radio('mode');
    const faute = (t, champ) => { err.textContent = t; err.hidden = false; if (champ) $(champ).focus(); return null; };
    if (!l.titre) return faute('Donnez un nom à l’activité.', '#f-titre');
    if (l.niveau === 'groupe' && !l.groupe) return faute('Choisissez le groupe concerné.', '#f-groupe');
    if (l.niveau === 'cible' && !l.publics.length) return faute('Cochez au moins un public (hommes, femmes, enfants, jeunesse).');
    if (l.heure_debut && l.heure_fin && l.heure_fin <= l.heure_debut) return faute('L’heure de fin doit venir après l’heure de début.', '#f-h2');
    if (!$('#f-sansh').checked && !l.heure_debut) return faute('Indiquez l’heure de début, ou cochez « Horaire à préciser ».', '#f-h1');
    let lignes = [], suppr = [];
    if (a && portee !== 'une' && serie.length > 1) {
      const cibles = portee === 'suite' ? serie.filter((x) => !x.date_debut || x.date_debut >= (a.date_debut || '')) : serie;
      const nouvSerie = portee === 'suite' && cibles.length < serie.length ? uuid() : a.serie;
      lignes = cibles.map((x) => ({ ...l, id: x.id, serie: nouvSerie, date_debut: x.date_debut, date_fin: x.date_fin, mois: x.mois, type: x.type }));
    } else {
      let dates = [];
      if (mode === 'une') { if (!val('#f-date')) return faute('Choisissez la date.', '#f-date'); dates = [[val('#f-date'), null]]; }
      else if (mode === 'plusieurs') { if (!val('#f-d1') || !val('#f-d2')) return faute('Choisissez la première et la dernière date.', '#f-d1'); if (val('#f-d2') < val('#f-d1')) return faute('La date de fin vient avant la date de début.', '#f-d2'); dates = [[val('#f-d1'), val('#f-d2')]]; }
      else if (mode === 'repete') { const ds = datesForm(); if (!ds.length) return faute('Aucune date ne correspond : vérifiez la règle de répétition.'); if (ds.length > 366) return faute('Trop de dates.'); dates = ds.map((d) => [d, null]); }
      else dates = [[null, null]];
      if (dates.some(([d]) => d && !d.startsWith(String(ANNEE)))) return faute(`Choisissez une date en ${ANNEE}.`);
      const s = dates.length > 1 ? uuid() : (a ? a.serie : null);
      const mois = mode === 'preciser' ? (+val('#f-mois') || null) : null;
      lignes = dates.map(([d1, d2], i) => ({ ...l, id: i === 0 && a ? a.id : undefined, serie: s, date_debut: d1, date_fin: d2 && d2 !== d1 ? d2 : null, mois, type: a ? a.type : null }));
      if (a && a.serie && s !== a.serie) lignes[0].serie = null; // date détachée de sa série
      if (a && a.serie && portee === 'une') lignes[0].serie = a.serie;
    }
    const id = await identite(); if (!id) return;
    const bt = $('button[type=submit]', f); bt.disabled = true; bt.innerHTML = 'Enregistrement…';
    try {
      const res = await rpc('cal_enregistrer', { p_code: id.code, p_qui: id.nom, p_lignes: lignes, p_supprimer: suppr });
      await charger();
      const premier = res && res[0];
      toast(a ? 'Modifications enregistrées' : (lignes.length > 1 ? `${lignes.length} dates ajoutées au calendrier` : 'Activité ajoutée au calendrier'));
      if (premier && premier.date_debut) { S.jourSel = premier.date_debut; location.hash = '#/mois/' + premier.date_debut; setTimeout(() => { const x = S.acts.find((y) => y.id === premier.id); if (x) fiche(x); }, 60); }
      else location.hash = '#/mois/' + stock.lire('cal27-date', debutAnnee());
    } catch (er) {
      bt.disabled = false; bt.innerHTML = IC.ok + (a ? 'Enregistrer les modifications' : 'Valider et ajouter au calendrier');
      gererErreur(er);
    }
  });
}

/* ---------- toast ---------- */
let tt;
function toast(t) { const el = $('#toast'); el.innerHTML = IC.ok + esc(t); el.hidden = false; clearTimeout(tt); tt = setTimeout(() => { el.hidden = true; }, 3600); }

/* ---------- démarrage ---------- */
(async () => {
  rendre();
  await charger();
  rendre();
  // actualisation : au retour sur l'onglet et toutes les 2 minutes
  const maj = async () => { if (document.hidden || !modale.hidden || ['ajouter', 'modifier'].includes(route().vue)) return; const avant = JSON.stringify(S.acts); await charger(); if (JSON.stringify(S.acts) !== avant) rendre(); };
  document.addEventListener('visibilitychange', maj);
  setInterval(maj, 120000);
})();
})();
