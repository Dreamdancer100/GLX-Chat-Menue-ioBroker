'use strict';
/**
 * Import eines telegram-menu-Exports (Instanz-Objekt system.adapter.telegram-menu.X als JSON).
 * - Jede Gruppe wird ein Menü.
 * - Kopien der Startseite (gleiche Buttons + gleicher Text) werden Startwörter.
 * - Aktionen (set/get/pic/httpRequest) wandern an ihre Buttons.
 * - Untermenüs "menu:..." werden Auswahl-Buttons.
 * © 2026 GLX Tools – glx-tools.de
 */
const { neueId, saeubern } = require('./modell');

const arr = v => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);
const ja = v => String(arr(v)[0] ?? v) === 'true';
const ersterWert = (v, i = 0) => {
    const a = arr(v);
    return a[i] !== undefined ? a[i] : a[0];
};

/** {status:'ID':true}change{"true":"an","false":"aus"} -> {wert:ID|wahr:an|falsch:aus} */
function textUmbauen(t) {
    return String(t ?? '').replace(/\{status:'([^']+)':(true|false)\}(change(\{[^}]*\}))?/g, (_, id, __, ___, ch) => {
        let opt = '';
        if (ch) {
            try {
                const c = JSON.parse(ch);
                if (c.true !== undefined) opt += `|wahr:${c.true}`;
                if (c.false !== undefined) opt += `|falsch:${c.false}`;
            } catch {
                // ungültig, ohne Umbau
            }
        }
        return `{wert:${id}${opt}}`;
    });
}

function buttonsAus(value) {
    return String(value || '')
        .split('&&')
        .map(z =>
            z
                .split(',')
                .map(b => b.trim())
                .filter(Boolean),
        )
        .filter(z => z.length);
}

/** Untermenü-Text "menu:..." in eine Auswahl übersetzen */
function untermenue(text, setNachTrigger) {
    const t = String(text).trim();
    if (/^menu:back$/i.test(t)) return { art: 'zurueck' };
    let m = t.match(/^menu:switch-([^.]*)\.([^-]*)-([^.]*)\.([^:]*):([^:]*):?/i);
    if (m)
        return {
            art: 'auswahl',
            art2: 'schalter',
            anText: m[1],
            anWert: m[2],
            ausText: m[3],
            ausWert: m[4],
            id: setNachTrigger(m[5]),
        };
    m = t.match(/^menu:percent(\d+):([^:]*):?/i);
    if (m) return { art: 'auswahl', art2: 'prozent', schritt: Number(m[1]), id: setNachTrigger(m[2]) };
    m = t.match(/^menu:number(-?[\d.]+)-(-?[\d.]+)-([\d.]+)-?([^:]*):([^:]*):?/i);
    if (m)
        return {
            art: 'auswahl',
            art2: 'zahl',
            von: Number(m[1]),
            bis: Number(m[2]),
            schritt: Number(m[3]),
            einheit: m[4],
            id: setNachTrigger(m[5]),
        };
    m = t.match(/^menu:dynSwitch\[([^\]]*)\]:([^:]*):?(\d*)/i);
    if (m) {
        const liste = m[1].split(',').map(x => {
            const [text, wert] = x.split('|').map(s => s.trim());
            return { text, wert: wert ?? text };
        });
        return { art: 'auswahl', art2: 'liste', liste, proZeile: Number(m[3]) || 3, id: setNachTrigger(m[2]) };
    }
    return null;
}

/**
 * @param {object} exp Export (ganzes Objekt oder nur native)
 * @returns {{daten: object, bericht: string[]}}
 */
