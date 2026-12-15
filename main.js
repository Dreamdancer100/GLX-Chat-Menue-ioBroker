'use strict';
const timer = require('./lib/timer');
/*
 * ioBroker-Adapter GLX Chat Menü 0.2.0
 * Button-Menüs für GLX Chat (Chat-Modul der GLX Cloud), Umfang wie telegram-menu, aber mit eigenem Editor:
 * Menüs als Baum, Buttons per Maus, Aktion direkt am Button, Live-Vorschau, Import von telegram-menu.
 * Das Menü liegt auf dem Server der Cloud (Blättern geht auch, wenn ioBroker kurz weg ist),
 * Aktionen (Schalten, Anzeigen, Bilder, ...) führt dieser Adapter aus.
 * (c) Dreamworld GLX Tools, kostenlos, MIT.
 */
const utils = require('@iobroker/adapter-core');
const fs = require('node:fs');
const path = require('node:path');
const M = require('./lib/modell');
const { ersetze, alsText } = require('./lib/platzhalter');
const { telegramMenueImport } = require('./lib/telegramImport');
const { EditorServer } = require('./lib/editor');

const DATEI = 'menues.json';
const SICHER = 'sicherungen';
const MAX_SICHERUNGEN = 30;

class GlxChatMenue extends utils.Adapter {
    constructor(options = {}) {
        super({ ...options, name: 'glx-chat-menue' });
        timer.bind(this);
        this.chat = 'glx-chat.0';
        this.daten = M.leer();
        this.uploadWarnungen = [];
        this.gebaut = []; // {menu, server, werte, buttons, fehler}
        this.buttons = new Map(); // action_id -> {menu, button, wert, auswahl, danachSeite, schluessel}
        this.wertQuellen = new Map(); // stateId -> [{schluessel, opt}]
        this.ereignisse = new Map(); // stateId -> [event]
        this.meineAbos = new Set();
        this.warteAck = [];
        this.warteEingabe = new Map(); // Benutzer-ID -> {z, bis, chatId}
        this.timer = new Set();
        this.hochgeladen = new Map(); // menuId -> users[]
        this.editor = null;
        this.on('ready', this.onReady.bind(this));
        this.on('stateChange', this.onStateChange.bind(this));
        this.on('message', this.onMessage.bind(this));
        this.on('unload', this.onUnload.bind(this));
    }

    /**
     * Beim ersten Start einer Instanz: Menü .N gehört automatisch zu GLX Chat .N und bekommt
     * einen eigenen Editor-Port (.0 = 8095, .1 = 8097, .2 = 8098 …; 8096 ist der Chat-Server).
     * Läuft nur einmal (native.eingerichtet), danach gelten die Einstellungen des Kunden.
     */
    async selbstEinrichten() {
        if (this.config.eingerichtet) return false;
        const nr = Number(this.instance) || 0;
        const neu = { eingerichtet: true };
        if (nr > 0) {
            const chat = `glx-chat.${nr}`;
            if (
                (!this.config.chatInstance || this.config.chatInstance === 'glx-chat.0') &&
                (await this.getForeignObjectAsync(`system.adapter.${chat}`).catch(() => null))
            )
                neu.chatInstance = chat;
            if (!this.config.port || Number(this.config.port) === 8095) {
                let p = 8095 + nr;
                if (p >= 8096) p++;
                neu.port = p;
            }
        }
        await this.extendForeignObjectAsync(`system.adapter.${this.namespace}`, { native: neu });
        if (neu.chatInstance || neu.port) {
            this.log.info(
                `Automatisch eingerichtet / set up automatically: ${neu.chatInstance || this.config.chatInstance}, Port ${neu.port || this.config.port}`,
            );
            return true;
        }
        return false;
    }

    get de() {
        return this.lang === 'de';
    }

