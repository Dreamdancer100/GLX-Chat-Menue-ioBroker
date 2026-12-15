/* GLX Chat Menü – Editor (Baum, Bearbeiten, Live-Vorschau). © 2026 GLX Tools – glx-tools.de */
'use strict';
(() => {
	// ---------------- Texte ----------------
	const EN = {
		'Speichern': 'Save', 'Gespeichert': 'Saved', 'Nicht gespeichert': 'Not saved', 'Menü': 'Menu', 'Menüs': 'Menus', 'Seite': 'Page', 'Seiten': 'Pages',
		'Neues Menü': 'New menu', 'Neue Seite': 'New page', 'Ereignisse': 'Events', 'Vorschau': 'Preview', 'Bearbeiten': 'Edit', 'Baum': 'Tree',
		'Verbunden': 'Connected', 'Nicht verbunden': 'Not connected', 'Name': 'Name', 'Aktiv': 'Active', 'Benutzer': 'Users', 'Startwörter': 'Start words',
		'Startseite': 'Start page', 'Unter jeder Seite die Buttons Zurück und Start zeigen': 'Show Back and Start buttons below every page', 'Text für Zurück': 'Text for back', 'Text für Start': 'Text for start',
		'Titel': 'Title', 'Text der Seite': 'Page text', 'Format': 'Format', 'Normaler Text': 'Plain text', 'Buttons Zurück + Start': 'Back + Start buttons', 'Wie im Menü': 'As in menu', 'Bild': 'Picture', 'Kein Bild': 'No picture', 'Profilbild des Bots': "Bot's profile picture", 'Anzeigen': 'Show', 'Nicht anzeigen': 'Hide',
		'Buttons': 'Buttons', 'Neue Zeile': 'New row', 'Button': 'Button', 'Text': 'Text', 'Was passiert?': 'What happens?', 'Seite öffnen': 'Open page', 'Aktion': 'Action', 'Auswahl': 'Choice',
		'Zurück': 'Back', 'Start': 'Start', 'Link': 'Link', 'Zielseite': 'Target page', 'Aktionen': 'Actions', 'Vorher ausführen (optional)': 'Run first (optional)',
		'Schalten': 'Switch', 'Wert anzeigen': 'Show value', 'Meldung': 'Message', 'Bild': 'Picture', 'Standort': 'Location', 'HTTP-Abruf': 'HTTP request',
		'Datenpunkt': 'State', 'Wert': 'Value', 'Umschalten (an/aus wechseln)': 'Toggle (switch on/off)', 'Danach zurücksetzen': 'Reset afterwards', 'nach Sekunden': 'after seconds', 'auf Wert': 'to value',
		'Als bestätigt setzen (ack)': 'Set as confirmed (ack)', 'Auf Bestätigung warten': 'Wait for confirmation', 'Antwort im Chat': 'Reply in chat',
		'Datenpunkte': 'States', 'Jeden Wert in neuer Zeile': 'Each value on a new line', 'Adresse (URL)': 'Address (URL)', 'Bildunterschrift': 'Caption', 'Verzögerung (s)': 'Delay (s)',
		'Breitengrad (Datenpunkt)': 'Latitude (state)', 'Längengrad (Datenpunkt)': 'Longitude (state)', 'Passwort': 'Password',
		'Art': 'Type', 'Ein/Aus': 'On/Off', 'Prozent': 'Percent', 'Zahlen': 'Numbers', 'Liste': 'List', 'Text An': 'Text on', 'Wert An': 'Value on', 'Text Aus': 'Text off', 'Wert Aus': 'Value off',
		'Schritt': 'Step', 'von': 'from', 'bis': 'to', 'Einheit': 'Unit', 'Pro Zeile': 'Per row', 'Einträge': 'Entries', 'Eintrag': 'Entry', 'Text über der Auswahl': 'Text above the choice',
		'Testen': 'Test', 'Duplizieren': 'Duplicate', 'Löschen': 'Delete', 'Abbrechen': 'Cancel', 'Übernehmen': 'Apply', 'Schließen': 'Close', 'Einfügen': 'Insert',
		'Import': 'Import', 'Export': 'Export', 'Sicherungen': 'Backups', 'Design': 'Design', 'Sprache': 'Language', 'Hilfe': 'Help', 'Prüfen': 'Check',
		'Wert einfügen': 'Insert value', 'Emoji einfügen': 'Insert emoji', 'Suchen': 'Search', 'Runden (Stellen)': 'Round (digits)', 'Faktor': 'Factor', 'Text für wahr': 'Text for true', 'Text für falsch': 'Text for false',
		'Datei wählen': 'Choose file', 'Ersetzen': 'Replace', 'Hinzufügen': 'Add', 'Laden': 'Load', 'Als Startseite': 'Make start page', 'Im Chat öffnen': 'Open in chat',
		'Wenn': 'When', 'Bedingung': 'Condition', 'Bestätigt': 'Confirmed', 'egal': 'any', 'ja': 'yes', 'nein': 'no', 'immer': 'always', 'dann Seite öffnen': 'then open page', 'Neues Ereignis': 'New event',
		'Alles in Ordnung': 'Everything fine', 'Anmelden': 'Sign in', 'Zuerst speichern': 'Save first', 'Schreiben …': 'Write …', 'Seite nicht gefunden': 'Page not found',
		'Für alle Benutzer des Bots': 'For all users of the bot', 'Name hinzufügen': 'Add name', 'Wort hinzufügen': 'Add word', 'Nicht verlinkte Seiten': 'Unlinked pages', 'Keine Zielseite': 'No target page',
		'Eingabe im Chat': 'Input in chat', 'Zahl': 'Number', 'Ja/Nein': 'Yes/No', 'Frage im Chat': 'Question in chat',
		'Ungespeicherte Änderungen verwerfen?': 'Discard unsaved changes?', 'Wirklich löschen?': 'Really delete?', 'Ja, löschen': 'Yes, delete',
	};
	let SPRACHE = 'de';
	const t = (s, ...a) => {
		let r = SPRACHE === 'de' ? s : EN[s] || s;
		a.forEach((x, i) => (r = r.replace(`{${i}}`, x)));
		return r;
	};
	const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

	// ---------------- Symbole ----------------
	const P = {
		menue: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
		seite: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/>',
		start: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
		plus: '<path d="M12 5v14M5 12h14"/>',
		speichern: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
		ham: '<path d="M4 7h16M4 12h16M4 17h16"/>',
		import: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 19h16"/>',
		export: '<path d="M12 15V3M7 8l5-5 5 5"/><path d="M4 19h16"/>',
		uhr: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
		farbe: '<circle cx="12" cy="12" r="9"/><circle cx="8" cy="10" r="1.2"/><circle cx="12" cy="7.5" r="1.2"/><circle cx="16" cy="10" r="1.2"/>',
		sprache: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18"/>',
		hilfe: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01"/>',
		blitz: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
		pfeil: '<path d="M5 12h14M13 6l6 6-6 6"/>',
		zurueck: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
		link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
		schalter: '<rect x="3" y="7" width="18" height="10" rx="5"/><circle cx="16" cy="12" r="3"/>',
		liste: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
		auge: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
		nachricht: '<path d="M4 5h16v11H8l-4 4z"/>',
		bild: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
		ort: '<path d="M12 21s7-6.5 7-12a7 7 0 10-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
		netz: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/>',
		muell: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
		kopie: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
		test: '<path d="M7 4l12 8-12 8z"/>',
		suche: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
		smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14a5 5 0 008 0M9 9h.01M15 9h.01"/>',
		wert: '<path d="M4 17l5-5 4 4 7-8"/><path d="M14 8h6v6"/>',
		griff: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01"/>',
		x: '<path d="M6 6l12 12M18 6L6 18"/>',
		pruefen: '<path d="M5 12l5 5 9-10"/>',
		pfeilrunter: '<path d="M6 9l6 6 6-6"/>',
		ordner: '<path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>',
		schloss: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
	};
	const sym = n => `<svg viewBox="0 0 24 24">${P[n] || ''}</svg>`;

	// ---------------- Zustand ----------------
	const S = {
		daten: { menus: [], events: [] },
		auswahl: { art: 'menu', menu: null, seite: null, button: null },
		geaendert: false,
		undo: [],
		werte: {},
		zu: new Set(),
		vorschau: { menu: null, seite: null, verlauf: [], blasen: [], auswahlSeite: null },
		info: {},
		benutzer: null,
		mobil: 'mitte',
	};
	const F = document.getElementById('fenster');
	const DESIGNS = [['glx', 'GLX Neon', '#18c8ff', '#070d16'], ['dunkel', 'Dunkel', '#5aa9ff', '#1d1f22'], ['hell', 'Hell', '#0a72d6', '#eef2f7'], ['oled', 'Schwarz', '#18c8ff', '#000000'], ['ozean', 'Ozean', '#2fe0c4', '#06191d'], ['wald', 'Wald', '#6fdc7d', '#0d1510'], ['abend', 'Abendrot', '#ff8a3d', '#170f1c'], ['rubin', 'Rubin', '#ff4d6d', '#140a0d'], ['sand', 'Sand', '#b5651d', '#f3ede2'], ['lavendel', 'Lavendel', '#7b4fe0', '#f1eef9'], ['silbermuschel', 'Silbermuschel', '#2f5d3a', '#e6d9b4'], ['kontrast', 'Hoher Kontrast', '#ffe500', '#000000']];
	F.dataset.design = localStorage.getItem('glxMenueDesign') || 'glx';
	const id = p => p + Math.random().toString(16).slice(2, 10);

	async function api(methode, pfad, body) {
		const r = await fetch(pfad, { method: methode, headers: { 'x-glx': '1', ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
		const j = await r.json().catch(() => ({}));
		if (r.status === 401 && j.login) {
			anmeldung();
			throw new Error('login');
		}
		if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
		return j;
	}

	// ---------------- Helfer Daten ----------------
	const menuVon = mid => S.daten.menus.find(m => m.id === mid);
	const seiteVon = (m, sid) => m && m.pages.find(p => p.id === sid);
	const buttonVon = (p, bid) => p && p.rows.flat().find(b => b.id === bid);
	const akt = () => {
		const m = menuVon(S.auswahl.menu);
		const p = seiteVon(m, S.auswahl.seite);
		const b = buttonVon(p, S.auswahl.button);
		return { m, p, b };
	};
	function aendern(f, ohneRender) {
		S.undo.push(JSON.stringify(S.daten));
		if (S.undo.length > 60) S.undo.shift();
		f();
		S.geaendert = true;
		if (!ohneRender) zeichnen();
		else kopfStand();
		pruefenSpaeter();
	}
	let pruefTimer = null;
	function pruefenSpaeter() {
		window.clearTimeout(pruefTimer);
		pruefTimer = window.setTimeout(async () => {
			try {
				S.info.pruefung = await api('POST', '/api/pruefen', { daten: S.daten });
				const el = document.getElementById('probleme');
				if (el) el.innerHTML = problemeHtml();
			} catch {}
		}, 600);
	}
	const WERT_RE = /\{wert:([^}|]+)((?:\|[^}|]*)*)\}/g;
	function mitWerten(text) {
		return String(text || '').replace(WERT_RE, roh => {
			if (S.werte[roh] === undefined) {
				werteHolen(roh);
				return '…';
			}
			return S.werte[roh] === null ? '–' : S.werte[roh];
		});
	}
	let werteWarte = new Set();
	let werteTimer = null;
	function werteHolen(roh) {
		werteWarte.add(roh);
		window.clearTimeout(werteTimer);
		werteTimer = window.setTimeout(async () => {
			const texte = [...werteWarte];
			werteWarte = new Set();
			try {
				const r = await api('POST', '/api/werte', { texte });
				for (const k of texte) S.werte[k] = r[k] === undefined ? null : r[k];
				vorschauZeichnen();
			} catch {}
		}, 120);
	}

	// ---------------- Kopf ----------------
	function kopfHtml() {
		const i = S.info;
		return `<div class="kopf">
			<img class="logo" src="logo.png" alt="">
			<div class="name">GLX Chat Menü<small>${esc(i.instanz || '')}</small></div>
			<span class="chip inst ${i.verbunden ? 'an' : 'aus'}" data-tip="${esc(i.chat || '')}"><i></i>${t(i.verbunden ? 'Verbunden' : 'Nicht verbunden')}</span>
			<div class="luecke"></div>
			<span class="stand" id="stand"></span>
			<button class="knopf haupt" id="kSpeichern">${sym('speichern')}${t('Speichern')}</button>
			<button class="knopf" id="kMenue">${sym('ham')}${t('Menü')}</button>
		</div>`;
	}
	function kopfStand() {
		const el = document.getElementById('stand');
		if (!el) return;
		el.className = `stand ${S.geaendert ? 'ungespeichert' : ''}`;
		el.textContent = S.geaendert ? `● ${t('Nicht gespeichert')}` : `✓ ${t('Gespeichert')}`;
	}

	// ---------------- Baum ----------------
	function seitenBaum(m) {
		// Breitensuche ab Startseite: jede Seite hängt unter der Seite, die sie zuerst (am flachsten) erreicht
		const eltern = new Map([[m.start, null]]);
		const kinder = new Map();
		const schlange = [m.start];
		while (schlange.length) {
			const sid = schlange.shift();
			const p = seiteVon(m, sid);
			if (!p) continue;
			for (const b of p.rows.flat()) {
				const z = b.ziel && b.ziel.art === 'seite' ? b.ziel.seite : null;
				if (!z || eltern.has(z) || !seiteVon(m, z)) continue;
				eltern.set(z, sid);
				if (!kinder.has(sid)) kinder.set(sid, []);
				kinder.get(sid).push(z);
				schlange.push(z);
			}
		}
		const out = [];
		const gehe = (sid, tiefe) => {
			out.push({ p: seiteVon(m, sid), tiefe });
			for (const k of kinder.get(sid) || []) gehe(k, tiefe + 1);
		};
		if (seiteVon(m, m.start)) gehe(m.start, 0);
		const rest = m.pages.filter(p => !eltern.has(p.id));
		return { out, rest };
	}
	function baumHtml() {
		const a = S.auswahl;
		let h = `<div class="abschnitt">${t('Menüs')}<span class="luecke"></span><button class="knopf klein sym" data-a="neuMenue" data-tip="${t('Neues Menü')}">${sym('plus')}</button></div>`;
		for (const m of S.daten.menus) {
			const zu = S.zu.has(m.id);
			h += `<div class="knoten menue ${a.art === 'menu' && a.menu === m.id ? 'an' : ''} ${m.active ? '' : 'aus'}" data-a="waehleMenue" data-m="${m.id}">
				<span class="auf ${zu ? 'zu' : ''}" data-a="klappe" data-m="${m.id}">${sym('pfeilrunter')}</span>${sym('menue')}<span class="t">${esc(m.name)}</span><span class="z">${m.pages.length}</span></div>`;
			if (zu) continue;
			const { out, rest } = seitenBaum(m);
			for (const { p, tiefe } of out) h += seiteKnoten(m, p, Math.min(5, tiefe + 1));
			if (rest.length) {
				h += `<div class="abschnitt einr1" style="margin:6px 0 2px">${t('Nicht verlinkte Seiten')}</div>`;
				for (const p of rest) h += seiteKnoten(m, p, 1);
			}
			h += `<div class="knoten einr1" data-a="neueSeite" data-m="${m.id}" style="color:var(--akzent)">${sym('plus')}<span class="t">${t('Neue Seite')}</span></div>`;
		}
		h += `<div class="abschnitt">${t('Ereignisse')}</div>
			<div class="knoten ${a.art === 'ereignisse' ? 'an' : ''}" data-a="ereignisse">${sym('blitz')}<span class="t">${t('Ereignisse')}</span><span class="z">${S.daten.events.length}</span></div>`;
		return h;
	}
	function seiteKnoten(m, p, tiefe) {
		const a = S.auswahl;
		const n = p.rows.flat().length;
		return `<div class="knoten einr${tiefe} ${a.art === 'seite' && a.seite === p.id ? 'an' : ''}" data-a="waehleSeite" data-m="${m.id}" data-s="${p.id}" data-drop-seite="${p.id}">
			${sym(m.start === p.id ? 'start' : 'seite')}<span class="t">${esc(p.title)}</span><span class="z">${n}</span></div>`;
	}

	// ---------------- Mitte ----------------
	function feld(label, inhalt, tip) {
		return `<label class="f"><span class="lt">${label}${tip ? ` <span class="tipp-frage" data-tip="${esc(tip)}">?</span>` : ''}</span>${inhalt}</label>`;
	}
	const inp = (pfad, wert, ph = '', extra = '') => `<input class="feld" data-f="${pfad}" value="${esc(wert ?? '')}" placeholder="${esc(ph)}" ${extra}>`;
	const schalter = (pfad, an, text) => `<label class="schalter"><input type="checkbox" data-f="${pfad}" ${an ? 'checked' : ''}><i></i>${text}</label>`;
	const auswahlFeld = (pfad, wert, optionen) => `<select class="feld" data-f="${pfad}">${optionen.map(([v, l, tiefe, symb]) => `<option value="${esc(v)}" ${tiefe ? `data-tiefe="${tiefe}"` : ''} ${symb ? `data-sym="${symb}"` : ''} ${String(v) === String(wert ?? '') ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
	// Seiten in Baum-Reihenfolge (wie links im Baum), für Zielauswahl
	function seitenOptionen(m, ohne) {
		const { out, rest } = seitenBaum(m);
		return [...out.map(({ p, tiefe }) => [p.id, p.title, tiefe, m.start === p.id ? 'start' : 'seite']), ...rest.map(p => [p.id, p.title, 0, 'seite'])].filter(o => o[0] !== ohne);
	}
	const textMitKnoepfen = (pfad, wert, mehrzeilig, ph = '') => `<div class="feldzeile">${mehrzeilig ? `<textarea class="feld" data-f="${pfad}" rows="3" placeholder="${esc(ph)}">${esc(wert ?? '')}</textarea>` : inp(pfad, wert, ph)}
		<button class="knopf sym" data-a="emoji" data-ziel="${pfad}" data-tip="${t('Emoji einfügen')}">${sym('smile')}</button>
		<button class="knopf sym" data-a="wertEinfuegen" data-ziel="${pfad}" data-tip="${t('Wert einfügen')}">${sym('wert')}</button></div>`;
	const dpFeld = (pfad, wert) => `<div class="feldzeile">${inp(pfad, wert, 'z. B. 0_userdata.0.licht')}<button class="knopf" data-a="dpSuche" data-ziel="${pfad}" data-tip="${SPRACHE === 'de' ? 'Datenpunkt im ioBroker-Ordnerbaum wählen' : 'Pick a state from the ioBroker folder tree'}">${sym('ordner')}${SPRACHE === 'de' ? 'Wählen' : 'Pick'}</button></div>`;

	// Wert-Feld mit schnellen Auswahl-Buttons true / false
	const wertFeld = (pfad, wert, ph = 'true') => `<div class="feldzeile wertwahl">${inp(pfad, wert, ph)}${['true', 'false'].map(w => `<button class="knopf klein${String(wert ?? '') === w ? ' an' : ''}" data-a="wertSetzen" data-ziel="${pfad}" data-w="${w}">${w}</button>`).join('')}</div>`;

	function problemeHtml() {
		const pr = S.info.pruefung || { fehler: [], warnungen: [] };
		const m = S.auswahl.menu ? menuVon(S.auswahl.menu) : null;
		const f = pr.fehler.filter(x => !m || x.startsWith(`${m.name}:`));
		const w = pr.warnungen || [];
		if (!f.length && !w.length) return `<div class="hinweis">✓ ${t('Alles in Ordnung')}</div>`;
		return f.map(x => `<div class="hinweis fehler">• ${esc(x)}</div>`).join('') + w.map(x => `<div class="hinweis warn">• ${esc(x)}</div>`).join('');
	}

	function mitteHtml() {
		const a = S.auswahl;
		if (a.art === 'ereignisse') return ereignisseHtml();
		const { m, p } = akt();
		if (!m) return `<div class="leer-hinweis">${t('Neues Menü')} …</div>`;
		if (a.art === 'menu' || !p) return menueHtml(m);
		return seiteHtml(m, p);
	}

	function menueHtml(m) {
		return `<h2>${sym('menue')}${esc(m.name)}</h2><p class="unter">${t('Menü')} · ${m.pages.length} ${t('Seiten')}</p>
		<div class="karte"><div class="kt">${sym('menue')}${t('Menü')}<span class="luecke"></span>
			<button class="knopf klein" data-a="menueDuplizieren">${sym('kopie')}${t('Duplizieren')}</button>
			<button class="knopf klein gefahr" data-a="menueLoeschen">${sym('muell')}${t('Löschen')}</button></div>
			<div class="reihe">${feld(t('Name'), inp('m.name', m.name))}<div>${schalter('m.active', m.active, t('Aktiv'))}</div></div>
			<div class="reihe">${feld(t('Benutzer'), chipsHtml('users', m.users, t('Name hinzufügen')), SPRACHE === 'de' ? 'Benutzername oder Name in GLX Chat. Leer = alle, die den Bot nutzen dürfen.' : 'User name or name in GLX Chat. Empty = everyone allowed to use the bot.')}</div>
			${m.users.length ? '' : `<p class="hinweis" style="margin-top:-6px">${t('Für alle Benutzer des Bots')}</p>`}
			<div class="reihe">${feld(t('Startwörter'), chipsHtml('starts', m.starts, t('Wort hinzufügen')), SPRACHE === 'de' ? 'Diese Wörter öffnen das Menü im Bot-Chat, Groß/klein egal (z. B. /start, go, 🐚Aqua).' : 'These words open the menu in the bot chat, case-insensitive.')}</div>
			<div class="reihe">${feld(t('Startseite'), auswahlFeld('m.start', m.start, m.pages.map(p => [p.id, p.title])))}</div>
			<div class="reihe"><div>${schalter('m.nav', m.nav, t('Unter jeder Seite die Buttons Zurück und Start zeigen'))}</div></div>
			${m.nav ? `<div class="reihe">${feld(t('Text für Zurück'), inp('m.backText', m.backText, '◀️ Zurück'))}${feld(t('Text für Start'), inp('m.homeText', m.homeText, '🏠 Start'))}</div>` : ''}
		</div>
		<div class="karte"><div class="kt">${sym('pruefen')}${t('Prüfen')}</div><div id="probleme">${problemeHtml()}</div></div>`;
	}

	function chipsHtml(feldname, liste, ph) {
		return `<div class="chips" data-chips="${feldname}">${liste.map((x, i) => `<span class="c">${esc(x)}<b data-a="chipWeg" data-chips="${feldname}" data-i="${i}">×</b></span>`).join('')}<input placeholder="${esc(ph)}" data-chipein="${feldname}" ${feldname === 'users' ? 'list="glxBenutzer"' : ''}></div>${feldname === 'users' ? `<datalist id="glxBenutzer">${(S.benutzer || []).map(u => `<option value="${esc(u.name)}">${esc(u.label || u.name)}</option>`).join('')}</datalist>` : ''}`;
	}

	function seiteHtml(m, p) {
		const { b } = akt();
		const nav = p.nav === null || p.nav === undefined ? m.nav : p.nav;
		const istStart = m.start === p.id;
		let raster = '';
		p.rows.forEach((r, ri) => {
			raster += `<div class="bzeile" data-zeile="${ri}"><span class="griff">${sym('griff')}</span>`;
			r.forEach(bt => {
				raster += `<div class="bknopf ${b && b.id === bt.id ? 'an' : ''} ${bt.text ? '' : 'leer'}" draggable="true" data-a="waehleButton" data-b="${bt.id}"><span class="tx">${esc(bt.text || t('Button'))}</span><span class="art">${sym(zielSymbol(bt))}</span></div>`;
			});
			raster += `<span class="plus" data-a="neuButton" data-zeile="${ri}" data-tip="${t('Button')}">${sym('plus')}</span></div>`;
		});
		raster += `<div class="neuzeile" data-a="neueZeile" data-zeile="neu">${sym('plus')}${t('Neue Zeile')}</div>`;
		if (nav && !istStart) raster += `<div class="navzeile"><div class="bknopf">${esc(m.backText || '◀️ Zurück')}</div><div class="bknopf">${esc(m.homeText || '🏠 Start')}</div></div>`;
		return `<h2>${sym(istStart ? 'start' : 'seite')}${esc(p.title)}</h2><p class="unter">${esc(m.name)} · ${t('Seite')}</p>
		<div class="karte"><div class="kt">${sym('seite')}${t('Seite')}<span class="luecke"></span>
			${istStart ? '' : `<button class="knopf klein" data-a="alsStart">${sym('start')}${t('Als Startseite')}</button>`}
			<button class="knopf klein" data-a="imChat" data-tip="${SPRACHE === 'de' ? 'Öffnet diese Seite bei den Benutzern im Chat (gespeicherter Stand)' : 'Opens this page for the users in the chat (saved state)'}">${sym('nachricht')}${t('Im Chat öffnen')}</button>
			<button class="knopf klein sym" data-a="seiteDuplizieren" data-tip="${t('Duplizieren')}">${sym('kopie')}</button>
			<button class="knopf klein sym gefahr" data-a="seiteLoeschen" data-tip="${t('Löschen')}">${sym('muell')}</button></div>
			<div class="reihe">${feld(t('Titel'), textMitKnoepfen('p.title', p.title, false), SPRACHE === 'de' ? 'Name der Seite; auch Text der Buttons, die auf sie zeigen, wenn du sie neu anlegst.' : 'Name of the page.')}</div>
			<div class="reihe">${feld(t('Text der Seite'), textMitKnoepfen('p.text', p.text, true, SPRACHE === 'de' ? 'Erscheint im Chat, wenn die Seite aufgeht. Leer = nur Buttons.' : 'Shown in the chat when the page opens.'))}</div>
			<div class="reihe">${feld(t('Format'), auswahlFeld('p.parse_mode', p.parse_mode, [['', t('Normaler Text')], ['HTML', 'HTML'], ['Markdown', 'Markdown']]))}${feld(t('Buttons Zurück + Start'), auswahlFeld('p.nav', p.nav === null || p.nav === undefined ? '' : String(p.nav), [['', t('Wie im Menü')], ['true', t('Anzeigen')], ['false', t('Nicht anzeigen')]]))}${feld(t('Bild'), auswahlFeld('p.photo', p.photo || '', [['', t('Kein Bild')], ['bot', t('Profilbild des Bots')]]))}</div>
		</div>
		<div class="karte"><div class="kt">${sym('liste')}${t('Buttons')}<span class="luecke"></span><span class="hinweis" style="margin:0">${SPRACHE === 'de' ? 'Ziehen zum Verschieben' : 'Drag to move'}</span></div><div class="raster" id="raster">${raster}</div></div>
		${b ? buttonHtml(m, p, b) : ''}`;
	}

	function zielSymbol(b) {
		const z = (b.ziel && b.ziel.art) || '';
		return { seite: 'pfeil', zurueck: 'zurueck', start: 'start', link: 'link', auswahl: 'schalter' }[z] || 'blitz';
	}

	function buttonHtml(m, p, b) {
		const z = b.ziel || { art: '' };
		const arten = [['seite', t('Seite öffnen'), 'pfeil'], ['', t('Aktion'), 'blitz'], ['auswahl', t('Auswahl'), 'schalter'], ['zurueck', t('Zurück'), 'zurueck'], ['start', t('Start'), 'start'], ['link', t('Link'), 'link']];
		let ziel = '';
		if (z.art === 'seite') {
			ziel = `<div class="reihe">${feld(t('Zielseite'), `<div class="feldzeile">${auswahlFeld('z.seite', z.seite || '', [['', `– ${t('Keine Zielseite')} –`], ...seitenOptionen(m)])}<button class="knopf" data-a="neueZielseite">${sym('plus')}${t('Neue Seite')}</button></div>`)}</div>`;
		} else if (z.art === 'link') {
			ziel = `<div class="reihe">${feld(t('Adresse (URL)'), inp('z.url', z.url, 'https://'))}</div>`;
		} else if (z.art === 'auswahl') {
			const a2 = z.art2 || 'schalter';
			ziel = `<div class="reihe">${feld(t('Art'), auswahlFeld('z.art2', a2, [['schalter', t('Ein/Aus')], ['prozent', t('Prozent')], ['zahl', t('Zahlen')], ['liste', t('Liste')], ['eingabe', t('Eingabe im Chat')]]))}${feld(t('Datenpunkt'), dpFeld('z.id', z.id))}</div>`;
			if (a2 === 'schalter') ziel += `<div class="reihe">${feld(t('Text An'), inp('z.anText', z.anText, '✅ An'))}${feld(t('Wert An'), inp('z.anWert', z.anWert, 'true'))}${feld(t('Text Aus'), inp('z.ausText', z.ausText, '⛔ Aus'))}${feld(t('Wert Aus'), inp('z.ausWert', z.ausWert, 'false'))}</div>`;
			if (a2 === 'prozent') ziel += `<div class="reihe">${feld(t('Schritt'), inp('z.schritt', z.schritt, '25', 'type="number" min="1" max="100"'))}</div>`;
			if (a2 === 'zahl') ziel += `<div class="reihe">${feld(t('von'), inp('z.von', z.von, '16', 'type="number" step="any"'))}${feld(t('bis'), inp('z.bis', z.bis, '24', 'type="number" step="any"'))}${feld(t('Schritt'), inp('z.schritt', z.schritt, '1', 'type="number" step="any"'))}${feld(t('Einheit'), inp('z.einheit', z.einheit, '°C'))}</div>`;
			if (a2 === 'liste') {
				ziel += `<div class="reihe" style="flex-direction:column;align-items:stretch">${(z.liste || []).map((x, i) => `<div class="feldzeile">${inp(`z.liste.${i}.text`, x.text, t('Text'))}${inp(`z.liste.${i}.wert`, x.wert, t('Wert'))}<button class="knopf sym gefahr" data-a="listeWeg" data-i="${i}">${sym('x')}</button></div>`).join('')}
					<div><button class="knopf klein" data-a="listeNeu">${sym('plus')}${t('Eintrag')}</button></div></div>`;
			}
			if (a2 === 'eingabe') ziel += `<div class="reihe">${feld(t('Art'), auswahlFeld('z.typ', z.typ || 'text', [['text', t('Text')], ['zahl', t('Zahl')], ['bool', t('Ja/Nein')]]))}${feld(t('Frage im Chat'), textMitKnoepfen('z.text', z.text, false, SPRACHE === 'de' ? '✏️ Bitte Wert eingeben:' : '✏️ Please enter a value:'))}</div>`;
			else ziel += `<div class="reihe">${feld(t('Pro Zeile'), inp('z.proZeile', z.proZeile, '3', 'type="number" min="1" max="6"'))}${feld(t('Text über der Auswahl'), textMitKnoepfen('z.text', z.text, false))}</div>`;
			ziel += `
				<div class="reihe">${feld(t('Antwort im Chat'), textMitKnoepfen('z.antwort', z.antwort, false, SPRACHE === 'de' ? 'z. B. Licht ist jetzt && (&& = neuer Wert)' : 'e.g. Light is now && (&& = new value)'))}</div>
				<div class="reihe"><div>${schalter('z.ack', z.ack, t('Als bestätigt setzen (ack)'))}</div><div>${schalter('z.warten', z.warten, t('Auf Bestätigung warten'))}</div></div>`;
		}
		const mitAktionen = z.art === '' || z.art === 'seite' || z.art === 'auswahl';
		return `<div class="karte" id="buttonKarte"><div class="kt">${sym(zielSymbol(b))}${t('Button')}: ${esc(b.text || '')}<span class="luecke"></span>
			<button class="knopf klein" data-a="testen" data-tip="${SPRACHE === 'de' ? 'Führt die Aktionen wirklich aus (gespeicherter Stand)' : 'Really runs the actions (saved state)'}">${sym('test')}${t('Testen')}</button>
			<button class="knopf klein sym" data-a="buttonDuplizieren" data-tip="${t('Duplizieren')}">${sym('kopie')}</button>
			<button class="knopf klein sym gefahr" data-a="buttonLoeschen" data-tip="${t('Löschen')}">${sym('muell')}</button></div>
			<div class="reihe">${feld(t('Text'), textMitKnoepfen('b.text', b.text, false))}</div>
			<div class="reihe" style="flex-direction:column;align-items:stretch">${feld(t('Was passiert?'), `<div class="segment">${arten.map(([k, l, s]) => `<span class="${(z.art || '') === k ? 'an' : ''}" data-a="zielArt" data-k="${k}">${sym(s)}${l}</span>`).join('')}</div>`)}</div>
			${ziel}
			${mitAktionen ? aktionenHtml(b, z.art === 'seite' ? t('Vorher ausführen (optional)') : t('Aktionen')) : ''}
		</div>`;
	}

	const AKTIONEN = [['schalten', 'Schalten', 'schalter'], ['anzeigen', 'Wert anzeigen', 'auge'], ['meldung', 'Meldung', 'nachricht'], ['bild', 'Bild', 'bild'], ['ort', 'Standort', 'ort'], ['http', 'HTTP-Abruf', 'netz']];
	function aktionenHtml(b, titel) {
		let h = `<div class="abschnitt" style="margin:14px 0 8px">${titel}</div>`;
		b.aktionen.forEach((a, i) => {
			const def = AKTIONEN.find(x => x[0] === a.art) || ['', a.art, 'blitz'];
			const f = k => `a.${i}.${k}`;
			let inhalt = '';
			switch (a.art) {
				case 'schalten':
					inhalt = `<div class="reihe">${feld(t('Datenpunkt'), dpFeld(f('id'), a.id))}${a.umschalten ? '' : feld(t('Wert'), wertFeld(f('wert'), a.wert), SPRACHE === 'de' ? 'true/false, Zahl, Text oder {id:Datenpunkt}' : 'true/false, number, text or {id:state}')}</div>
						<div class="reihe"><div>${schalter(f('umschalten'), a.umschalten, t('Umschalten (an/aus wechseln)'))}</div><div>${schalter(f('zuruecksetzen'), a.zuruecksetzen, t('Danach zurücksetzen'))}</div></div>
						${a.zuruecksetzen ? `<div class="reihe">${feld(t('nach Sekunden'), inp(f('nach'), a.nach ?? 2, '2', 'type="number" min="0.1" step="any"'))}${feld(t('auf Wert'), wertFeld(f('zurueckWert'), a.zurueckWert, SPRACHE === 'de' ? 'leer = Gegenteil' : 'empty = opposite'))}</div>` : ''}
						<div class="reihe"><div>${schalter(f('ack'), a.ack, t('Als bestätigt setzen (ack)'))}</div><div>${schalter(f('warten'), a.warten, t('Auf Bestätigung warten'))}</div></div>
						<div class="reihe">${feld(t('Antwort im Chat'), textMitKnoepfen(f('antwort'), a.antwort, false, SPRACHE === 'de' ? 'z. B. ✅ Erledigt, Wert && ' : 'e.g. ✅ Done, value &&'))}</div>`;
					break;
				case 'anzeigen':
					inhalt = `<div class="reihe">${feld(t('Datenpunkte'), dpFeld(f('ids'), (a.ids || []).join(', ')), SPRACHE === 'de' ? 'Mehrere mit Komma' : 'Several with comma')}</div>
						<div class="reihe">${feld(t('Text'), textMitKnoepfen(f('text'), a.text, false, '🌡️ && °C'), SPRACHE === 'de' ? '&& = Wert, {common.name} = Name, change{"true":"an"}, {round:1}, {math:/10}, {time}' : '&& = value')}</div>
						<div class="reihe"><div>${schalter(f('zeilen'), a.zeilen, t('Jeden Wert in neuer Zeile'))}</div><div>${schalter(f('html'), a.html, 'HTML')}</div></div>`;
					break;
				case 'meldung':
					inhalt = `<div class="reihe">${feld(t('Text'), textMitKnoepfen(f('text'), a.text, true))}</div>`;
					break;
				case 'bild':
					inhalt = `<div class="reihe">${feld(t('Adresse (URL)'), inp(f('url'), a.url, 'http://grafana:3000/render/...'))}</div><div class="reihe">${feld(t('Bildunterschrift'), inp(f('unterschrift'), a.unterschrift))}${feld(t('Verzögerung (s)'), inp(f('verzoegerung'), a.verzoegerung, '0', 'type="number" min="0"'))}</div>`;
					break;
				case 'ort':
					inhalt = `<div class="reihe">${feld(t('Breitengrad (Datenpunkt)'), dpFeld(f('lat'), a.lat))}${feld(t('Längengrad (Datenpunkt)'), dpFeld(f('lon'), a.lon))}</div>`;
					break;
				case 'http':
					inhalt = `<div class="reihe">${feld(t('Adresse (URL)'), inp(f('url'), a.url, 'http://'))}</div><div class="reihe">${feld(t('Benutzer'), inp(f('benutzer'), a.benutzer))}${feld(t('Passwort'), inp(f('passwort'), a.passwort, '', 'type="password"'))}</div>`;
					break;
			}
			h += `<div class="aktion"><div class="ak">${sym(def[2])}${t(def[1])}<span class="luecke"></span><button class="knopf klein sym gefahr" data-a="aktionWeg" data-i="${i}" data-tip="${t('Löschen')}">${sym('x')}</button></div>${inhalt}</div>`;
		});
		h += `<div class="neuaktion">${AKTIONEN.map(([k, l, s]) => `<button class="knopf klein" data-a="aktionNeu" data-k="${k}">${sym(s)}${t(l)}</button>`).join('')}</div>`;
		return h;
	}

	function ereignisseHtml() {
		const ops = [['=', '='], ['!=', '≠'], ['>', '>'], ['<', '<'], ['>=', '≥'], ['<=', '≤'], ['immer', t('immer')]];
		let h = `<h2>${sym('blitz')}${t('Ereignisse')}</h2><p class="unter">${SPRACHE === 'de' ? 'Ändert sich ein Datenpunkt, geht eine Menüseite im Chat auf (z. B. Alarm).' : 'When a state changes, a menu page opens in the chat (e.g. alarm).'}</p>`;
		S.daten.events.forEach((e, i) => {
			const m = menuVon(e.menu) || S.daten.menus[0];
			const f = k => `e.${i}.${k}`;
			h += `<div class="karte"><div class="kt">${sym('blitz')}${esc(e.stateId || t('Neues Ereignis'))}<span class="luecke"></span>${schalter(f('aktiv'), e.aktiv, t('Aktiv'))}<button class="knopf klein sym gefahr" data-a="ereignisWeg" data-i="${i}">${sym('muell')}</button></div>
				<div class="reihe">${feld(`${t('Wenn')} ${t('Datenpunkt')}`, dpFeld(f('stateId'), e.stateId))}</div>
				<div class="reihe">${feld(t('Bedingung'), auswahlFeld(f('op'), e.op, ops))}${e.op === 'immer' ? '' : feld(t('Wert'), wertFeld(f('wert'), e.wert))}${feld(t('Bestätigt'), auswahlFeld(f('ack'), e.ack, [['egal', t('egal')], ['ja', t('ja')], ['nein', t('nein')]]))}</div>
				<div class="reihe">${feld(t('Menü'), auswahlFeld(f('menu'), e.menu, S.daten.menus.map(x => [x.id, x.name])))}${feld(t('dann Seite öffnen'), auswahlFeld(f('seite'), e.seite, (m ? m.pages : []).map(x => [x.id, x.title])))}</div>
				<div class="reihe">${feld(t('Text'), textMitKnoepfen(f('text'), e.text, false, SPRACHE === 'de' ? 'z. B. ⚠️ Alarm: &&' : 'e.g. ⚠️ Alarm: &&'))}</div></div>`;
		});
		h += `<button class="knopf" data-a="ereignisNeu">${sym('plus')}${t('Neues Ereignis')}</button>`;
		return h;
	}

	// ---------------- Vorschau ----------------
	function auswahlWerte(z) {
		const zahl = (v, d) => (v === '' || v === undefined || v === null || !isFinite(Number(v)) ? d : Number(v));
		switch (z.art2 || 'schalter') {
			case 'schalter':
				return [{ text: z.anText || '✅ An', wert: z.anWert || 'true' }, { text: z.ausText || '⛔ Aus', wert: z.ausWert || 'false' }];
			case 'prozent': {
				const s = Math.max(1, Math.min(100, zahl(z.schritt, 25)));
				const o = [];
				for (let v = 0; v <= 100; v += s) o.push({ text: `${v} %`, wert: v });
				if (o[o.length - 1].wert !== 100) o.push({ text: '100 %', wert: 100 });
				return o;
			}
			case 'zahl': {
				const von = zahl(z.von, 0), bis = zahl(z.bis, 10), s = Math.abs(zahl(z.schritt, 1)) || 1, o = [];
				for (let v = von, n = 0; (von <= bis ? v <= bis + 1e-9 : v >= bis - 1e-9) && n < 60; v += von <= bis ? s : -s, n++) o.push({ text: `${String(+v.toFixed(6)).replace('.', ',')}${z.einheit || ''}`, wert: +v.toFixed(6) });
				return o;
			}
			case 'liste':
				return (z.liste || []).filter(x => x && x.text).map(x => ({ text: x.text, wert: x.wert === '' || x.wert === undefined ? x.text : x.wert }));
		}
		return [];
	}
	// Vorschau zeigt HTML/Markdown wie der Chat (<b> stand sonst roh in der Vorschau)
	function formatiert(text, fmt) {
		let h = esc(text);
		if (fmt === 'HTML') {
			h = h.replace(/&lt;(\/?)(b|strong|i|em|u|ins|s|strike|del|code|pre|tg-spoiler)&gt;/gi, '<$1$2>')
				.replace(/&lt;a href=(?:&quot;|&#39;|")(https?:[^"'&<>]+?)(?:&quot;|&#39;|")&gt;/gi, '<a href="$1" target="_blank" rel="noopener">').replace(/&lt;\/a&gt;/gi, '</a>')
				.replace(/&lt;br\s*\/?&gt;/gi, '<br>');
		} else if (fmt === 'Markdown') {
			h = h.replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/_([^_\n]+)_/g, '<i>$1</i>').replace(/`([^`\n]+)`/g, '<code>$1</code>');
		}
		return h;
	}
	function vorschauHtml() {
		const v = S.vorschau;
		const m = menuVon(v.menu);
		if (!m) return `<div class="leer-hinweis">${t('Vorschau')}</div>`;
		let p = seiteVon(m, v.seite) || seiteVon(m, m.start);
		let rows = [];
		let navAn = false;
		if (v.auswahlSeite) {
			const b = buttonVon(seiteVon(m, v.auswahlSeite.seite), v.auswahlSeite.button);
			const w = b ? auswahlWerte(b.ziel) : [];
			const pz = Math.max(1, Math.min(6, Number(b?.ziel?.proZeile) || (w.length > 6 ? 4 : 3)));
			w.forEach((x, i) => {
				if (i % pz === 0) rows.push([]);
				rows[rows.length - 1].push({ text: x.text, _auswahl: x, _b: b });
			});
			navAn = true;
		} else if (p) {
			rows = p.rows;
			navAn = (p.nav === null || p.nav === undefined ? m.nav : p.nav) && p.id !== m.start;
		}
		let tast = rows.map(r => `<div class="tz">${r.map(b => `<div class="tb ${b.id && b.id === S.auswahl.button ? 'an' : ''}" data-a="vKlick" data-b="${b.id || ''}" ${b._auswahl ? `data-wert="${esc(b._auswahl.wert)}" data-ab="${b._b.id}"` : ''}>${esc(mitWerten(b.text))}</div>`).join('')}</div>`).join('');
		if (navAn) tast += `<div class="tz">${v.verlauf.length ? `<div class="tb nav" data-a="vZurueck">${esc(m.backText || '◀️ Zurück')}</div>` : ''}<div class="tb nav" data-a="vStart">${esc(m.homeText || '🏠 Start')}</div></div>`;
		const blasen = v.blasen.slice(-30).map(b => `<div class="blase ${b.ich ? 'ich' : b.sys ? 'sys' : ''}">${b.foto ? `<div class="vfoto">🖼️ ${esc(t('Profilbild des Bots'))}</div>` : ''}${formatiert(mitWerten(b.text), b.fmt)}</div>`).join('');
		return `<div class="vz"><span class="t">${sym('auge')} ${t('Vorschau')}</span><button class="knopf klein" data-a="vNeu">${sym('start')}${t('Start')}</button></div>
		<div class="handy"><div class="hk"><div class="av">🤖</div><div><b>${esc(m.name)}</b><small>Bot · ${esc(p ? p.title : '')}</small></div></div>
			<div class="verlauf" id="verlauf">${blasen}</div>
			<div class="tastatur">${tast || `<div class="hinweis" style="text-align:center">–</div>`}</div>
			<div class="eingabe"><input class="feld" placeholder="${t('Schreiben …')}" id="vEingabe"></div></div>`;
	}
	function vorschauZeichnen() {
		const el = document.getElementById('vorschau');
		if (!el) return;
		el.innerHTML = vorschauHtml();
		const vl = document.getElementById('verlauf');
		if (vl) vl.scrollTop = vl.scrollHeight;
	}
	function vorschauSeite(m, sid, mitVerlauf) {
		const v = S.vorschau;
		if (v.menu !== m.id) Object.assign(v, { menu: m.id, verlauf: [], blasen: [] });
		if (mitVerlauf && v.seite && v.seite !== sid) v.verlauf.push(v.seite);
		v.seite = sid;
		v.auswahlSeite = null;
		const p = seiteVon(m, sid);
		if (p && (p.text || p.photo)) v.blasen.push({ text: p.text, fmt: p.parse_mode, foto: p.photo === 'bot' });
	}
	function vorschauFolgen() {
		const { m, p } = akt();
		if (!m) return;
		const v = S.vorschau;
		if (v.menu !== m.id || (p && v.seite !== p.id && !v.auswahlSeite)) {
			if (v.menu !== m.id) Object.assign(v, { menu: m.id, verlauf: [], blasen: [{ text: m.starts[0] || '/start', ich: true }] });
			vorschauSeite(m, p ? p.id : m.start, false);
		}
	}

	// ---------------- Zeichnen ----------------
	function zeichnen() {
		const scroll = document.querySelector('.mitte')?.scrollTop || 0;
		const baumScroll = document.querySelector('.baum')?.scrollTop || 0;
		vorschauFolgen();
		F.innerHTML = `${kopfHtml()}<div class="haupt3" data-r="${S.mobil}"><div class="spalte baum">${baumHtml()}</div><div class="spalte mitte">${mitteHtml()}</div><div class="spalte vorschau" id="vorschau"></div></div>
			<div class="reiter-mobil">${[['baum', 'Baum', 'liste'], ['mitte', 'Bearbeiten', 'seite'], ['vorschau', 'Vorschau', 'auge']].map(([k, l, s]) => `<span class="${S.mobil === k ? 'an' : ''}" data-a="mobil" data-k="${k}">${sym(s)}${t(l)}</span>`).join('')}</div>`;
		vorschauZeichnen();
		kopfStand();
		const mi = document.querySelector('.mitte');
		if (mi) mi.scrollTop = scroll;
		const ba = document.querySelector('.baum');
		if (ba) ba.scrollTop = baumScroll;
		dragDrop();
	}

	// ---------------- Felder ----------------
	function setzeFeld(pfad, wert) {
		const { m, p, b } = akt();
		const teile = pfad.split('.');
		const k = teile[0];
		let ziel;
		if (k === 'm') ziel = m;
		else if (k === 'p') ziel = p;
		else if (k === 'b') ziel = b;
		else if (k === 'z') {
			if (!b.ziel) b.ziel = { art: 'auswahl' };
			ziel = b.ziel;
		} else if (k === 'a') ziel = b.aktionen[Number(teile.splice(1, 1)[0])];
		else if (k === 'e') ziel = S.daten.events[Number(teile.splice(1, 1)[0])];
		if (!ziel) return;
		const rest = teile.slice(1);
		let o = ziel;
		for (let i = 0; i < rest.length - 1; i++) {
			if (o[rest[i]] === undefined) o[rest[i]] = /^\d+$/.test(rest[i + 1]) ? [] : {};
			o = o[rest[i]];
		}
		const letzt = rest[rest.length - 1];
		if (pfad === 'p.nav') wert = wert === '' ? null : wert === 'true';
		if (k === 'a' && letzt === 'ids') wert = String(wert).split(',').map(s => s.trim()).filter(Boolean);
		o[letzt] = wert;
	}
	const NEU_ZEICHNEN = new Set(['m.nav', 'm.active', 'm.start', 'p.nav', 'z.art2', 'z.seite']);
	function feldGeaendert(el, sofort) {
		const pfad = el.dataset.f;
		const wert = el.type === 'checkbox' ? el.checked : el.value;
		const zeichnenNoetig = sofort || el.type === 'checkbox' || el.tagName === 'SELECT' || NEU_ZEICHNEN.has(pfad);
		aendern(() => {
			setzeFeld(pfad, wert);
			// Vorschau: offene Bot-Nachricht dieser Seite sofort mitziehen (Bild, Format, Text)
			if (['p.text', 'p.parse_mode', 'p.photo'].includes(pfad)) {
				const v = S.vorschau, { p } = akt();
				const l = v && v.blasen.length ? v.blasen[v.blasen.length - 1] : null;
				if (p && l && !l.ich) Object.assign(l, { text: p.text, fmt: p.parse_mode, foto: p.photo === 'bot' });
			}
		}, !zeichnenNoetig);
		if (!zeichnenNoetig) {
			// nur Teile neu: Baum + Vorschau + Button-Text im Raster
			document.querySelector('.baum').innerHTML = baumHtml();
			if (pfad === 'b.text') {
				const { b } = akt();
				const el2 = document.querySelector(`.bknopf[data-b="${b.id}"] .tx`);
				if (el2) el2.textContent = b.text || t('Button');
			}
			if (pfad === 'p.text' || pfad === 'p.title') {
				const v = S.vorschau;
				const { p } = akt();
				if (['p.text', 'p.parse_mode', 'p.photo'].includes(pfad) && v.blasen.length && !v.blasen[v.blasen.length - 1].ich) Object.assign(v.blasen[v.blasen.length - 1], { text: p.text, fmt: p.parse_mode, foto: p.photo === 'bot' });
			}
			vorschauZeichnen();
		}
	}

	// ---------------- Aktionen der Oberfläche ----------------
	const A = {
		neuMenue() {
			aendern(() => {
				const pid = id('p');
				const m = { id: id('m'), name: SPRACHE === 'de' ? 'Neues Menü' : 'New menu', active: true, users: [], starts: ['/start'], nav: true, backText: '', homeText: '', start: pid, pages: [{ id: pid, title: 'Start', text: '', parse_mode: '', nav: null, rows: [] }] };
				S.daten.menus.push(m);
				S.auswahl = { art: 'menu', menu: m.id, seite: null, button: null };
			});
		},
		waehleMenue(el) {
			S.auswahl = { art: 'menu', menu: el.dataset.m, seite: null, button: null };
			S.mobil = 'mitte';
			zeichnen();
		},
		klappe(el, ev) {
			ev.stopPropagation();
			const m = el.dataset.m;
			S.zu.has(m) ? S.zu.delete(m) : S.zu.add(m);
			document.querySelector('.baum').innerHTML = baumHtml();
		},
		waehleSeite(el) {
			S.auswahl = { art: 'seite', menu: el.dataset.m, seite: el.dataset.s, button: null };
			S.mobil = 'mitte';
			const m = menuVon(el.dataset.m);
			vorschauSeite(m, el.dataset.s, true);
			zeichnen();
		},
		neueSeite(el) {
			const m = menuVon(el.dataset.m);
			aendern(() => {
				const p = { id: id('p'), title: `${t('Seite')} ${m.pages.length + 1}`, text: '', parse_mode: '', nav: null, rows: [] };
				m.pages.push(p);
				S.auswahl = { art: 'seite', menu: m.id, seite: p.id, button: null };
			});
		},
		ereignisse() {
			S.auswahl = { art: 'ereignisse', menu: S.auswahl.menu, seite: null, button: null };
			zeichnen();
		},
		waehleButton(el) {
			S.auswahl.button = el.dataset.b;
			zeichnen();
			document.getElementById('buttonKarte')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
		},
		neuButton(el) {
			const { p } = akt();
			aendern(() => {
				const b = { id: id('b'), text: '', ziel: { art: '' }, aktionen: [] };
				p.rows[Number(el.dataset.zeile)].push(b);
				S.auswahl.button = b.id;
			});
			window.setTimeout(() => document.querySelector('[data-f="b.text"]')?.focus(), 30);
		},
		neueZeile() {
			const { p } = akt();
			aendern(() => {
				const b = { id: id('b'), text: '', ziel: { art: '' }, aktionen: [] };
				p.rows.push([b]);
				S.auswahl.button = b.id;
			});
			window.setTimeout(() => document.querySelector('[data-f="b.text"]')?.focus(), 30);
		},
		zielArt(el) {
			const { b } = akt();
			aendern(() => {
				const k = el.dataset.k;
				const alt = b.ziel || {};
				b.ziel = { art: k };
				if (k === 'seite') b.ziel.seite = alt.seite || '';
				if (k === 'link') b.ziel.url = alt.url || '';
				if (k === 'auswahl') Object.assign(b.ziel, { art2: 'schalter', id: alt.id || (b.aktionen.find(a => a.art === 'schalten') || {}).id || '' });
			});
		},
		neueZielseite() {
			const { m, b } = akt();
			aendern(() => {
				const p = { id: id('p'), title: b.text || `${t('Seite')} ${m.pages.length + 1}`, text: '', parse_mode: '', nav: null, rows: [] };
				m.pages.push(p);
				b.ziel = { art: 'seite', seite: p.id };
			});
		},
		alsStart() {
			const { m, p } = akt();
			aendern(() => (m.start = p.id));
		},
		async imChat() {
			const { m, p } = akt();
			if (S.geaendert) return toast(t('Zuerst speichern'), true);
			try {
				await api('POST', '/api/oeffnen', { menu: m.id, seite: p.id });
				toast('✓');
			} catch (e) {
				toast(e.message, true);
			}
		},
		seiteDuplizieren() {
			const { m, p } = akt();
			aendern(() => {
				const n = JSON.parse(JSON.stringify(p));
				n.id = id('p');
				n.title = `${p.title} (2)`;
				n.rows.forEach(r => r.forEach(b => (b.id = id('b'))));
				m.pages.splice(m.pages.indexOf(p) + 1, 0, n);
				S.auswahl.seite = n.id;
				S.auswahl.button = null;
			});
		},
		seiteLoeschen() {
			const { m, p } = akt();
			if (m.pages.length < 2) return toast(SPRACHE === 'de' ? 'Ein Menü braucht mindestens eine Seite' : 'A menu needs at least one page', true);
			frage(`${t('Wirklich löschen?')}\n${p.title}`, () =>
				aendern(() => {
					m.pages = m.pages.filter(x => x !== p);
					for (const x of m.pages) for (const b of x.rows.flat()) if (b.ziel && b.ziel.art === 'seite' && b.ziel.seite === p.id) b.ziel.seite = '';
					if (m.start === p.id) m.start = m.pages[0].id;
					S.auswahl = { art: 'seite', menu: m.id, seite: m.start, button: null };
				}),
			);
		},
		menueDuplizieren() {
			const { m } = akt();
			aendern(() => {
				const n = JSON.parse(JSON.stringify(m));
				const map = {};
				n.id = id('m');
				n.name = `${m.name} (2)`;
				n.active = false;
				n.pages.forEach(p => {
					map[p.id] = id('p');
					p.id = map[p.id];
					p.rows.forEach(r => r.forEach(b => (b.id = id('b'))));
				});
				n.pages.forEach(p => p.rows.flat().forEach(b => b.ziel && b.ziel.art === 'seite' && (b.ziel.seite = map[b.ziel.seite] || '')));
				n.start = map[m.start];
				S.daten.menus.push(n);
				S.auswahl = { art: 'menu', menu: n.id, seite: null, button: null };
			});
		},
		menueLoeschen() {
			const { m } = akt();
			frage(`${t('Wirklich löschen?')}\n${m.name}`, () =>
				aendern(() => {
					S.daten.menus = S.daten.menus.filter(x => x !== m);
					S.auswahl = { art: 'menu', menu: S.daten.menus[0]?.id || null, seite: null, button: null };
				}),
			);
		},
		buttonDuplizieren() {
			const { p, b } = akt();
			aendern(() => {
				const r = p.rows.find(r => r.includes(b));
				const n = JSON.parse(JSON.stringify(b));
				n.id = id('b');
				r.splice(r.indexOf(b) + 1, 0, n);
				S.auswahl.button = n.id;
			});
		},
		buttonLoeschen() {
			const { p, b } = akt();
			aendern(() => {
				p.rows = p.rows.map(r => r.filter(x => x !== b)).filter(r => r.length);
				S.auswahl.button = null;
			});
		},
		async testen() {
			const { m, b } = akt();
			if (S.geaendert) return toast(t('Zuerst speichern'), true);
			try {
				const r = await api('POST', '/api/testen', { menu: m.id, button: b.id });
				toast(r.texte.filter(Boolean).join('\n') || '✓');
			} catch (e) {
				toast(e.message, true);
			}
		},
		aktionNeu(el) {
			const { b } = akt();
			const k = el.dataset.k;
			const vor = { schalten: { id: '', wert: 'true', umschalten: false, zuruecksetzen: false, nach: 2, ack: false, warten: false, antwort: '' }, anzeigen: { ids: [], text: '&&', zeilen: false }, meldung: { text: '' }, bild: { url: '', unterschrift: '', verzoegerung: 0 }, ort: { lat: '', lon: '' }, http: { url: '', benutzer: '', passwort: '' } };
			aendern(() => b.aktionen.push({ art: k, ...(vor[k] || {}) }));
		},
		aktionWeg(el) {
			const { b } = akt();
			aendern(() => b.aktionen.splice(Number(el.dataset.i), 1));
		},
		listeNeu() {
			const { b } = akt();
			aendern(() => (b.ziel.liste = [...(b.ziel.liste || []), { text: '', wert: '' }]));
		},
		listeWeg(el) {
			const { b } = akt();
			aendern(() => b.ziel.liste.splice(Number(el.dataset.i), 1));
		},
		chipWeg(el) {
			const { m } = akt();
			aendern(() => m[el.dataset.chips].splice(Number(el.dataset.i), 1));
		},
		ereignisNeu() {
			aendern(() => {
				const m = S.daten.menus[0];
				S.daten.events.push({ id: id('e'), aktiv: true, stateId: '', op: '=', wert: 'true', ack: 'egal', menu: m ? m.id : '', seite: m ? m.start : '', text: '' });
			});
		},
		ereignisWeg(el) {
			aendern(() => S.daten.events.splice(Number(el.dataset.i), 1));
		},
		mobil(el) {
			S.mobil = el.dataset.k;
			zeichnen();
		},
		// Vorschau
		vKlick(el) {
			const v = S.vorschau;
			const m = menuVon(v.menu);
			if (el.dataset.ab) {
				const b = buttonVon(seiteVon(m, v.auswahlSeite.seite), el.dataset.ab);
				v.blasen.push({ text: el.textContent, ich: true });
				const z = b.ziel;
				v.blasen.push({ text: `⚡ ${z.id || '?'} = ${el.dataset.wert}`, sys: true });
				if (z.antwort) v.blasen.push({ text: z.antwort.replace(/&&/g, el.textContent) });
				vorschauZeichnen();
				return;
			}
			const p = seiteVon(m, v.seite);
			const b = buttonVon(p, el.dataset.b);
			if (!b) return;
			v.blasen.push({ text: b.text, ich: true });
			S.auswahl = { art: 'seite', menu: m.id, seite: p.id, button: b.id };
			const z = b.ziel || {};
			if (z.art === 'seite' && seiteVon(m, z.seite)) {
				vorschauAktionen(b);
				vorschauSeite(m, z.seite, true);
				S.auswahl = { art: 'seite', menu: m.id, seite: z.seite, button: null };
			} else if (z.art === 'zurueck') {
				const zurueck = v.verlauf.pop() || m.start;
				vorschauSeite(m, zurueck, false);
				S.auswahl = { art: 'seite', menu: m.id, seite: zurueck, button: null };
			} else if (z.art === 'start') {
				v.verlauf = [];
				vorschauSeite(m, m.start, false);
				S.auswahl = { art: 'seite', menu: m.id, seite: m.start, button: null };
			} else if (z.art === 'link') v.blasen.push({ text: `🔗 ${z.url || ''}`, sys: true });
			else if (z.art === 'auswahl' && z.art2 === 'eingabe') {
				v.blasen.push({ text: z.text || (SPRACHE === 'de' ? '✏️ Bitte Wert eingeben:' : '✏️ Please enter a value:') });
			} else if (z.art === 'auswahl') {
				v.verlauf.push(v.seite);
				v.auswahlSeite = { seite: p.id, button: b.id };
				if (z.text) v.blasen.push({ text: z.text });
			} else vorschauAktionen(b);
			zeichnen();
		},
		vZurueck() {
			const v = S.vorschau;
			const m = menuVon(v.menu);
			v.blasen.push({ text: m.backText || '◀️ Zurück', ich: true });
			if (v.auswahlSeite) {
				v.auswahlSeite = null;
				v.seite = v.verlauf.pop() || m.start;
			} else vorschauSeite(m, v.verlauf.pop() || m.start, false);
			S.auswahl = { art: 'seite', menu: m.id, seite: v.seite, button: null };
			zeichnen();
		},
		vStart() {
			const v = S.vorschau;
			const m = menuVon(v.menu);
			v.blasen.push({ text: m.homeText || '🏠 Start', ich: true });
			v.verlauf = [];
			vorschauSeite(m, m.start, false);
			S.auswahl = { art: 'seite', menu: m.id, seite: m.start, button: null };
			zeichnen();
		},
		vNeu() {
			const m = menuVon(S.vorschau.menu);
			Object.assign(S.vorschau, { verlauf: [], blasen: [{ text: m.starts[0] || '/start', ich: true }], seite: null });
			vorschauSeite(m, m.start, false);
			S.auswahl = { art: 'seite', menu: m.id, seite: m.start, button: null };
			zeichnen();
		},
		// Kopf
		async speichern() {
			try {
				const r = await api('PUT', '/api/daten', { daten: S.daten });
				S.daten = r.daten;
				S.info.pruefung = r.pruefung;
				S.geaendert = false;
				zeichnen();
				const n = r.pruefung.fehler.length;
				const chatF = r.pruefung.fehler.find(f => /nicht im Chat|not sent to chat|nicht verbunden|not connected/.test(f));
				const benW = (r.pruefung.warnungen || []).find(f => /gibt es in GLX Chat nicht|does not exist in GLX Chat/.test(f));
				if (chatF) toast(chatF, true);
				else if (benW) toast(`✓ ${t('Gespeichert')} · ${benW}`);
				else toast(n ? `✓ ${t('Gespeichert')} · ${n} ${SPRACHE === 'de' ? 'Hinweise' : 'notes'}` : `✓ ${t('Gespeichert')}`);
			} catch (e) {
				if (e.message !== 'login') toast(e.message, true);
			}
		},
		menueKopf(el) {
			menuePop(el, [
				['import', t('Import'), () => importDialog()],
				['export', t('Export'), () => exportieren()],
				['uhr', t('Sicherungen'), () => sicherungenDialog()],
				'-',
				['farbe', t('Design'), () => designDialog()],
				['sprache', t('Sprache'), () => sprachDialog()],
				['hilfe', t('Hilfe'), () => hilfeDialog()],
			]);
		},
		emoji(el) {
			emojiDialog(el.dataset.ziel);
		},
		wertEinfuegen(el) {
			dpDialog(el.dataset.ziel, true);
		},
		dpSuche(el) {
			dpDialog(el.dataset.ziel, false);
		},
		wertSetzen(el) {
			const f = document.querySelector(`[data-f="${CSS.escape(el.dataset.ziel)}"]`);
			if (!f) return;
			f.value = el.dataset.w;
			feldGeaendert(f, true);
		},
	};
	function vorschauAktionen(b) {
		const v = S.vorschau;
		for (const a of b.aktionen || []) {
			if (a.art === 'schalten') {
				v.blasen.push({ text: `⚡ ${a.id || '?'} = ${a.umschalten ? '⇄' : a.wert}${a.zuruecksetzen ? ` → ${a.nach || 2} s → ${a.zurueckWert || 'false'}` : ''}`, sys: true });
				if (a.antwort) v.blasen.push({ text: a.antwort.replace(/&&/g, a.umschalten ? '…' : a.wert) });
			} else if (a.art === 'anzeigen') v.blasen.push({ text: (a.ids || []).map(i => (a.text || '&&').replace(/&&/g, `[${i}]`)).join(a.zeilen ? '\n' : ' ') || a.text });
			else if (a.art === 'meldung') v.blasen.push({ text: a.text });
			else if (a.art === 'bild') v.blasen.push({ text: `🖼️ ${a.unterschrift || a.url}`, sys: true });
			else if (a.art === 'ort') v.blasen.push({ text: '📍', sys: true });
			else if (a.art === 'http') v.blasen.push({ text: `🌐 ${a.url}`, sys: true });
		}
		if (!(b.aktionen || []).length && (!b.ziel || !b.ziel.art)) v.blasen.push({ text: SPRACHE === 'de' ? '⚠️ Button macht nichts' : '⚠️ Button does nothing', sys: true });
	}

	// ---------------- Pop-ups ----------------
	function popup(titel, symbol, inhalt, knoepfe, breit) {
		const s = document.createElement('div');
		s.className = 'schleier';
		s.innerHTML = `<div class="popup ${breit ? 'breit' : ''}"><div class="pk">${sym(symbol)}${esc(titel)}<span class="luecke"></span><button class="knopf sym klein" data-zu="1">${sym('x')}</button></div><div class="pi">${inhalt}</div>${knoepfe ? `<div class="pf">${knoepfe}</div>` : ''}</div>`;
		F.appendChild(s);
		const zu = () => s.remove();
		s.addEventListener('mousedown', e => e.target === s && zu());
		s.querySelectorAll('[data-zu]').forEach(k => k.addEventListener('click', zu));
		s.zu = zu;
		return s;
	}
	function frage(text, ja) {
		const p = popup(t('Löschen'), 'muell', `<p style="white-space:pre-wrap">${esc(text)}</p>`, `<button class="knopf" data-zu="1">${t('Abbrechen')}</button><button class="knopf gefahr" id="pJa">${sym('muell')}${t('Ja, löschen')}</button>`);
		p.querySelector('#pJa').onclick = () => {
			p.zu();
			ja();
		};
	}
	function toast(text, fehler) {
		document.querySelectorAll('.toast').forEach(x => x.remove());
		const d = document.createElement('div');
		d.className = `toast ${fehler ? 'fehler' : ''}`;
		d.textContent = text;
		F.appendChild(d);
		window.setTimeout(() => d.remove(), fehler ? 5000 : 2600);
	}
	function menuePop(anker, eintraege, punkt) {
		document.querySelectorAll('.menuepop').forEach(x => x.remove());
		eintraege = eintraege.filter(Boolean);
		const d = document.createElement('div');
		d.className = 'menuepop';
		d.innerHTML = eintraege.map((e, i) => (e === '-' ? '<div class="tr"></div>' : `<div class="me ${e[3] ? 'gefahr' : ''}" data-i="${i}">${sym(e[0])}${esc(e[1])}</div>`)).join('');
		F.appendChild(d);
		// immer ganz im Fenster
		const w = d.offsetWidth, h = d.offsetHeight;
		let x, y;
		if (punkt) { x = punkt.x; y = punkt.y; } else { const r = anker.getBoundingClientRect(); x = r.right - w; y = r.bottom + 6; }
		d.style.left = `${Math.max(8, Math.min(x, innerWidth - w - 8))}px`;
		d.style.top = `${Math.max(8, Math.min(y, innerHeight - h - 8))}px`;
		const weg2 = () => { d.remove(); removeEventListener('blur', weg2); removeEventListener('resize', weg2); F.removeEventListener('scroll', weg2, true); };
		addEventListener('blur', weg2); addEventListener('resize', weg2); F.addEventListener('scroll', weg2, true);
		document.addEventListener('keydown', function esc2(e) { if (e.key === 'Escape') { weg2(); document.removeEventListener('keydown', esc2); } });
		d.addEventListener('click', e => {
			const me = e.target.closest('.me');
			if (!me) return;
			d.remove();
			eintraege[Number(me.dataset.i)][2]();
		});
		window.setTimeout(() => document.addEventListener('mousedown', function weg(e) {
			if (!d.contains(e.target)) {
				d.remove();
				document.removeEventListener('mousedown', weg);
			}
		}), 0);
	}

	// Eigene Auswahlliste statt Browser-Liste: klappt nach oben auf, wenn unten kein Platz ist
	function auswahlPop(sel) {
		document.querySelectorAll('.menuepop').forEach(x => x.remove());
		const d = document.createElement('div');
		d.className = 'menuepop auswahlpop';
		d.innerHTML = [...sel.options].map((o, i) => `<div class="me ${o.selected ? 'an' : ''}" data-i="${i}" style="padding-left:${10 + 16 * Number(o.dataset.tiefe || 0)}px">${o.dataset.sym ? sym(o.dataset.sym) : ''}<span>${esc(o.textContent)}</span></div>`).join('');
		F.appendChild(d);
		const r = sel.getBoundingClientRect();
		d.style.minWidth = `${r.width}px`;
		const unten = innerHeight - r.bottom - 12, oben = r.top - 12;
		const nachOben = d.offsetHeight > unten && oben > unten;
		d.style.maxHeight = `${Math.max(120, nachOben ? oben : unten)}px`;
		d.style.overflowY = 'auto';
		d.style.left = `${Math.max(8, Math.min(r.left, innerWidth - d.offsetWidth - 8))}px`;
		d.style.top = nachOben ? `${Math.max(8, r.top - 4 - d.offsetHeight)}px` : `${r.bottom + 4}px`;
		d.querySelector('.me.an')?.scrollIntoView({ block: 'nearest' });
		const weg2 = () => { d.remove(); removeEventListener('blur', weg2); removeEventListener('resize', weg2); F.removeEventListener('scroll', zuBeiScroll, true); document.removeEventListener('keydown', taste); document.removeEventListener('mousedown', weg); };
		const zuBeiScroll = e => { if (!d.contains(e.target)) weg2(); };
		const taste = e => { if (e.key === 'Escape') weg2(); };
		const weg = e => { if (!d.contains(e.target)) weg2(); };
		addEventListener('blur', weg2); addEventListener('resize', weg2); F.addEventListener('scroll', zuBeiScroll, true); document.addEventListener('keydown', taste);
		window.setTimeout(() => document.addEventListener('mousedown', weg), 0);
		d.addEventListener('click', e => {
			const me = e.target.closest('.me');
			if (!me) return;
			weg2();
			const i = Number(me.dataset.i);
			if (sel.selectedIndex !== i) {
				sel.selectedIndex = i;
				sel.dispatchEvent(new Event('change', { bubbles: true }));
			}
		});
	}
	document.addEventListener('mousedown', e => {
		const sel = e.target.closest && e.target.closest('select.feld');
		if (!sel || e.button !== 0) return;
		e.preventDefault();
		sel.focus();
		auswahlPop(sel);
	});
	document.addEventListener('keydown', e => {
		if ((e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') && e.target.matches && e.target.matches('select.feld') && !document.querySelector('.auswahlpop')) {
			e.preventDefault();
			auswahlPop(e.target);
		}
	});

	// Ziel-Feld (Pfad) mit Text bestücken, an Cursor-Position
	function einfuegen(pfad, text) {
		const el = document.querySelector(`[data-f="${CSS.escape(pfad)}"]`);
		if (!el) return;
		const a = el.selectionStart ?? el.value.length;
		const e = el.selectionEnd ?? el.value.length;
		el.value = el.value.slice(0, a) + text + el.value.slice(e);
		el.focus();
		el.selectionStart = el.selectionEnd = a + text.length;
		feldGeaendert(el);
	}

	const EMOJIS = {
		'😀': '😀 😃 😄 😁 😆 😅 😂 🙂 😉 😊 😇 😍 🤩 😎 🤓 🧐 🤔 🤨 😐 😴 😷 🤒 🥵 🥶 😱 😡 👋 👍 👎 👌 ✌️ 🤞 👏 🙏 💪 👀',
		'🏠': '🏠 🏡 🏘️ 🛋️ 🛌 🛁 🚿 🚽 🍽️ ☕ ☕️ 🧺 🧹 🪣 🧯 🚪 🪟 🔑 🔒 🔓 🛎️ 📦 🧸 🪴 🌱 🌿 🍃 🎄 🎁 🕯️ 👩‍💻 🧱 ⬛',
		'💡': '💡 🔦 🕯️ 🔌 🔋 🪫 ⚡ ⚡️ 🔥 ♨️ ❄️ 🌡️ 💧 💦 🌊 🌀 💨 ☀️ 🌙 ⭐ 🌟 ✨ 🌈 ☁️ 🌧️ ⛈️ 🌪️ 🌡',
		'🐠': '🐠 🐟 🐡 🦈 🐬 🐳 🦐 🦑 🐙 🦀 🐚 🪸 🫧 🐢 🐸 🦆 🐕 🐈 🐦 🐝 🦋 🐞 🌸 🌻 🌵 🥩 🥗 🍓 🍕 🍺 🍷',
		'⚙️': '⚙️ 🛠️ 🛠 🔧 🔩 🔨 🧰 🧪 🔬 🧲 ⚛️ 🧩 🤖 💻 🖥️ 📱 📡 🖨️ 🖱️ ⌨️ 💾 🗄️ 📊 📈 📉 📝 📕 📅 ⏰ ⏱️ ⏲️ ⌛',
		'🎵': '🎵 🎶 🎬 🎦 📺 🖥 📽️ 🎮 🕹️ 🎧 🔊 🔇 📻 🎤 🎸 🎹 📷 📸 🎞️ ▶️ ⏸️ ⏹️ ⏺️ ⏭️ ⏮️ 🔁 🔂 🔀',
		'✅': '✅ ❌ ❎ ⛔ ⛔️ 🚫 🛑 ⚠️ 🚨 ❗ ❓ ‼️ ⁉️ 💯 🆗 🆕 🔄 🔃 ↩️ ↪️ ⬅️ ➡️ ⬆️ ⬇️ ◀️ ▶ 🔙 🔜 🏁 🚩 ⭕ 🔴 🟠 🟡 🟢 🔵 🟣 ⚫ ⚪',
		'💰': '💰 💶 💳 🧾 🛒 🎯 🏆 🥇 📌 📍 🗺️ 🧭 🚗 🚲 🛴 ✈️ 🚀 🏖️ 🏔️ 🌍 🌐 📶 🔔 🔕 💬 🗣️ 📢 📣 ✉️ 📧 📨',
	};
	function emojiDialog(ziel) {
		const tabs = Object.keys(EMOJIS);
		const p = popup(t('Emoji einfügen'), 'smile', `<div class="ereiter">${tabs.map((k, i) => `<span class="${i ? '' : 'an'}" data-tab="${k}">${k}</span>`).join('')}</div><div class="emojis" id="eListe"></div>`);
		const zeige = k => {
			p.querySelector('#eListe').innerHTML = EMOJIS[k].split(' ').filter(Boolean).map(e => `<span>${e}</span>`).join('');
			p.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('an', x.dataset.tab === k));
		};
		zeige(tabs[0]);
		p.addEventListener('click', e => {
			if (e.target.dataset.tab) zeige(e.target.dataset.tab);
			else if (e.target.parentElement?.id === 'eListe') {
				einfuegen(ziel, e.target.textContent);
				p.zu();
			}
		});
	}

	function dpDialog(ziel, alsWert) {
		const p = popup(alsWert ? t('Wert einfügen') : t('Datenpunkt'), alsWert ? 'wert' : 'suche',
			`<div class="feldzeile" style="margin-bottom:10px"><input class="feld" id="dpQ" placeholder="${t('Suchen')} (z. B. aquarium temp) · ${SPRACHE === 'de' ? 'leer = Ordnerbaum' : 'empty = folder tree'}"></div><div class="liste dpbaum" id="dpL"><div class="hinweis">…</div></div>
			${alsWert ? `<div id="dpOpt" style="display:none;margin-top:12px"><div class="reihe">${feld(t('Runden (Stellen)'), '<input class="feld" id="oR" type="number" min="0" max="6">')}${feld(t('Einheit'), '<input class="feld" id="oE">')}${feld(t('Faktor'), '<input class="feld" id="oF" type="number" step="any">')}</div><div class="reihe">${feld(t('Text für wahr'), '<input class="feld" id="oW" placeholder="✅ an">')}${feld(t('Text für falsch'), '<input class="feld" id="oX" placeholder="⛔ aus">')}</div></div>` : ''}`,
			alsWert ? `<button class="knopf" data-zu="1">${t('Abbrechen')}</button><button class="knopf haupt" id="dpOk" disabled>${sym('plus')}${t('Einfügen')}</button>` : '', true);
		let gewaehlt = null;
		let timer = null;
		const wertTxt = o => `${esc(o.wert === null || o.wert === undefined ? '' : String(o.wert))}${esc(o.einheit || '')}`;
		const ebene = async (pfad, tiefe) => {
			const l = await api('GET', `/api/baum?pfad=${encodeURIComponent(pfad)}`);
			return l.map(o => o.ordner
				? `<div class="ord" data-pfad="${esc(o.id)}" data-tiefe="${tiefe}" style="padding-left:${8 + tiefe * 18}px"><span class="pf">${sym('pfeilrunter')}</span>${sym('ordner')}<b>${esc(o.teil)}</b>${o.name ? `<small>${esc(o.name)}</small>` : ''}<span class="z">${o.anzahl}</span></div>`
				: `<div class="le" data-id="${esc(o.id)}" data-einheit="${esc(o.einheit)}" data-typ="${esc(o.typ)}" style="margin-left:${8 + tiefe * 18}px"><div class="t"><b>${esc(o.name || o.teil)}</b><small>${esc(o.id)}</small></div><span class="w">${wertTxt(o)}</span></div>`).join('') || `<div class="hinweis" style="padding-left:${8 + tiefe * 18}px">–</div>`;
		};
		// zuletzt benutzten Ordner merken und beim Öffnen wieder aufklappen
		const MERK = 'glxMenueDpPfad';
		const merken = pfad => { try { localStorage.setItem(MERK, pfad); } catch { /* egal */ } };
		const aufklappen = async ord => {
			ord.classList.add('offen', 'laedt');
			const k = document.createElement('div');
			k.className = 'kinder';
			try { k.innerHTML = await ebene(ord.dataset.pfad, Number(ord.dataset.tiefe) + 1); } catch (er) { k.innerHTML = `<div class="hinweis fehler">${esc(er.message)}</div>`; }
			ord.classList.remove('laedt');
			ord.after(k);
		};
		const startPfad = () => {
			const el = !alsWert && document.querySelector(`[data-f="${CSS.escape(ziel)}"]`);
			const vorhanden = el && el.value ? el.value.split(',').pop().trim() : '';
			if (vorhanden.includes('.')) return vorhanden.split('.').slice(0, -1).join('.');
			try { return localStorage.getItem(MERK) || ''; } catch { return ''; }
		};
		const baumZeigen = async () => {
			const L = p.querySelector('#dpL');
			try {
				L.innerHTML = await ebene('', 0);
				const teile = startPfad().split('.').filter(Boolean);
				let letzte = null;
				for (let i = 1; i <= teile.length; i++) {
					const ord = L.querySelector(`.ord[data-pfad="${CSS.escape(teile.slice(0, i).join('.'))}"]`);
					if (!ord) continue;
					if (!ord.classList.contains('offen')) await aufklappen(ord);
					letzte = ord;
				}
				if (letzte) {
					letzte.classList.add('zuletzt');
					L.scrollTop = Math.max(0, letzte.offsetTop - L.offsetTop - 40);
				}
			} catch (e) {
				L.innerHTML = `<div class="hinweis fehler">${esc(e.message)}</div>`;
			}
		};
		const suche = async () => {
			if (!p.querySelector('#dpQ').value.trim()) return baumZeigen();
			try {
				const l = await api('GET', `/api/suche?q=${encodeURIComponent(p.querySelector('#dpQ').value)}`);
				p.querySelector('#dpL').innerHTML = l.length ? l.map(o => `<div class="le" data-id="${esc(o.id)}" data-einheit="${esc(o.einheit)}" data-typ="${esc(o.typ)}"><div class="t"><b>${esc(o.name || o.id)}</b><small>${esc(o.id)}</small></div><span class="w">${esc(o.wert === null ? '' : String(o.wert))}${esc(o.einheit)}</span></div>`).join('') : `<div class="hinweis">–</div>`;
			} catch (e) {
				p.querySelector('#dpL').innerHTML = `<div class="hinweis fehler">${esc(e.message)}</div>`;
			}
		};
		p.querySelector('#dpQ').addEventListener('input', () => {
			window.clearTimeout(timer);
			timer = window.setTimeout(suche, 250);
		});
		p.querySelector('#dpQ').focus();
		suche();
		p.querySelector('#dpL').addEventListener('click', async e => {
			const ord = e.target.closest('.ord');
			if (ord) {
				const kinder = ord.nextElementSibling && ord.nextElementSibling.classList.contains('kinder') ? ord.nextElementSibling : null;
				if (kinder) { kinder.remove(); ord.classList.remove('offen'); return; }
				merken(ord.dataset.pfad);
				await aufklappen(ord);
				return;
			}
			const le = e.target.closest('.le');
			if (!le) return;
			merken(le.dataset.id.split('.').slice(0, -1).join('.'));
			if (!alsWert) {
				const el = document.querySelector(`[data-f="${CSS.escape(ziel)}"]`);
				if (el) {
					el.value = ziel.endsWith('.ids') && el.value.trim() ? `${el.value.replace(/,\s*$/, '')}, ${le.dataset.id}` : le.dataset.id;
					feldGeaendert(el, true);
				}
				return p.zu();
			}
			gewaehlt = le.dataset;
			p.querySelectorAll('.le').forEach(x => x.style.borderColor = x === le ? 'var(--akzent)' : '');
			p.querySelector('#dpOpt').style.display = '';
			p.querySelector('#oE').value = le.dataset.einheit || '';
			if (le.dataset.typ === 'number' && !p.querySelector('#oR').value) p.querySelector('#oR').value = '1';
			p.querySelector('#dpOk').disabled = false;
		});
		if (alsWert) p.querySelector('#dpOk').onclick = () => {
			let s = `{wert:${gewaehlt.id}`;
			const o = [['runden', '#oR'], ['einheit', '#oE'], ['faktor', '#oF'], ['wahr', '#oW'], ['falsch', '#oX']];
			for (const [k, sel] of o) {
				const v = p.querySelector(sel).value;
				if (v !== '') s += `|${k}:${v.replace(/[|}]/g, '')}`;
			}
			s += '}';
			p.zu();
			einfuegen(ziel, s);
		};
	}

	function importDialog() {
		const p = popup(t('Import'), 'import', `<p class="hinweis" style="margin-top:0">${SPRACHE === 'de' ? 'Export von GLX Chat Menü oder von telegram-menu (Instanz-Objekt als JSON, z. B. aus Objekte › system.adapter.telegram-menu.0 › Exportieren).' : 'Export of GLX Chat Menu or telegram-menu (instance object as JSON).'}</p>
			<button class="knopf" id="iWahl">${sym('import')}${t('Datei wählen')}</button><input type="file" id="iDatei" accept=".json,application/json" style="display:none"><div id="iBericht" style="margin-top:12px"></div>`,
			`<button class="knopf" data-zu="1">${t('Abbrechen')}</button><button class="knopf" id="iDazu" disabled>${sym('plus')}${t('Hinzufügen')}</button><button class="knopf haupt" id="iErsetzen" disabled>${sym('import')}${t('Ersetzen')}</button>`);
		let ergebnis = null;
		p.querySelector('#iWahl').onclick = () => p.querySelector('#iDatei').click();
		p.querySelector('#iDatei').onchange = async e => {
			const f = e.target.files[0];
			if (!f) return;
			try {
				const json = JSON.parse(await f.text());
				ergebnis = await api('POST', '/api/import', { json });
				p.querySelector('#iBericht').innerHTML = `<div class="bericht">${esc(ergebnis.bericht.join('\n'))}</div>`;
				p.querySelector('#iDazu').disabled = p.querySelector('#iErsetzen').disabled = false;
			} catch (x) {
				p.querySelector('#iBericht').innerHTML = `<div class="hinweis fehler">${esc(x.message)}</div>`;
			}
		};
		const nimm = ersetzen => {
			aendern(() => {
				if (ersetzen) S.daten = ergebnis.daten;
				else {
					S.daten.menus.push(...ergebnis.daten.menus);
					S.daten.events.push(...ergebnis.daten.events);
				}
				const m = ergebnis.daten.menus[0];
				S.auswahl = { art: 'menu', menu: m.id, seite: null, button: null };
				S.vorschau.menu = null;
			});
			p.zu();
			// gleich speichern, damit das Menü sofort im Chat ankommt (vorher wird automatisch gesichert)
			A.speichern();
		};
		p.querySelector('#iDazu').onclick = () => nimm(false);
		p.querySelector('#iErsetzen').onclick = () => nimm(true);
	}
	async function exportieren() {
		const r = await fetch('/api/export', { headers: { 'x-glx': '1' } });
		const b = await r.blob();
		const a = document.createElement('a');
		a.href = URL.createObjectURL(b);
		a.download = (r.headers.get('content-disposition') || '').match(/filename="([^"]+)"/)?.[1] || 'glx-chat-menue.json';
		a.click();
		window.setTimeout(() => URL.revokeObjectURL(a.href), 2000);
	}
	async function sicherungenDialog() {
		const l = await api('GET', '/api/sicherungen');
		const p = popup(t('Sicherungen'), 'uhr', l.length ? `<p class="hinweis" style="margin-top:0">${SPRACHE === 'de' ? 'Vor jedem Speichern wird der alte Stand gesichert (die letzten 30).' : 'The previous state is saved before each save (last 30).'}</p><div class="liste">${l.map(f => `<div class="le" data-n="${esc(f.name)}"><div class="t"><b>${esc(f.name.replace(/^menues-|\.json$/g, '').replace(/^(\d{4}-\d\d-\d\d)T(\d\d)-(\d\d)-(\d\d)/, '$1 $2:$3:$4'))}</b><small>${Math.round(f.groesse / 1024)} KB</small></div><span class="w">${t('Laden')}</span></div>`).join('')}</div>` : `<div class="leer-hinweis">–</div>`);
		p.addEventListener('click', async e => {
			const le = e.target.closest('.le');
			if (!le) return;
			try {
				const d = await api('GET', `/api/sicherung?name=${encodeURIComponent(le.dataset.n)}`);
				aendern(() => {
					S.daten = d;
					S.auswahl = { art: 'menu', menu: d.menus[0]?.id, seite: null, button: null };
					S.vorschau.menu = null;
				});
				p.zu();
				toast(SPRACHE === 'de' ? 'Sicherung geladen – speichern, um sie zu übernehmen' : 'Backup loaded – save to apply');
			} catch (x) {
				toast(x.message, true);
			}
		});
	}
	function designDialog() {
		const p = popup(t('Design'), 'farbe', `<div class="designs">${DESIGNS.map(([k, n, a, h]) => `<div class="dsg ${F.dataset.design === k ? 'an' : ''}" data-d="${k}"><i style="background:${h};--a:${a}"></i>${esc(n)}</div>`).join('')}</div>`);
		p.addEventListener('click', e => {
			const d = e.target.closest('.dsg');
			if (!d) return;
			F.dataset.design = d.dataset.d;
			localStorage.setItem('glxMenueDesign', d.dataset.d);
			p.querySelectorAll('.dsg').forEach(x => x.classList.toggle('an', x === d));
		});
	}
	function sprachDialog() {
		const p = popup(t('Sprache'), 'sprache', `<div class="liste">${[['de', 'Deutsch'], ['en', 'English']].map(([k, n]) => `<div class="le" data-k="${k}"><div class="t"><b>${n}</b></div>${SPRACHE === k ? `<span class="w">✓</span>` : ''}</div>`).join('')}</div>`);
		p.addEventListener('click', e => {
			const le = e.target.closest('.le');
			if (!le) return;
			SPRACHE = le.dataset.k;
			localStorage.setItem('glxMenueSprache', SPRACHE);
			p.zu();
			zeichnen();
		});
	}
	function hilfeDialog() {
		const de = SPRACHE === 'de';
		popup(t('Hilfe'), 'hilfe', de ? `<p><b>Links</b> stehen deine Menüs mit ihren Seiten als Baum. Ein Klick öffnet die Seite zum Bearbeiten, rechts siehst du sofort, wie sie im Chat aussieht. Buttons in der Vorschau kannst du anklicken wie im Chat.</p>
			<p><b>Buttons</b> legst du mit + an und ziehst sie mit der Maus in andere Zeilen. Unter „Was passiert?“ wählst du: Seite öffnen, Aktion (Schalten, Wert anzeigen, Meldung, Bild, Standort, HTTP), Auswahl (Ein/Aus, Prozent, Zahlen, Liste), Zurück, Start oder Link.</p>
			<p><b>Danach zurücksetzen</b> bei „Schalten“ setzt den Datenpunkt nach der eingestellten Zeit wieder zurück (z. B. true, nach 2 s false).</p>
			<p><b>Werte im Text:</b> Mit dem Kurven-Symbol fügst du einen Datenpunkt ein, z. B. <code>{wert:aquarium.0.temp|runden:1|einheit:°C}</code>. Im Chat steht immer der aktuelle Wert.</p>
			<p><b>Startwörter</b> öffnen das Menü im Bot-Chat (z. B. /start, go, 🐚Aqua). Groß- und Kleinschreibung ist egal.</p>
			<p><b>Import</b> übernimmt Menüs aus telegram-menu mit allen Seiten, Emojis und Aktionen. Kopien der Startseite werden zu Startwörtern.</p>
			<p><b>Speichern</b> (Strg+S) schickt das Menü sofort in den Chat. Vor jedem Speichern wird der alte Stand gesichert. Rückgängig: Strg+Z.</p>`
			: `<p>Menus and pages are on the left, the live preview on the right. Add buttons with +, drag them between rows. Choose what happens: open page, action, choice, back, start or link. "Reset afterwards" sets the state back after the given time. Insert live values with the chart icon. Start words open the menu. Import takes telegram-menu exports. Save (Ctrl+S) sends the menu to the chat at once; Ctrl+Z undoes.</p>`, '', true);
	}

	function anmeldung() {
		F.innerHTML = `${kopfHtml()}<div style="flex:1;display:flex"><div class="karte anmelden"><div class="kt">${sym('schloss')}${t('Anmelden')}</div><div class="reihe">${feld(t('Passwort'), '<input class="feld" type="password" id="lPw">')}</div><button class="knopf haupt" id="lOk">${t('Anmelden')}</button><p class="hinweis fehler" id="lF"></p></div></div>`;
		const los = async () => {
			try {
				await api('POST', '/api/login', { passwort: document.getElementById('lPw').value });
				start();
			} catch (e) {
				document.getElementById('lF').textContent = e.message;
			}
		};
		document.getElementById('lOk').onclick = los;
		document.getElementById('lPw').onkeydown = e => e.key === 'Enter' && los();
		document.getElementById('lPw').focus();
	}

	// ---------------- Ziehen und Ablegen ----------------
	function dragDrop() {
		const raster = document.getElementById('raster');
		if (!raster) return;
		let gezogen = null;
		raster.addEventListener('dragstart', e => {
			const b = e.target.closest('.bknopf[data-b]');
			if (!b) return;
			gezogen = b.dataset.b;
			b.classList.add('zieht');
			e.dataTransfer.effectAllowed = 'move';
			e.dataTransfer.setData('text/plain', gezogen);
		});
		raster.addEventListener('dragend', () => {
			gezogen = null;
			raster.querySelectorAll('.zieht,.drueber').forEach(x => x.classList.remove('zieht', 'drueber'));
		});
		raster.addEventListener('dragover', e => {
			const z = e.target.closest('.bzeile,.neuzeile');
			if (!z || !gezogen) return;
			e.preventDefault();
			raster.querySelectorAll('.drueber').forEach(x => x !== z && x.classList.remove('drueber'));
			z.classList.add('drueber');
		});
		raster.addEventListener('drop', e => {
			e.preventDefault();
			const z = e.target.closest('.bzeile,.neuzeile');
			if (!z || !gezogen) return;
			const { p } = akt();
			const bid = gezogen;
			// Position in der Zielzeile nach Mausposition
			let pos = Infinity;
			if (z.classList.contains('bzeile')) {
				const kn = [...z.querySelectorAll('.bknopf[data-b]')];
				pos = kn.findIndex(k => {
					const r = k.getBoundingClientRect();
					return e.clientX < r.left + r.width / 2;
				});
				if (pos < 0) pos = kn.length;
				// sich selbst nicht mitzählen
				const selbst = kn.findIndex(k => k.dataset.b === bid);
				if (selbst >= 0 && selbst < pos) pos--;
			}
			aendern(() => {
				let b = null;
				for (const r of p.rows) {
					const i = r.findIndex(x => x.id === bid);
					if (i >= 0) b = r.splice(i, 1)[0];
				}
				if (!b) return;
				if (z.classList.contains('neuzeile')) p.rows.push([b]);
				else {
					const zi = Number(z.dataset.zeile);
					const zeile = p.rows[zi];
					zeile.splice(Math.min(pos, zeile.length), 0, b);
				}
				p.rows = p.rows.filter(r => r.length);
				S.auswahl.button = bid;
			});
		});
	}

	// ---------------- Rechtsklick: eigenes Menü im GLX-Design (in Eingabefeldern bleibt das Browser-Menü) ----------------
	F.addEventListener('contextmenu', e => {
		const el = e.target;
		if (el.closest('input, textarea, select, [contenteditable]')) return;
		e.preventDefault();
		const punkt = { x: e.clientX, y: e.clientY };
		const de = SPRACHE === 'de';
		const k = el.closest('[data-a="waehleSeite"]'), m = el.closest('[data-a="waehleMenue"]'), b = el.closest('.bknopf[data-b]');
		if (k) {
			A.waehleSeite(k);
			const { m: mm, p } = akt();
			return menuePop(null, [
				['seite', de ? 'Öffnen' : 'Open', () => {}],
				['plus', t('Neue Seite'), () => A.neueSeite({ dataset: { m: mm.id } })],
				mm.start !== p.id && ['start', t('Als Startseite'), () => A.alsStart()],
				['nachricht', t('Im Chat öffnen'), () => A.imChat()],
				'-',
				['kopie', t('Duplizieren'), () => A.seiteDuplizieren()],
				['muell', t('Löschen'), () => A.seiteLoeschen(), true],
			], punkt);
		}
		if (m && !el.closest('[data-a="klappe"]')) {
			A.waehleMenue(m);
			return menuePop(null, [
				['plus', t('Neue Seite'), () => A.neueSeite({ dataset: { m: m.dataset.m } })],
				['plus', t('Neues Menü'), () => A.neuMenue()],
				'-',
				['kopie', t('Duplizieren'), () => A.menueDuplizieren()],
				['muell', t('Löschen'), () => A.menueLoeschen(), true],
			], punkt);
		}
		if (b) {
			const zi = b.closest('.bzeile')?.dataset.zeile;
			S.auswahl.button = b.dataset.b; zeichnen();
			const z = zi != null ? { dataset: { zeile: zi } } : null;
			return menuePop(null, [
				['test', t('Testen'), () => A.testen()],
				z && ['plus', de ? 'Button daneben' : 'Button next to it', () => A.neuButton(z)],
				['plus', t('Neue Zeile'), () => A.neueZeile()],
				'-',
				['kopie', t('Duplizieren'), () => A.buttonDuplizieren()],
				['muell', t('Löschen'), () => A.buttonLoeschen(), true],
			], punkt);
		}
		menuePop(null, [
			['speichern', t('Speichern'), () => A.speichern()],
			'-',
			['import', t('Import'), () => importDialog()],
			['export', t('Export'), () => exportieren()],
			['uhr', t('Sicherungen'), () => sicherungenDialog()],
			'-',
			['hilfe', t('Hilfe'), () => hilfeDialog()],
		], punkt);
	});

	// ---------------- Ereignisse ----------------
	F.addEventListener('click', e => {
		const el = e.target.closest('[data-a]');
		if (el && A[el.dataset.a]) A[el.dataset.a](el, e);
		else if (e.target.closest('#kSpeichern')) A.speichern();
		else if (e.target.closest('#kMenue')) A.menueKopf(e.target.closest('#kMenue'));
	});
	F.addEventListener('input', e => {
		const el = e.target;
		if (el.dataset.f && el.tagName !== 'SELECT' && el.type !== 'checkbox') feldGeaendert(el);
	});
	F.addEventListener('change', e => {
		const el = e.target;
		if (el.dataset.f && (el.tagName === 'SELECT' || el.type === 'checkbox')) feldGeaendert(el);
		if (el.dataset.f && el.dataset.f.endsWith('.id') && el.tagName === 'INPUT') window.setTimeout(() => {
			// neu zeichnen, aber Fokus und Cursor im nächsten Feld behalten
			const f = document.activeElement?.dataset?.f;
			const pos = f ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] : null;
			zeichnen();
			if (f) {
				const n = document.querySelector(`[data-f="${CSS.escape(f)}"]`);
				if (n) { n.focus(); try { n.setSelectionRange(pos[0], pos[1]); } catch (e) { /* number */ } }
			}
		}, 0);
	});
	F.addEventListener('keydown', e => {
		const el = e.target;
		if (el.dataset.chipein && (e.key === 'Enter' || e.key === ',')) {
			e.preventDefault();
			const v = el.value.trim().replace(/^@/, '');
			if (!v) return;
			const { m } = akt();
			aendern(() => m[el.dataset.chipein].push(v));
			window.setTimeout(() => document.querySelector(`[data-chipein="${el.dataset.chipein}"]`)?.focus(), 20);
		} else if (el.dataset.chipein && e.key === 'Backspace' && !el.value) {
			const { m } = akt();
			if (m[el.dataset.chipein].length) aendern(() => m[el.dataset.chipein].pop());
			window.setTimeout(() => document.querySelector(`[data-chipein="${el.dataset.chipein}"]`)?.focus(), 20);
		} else if (el.id === 'vEingabe' && e.key === 'Enter') {
			const v = S.vorschau;
			const m = menuVon(v.menu);
			const txt = el.value.trim();
			if (!txt || !m) return;
			v.blasen.push({ text: txt, ich: true });
			if ([...m.starts, seiteVon(m, m.start)?.title].some(s => String(s || '').toLowerCase() === txt.toLowerCase())) {
				v.verlauf = [];
				vorschauSeite(m, m.start, false);
			} else v.blasen.push({ text: SPRACHE === 'de' ? '(geht als Nachricht an den Bot)' : '(sent to the bot as a message)', sys: true });
			vorschauZeichnen();
			document.getElementById('vEingabe')?.focus();
		}
	});
	F.addEventListener('focusout', e => {
		const el = e.target;
		if (el.dataset.chipein && el.value.trim()) {
			const v = el.value.trim().replace(/^@/, '');
			const { m } = akt();
			aendern(() => m[el.dataset.chipein].push(v));
		}
	});
	document.addEventListener('keydown', e => {
		if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
			e.preventDefault();
			A.speichern();
		} else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) {
			e.preventDefault();
			const alt = S.undo.pop();
			if (alt) {
				S.daten = JSON.parse(alt);
				S.geaendert = true;
				zeichnen();
			}
		} else if (e.key === 'Escape') document.querySelector('.schleier')?.remove();
	});
	F.addEventListener('mousemove', e => {
		const k = e.target.closest('.knopf');
		if (!k) return;
		const r = k.getBoundingClientRect();
		k.style.setProperty('--mx', `${e.clientX - r.left}px`);
		k.style.setProperty('--my', `${e.clientY - r.top}px`);
	});
	// Tooltips im Design
	let tipEl = null;
	F.addEventListener('mouseover', e => {
		const el = e.target.closest('[data-tip]');
		if (tipEl) tipEl.remove();
		tipEl = null;
		if (!el || !el.dataset.tip) return;
		tipEl = document.createElement('div');
		tipEl.className = 'tip';
		tipEl.textContent = el.dataset.tip;
		F.appendChild(tipEl);
		const r = el.getBoundingClientRect();
		tipEl.style.top = `${r.bottom + 6}px`;
		tipEl.style.left = `${Math.min(window.innerWidth - tipEl.offsetWidth - 8, Math.max(8, r.left + r.width / 2 - tipEl.offsetWidth / 2))}px`;
	});
	window.addEventListener('beforeunload', e => {
		if (S.geaendert) {
			e.preventDefault();
			e.returnValue = '';
		}
	});
	// Werte in der Vorschau alle 10 s auffrischen
	window.setInterval(() => {
		if (document.hidden) return;
		S.werte = {};
		vorschauZeichnen();
	}, 10000);

	async function start() {
		try {
			const r = await api('GET', '/api/start');
			S.info = r;
			S.daten = r.daten;
			SPRACHE = localStorage.getItem('glxMenueSprache') || (r.sprache === 'de' ? 'de' : 'en');
			document.documentElement.lang = SPRACHE;
			const m = S.daten.menus[0];
			S.auswahl = m ? { art: 'seite', menu: m.id, seite: m.start, button: null } : { art: 'menu', menu: null, seite: null, button: null };
			zeichnen();
			api('GET', '/api/benutzer').then(l => (S.benutzer = l)).catch(() => {});
		} catch (e) {
			if (e.message !== 'login') F.innerHTML = `<div class="leer-hinweis fehler">${esc(e.message)}</div>`;
		}
	}
	start();
})();
