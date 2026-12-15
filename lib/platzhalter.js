'use strict';
/**
 * Platzhalter in Rückgabetexten (wie Telegram-Menü):
 * &&, {novalue}, change{"true":"an"}, {math:/10}, {round:2}, {time}, {time.lc,(DD.MM.YYYY hh:mm),id:'ID'},
 * {time.ts,(…),id:'ID'}, {status:'ID':true}, {set:'id':'ID',wert,ack}, {common.name}, \n
 */

function zweistellig(n, l = 2) {
    return String(n).padStart(l, '0');
}
function formatZeit(ts, format = 'DD.MM.YYYY hh:mm:ss') {
    let n = Number(ts);
    if (!isFinite(n)) return String(ts);
    if (n < 1e12) n *= 1000; // Sekunden -> ms
    const d = new Date(n);
    return format
        .replace('YYYY', d.getFullYear())
        .replace('YY', String(d.getFullYear()).slice(2))
        .replace('MM', zweistellig(d.getMonth() + 1))
        .replace('DD', zweistellig(d.getDate()))
        .replace('hh', zweistellig(d.getHours()))
        .replace('mm', zweistellig(d.getMinutes()))
        .replace('sss', zweistellig(d.getMilliseconds(), 3))
        .replace('ss', zweistellig(d.getSeconds()));
}

function rechne(wert, ausdruck) {
    const m = String(ausdruck)
        .trim()
        .match(/^([+\-*/])\s*(-?[\d.]+)$/);
    const v = Number(wert);
    if (!m || !isFinite(v)) return wert;
    const z = Number(m[2]);
    switch (m[1]) {
        case '+':
            return v + z;
        case '-':
            return v - z;
        case '*':
            return v * z;
        case '/':
            return z === 0 ? v : v / z;
    }
    return wert;
}

function tausche(wert, change) {
    if (!change) return wert;
    const k = String(wert);
    return Object.prototype.hasOwnProperty.call(change, k) ? change[k] : wert;
}

function nimmChange(text) {
    const m = text.match(/change(\{[^}]*\})/);
    if (!m) return { text, change: null };
    let change = null;
    try {
        change = JSON.parse(m[1]);
    } catch {
        change = null;
    }
    return { text: text.replace(m[0], ''), change };
}

/** Wert eines Datenpunkts schön machen (bool/zahl). */
function alsText(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'number') return String(+v.toFixed(6));
    if (typeof v === 'object') return JSON.stringify(v);
    return String(v);
}

/**
 * @param {string} vorlage Rückgabetext
 * @param {object} ctx {wert, id, adapter}
 */
async function ersetze(vorlage, ctx = {}) {
    let text = String(vorlage ?? '');
    const a = ctx.adapter;
    let wert = ctx.wert;
    let ohneWert = false;

    if (text.includes('{novalue}')) {
        ohneWert = true;
        text = text.replace(/\{novalue\}/g, '');
    }
    // Datenpunkt setzen beim Öffnen
    for (const m of [...text.matchAll(/\{set:'id':'([^']+)',([^,}]*),(true|false)\}/g)]) {
        let v = m[2].trim().replace(/^'(.*)'$/, '$1');
        if (v === 'true') v = true;
        else if (v === 'false') v = false;
        else if (v !== '' && !isNaN(Number(v))) v = Number(v);
        if (a) await a.setForeignStateAsync(m[1], v, m[3] === 'true');
        text = text.replace(m[0], '');
    }
    // Status anderer Datenpunkte
    for (const m of [...text.matchAll(/\{status:'([^']+)':(true|false)\}(change\{[^}]*\})?/g)]) {
        const st = a ? await a.getForeignStateAsync(m[1]) : null;
        let v = st ? st.val : '';
        if (m[3] && m[2] === 'true') {
            try {
                v = tausche(v, JSON.parse(m[3].slice(6)));
            } catch {
                // ungültiges change
            }
        }
        text = text.replace(m[0], alsText(v));
    }
    // Zeitstempel
    for (const m of [...text.matchAll(/\{time\.(lc|ts),\(([^)]*)\),id:'([^']+)'\}/g)]) {
        const st = a ? await a.getForeignStateAsync(m[3]) : null;
        text = text.replace(m[0], st ? formatZeit(st[m[1]], m[2]) : '');
    }
    // Name des Datenpunkts
    if (text.includes('{common.name}') && a && ctx.id) {
        const o = await a.getForeignObjectAsync(ctx.id);
        let n = o?.common?.name || ctx.id;
        if (typeof n === 'object') n = n.de || n.en || Object.values(n)[0];
        text = text.replace(/\{common\.name\}/g, n);
    }
    // Wert umformen
    const ch = nimmChange(text);
    text = ch.text;
    const math = text.match(/\{math:([^}]*)\}/);
    if (math) {
        wert = rechne(wert, math[1]);
        text = text.replace(math[0], '');
    }
    const rund = text.match(/\{round:(\d+)\}/);
    if (rund) {
        if (isFinite(Number(wert))) wert = Number(Number(wert).toFixed(Number(rund[1])));
        text = text.replace(rund[0], '');
    }
    if (text.includes('{time}')) {
        wert = formatZeit(wert);
        text = text.replace(/\{time\}/g, '');
    }
    wert = tausche(wert, ch.change);
    text = text.replace(/\\n/g, '\n');
    if (!ohneWert && wert !== undefined) {
        if (text.includes('&&')) text = text.replace(/&&/g, alsText(wert));
        else text = `${text.trimEnd()} ${alsText(wert)}`.trim();
    } else text = text.replace(/&&/g, '');
    return text.replace(/[ \t]+\n/g, '\n').trim();
}

/** JSON eines Datenpunkts als Texttabelle (type "TextTable"). */
function textTabelle(json, def) {
    let daten = json;
    if (typeof daten === 'string') {
        try {
            daten = JSON.parse(daten);
        } catch {
            return String(json);
        }
    }
    if (!Array.isArray(daten)) daten = [daten];
    const spalten = (def.tableData || []).map(s => ({ key: s.key, label: s.label || s.key }));
    const zeilen = [spalten.map(s => s.label), ...daten.map(z => spalten.map(s => alsText(z?.[s.key])))];
    const breiten = spalten.map((_, i) => Math.max(...zeilen.map(z => String(z[i]).length)));
    const linie = z => z.map((c, i) => String(c).padEnd(breiten[i])).join(' │ ');
    const out = [linie(zeilen[0]), breiten.map(b => '─'.repeat(b)).join('─┼─'), ...zeilen.slice(1).map(linie)];
    return `${def.tableLabel ? `<b>${def.tableLabel}</b>\n` : ''}<code>${out.join('\n')}</code>`;
}

module.exports = { ersetze, formatZeit, rechne, tausche, alsText, textTabelle };
