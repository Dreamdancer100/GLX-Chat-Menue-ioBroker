'use strict';
/**
 * GLX Chat Menü – Datenmodell und Aufbau der Server-Menüs.
 *
 * Datei menues.json:
 * { version: 1, menus: [Menue], events: [Ereignis] }
 * Menue  = { id, name, active, users: [..], starts: [..], nav, backText, homeText, start: seitenId, pages: [Seite] }
 * Seite  = { id, title, text, parse_mode, photo ('' | 'bot' = Profilbild des Bots), nav (null = wie Menü), rows: [[Button]] }
 * Button = { id, text, ziel: {art, ...}, aktionen: [Aktion] }
 *   ziel.art: 'seite' {seite} | 'zurueck' | 'start' | 'link' {url} | 'auswahl' {art2: schalter|prozent|zahl|liste|eingabe, id, ...} | '' (nur Aktionen)
 * Aktion = { art: 'schalten' | 'anzeigen' | 'bild' | 'ort' | 'http' | 'meldung', ... }
 *   schalten: { id, wert, umschalten, ack, warten, zuruecksetzen, nach, zurueckWert, antwort }
 *   anzeigen: { ids: [..], text, zeilen }
 *   bild:     { url, unterschrift, verzoegerung }
 *   ort:      { lat, lon }
 *   http:     { url, benutzer, passwort }
 *   meldung:  { text }
 * Ereignis = { id, aktiv, stateId, op, wert, ack, menu, seite, text }
 *
 * Werte im Text: {wert:ID} oder {wert:ID|runden:1|einheit:°C|wahr:an|falsch:aus|faktor:0.1}
 * © 2026 GLX Tools – glx-tools.de
 */

const crypto = require('node:crypto');

const neueId = (p = 'x') => `${p}${crypto.randomBytes(4).toString('hex')}`;

function leer() {
    return { version: 1, menus: [], events: [] };
}

/** Beispiel für eine frische Instanz */
function beispiel(de = true) {
    const licht = neueId('b');
    const temp = neueId('b');
    const pLicht = neueId('p');
    const pStart = neueId('p');
    return {
        version: 1,
        menus: [
            {
                id: neueId('m'),
                name: de ? 'Haus' : 'Home',
                active: true,
                users: [],
                starts: ['/start', 'go', de ? 'Menü' : 'Menu'],
                nav: true,
                backText: de ? '◀️ Zurück' : '◀️ Back',
                homeText: de ? '🏠 Start' : '🏠 Start',
                start: pStart,
                pages: [
                    {
                        id: pStart,
                        title: de ? '🏠 Start' : '🏠 Start',
                        text: de ? 'Willkommen 👋 Was möchtest du tun?' : 'Welcome 👋 What would you like to do?',
                        rows: [
                            [
                                {
                                    id: licht,
                                    text: de ? '💡 Licht' : '💡 Light',
                                    ziel: { art: 'seite', seite: pLicht },
                                    aktionen: [],
                                },
                                {
                                    id: temp,
                                    text: de ? '🌡️ Temperatur' : '🌡️ Temperature',
                                    ziel: { art: '' },
                                    aktionen: [
                                        {
                                            art: 'meldung',
                                            text: de ? 'Hier steht später ein Wert.' : 'A value will be shown here.',
                                        },
                                    ],
                                },
                            ],
                        ],
                    },
                    {
                        id: pLicht,
                        title: de ? '💡 Licht' : '💡 Light',
                        text: de ? 'Licht schalten' : 'Switch the light',
                        rows: [
                            [
                                {
                                    id: neueId('b'),
                                    text: de ? 'Wohnzimmer' : 'Living room',
                                    ziel: { art: '' },
                                    aktionen: [],
                                },
                            ],
                        ],
                    },
                ],
            },
        ],
        events: [],
    };
}

const str = (v, max = 4000) => String(v ?? '').slice(0, max);
const zahl = (v, d = 0) => (v === '' || v === null || v === undefined || !isFinite(Number(v)) ? d : Number(v));