    async onReady() {
        if (await this.selbstEinrichten()) return; // Einstellungen gespeichert -> Instanz startet neu
        this.chat = this.config.chatInstance || 'glx-chat.0';
        const sys = await this.getForeignObjectAsync('system.config');
        this.lang = sys?.common?.language || 'en';
        this.bilderOrdner = this.config.picturesDir || path.join(utils.getAbsoluteInstanceDataDir(this), 'bilder');
        await this.setObjectNotExistsAsync(this.namespace, {
            type: 'meta',
            common: { name: 'GLX Chat Menü', type: 'meta.user' },
            native: {},
        }).catch(() => {});
        await this.laden();

        this.subscribeForeignStates(`${this.chat}.communicate.menuAction`);
        this.subscribeForeignStates(`${this.chat}.info.connection`);
        this.subscribeForeignStates(`${this.chat}.communicate.requestRaw`);
        this.aufbauen();
        const verb = await this.getForeignStateAsync(`${this.chat}.info.connection`);
        await this.setStateAsync('info.connection', !!(verb && verb.val), true);
        if (verb && verb.val) await this.hochladen(this.config.sendMenuAfterRestart);
        else
            this.log.info(
                this.de
                    ? `Warte auf Verbindung von ${this.chat} zur GLX Cloud …`
                    : `Waiting for ${this.chat} to connect to GLX Cloud …`,
            );

        if (Number(this.config.port) !== 0) {
            // Jede Instanz hat ihren eigenen Editor. Ist der Port schon belegt (z. B. von Instanz .0), nimmt sie den nächsten freien.
            const wunsch = Number(this.config.port) || 8095;
            try {
                for (let i = 0; ; i++) {
                    if (i > 0 && wunsch + i === 8096) continue; // 8096 bleibt frei für den Chat-Server von GLX Chat
                    this.editor = new EditorServer(this, {
                        port: wunsch + i,
                        bind: this.config.bind || '0.0.0.0',
                        passwort: this.config.editorPassword || '',
                    });
                    try {
                        await this.editor.starten();
                        break;
                    } catch (e) {
                        if (e.code !== 'EADDRINUSE' || i >= 20) throw e;
                        if (i === 0)
                            this.log.warn(
                                this.de
                                    ? `Port ${wunsch} ist belegt (z. B. von einer anderen Instanz). Suche den nächsten freien Port …`
                                    : `Port ${wunsch} is in use (e.g. by another instance). Looking for the next free port …`,
                            );
                    }
                }
                if (this.editor.port !== wunsch) {
                    this.log.info(
                        this.de
                            ? `Menü-Editor läuft auf Port ${this.editor.port}. Der Port wird in den Einstellungen gespeichert.`
                            : `Menu editor runs on port ${this.editor.port}. The port is saved in the settings.`,
                    );
                    this.config.port = this.editor.port;
                    await this.extendForeignObjectAsync(`system.adapter.${this.namespace}`, {
                        native: { port: this.editor.port },
                    });
                    return; // Instanz startet wegen der Änderung neu
                }
                this.log.info(`${this.de ? 'Menü-Editor' : 'Menu editor'}: ${this.editorUrl()}`);
                await this.linkPflegen();
            } catch (e) {
                this.log.error(`${this.de ? 'Menü-Editor startet nicht' : 'Menu editor does not start'}: ${e.message}`);
            }
        }
    }

