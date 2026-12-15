'use strict';
const timer = require('./timer');
/**
 * Kleiner Web-Server für den Menü-Editor von GLX Chat Menü.
 * Läuft im Adapter, Seite unter http://<ioBroker>:<Port>/ (Link im Admin).
 * Optional Passwort (Einstellungen der Instanz).
 * © 2026 GLX Tools – glx-tools.de
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const M = require('./modell');

const ORDNER = path.join(__dirname, '..', 'editor');
const TYPEN = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.json': 'application/json',
};
const MAX_BODY = 20 * 1024 * 1024;

class EditorServer {
    constructor(adapter, opt) {
        this.a = adapter;
        this.port = opt.port;
        this.bind = opt.bind;
        this.passwort = opt.passwort || '';
        this.tokens = new Set();
        this.objCache = null;
        this.objZeit = 0;
        this.server = null;
    }

    starten() {
        return new Promise((resolve, reject) => {
            this.server = http.createServer((req, res) =>
                this.bearbeite(req, res).catch(e => this.fehler(res, 500, e.message)),
            );
            this.server.once('error', reject);
            this.server.listen(this.port, this.bind, () => {
                this.port = this.server.address().port;
                resolve();
            });
        });
    }

    stoppen() {
        if (this.server) this.server.close();
        this.server = null;
    }

    json(res, code, daten, kopf = {}) {
        const b = Buffer.from(JSON.stringify(daten));
        res.writeHead(code, {
            'content-type': 'application/json; charset=utf-8',
            'cache-control': 'no-store',
            'content-length': b.length,
            ...kopf,
        });
        res.end(b);
    }

    fehler(res, code, text) {
        if (!res.headersSent) this.json(res, code, { error: text });
    }

    body(req) {
        return new Promise((resolve, reject) => {
            const teile = [];
            let n = 0;
            req.on('data', d => {
                n += d.length;
                if (n > MAX_BODY) {
                    reject(new Error('Zu groß'));
                    req.destroy();
                } else teile.push(d);
            });
            req.on('end', () => {
                const s = Buffer.concat(teile).toString('utf8');
                try {
                    resolve(s ? JSON.parse(s) : {});
                } catch {
                    reject(new Error('Kein JSON'));
                }
            });
            req.on('error', reject);
        });
    }

    angemeldet(req) {
        if (!this.passwort) return true;
        const m = String(req.headers.cookie || '').match(/glxmenue=([a-f0-9]{48})/);
        return !!(m && this.tokens.has(m[1]));
    }

    async objekte() {
        if (this.objCache && Date.now() - this.objZeit < 60000) return this.objCache;
        const o = await this.a.getForeignObjectsAsync('*', 'state');
        this.objCache = Object.entries(o || {}).map(([id, ob]) => {
            let name = ob?.common?.name ?? '';
            if (name && typeof name === 'object')
                name = name[this.a.lang] || name.de || name.en || Object.values(name)[0] || '';
            return {
                id,
                name: String(name),
                typ: ob?.common?.type || '',
                rolle: ob?.common?.role || '',
                einheit: ob?.common?.unit || '',
                schreiben: ob?.common?.write !== false,
                states: ob?.common?.states || null,
            };
        });
        this.objZeit = Date.now();
        return this.objCache;
    }

    async bearbeite(req, res) {
        const url = new URL(req.url, 'http://x');
        const p = url.pathname;
        if (!p.startsWith('/api/')) {
            const datei = p === '/' ? 'index.html' : path.basename(p);
            const voll = path.join(ORDNER, datei);
            if (!voll.startsWith(ORDNER) || !fs.existsSync(voll)) return this.fehler(res, 404, 'nicht gefunden');
            const b = fs.readFileSync(voll);
            res.writeHead(200, {
                'content-type': TYPEN[path.extname(datei)] || 'application/octet-stream',
                'cache-control': 'no-cache',
                'content-length': b.length,
                'x-frame-options': 'SAMEORIGIN',
            });
            return res.end(b);
        }
        // Schutz gegen fremde Webseiten (CSRF): eigener Kopf erzwingt CORS-Vorabprüfung, die wir nie erlauben
        if (req.headers['x-glx'] !== '1') return this.fehler(res, 403, 'x-glx fehlt');
        if (p === '/api/login' && req.method === 'POST') {
            const d = await this.body(req);
            const a = Buffer.from(String(d.passwort || ''));
            const b = Buffer.from(this.passwort);
            if (!this.passwort || (a.length === b.length && crypto.timingSafeEqual(a, b))) {
                const t = crypto.randomBytes(24).toString('hex');
                this.tokens.add(t);
                return this.json(
                    res,
                    200,
                    { ok: true },
                    { 'set-cookie': `glxmenue=${t}; HttpOnly; SameSite=Strict; Path=/` },
                );
            }
            await new Promise(r => timer.timeout(r, 800));
            return this.fehler(res, 403, 'Passwort falsch');
        }
        if (!this.angemeldet(req)) return this.json(res, 401, { error: 'login', login: true });
        const a = this.a;
        switch (`${req.method} ${p}`) {
            case 'GET /api/start':
                return this.json(res, 200, {
                    daten: a.daten,
                    sprache: a.lang,
                    instanz: a.namespace,
                    chat: a.chat,
                    version: require('../package.json').version,
                    pruefung: a.pruefen(),
                    verbunden: !!(await a.getForeignStateAsync(`${a.chat}.info.connection`))?.val,
                    passwort: !!this.passwort,
                });
            case 'PUT /api/daten': {
                const d = await this.body(req);
                const r = await a.speichern(d.daten || d, 'editor');
                return this.json(res, 200, { ok: true, pruefung: r, daten: a.daten });
            }
            case 'POST /api/pruefen': {
                const d = M.saeubern((await this.body(req)).daten);
                const fehler = [];
                for (const m of d.menus) for (const f of M.bauen(m).fehler) fehler.push(`${m.name}: ${f}`);
                return this.json(res, 200, { fehler, warnungen: M.ueberschneidungen(d) });
            }
            case 'POST /api/werte': {
                const d = await this.body(req);
                const out = {};
                for (const roh of (d.texte || []).slice(0, 400)) {
                    const w = M.wertePlatzhalter(roh)[0];
                    if (!w) continue;
                    const st = await a.getForeignStateAsync(w.opt.id);
                    out[roh] = st ? M.formatiere(st.val, w.opt) : null;
                }
                return this.json(res, 200, out);
            }
            case 'GET /api/suche': {
                const q = String(url.searchParams.get('q') || '')
                    .toLowerCase()
                    .trim();
                const alle = await this.objekte();
                const teile = q.split(/\s+/).filter(Boolean);
                const treffer = alle
                    .filter(o => teile.every(t => o.id.toLowerCase().includes(t) || o.name.toLowerCase().includes(t)))
                    .slice(0, 60);
                for (const t of treffer) {
                    const st = await a.getForeignStateAsync(t.id);
                    t.wert = st ? st.val : null;
                }
                return this.json(res, 200, treffer);
            }
            case 'GET /api/baum': {
                // eine Ebene des Objektbaums: Ordner (mit Anzahl) und Datenpunkte
                const pfad = String(url.searchParams.get('pfad') || '');
                const vor = pfad ? `${pfad}.` : '';
                const alle = await this.objekte();
                const ordner = new Map();
                const blaetter = [];
                for (const o of alle) {
                    if (vor && !o.id.startsWith(vor)) continue;
                    const rest = o.id.slice(vor.length);
                    const i = rest.indexOf('.');
                    if (i < 0) blaetter.push(o);
                    else {
                        const n = rest.slice(0, i);
                        ordner.set(n, (ordner.get(n) || 0) + 1);
                    }
                }
                const namen = {};
                if (ordner.size && ordner.size <= 400) {
                    for (const n of ordner.keys()) {
                        try {
                            const ob = await a.getForeignObjectAsync(vor + n);
                            let nm = ob?.common?.name ?? '';
                            if (nm && typeof nm === 'object')
                                nm = nm[a.lang] || nm.de || nm.en || Object.values(nm)[0] || '';
                            if (nm && nm !== n) namen[n] = String(nm);
                        } catch {
                            /* egal */
                        }
                    }
                }
                const sortiert = (x, y) => x.localeCompare(y, undefined, { numeric: true, sensitivity: 'base' });
                const liste = [...ordner.entries()]
                    .sort((x, y) => sortiert(x[0], y[0]))
                    .map(([n, anzahl]) => ({ ordner: true, id: vor + n, teil: n, name: namen[n] || '', anzahl }));
                blaetter.sort((x, y) => sortiert(x.id, y.id));
                for (const o of blaetter.slice(0, 500)) {
                    const st = await a.getForeignStateAsync(o.id);
                    liste.push({ ...o, teil: o.id.slice(vor.length), wert: st ? st.val : null });
                }
                return this.json(res, 200, liste);
            }
            case 'GET /api/benutzer': {
                try {
                    const r = await a.sendToAsync(a.chat, 'getUsers', {}, { timeout: 5000 });
                    return this.json(
                        res,
                        200,
                        Array.isArray(r) ? r.map(u => ({ name: u.userName || u.firstName, label: u.label })) : [],
                    );
                } catch {
                    return this.json(res, 200, []);
                }
            }
            case 'GET /api/sicherungen':
                return this.json(res, 200, await a.sicherungen());
            case 'GET /api/sicherung':
                return this.json(res, 200, await a.sicherungLaden(String(url.searchParams.get('name') || '')));
            case 'POST /api/import': {
                const d = await this.body(req);
                return this.json(res, 200, a.importieren(d.json));
            }
            case 'GET /api/export': {
                const b = Buffer.from(JSON.stringify(a.exportieren(), null, 1));
                const name = `glx-chat-menue-${a.namespace.split('.').pop()}-${new Date().toISOString().slice(0, 10)}.json`;
                res.writeHead(200, {
                    'content-type': 'application/json',
                    'content-disposition': `attachment; filename="${name}"`,
                    'content-length': b.length,
                });
                return res.end(b);
            }
            case 'POST /api/testen': {
                const d = await this.body(req);
                const menu = a.daten.menus.find(m => m.id === d.menu);
                const button = menu?.pages.flatMap(pg => pg.rows.flat()).find(b => b.id === d.button);
                if (!button) return this.fehler(res, 404, 'Button nicht gespeichert');
                const eintrag = { menu, button };
                if (button.ziel?.art === 'auswahl' && d.wert !== undefined)
                    Object.assign(eintrag, { auswahl: button.ziel, wert: d.wert });
                const r = await a.ausfuehren(eintrag, {});
                return this.json(res, 200, r);
            }
            case 'POST /api/oeffnen': {
                const d = await this.body(req);
                const g = a.gebaut.find(x => x.menu.id === d.menu);
                if (!g) return this.fehler(res, 404, 'Menü nicht gespeichert');
                await a.chatSendTo('openChatMenu', {
                    ...(g.menu.users.length ? { users: g.menu.users } : {}),
                    page: g.schluessel.get(d.seite) || undefined,
                });
                return this.json(res, 200, { ok: true });
            }
            default:
                return this.fehler(res, 404, 'unbekannt');
        }
    }
}

module.exports = { EditorServer };