/** Eingelesene Daten säubern (Editor, Import, Datei) */
function saeubern(d) {
    const out = leer();
    if (!d || typeof d !== 'object') return out;
    for (const m of Array.isArray(d.menus) ? d.menus : []) {
        if (!m || typeof m !== 'object') continue;
        const menu = {
            id: str(m.id, 40) || neueId('m'),
            name: str(m.name, 80) || 'Menü',
            active: m.active !== false,
            users: (Array.isArray(m.users) ? m.users : String(m.users || '').split(','))
                .map(u => str(u, 80).trim().replace(/^@/, ''))
                .filter(Boolean),
            starts: (Array.isArray(m.starts) ? m.starts : String(m.starts || '').split(','))
                .map(s => str(s, 60).trim())
                .filter(Boolean)
                .slice(0, 20),
            nav: m.nav !== false,
            backText: str(m.backText, 60),
            homeText: str(m.homeText, 60),
            start: str(m.start, 40),
            pages: [],
        };
        for (const p of Array.isArray(m.pages) ? m.pages : []) {
            if (!p || typeof p !== 'object') continue;
            const seite = {
                id: str(p.id, 40) || neueId('p'),
                title: str(p.title, 120) || 'Seite',
                text: str(p.text, 4000),
                parse_mode: ['HTML', 'Markdown', ''].includes(p.parse_mode) ? p.parse_mode : '',
                photo: p.photo === 'bot' ? 'bot' : '',
                nav: p.nav === true || p.nav === false ? p.nav : null,
                rows: [],
            };
            for (const r of Array.isArray(p.rows) ? p.rows : []) {
                const zeile = [];
                for (const b of Array.isArray(r) ? r : []) {
                    if (!b || typeof b !== 'object') continue;
                    zeile.push({
                        id: str(b.id, 40) || neueId('b'),
                        text: str(b.text, 200),
                        ziel:
                            b.ziel && typeof b.ziel === 'object'
                                ? { ...b.ziel, art: str(b.ziel.art, 20) }
                                : { art: '' },
                        aktionen: (Array.isArray(b.aktionen) ? b.aktionen : [])
                            .filter(a => a && typeof a === 'object' && a.art)
                            .map(a => ({ ...a })),
                    });
                }
                if (zeile.length) seite.rows.push(zeile.slice(0, 12));
            }
            menu.pages.push(seite);
        }
        if (!menu.pages.length)
            menu.pages.push({ id: neueId('p'), title: 'Start', text: '', parse_mode: '', nav: null, rows: [] });
        if (!menu.pages.some(p => p.id === menu.start)) menu.start = menu.pages[0].id;
        out.menus.push(menu);
    }
    for (const e of Array.isArray(d.events) ? d.events : []) {
        if (!e || typeof e !== 'object') continue;
        out.events.push({
            id: str(e.id, 40) || neueId('e'),
            aktiv: e.aktiv !== false,
            stateId: str(e.stateId, 300),
            op: ['=', '!=', '<', '>', '<=', '>=', 'immer'].includes(e.op) ? e.op : '=',
            wert: str(e.wert, 200),
            ack: ['egal', 'ja', 'nein'].includes(e.ack) ? e.ack : 'egal',
            menu: str(e.menu, 40),
            seite: str(e.seite, 40),
            text: str(e.text, 2000),
        });
    }
    return out;
}

/** {wert:ID|runden:1|einheit:°C|wahr:an|falsch:aus|faktor:0.1} zerlegen */
const WERT_RE = /\{wert:([^}|]+)((?:\|[^}|]*)*)\}/g;
function wertTeile(roh) {
    const [id, ...opt] = roh.split('|');
    const o = { id: id.trim() };
    for (const t of opt) {
        const i = t.indexOf(':');
        if (i < 0) continue;
        o[t.slice(0, i).trim()] = t.slice(i + 1);
    }
    return o;
}
/** Wert nach Optionen formatieren */
function formatiere(v, o = {}) {
    if (v === null || v === undefined) return '–';
    if (v === true || v === 'true') return o.wahr !== undefined ? o.wahr : 'true';
    if (v === false || v === 'false') return o.falsch !== undefined ? o.falsch : 'false';
    let w = v;
    if (typeof w === 'number' || (typeof w === 'string' && w.trim() !== '' && isFinite(Number(w)))) {
        w = Number(w);
        if (o.faktor !== undefined && isFinite(Number(o.faktor))) w *= Number(o.faktor);
        if (o.runden !== undefined && o.runden !== '' && isFinite(Number(o.runden))) w = w.toFixed(Number(o.runden));
        else w = String(+Number(w).toFixed(6));
        if (o.komma !== 'nein') w = String(w).replace('.', ',');
    } else if (typeof w === 'object') w = JSON.stringify(w);
    return `${w}${o.einheit ? o.einheit : ''}`;
}
/** Alle Wert-Platzhalter in einem Text: [{roh, schluessel, opt}] */
function wertePlatzhalter(text) {
    const out = [];
    for (const m of String(text || '').matchAll(WERT_RE)) {
        const roh = m[0];
        const k = `w${crypto.createHash('sha1').update(roh).digest('hex').slice(0, 12)}`;
        out.push({ roh, schluessel: k, opt: wertTeile(m[1] + (m[2] || '')) });
    }
    return out;
}