    /** Instanzlink im Admin: eigene Webadresse (z. B. https://menue.example.de) oder automatisch http://<LAN-IP>:<Port>/ */
    async linkPflegen() {
        let soll = String(this.config.editorAdresse || '').trim() || this.editorUrl();
        if (!/^https?:\/\//i.test(soll)) soll = `https://${soll}`;
        if (!soll.endsWith('/')) soll += '/';
        if (soll === this.config.editorLink) return;
        this.log.info(this.de ? `Instanzlink zum Menü-Editor: ${soll}` : `Instance link to the menu editor: ${soll}`);
        await this.extendForeignObjectAsync(`system.adapter.${this.namespace}`, { native: { editorLink: soll } });
    }

    editorUrl() {
        let host = this.config.bind && this.config.bind !== '0.0.0.0' ? this.config.bind : '';
        if (!host) {
            for (const l of Object.values(require('node:os').networkInterfaces()))
                for (const a of l || []) if (!host && a.family === 'IPv4' && !a.internal) host = a.address;
        }
        return `http://${host || '127.0.0.1'}:${this.editor ? this.editor.port : this.config.port || 8095}/`;
    }

    onUnload(callback) {
        for (const t of this.timer) timer.clear(t);
        for (const w of this.warteAck) timer.clear(w.timer);
        if (this.editor) this.editor.stoppen();
        callback();
    }

    // ---------------- Speicher ----------------
    async lesen(name) {
        try {
            const r = await this.readFileAsync(this.namespace, name);
            const f = r && (r.file ?? r.data ?? r);
            return Buffer.isBuffer(f) ? f.toString('utf8') : String(f);
        } catch {
            return null;
        }
    }

    async laden() {
        const roh = await this.lesen(DATEI);
        if (roh) {
            try {
                this.daten = M.saeubern(JSON.parse(roh));
                return;
            } catch (e) {
                this.log.error(`${DATEI}: ${e.message}`);
            }
        }
        // erste Instanz: alte Einstellung aus 0.1.0 gibt es nicht mehr, Beispiel anlegen
        this.daten = M.saeubern(M.beispiel(this.de));
        await this.writeFileAsync(this.namespace, DATEI, JSON.stringify(this.daten, null, 1));
    }

    /** Speichern mit Sicherung der vorherigen Fassung */
    async speichern(neu, grund = 'editor') {
        const sauber = M.saeubern(neu);
        const alt = await this.lesen(DATEI);
        if (alt && alt !== JSON.stringify(sauber, null, 1)) {
            const stempel = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
            await this.writeFileAsync(this.namespace, `${SICHER}/menues-${stempel}-${grund}.json`, alt);
            await this.aufraeumen();
        }
        await this.writeFileAsync(this.namespace, DATEI, JSON.stringify(sauber, null, 1));
        this.daten = sauber;
        this.aufbauen();
        const verb = await this.getForeignStateAsync(`${this.chat}.info.connection`);
        const r = this.pruefen();
        if (verb && verb.val) {
            r.fehler.unshift(...(await this.hochladen(false)));
            r.warnungen.unshift(...this.uploadWarnungen);
        } else
            r.fehler.unshift(
                this.de
                    ? `GLX Chat (${this.chat}) ist nicht verbunden: Menü nur gespeichert, nicht im Chat`
                    : `GLX Chat (${this.chat}) is not connected: menu saved, not sent to chat`,
            );
        return r;
    }

    async sicherungen() {
        try {
            const l = await this.readDirAsync(this.namespace, SICHER);
            return (l || [])
                .filter(f => !f.isDir && /\.json$/.test(f.file))
                .map(f => ({ name: f.file, groesse: f.stats?.size || 0, datum: f.modifiedAt || f.stats?.mtimeMs || 0 }))
                .sort((a, b) => (a.name < b.name ? 1 : -1));
        } catch {
            return [];
        }
    }

    async aufraeumen() {
        const l = await this.sicherungen();
        for (const f of l.slice(MAX_SICHERUNGEN))
            await this.delFileAsync(this.namespace, `${SICHER}/${f.name}`).catch(() => {});
    }

    async sicherungLaden(name) {
        if (!/^[\w.-]+\.json$/.test(name)) throw new Error('Ungültiger Name');
        const roh = await this.lesen(`${SICHER}/${name}`);
        if (!roh) throw new Error('Sicherung nicht gefunden');
        return M.saeubern(JSON.parse(roh));
    }

    // ---------------- Aufbau ----------------
    aufbauen() {
        this.gebaut = [];
        this.buttons.clear();
        const quellen = new Map();
        for (const menu of this.daten.menus) {
            const b = M.bauen(menu);
            this.gebaut.push({
                menu,
                server: b.menu,
                werte: b.werte,
                buttons: b.buttons,
                fehler: b.fehler,
                schluessel: b.schluessel,
            });
            if (!menu.active) continue;
            for (const [k, v] of b.buttons) this.buttons.set(k, { ...v, menu, schluessel: b.schluessel });
            for (const [k, opt] of b.werte) {
                if (!opt.id) continue;
                if (!quellen.has(opt.id)) quellen.set(opt.id, []);
                quellen.get(opt.id).push({ schluessel: k, opt });
            }
        }
        this.wertQuellen = quellen;
        this.ereignisse = new Map();
        for (const e of this.daten.events) {
            if (!e.aktiv || !e.stateId) continue;
            if (!this.ereignisse.has(e.stateId)) this.ereignisse.set(e.stateId, []);
            this.ereignisse.get(e.stateId).push(e);
        }
        const brauche = new Set([...this.wertQuellen.keys(), ...this.ereignisse.keys()]);
        for (const id of this.meineAbos) if (!brauche.has(id)) this.unsubscribeForeignStates(id);
        for (const id of brauche) if (!this.meineAbos.has(id)) this.subscribeForeignStates(id);
        this.meineAbos = brauche;
        for (const g of this.gebaut) for (const f of g.fehler) this.log.debug(`${g.menu.name}: ${f}`);
    }

    pruefen() {
        const fehler = [];
        for (const g of this.gebaut) for (const f of g.fehler) fehler.push(`${g.menu.name}: ${f}`);
        return { fehler, warnungen: M.ueberschneidungen(this.daten) };
    }

    async chatSendTo(befehl, nachricht) {
        const r = await this.sendToAsync(this.chat, befehl, nachricht, { timeout: 15000 });
        if (r && r.error) throw new Error(r.error);
        return r;
    }

    async hochladen(oeffnen) {
        const jetzt = new Map();
        const fehler = [];
        this.uploadWarnungen = [];
        this.benutzerBereinigt = false;
        // Erstes Hochladen nach dem Start und kein Menü für alle: alte Menüs (z. B. Beispiel-Menü) zuerst bei allen entfernen
        const aktiv = this.gebaut.filter(g => g.menu.active);
        if (this.hochgeladen.size === 0 && aktiv.length && !aktiv.some(g => !g.menu.users.length))
            await this.chatSendTo('deleteChatMenu', {}).catch(() => {});
        for (const g of this.gebaut) {
            if (!g.menu.active) continue;
            try {
                let ziel = g.menu.users.length ? { users: g.menu.users } : {};
                for (let versuch = 0; ; versuch++) {
                    try {
                        await this.chatSendTo('setChatMenu', { ...ziel, menu: g.server });
                        break;
                    } catch (e) {
                        // Benutzer, die es in GLX Chat nicht gibt (z. B. Telegram-Namen aus einem alten Import): weglassen und nochmal
                        const m = /user not found:?\s*(.*)$/i.exec(e.message || '');
                        if (!m || !g.menu.users.length || versuch > 1) throw e;
                        const weg = m[1]
                            ? m[1]
                                  .split(/,\s*/)
                                  .map(x => x.trim().toLowerCase())
                                  .filter(Boolean)
                            : [];
                        const vorher = g.menu.users;
                        let rest = vorher.filter(u => !weg.includes(String(u).toLowerCase()));
                        if (rest.length === vorher.length || versuch === 1) rest = [];
                        g.menu.users = rest;
                        this.benutzerBereinigt = true;
                        this.uploadWarnungen.push(
                            this.de
                                ? `Menü "${g.menu.name}": ${vorher.filter(u => !rest.includes(u)).join(', ')} gibt es in GLX Chat nicht und wurde entfernt.${rest.length ? '' : ' Das Menü gilt jetzt für alle Benutzer des Bots.'}`
                                : `Menu "${g.menu.name}": ${vorher.filter(u => !rest.includes(u)).join(', ')} does not exist in GLX Chat and was removed.${rest.length ? '' : ' The menu now applies to all bot users.'}`,
                        );
                        this.log.warn(this.uploadWarnungen[this.uploadWarnungen.length - 1]);
                        ziel = rest.length ? { users: rest } : {};
                    }
                }
                jetzt.set(g.menu.id, g.menu.users);
                if (oeffnen) await this.chatSendTo('openChatMenu', ziel);
            } catch (e) {
                this.log.error(`${this.de ? 'Menü' : 'Menu'} "${g.menu.name}": ${e.message}`);
                fehler.push(
                    `${g.menu.name}: ${this.de ? 'nicht im Chat angekommen' : 'not sent to chat'} (${e.message})`,
                );
            }
        }
        // Benutzer, die kein Menü mehr haben
        const fuerAlle = [...jetzt.values()].some(u => !u.length);
        const nochDa = new Set([...jetzt.values()].flat().map(u => u.toLowerCase()));
        const weg = [...new Set([...this.hochgeladen.values()].flat())].filter(u => !nochDa.has(u.toLowerCase()));
        if (!fuerAlle && weg.length) await this.chatSendTo('deleteChatMenu', { users: weg }).catch(() => {});
        this.hochgeladen = jetzt;
        // bereinigte Benutzerlisten dauerhaft speichern, damit der Fehler nicht wiederkommt
        if (this.benutzerBereinigt)
            await this.writeFileAsync(this.namespace, DATEI, JSON.stringify(this.daten, null, 1)).catch(e =>
                this.log.warn(e.message),
            );
        await this.werteHochladen();
        return fehler;
    }

    async werteHochladen(nurId) {
        const values = {};
        for (const [id, quellen] of this.wertQuellen) {
            if (nurId && id !== nurId) continue;
            const st = await this.getForeignStateAsync(id);
            for (const q of quellen) values[q.schluessel] = M.formatiere(st ? st.val : null, q.opt);
        }
        if (!Object.keys(values).length) return;
        try {
            await this.chatSendTo('setMenuValues', { values });
        } catch (e) {
            this.log.debug(`setMenuValues: ${e.message}`);
        }
    }

    /** {wert:...} in einem Text durch aktuelle Werte ersetzen */
    async wertText(text) {
        let s = String(text ?? '');
        for (const w of M.wertePlatzhalter(s)) {
            const st = await this.getForeignStateAsync(w.opt.id);
            s = s.split(w.roh).join(M.formatiere(st ? st.val : null, w.opt));
        }
        return s;
    }

    // ---------------- Ereignisse ----------------
    async onStateChange(id, state) {
        if (!state) return;
        try {
            if (id === `${this.chat}.info.connection`) {
                await this.setStateAsync('info.connection', !!state.val, true);
                if (state.val) await this.hochladen(false);
                return;
            }
            if (id === `${this.chat}.communicate.menuAction`) {
                if (state.val) await this.aktion(JSON.parse(String(state.val)));
                return;
            }
            if (id === `${this.chat}.communicate.requestRaw`) {
                if (state.val && this.warteEingabe.size) await this.eingabe(JSON.parse(String(state.val)));
                return;
            }
            const fertig = this.warteAck.filter(w => w.id === id && state.ack);
            this.warteAck = this.warteAck.filter(w => !fertig.includes(w));
            for (const w of fertig) {
                timer.clear(w.timer);
                w.resolve(state);
            }
            if (this.wertQuellen.has(id)) await this.werteHochladen(id);
            if (this.ereignisse.has(id)) await this.pruefeEreignisse(id, state);
        } catch (e) {
            this.log.error(`${id}: ${e.stack || e.message}`);
        }
    }

    async pruefeEreignisse(id, state) {
        for (const e of this.ereignisse.get(id)) {
            if (e.ack === 'ja' && !state.ack) continue;
            if (e.ack === 'nein' && state.ack) continue;
            if (e.op !== 'immer' && !vergleiche(state.val, e.op, M.wandle(e.wert))) continue;
            const g = this.gebaut.find(x => x.menu.id === e.menu && x.menu.active);
            if (!g) continue;
            const ziel = g.menu.users.length ? { users: g.menu.users } : {};
            await this.chatSendTo('openChatMenu', {
                ...ziel,
                page: g.schluessel.get(e.seite) || undefined,
                text: e.text
                    ? await this.wertText(
                          e.text.includes('&&')
                              ? await ersetze(e.text, { wert: state.val, adapter: this, id })
                              : e.text,
                      )
                    : undefined,
            });
        }
    }

    warteAufAck(id, ms = 10000) {
        return new Promise(resolve => {
            const w = { id, resolve };
            w.timer = timer.timeout(() => {
                this.warteAck = this.warteAck.filter(x => x !== w);
                resolve(null);
            }, ms);
            this.warteAck.push(w);
        });
    }

    spaeter(f, ms) {
        const t = timer.timeout(() => {
            this.timer.delete(t);
            Promise.resolve()
                .then(f)
                .catch(e => this.log.error(e.message));
        }, ms);
        this.timer.add(t);
    }

    // ---------------- Aktionen ----------------
    async antworte(ma, text, extra = {}) {
        try {
            await this.chatSendTo('answerMenuAction', { id: ma.id, text: text || undefined, ...extra });
        } catch (e) {
            this.log.warn(`answerMenuAction: ${e.message}`);
        }
    }

    darf(menu, von) {
        if (!menu.users.length) return true;
        const namen = [von?.username, von?.first_name, von?.id !== undefined ? String(von.id) : '']
            .filter(Boolean)
            .map(s => String(s).toLowerCase());
        return menu.users.some(u => namen.includes(u.toLowerCase()));
    }

    /** Menü-Aktion aus dem Chat */
    async aktion(ma) {
        const eintrag = this.buttons.get(String(ma.action_id || ''));
        if (!eintrag || !this.darf(eintrag.menu, ma.from)) {
            const t =
                this.config.textNoEntryActive !== false
                    ? this.config.textNoEntry || (this.de ? 'Eintrag nicht gefunden' : 'Entry not found')
                    : '';
            return this.antworte(ma, t);
        }
        const ergebnis = await this.ausfuehren(eintrag, ma);
        const extra = {};
        if (ergebnis.html) extra.parse_mode = 'HTML';
        if (eintrag.danachSeite) extra.goto_page = eintrag.danachSeite;
        await this.antworte(ma, ergebnis.texte.filter(Boolean).join('\n'), extra);
    }

    /** Aktionen eines Buttons ausführen; auch für "Testen" im Editor */
    async ausfuehren(eintrag, ma = {}) {
        const texte = [];
        let html = false;
        const chatId = ma.chat?.id;
        if (eintrag.eingabe) {
            const z = eintrag.eingabe;
            if (ma.from?.id !== undefined)
                this.warteEingabe.set(String(ma.from.id), { z, bis: Date.now() + 5 * 60000, chatId });
            texte.push(
                await this.wertText(z.text || (this.de ? '✏️ Bitte Wert eingeben:' : '✏️ Please enter a value:')),
            );
        }
        if (eintrag.auswahl) {
            const z = eintrag.auswahl;
            const t = await this.schalten(
                {
                    art: 'schalten',
                    id: z.id,
                    wert: eintrag.wert,
                    ack: !!z.ack,
                    warten: !!z.warten,
                    antwort: z.antwort || '',
                    zuruecksetzen: false,
                },
                ma,
                eintrag.wert,
                eintrag.text,
            );
            if (t) texte.push(t);
        }
        for (const a of eintrag.button.aktionen || []) {
            try {
                if (a.html) html = true;
                switch (a.art) {
                    case 'schalten': {
                        const t = await this.schalten(a, ma);
                        if (t) texte.push(t);
                        break;
                    }
                    case 'anzeigen':
                        texte.push(await this.anzeigen(a));
                        break;
                    case 'meldung':
                        texte.push(await this.wertText(a.text));
                        break;
                    case 'bild':
                        if (chatId !== undefined)
                            this.bild(a, chatId).catch(e =>
                                this.log.error(`${this.de ? 'Bild' : 'Picture'}: ${e.message}`),
                            );
                        break;
                    case 'ort':
                        if (chatId !== undefined) await this.ort(a, chatId);
                        break;
                    case 'http':
                        if (chatId !== undefined) this.http(a, chatId).catch(e => this.log.error(`HTTP: ${e.message}`));
                        break;
                    default:
                        break;
                }
            } catch (e) {
                this.log.error(`${eintrag.button.text}: ${e.message}`);
                texte.push(`⚠️ ${e.message}`);
            }
        }
        return { texte, html };
    }

    async wertAusFeld(feld, aktuell) {
        if (typeof feld !== 'string') return feld;
        const s = feld.trim();
        const m = s.match(/^\{id:([^}]+)\}$/);
        if (m) {
            const st = await this.getForeignStateAsync(m[1].trim());
            return st ? st.val : null;
        }
        if (s === '') return aktuell;
        return M.wandle(s);
    }