function telegramMenueImport(exp) {
    const native = exp && exp.native ? exp.native : exp;
    if (!native || !native.data || !native.data.nav)
        throw new Error('Keine telegram-menu-Exportdatei (native.data.nav fehlt)');
    const bericht = [];
    const daten = { version: 1, menus: [], events: [] };
    for (const [gruppe, nav] of Object.entries(native.data.nav)) {
        if (!Array.isArray(nav) || !nav.length) continue;
        const aktion = (native.data.action || {})[gruppe] || {};
        const nutzer = arr((native.usersInGroup || {})[gruppe])
            .map(u => u.name || u)
            .filter(Boolean);
        if (nutzer.length)
            bericht.push(
                `Telegram-Benutzer (${nutzer.join(', ')}) nicht übernommen: Das Menü gilt für alle, die den Bot benutzen dürfen`,
            );
        // Seiten (gleiche Buttons + Text = Kopie)
        const seiten = [];
        const nachCall = new Map();
        const untermenues = new Map();
        const setNachTrigger = trig => {
            const s = arr(aktion.set).find(x => arr(x.trigger).includes(trig));
            return s ? String(ersterWert(s.IDs) || '') : '';
        };
        let kopien = 0;
        for (const n of nav) {
            const call = String(n.call || '').trim();
            if (!call) continue;
            const um = String(n.text || '').startsWith('menu:') ? untermenue(n.text, setNachTrigger) : null;
            if (String(n.text || '').startsWith('menu:')) {
                if (um) untermenues.set(call, um);
                else bericht.push(`Untermenü "${call}" (${n.text}) wird nicht unterstützt`);
                continue;
            }
            const sig = `${n.value}\u0000${n.text}`;
            const gleich = seiten.find(s => s.sig === sig);
            if (gleich) {
                gleich.starts.push(call);
                nachCall.set(call, gleich);
                kopien++;
                continue;
            }
            const s = {
                id: neueId('p'),
                call,
                sig,
                starts: [],
                text: textUmbauen(n.text),
                parse: ja(n.parse_mode),
                value: n.value,
            };
            seiten.push(s);
            nachCall.set(call, s);
        }
        if (!seiten.length) continue;
        const start = seiten[0];
        // Aktionen nach Trigger
        const proTrigger = new Map();
        const dazu = (trig, a) => {
            for (const t of arr(trig)) {
                const k = String(t).trim();
                if (!proTrigger.has(k)) proTrigger.set(k, []);
                proTrigger.get(k).push(a);
            }
        };
        let anzahlAktionen = 0;
        for (const s of arr(aktion.set)) {
            const ids = arr(s.IDs);
            ids.forEach((id, i) => {
                if (!id) return;
                dazu(s.trigger, {
                    art: 'schalten',
                    id: String(id).trim(),
                    wert: String(ersterWert(s.values, i) ?? '').trim(),
                    umschalten: ja(ersterWert(s.switch_checkbox, i)),
                    ack: ja(ersterWert(s.ack, i)),
                    warten: ja(ersterWert(s.confirm, i)),
                    zuruecksetzen: false,
                    nach: 2,
                    antwort: textUmbauen(ersterWert(s.returnText, i) ?? ''),
                    html: ja(ersterWert(s.parse_mode, i)),
                });
                anzahlAktionen++;
            });
        }
        for (const g of arr(aktion.get)) {
            dazu(g.trigger, {
                art: 'anzeigen',
                ids: arr(g.IDs).map(String).filter(Boolean),
                text: textUmbauen(ersterWert(g.text) ?? '&&'),
                zeilen: ja(g.newline_checkbox),
                html: ja(g.parse_mode),
            });
            anzahlAktionen++;
        }
        for (const p of arr(aktion.pic)) {
            arr(p.IDs).forEach((url, i) =>
                dazu(p.trigger, {
                    art: 'bild',
                    url: String(url),
                    unterschrift: '',
                    verzoegerung: Number(ersterWert(p.picSendDelay, i)) || 0,
                    datei: String(ersterWert(p.fileName, i) || ''),
                }),
            );
            anzahlAktionen++;
        }
        for (const h of arr(aktion.httpRequest)) {
            arr(h.url).forEach((url, i) =>
                dazu(h.trigger, {
                    art: 'http',
                    url: String(url),
                    benutzer: String(ersterWert(h.user, i) || ''),
                    passwort: String(ersterWert(h.password, i) || ''),
                    datei: String(ersterWert(h.filename, i) || ''),
                }),
            );
            anzahlAktionen++;
        }
        if (arr(aktion.echarts).length)
            bericht.push(
                `${arr(aktion.echarts).length} eCharts-Einträge nicht übernommen (bitte als Bild-Aktion mit Grafana-Link anlegen)`,
            );
        // Buttons bauen
        let anzahlButtons = 0;
        const benutzt = new Set();
        const pages = seiten.map(s => ({
            id: s.id,
            title: s.call,
            text: s.text,
            parse_mode: s.parse ? 'HTML' : '',
            nav: false,
            rows: buttonsAus(s.value).map(z =>
                z.map(text => {
                    anzahlButtons++;
                    const b = { id: neueId('b'), text: textUmbauen(text), ziel: { art: '' }, aktionen: [] };
                    if (nachCall.has(text)) {
                        const ziel = nachCall.get(text);
                        b.ziel = ziel === start ? { art: 'start' } : { art: 'seite', seite: ziel.id };
                    } else if (untermenues.has(text)) b.ziel = { ...untermenues.get(text) };
                    if (proTrigger.has(text)) {
                        benutzt.add(text);
                        const ak = proTrigger.get(text);
                        const dyn = ak.find(a => a.art === 'schalten' && /\{setDynamicValue:/.test(a.antwort || ''));
                        if (dyn && !b.ziel.art) {
                            const m =
                                dyn.antwort.match(/\{setDynamicValue:([^:}]*):([^:}]*):([^:}]*):?([^}]*)\}/) || [];
                            b.ziel = {
                                art: 'auswahl',
                                art2: 'eingabe',
                                id: dyn.id,
                                text: m[1] || '',
                                typ: { number: 'zahl', boolean: 'bool' }[m[2]] || 'text',
                                antwort: m[3] || '',
                                ack: dyn.ack,
                            };
                            b.aktionen = ak.filter(a => a !== dyn).map(a => ({ ...a }));
                        } else if (b.ziel.art === 'auswahl') {
                            // Auswahl setzt den Datenpunkt selbst, Antworttext übernehmen
                            const s1 = ak.find(a => a.art === 'schalten');
                            if (s1) Object.assign(b.ziel, { ack: s1.ack, antwort: s1.antwort, warten: s1.warten });
                            b.aktionen = ak.filter(a => a.art !== 'schalten');
                        } else b.aktionen = ak.map(a => ({ ...a }));
                    }
                    if (!b.aktionen.length && !b.ziel.art)
                        bericht.push(`Button "${text}" (Seite "${s.call}") hat kein Ziel und keine Aktion`);
                    return b;
                }),
            ),
        }));
        for (const t of proTrigger.keys()) if (!benutzt.has(t)) bericht.push(`Aktion "${t}" gehört zu keinem Button`);
        // Ereignisse
        for (const e of arr(aktion.events)) {
            arr(e.ID).forEach((id, i) => {
                const ziel = nachCall.get(String(ersterWert(e.menu, i) || '').trim());
                const cond = String(ersterWert(e.condition, i) ?? '');
                if (!ziel) return bericht.push(`Ereignis für ${id}: Menü "${ersterWert(e.menu, i)}" nicht gefunden`);
                daten.events.push({
                    id: neueId('e'),
                    aktiv: true,
                    stateId: String(id),
                    op: '=',
                    wert: cond,
                    ack: ja(ersterWert(e.ack, i)) ? 'ja' : 'egal',
                    menu: '',
                    seite: ziel.id,
                    text: '',
                    _gruppe: gruppe,
                });
            });
        }
        const menuId = neueId('m');
        for (const e of daten.events)
            if (e._gruppe === gruppe) {
                e.menu = menuId;
                delete e._gruppe;
            }
        // Startwörter ohne Doppel (Groß/klein egal)
        const starts = [];
        for (const w of [start.call, ...start.starts])
            if (!starts.some(x => x.toLowerCase() === w.toLowerCase())) starts.push(w);
        daten.menus.push({
            id: menuId,
            name: gruppe,
            active: native.userActiveCheckbox ? native.userActiveCheckbox[gruppe] !== false : true,
            // Telegram-Namen gibt es in GLX Chat meist nicht: leer = alle, die den Bot benutzen dürfen
            users: [],
            starts,
            nav: false,
            backText: '',
            homeText: '',
            start: start.id,
            pages,
        });
        bericht.unshift(
            `Menü "${gruppe}": ${pages.length} Seiten, ${anzahlButtons} Buttons, ${anzahlAktionen} Aktionen${
                kopien ? `, ${kopien} Kopien der Startseite als Startwörter (${starts.join(', ')})` : ''
            }`,
        );
    }
    if (!daten.menus.length) throw new Error('Im Export ist kein Menü');
    return { daten: saeubern(daten), bericht };
}

module.exports = { telegramMenueImport, untermenue, textUmbauen };