const SEITE_KEY = s => s.title;

/**
 * Ein Menü in das Server-Format bringen.
 *
 * @returns {{menu: object, werte: Map<string,{id,opt}>, buttons: Map<string,{button, wert}>, fehler: string[]}}
 */
function bauen(menu) {
    const fehler = [];
    const werte = new Map();
    const buttons = new Map();
    // eindeutige Server-Schlüssel je Seite (Titel, bei Doppel mit Zusatz)
    const schluessel = new Map();
    const belegt = new Set();
    for (const p of menu.pages) {
        let k = SEITE_KEY(p).trim() || p.id;
        if (belegt.has(k.toLowerCase())) {
            fehler.push(`Seite "${k}" gibt es doppelt`);
            let i = 2;
            while (belegt.has(`${k} (${i})`.toLowerCase())) i++;
            k = `${k} (${i})`;
        }
        belegt.add(k.toLowerCase());
        schluessel.set(p.id, k);
    }
    const txt = t => {
        let s = String(t || '');
        for (const w of wertePlatzhalter(s)) {
            werte.set(w.schluessel, w.opt);
            s = s.split(w.roh).join(`{v:${w.schluessel}}`);
        }
        return s;
    };
    const pages = {};
    const zusatz = {};
    for (const p of menu.pages) {
        const rows = [];
        for (const r of p.rows) {
            const row = [];
            for (const b of r) {
                const text = txt(b.text);
                if (!String(b.text || '').trim()) {
                    fehler.push(`Seite "${p.title}": Button ohne Text`);
                    continue;
                }
                const z = b.ziel || { art: '' };
                const sb = { text, id: b.id };
                switch (z.art) {
                    case 'seite':
                        if (!schluessel.has(z.seite)) {
                            fehler.push(`Seite "${p.title}", Button "${b.text}": Zielseite fehlt`);
                            sb.action = b.id;
                        } else if (b.aktionen.length) {
                            // erst Aktionen, dann Seite (über answerMenuAction goto_page)
                            sb.action = b.id;
                            sb.danachSeite = schluessel.get(z.seite);
                        } else sb.goto = schluessel.get(z.seite);
                        break;
                    case 'zurueck':
                        sb.back = true;
                        break;
                    case 'start':
                        sb.home = true;
                        break;
                    case 'link':
                        sb.url = String(z.url || '');
                        break;
                    case 'auswahl': {
                        if (z.art2 === 'eingabe') {
                            // Wert per Texteingabe im Chat (wie setDynamicValue)
                            if (!z.id) fehler.push(`Button "${b.text}": Eingabe ohne Datenpunkt`);
                            sb.action = b.id;
                            buttons.set(b.id, { button: b, eingabe: z });
                            break;
                        }
                        // eigene Unterseite mit den Werten
                        const uk = `${schluessel.get(p.id)} › ${String(b.text).replace(WERT_RE, '').trim() || b.id}`;
                        const werteListe = auswahlWerte(z);
                        if (!werteListe.length) fehler.push(`Button "${b.text}": Auswahl ohne Werte`);
                        if (!z.id) fehler.push(`Button "${b.text}": Auswahl ohne Datenpunkt`);
                        const ur = [];
                        const proZeile = Math.max(1, Math.min(6, zahl(z.proZeile, werteListe.length > 6 ? 4 : 3)));
                        werteListe.forEach((w, i) => {
                            if (i % proZeile === 0) ur.push([]);
                            const aid = `${b.id}#${i}`;
                            ur[ur.length - 1].push({ text: w.text, action: aid, id: aid });
                            buttons.set(aid, { button: b, wert: w.wert, auswahl: z, text: w.text });
                        });
                        zusatz[uk] = { text: txt(z.text || ''), parse_mode: '', rows: ur, nav: true };
                        sb.goto = uk;
                        break;
                    }
                    default:
                        // Ohne Aktion geht der Button-Text wie bei Telegram als normale Nachricht an den Bot
                        // (landet in glx-chat.X.communicate.request, z. B. für Node-RED oder Skripte)
                        if (b.aktionen.length) sb.action = b.id;
                }
                if (['zurueck', 'start', 'link'].includes(z.art) && b.aktionen.length)
                    fehler.push(`Button "${b.text}": Aktionen laufen nur bei "Aktion" oder "Seite öffnen"`);
                if (sb.action && !buttons.has(b.id)) {
                    buttons.set(b.id, { button: b, danachSeite: sb.danachSeite });
                    delete sb.danachSeite;
                }
                row.push(sb);
            }
            if (row.length) rows.push(row);
        }
        const nav = p.nav === null || p.nav === undefined ? undefined : p.nav;
        pages[schluessel.get(p.id)] = {
            text: txt(p.text),
            parse_mode: p.parse_mode || '',
            rows,
            ...(nav === undefined ? {} : { nav }),
            ...(p.photo === 'bot' ? { photo: 'bot' } : {}),
        };
    }
    Object.assign(pages, zusatz);
    const server = {
        name: menu.name,
        start: schluessel.get(menu.start) || Object.keys(pages)[0],
        starts: menu.starts,
        nav: menu.nav !== false,
        pages,
    };
    if (menu.backText) server.zurueck = menu.backText;
    if (menu.homeText) server.home = menu.homeText;
    return { menu: server, werte, buttons, fehler, schluessel };
}