    async schalten(a, ma, fest, anzeigeText) {
        if (!a.id) return '';
        const st = await this.getForeignStateAsync(a.id);
        let wert =
            fest !== undefined
                ? fest
                : a.umschalten
                  ? !(st && st.val === true) && !(st && st.val === 'true')
                  : await this.wertAusFeld(a.wert, true);
        if (wert === undefined) wert = true;
        const warten = !!a.warten && !a.ack;
        const ackP = warten ? this.warteAufAck(a.id, (Number(a.wartezeit) || 10) * 1000) : null;
        await this.setForeignStateAsync(a.id, wert, !!a.ack);
        if (a.zuruecksetzen) {
            const nach = Math.max(0.1, Number(a.nach) || 2) * 1000;
            let zurueck = a.zurueckWert;
            if (zurueck === undefined || zurueck === '')
                zurueck = typeof wert === 'boolean' ? !wert : typeof wert === 'number' ? 0 : '';
            else zurueck = M.wandle(String(zurueck));
            this.spaeter(() => this.setForeignStateAsync(a.id, zurueck, !!a.ack), nach);
        }
        let anzeigen = anzeigeText !== undefined ? anzeigeText : wert;
        if (warten) {
            const best = await ackP;
            if (!best) return this.de ? `⚠️ Keine Bestätigung von ${a.id}` : `⚠️ No confirmation from ${a.id}`;
            anzeigen = anzeigeText !== undefined && String(best.val) === String(wert) ? anzeigeText : best.val;
        }
        // Leere Rückmeldung (telegram-menu: returnText " ") = still, kein Wert anhängen
        if (!a.antwort || !String(a.antwort).trim()) return '';
        return this.wertText(await ersetze(a.antwort, { wert: anzeigen, adapter: this, id: a.id }));
    }

