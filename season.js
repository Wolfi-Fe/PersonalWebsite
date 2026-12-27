// Winter von Dezember bis Februar, mit eigener Szene zum Jahreswechsel.
// Klassisches Skript im <head>, damit das Attribut vor dem ersten Zeichnen gesetzt ist.
// Es wird nichts gespeichert oder übertragen; ausgewertet wird nur das Datum des Geräts.
(function (global) {
  'use strict';

  // Liefert null außerhalb der Saison, sonst Phase und Texte für das Datum (Ortszeit).
  function seasonState(date) {
    const month = date.getMonth();
    const day = date.getDate();
    const state = (phase, greeting, status, short, season = 'weihnachten') => ({ season, phase, greeting, status, short });
    if (month === 11 && day <= 23) {
      const days = 24 - day;
      return days === 1
        ? state('advent', 'Schöne Adventszeit', 'Morgen ist Heiligabend', 'Morgen')
        : state('advent', 'Schöne Adventszeit', `Noch ${days} Tage bis Heiligabend`, `${days} Tage`);
    }
    if (month === 11 && day <= 26) return state('fest', 'Frohe Weihnachten', 'Frohe Weihnachten', 'Frohes Fest');
    if (month === 11) {
      const year = date.getFullYear() + 1;
      const remaining = day === 31 ? '1 Tag' : `${32 - day} Tage`;
      return state('jahreswechsel', 'Guten Rutsch ins neue Jahr', `Noch ${remaining} bis ${year}`, remaining, 'silvester');
    }
    if (month === 0 && day <= 6) return state('neujahr', 'Frohes neues Jahr', `Willkommen ${date.getFullYear()}`, String(date.getFullYear()), 'silvester');
    if (month <= 1) return state('winter', 'Winterliche Grüße', 'Winterzeit', 'Winter', 'winter');
    return null;
  }

  // Vorschau außerhalb der Saison: ?saison=weihnachten zeigt den Look, ?saison=aus blendet ihn aus.
  function resolveSeason(date, override) {
    if (override === 'aus') return null;
    const year = date.getFullYear();
    if (override === 'weihnachten') return seasonState(new Date(year, 11, 24));
    if (override === 'silvester') return seasonState(new Date(year, 11, 31));
    if (override === 'neujahr') return seasonState(new Date(year, 0, 1));
    if (override === 'winter') return seasonState(new Date(year, 1, 1));
    return seasonState(date);
  }

  global.whitewelpeSeason = { seasonState, resolveSeason };

  const doc = global.document;
  if (!doc) return;
  let override = null;
  try { override = new URLSearchParams(global.location.search).get('saison'); } catch {}
  const state = resolveSeason(new Date(), override);
  if (!state) return;

  const root = doc.documentElement;
  root.dataset.season = state.season;
  root.dataset.seasonPhase = state.phase;

  const version = doc.currentScript?.src.split('?v=')[1];
  const decorate = () => {
    const scene = doc.createElement('script');
    scene.src = 'season-scene.js' + (version ? `?v=${version}` : '');
    doc.head.append(scene);

    // Die Erinnerungsseite bleibt still: kein Gruß, keine Lichter (siehe season.css).
    if (doc.body.classList.contains('memorial-page')) return;

    const location = doc.querySelector('.hud-location');
    if (location && !location.querySelector('.season-status')) {
      const status = doc.createElement('span');
      status.className = 'season-status';
      const flake = doc.createElement('span');
      flake.className = 'season-flake';
      flake.setAttribute('aria-hidden', 'true');
      flake.textContent = state.season === 'silvester' ? '✦' : '❄';
      const long = doc.createElement('span');
      long.className = 'season-long';
      long.textContent = state.status;
      const short = doc.createElement('span');
      short.className = 'season-short';
      short.setAttribute('aria-hidden', 'true');
      short.textContent = state.short;
      status.append(flake, long, short);
      location.append(status);
    }

    // Auf der Startseite ersetzt der Gruß die Zeile über der Überschrift.
    const eyebrow = doc.querySelector('.home-page .hero-copy .eyebrow');
    const greetingText = eyebrow?.lastChild;
    if (greetingText?.nodeType === 3) greetingText.textContent = state.greeting;
  };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', decorate);
  else decorate();
})(globalThis);