/** Werte einer Auswahl (Ein/Aus, Prozent, Zahlen, Liste) */
function auswahlWerte(z) {
    switch (z.art2) {
        case 'schalter':
            return [
                {
                    text: z.anText || '✅ An',
                    wert: z.anWert === undefined || z.anWert === '' ? true : wandle(z.anWert),
                },
                {
                    text: z.ausText || '⛔ Aus',
                    wert: z.ausWert === undefined || z.ausWert === '' ? false : wandle(z.ausWert),
                },
            ];
        case 'prozent': {
            const schritt = Math.max(1, Math.min(100, zahl(z.schritt, 25)));
            const out = [];
            for (let v = 0; v <= 100; v += schritt) out.push({ text: `${v} %`, wert: v });
            if (out[out.length - 1].wert !== 100) out.push({ text: '100 %', wert: 100 });
            return out;
        }
        case 'zahl': {
            const von = zahl(z.von, 0);
            const bis = zahl(z.bis, 10);
            const schritt = Math.abs(zahl(z.schritt, 1)) || 1;
            const out = [];
            for (
                let v = von, n = 0;
                (von <= bis ? v <= bis + 1e-9 : v >= bis - 1e-9) && n < 60;
                v += von <= bis ? schritt : -schritt, n++
            ) {
                const w = +v.toFixed(6);
                out.push({ text: `${String(w).replace('.', ',')}${z.einheit || ''}`, wert: w });
            }
            return out;
        }
        case 'liste':
            return (Array.isArray(z.liste) ? z.liste : [])
                .filter(x => x && String(x.text || '').trim())
                .slice(0, 60)
                .map(x => ({
                    text: String(x.text),
                    wert: wandle(x.wert === undefined || x.wert === '' ? x.text : x.wert),
                }));
        default:
            return [];
    }
}

/** Texteingabe in passenden Typ */
function wandle(v) {
    if (typeof v !== 'string') return v;
    const s = v.trim();
    if (s === 'true') return true;
    if (s === 'false') return false;
    if (s !== '' && isFinite(Number(s.replace(',', '.'))) && /^-?[\d.,]+$/.test(s)) return Number(s.replace(',', '.'));
    return v;
}

/** Benutzer zweier aktiver Menüs überschneiden sich (der Server kennt je Bot und Benutzer ein Menü) */
function ueberschneidungen(daten) {
    const out = [];
    const aktive = daten.menus.filter(m => m.active);
    for (let i = 0; i < aktive.length; i++)
        for (let j = i + 1; j < aktive.length; j++) {
            const a = aktive[i];
            const b = aktive[j];
            if (!a.users.length || !b.users.length) {
                out.push(`"${a.name}" und "${b.name}": ein Menü gilt für alle Benutzer`);
                continue;
            }
            const gleich = a.users.filter(u => b.users.map(x => x.toLowerCase()).includes(u.toLowerCase()));
            if (gleich.length) out.push(`"${a.name}" und "${b.name}": ${gleich.join(', ')} in beiden`);
        }
    return out;
}

module.exports = {
    neueId,
    leer,
    beispiel,
    saeubern,
    bauen,
    wertePlatzhalter,
    formatiere,
    auswahlWerte,
    wandle,
    ueberschneidungen,
    WERT_RE,
};