    /** Antwort auf eine Eingabe-Auswahl (Text im Chat) */
    async eingabe(update) {
        const msg = update && update.message;
        if (!msg || !msg.from || msg.text === undefined) return;
        const w = this.warteEingabe.get(String(msg.from.id));
        if (!w) return;
        this.warteEingabe.delete(String(msg.from.id));
        if (w.bis < Date.now()) return;
        const z = w.z;
        let v = String(msg.text).trim();
        if (z.typ === 'zahl') {
            v = Number(v.replace(',', '.'));
            if (!isFinite(v))
                return this.chatSendTo('send', {
                    chatId: msg.chat.id,
                    text: this.de ? '❌ Das ist keine Zahl.' : '❌ That is not a number.',
                });
        } else if (z.typ === 'bool') v = /^(true|1|ja|an|ein|on|yes)$/i.test(v);
        const t = await this.schalten(
            {
                art: 'schalten',
                id: z.id,
                ack: !!z.ack,
                warten: !!z.warten,
                antwort: z.antwort || (this.de ? '✅ Gesetzt: &&' : '✅ Set: &&'),
            },
            { from: msg.from },
            v,
        );
        if (t) await this.chatSendTo('send', { chatId: msg.chat.id, text: t });
    }

    async anzeigen(a) {
        const text = String(a.text || '&&');
        const out = [];
        const ids = (a.ids || []).filter(Boolean);
        if (!ids.length) return this.wertText(text);
        for (const id of ids) {
            const st = await this.getForeignStateAsync(id);
            out.push(await ersetze(text, { wert: st ? st.val : '', adapter: this, id }));
        }
        return this.wertText(out.join(a.zeilen ? '\n' : ' '));
    }

    async bild(a, chatId) {
        if (!a.url) return;
        const kopf = {};
        if (this.config.grafanaToken && /grafana|render/i.test(a.url))
            kopf.Authorization = `Bearer ${this.config.grafanaToken}`;
        const r = await fetch(a.url, { headers: kopf });
        if (!r.ok) throw new Error(`${a.url}: HTTP ${r.status}`);
        fs.mkdirSync(this.bilderOrdner, { recursive: true });
        const datei = path.join(
            this.bilderOrdner,
            (a.datei || `bild_${Date.now()}`).replace(/[^\w.-]+/g, '_') + (path.extname(a.datei || '') ? '' : '.png'),
        );
        fs.writeFileSync(datei, Buffer.from(await r.arrayBuffer()));
        const ms = (Number(a.verzoegerung) || 0) * 1000;
        this.spaeter(() => this.chatSendTo('send', { chatId, photo: datei, caption: a.unterschrift || undefined }), ms);
    }

    async ort(a, chatId) {
        const lat = await this.getForeignStateAsync(a.lat);
        const lon = await this.getForeignStateAsync(a.lon);
        if (!lat || !lon) return;
        await this.chatSendTo('send', { chatId, latitude: Number(lat.val), longitude: Number(lon.val) });
    }

    async http(a, chatId) {
        if (!a.url) return;
        const kopf = {};
        if (a.benutzer)
            kopf.Authorization = `Basic ${Buffer.from(`${a.benutzer}:${a.passwort || ''}`).toString('base64')}`;
        const r = await fetch(a.url, { headers: kopf });
        const typ = r.headers.get('content-type') || '';
        const daten = Buffer.from(await r.arrayBuffer());
        if (/^text\/|json/.test(typ) && daten.length < 4000)
            return this.chatSendTo('send', { chatId, text: daten.toString() });
        fs.mkdirSync(this.bilderOrdner, { recursive: true });
        const datei = path.join(this.bilderOrdner, (a.datei || `http_${Date.now()}`).replace(/[^\w.-]+/g, '_'));
        fs.writeFileSync(datei, daten);
        await this.chatSendTo('send', { chatId, [/^image\//.test(typ) ? 'photo' : 'document']: datei });
    }

    /** Import: GLX-Export oder telegram-menu-Export erkennen */
    importieren(json) {
        let d = json;
        if (typeof d === 'string') d = JSON.parse(d);
        if (d && d.glxChatMenue && d.daten)
            return {
                daten: M.saeubern(d.daten),
                bericht: [`GLX Chat Menü: ${d.daten.menus?.length || 0} ${this.de ? 'Menüs' : 'menus'}`],
            };
        if (d && Array.isArray(d.menus))
            return {
                daten: M.saeubern(d),
                bericht: [`GLX Chat Menü: ${d.menus.length} ${this.de ? 'Menüs' : 'menus'}`],
            };
        const r = telegramMenueImport(d);
        return r;
    }

    exportieren() {
        return { glxChatMenue: 1, version: '0.2.0', exportiert: new Date().toISOString(), daten: this.daten };
    }

    // ---------------- sendTo ----------------
    async onMessage(msg) {
        if (!msg || !msg.command) return;
        const antwort = r => msg.callback && this.sendTo(msg.from, msg.command, r, msg.callback);
        try {
            const p = msg.message || {};
            switch (msg.command) {
                case 'editorUrl':
                    return antwort({ openUrl: this.editorUrl(), window: '_blank' });
                case 'getData':
                    return antwort(this.daten);
                case 'setData':
                    return antwort(await this.speichern(p.daten || p, 'sendto'));
                case 'export':
                    return antwort(this.exportieren());
                case 'import': {
                    const r = this.importieren(p.json ?? p);
                    if (p.speichern !== false)
                        await this.speichern(
                            p.anhaengen
                                ? {
                                      ...this.daten,
                                      menus: [...this.daten.menus, ...r.daten.menus],
                                      events: [...this.daten.events, ...r.daten.events],
                                  }
                                : r.daten,
                            'import',
                        );
                    return antwort({ result: r.bericht.join('\n') });
                }
                case 'check':
                    return antwort(this.pruefen());
                case 'openMenu': {
                    const g = this.gebaut.find(x => x.menu.name === p.menu || x.menu.id === p.menu) || this.gebaut[0];
                    if (!g) throw new Error('Kein Menü');
                    const users = p.users || p.user || (g.menu.users.length ? g.menu.users : undefined);
                    await this.chatSendTo('openChatMenu', { users, page: p.page, text: p.text });
                    return antwort({ result: true });
                }
                case 'getUsers': {
                    const r = await this.sendToAsync(this.chat, 'getUsers', {}, { timeout: 5000 });
                    return antwort(
                        Array.isArray(r) ? r.map(u => ({ value: u.userName || u.firstName, label: u.label })) : [],
                    );
                }
                default:
                    return antwort({ error: `Unbekannter Befehl ${msg.command}` });
            }
        } catch (e) {
            antwort({ error: e.message });
        }
    }
}

function vergleiche(ist, op, soll) {
    const zahl = typeof soll === 'number' && ist !== '' && ist !== null && isFinite(Number(ist));
    const a = zahl ? Number(ist) : typeof soll === 'boolean' ? ist === true || ist === 'true' : ist;
    const b = soll;
    switch (op) {
        case '!=':
            return String(a) !== String(b);
        case '<':
            return a < b;
        case '>':
            return a > b;
        case '<=':
            return a <= b;
        case '>=':
            return a >= b;
        default:
            return String(a) === String(b);
    }
}

if (require.main !== module) {
    module.exports = options => new GlxChatMenue(options);
} else {
    new GlxChatMenue();
}
module.exports.vergleiche = vergleiche;
module.exports.alsText = alsText;
