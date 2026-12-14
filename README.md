🌍 Languages: [🇺🇸 English](README.md) | [🇩🇪 Deutsch](README.de.md)

<div align="center">

<img src="icon.png" width="160" alt="GLX Chat Menü">

# GLX Chat Menü

### Button menus for your smart home

![Platform](https://img.shields.io/badge/Platform-ioBroker-3399CC) ![Languages](https://img.shields.io/badge/Languages-DE_|_EN-blue) ![made by](https://img.shields.io/badge/made_by-Dreamdancer100-ff69b4)

</div>

---

## ⬇️ Download

👉 Latest version: [Releases](../../releases/latest)  
👉 Shop and licences: [glx-tools.de](https://glx-tools.de/product/glx-chat-menue-adapter/)

---

## 📸 Screenshots

<p align="center">
<a href="screenshots/01.png"><img src="screenshots/01.png" width="49%" alt="Button menu in the chat" title="Button menu in the chat"></a>
<a href="screenshots/02.png"><img src="screenshots/02.png" width="49%" alt="The menu on the phone" title="The menu on the phone"></a>
</p>

## 📖 About GLX Chat Menü

GLX Chat Menu builds button menus for your GLX Chat, just like the ioBroker adapter telegram-menu. One tap on a button switches the light, shows the water temperature or opens the next page.

### A real menu editor

In the browser, ideally the [GLX Browser](https://github.com/Dreamdancer100/GLX-Browser-Windows): pages as a tree, buttons by drag and drop, the action right on the button and a live preview with real values. Pick states in the ioBroker folder tree or by search.

### What a button can do

Open a page, back, start or link. Switch with a fixed value or toggle, with “reset afterwards”, confirmation and your own reply text. Show a value, picture, location, call a web address and input right in the chat.

### Start words and events

The menu opens with words of your choice, for example /start or go. Events open a page by themselves when a state changes.

### Moving from telegram-menu

Load your telegram-menu export with one click, with all pages, buttons, emojis and actions.

### Safe

Before each save the old version is backed up, you can restore the last 30. Settings in all 11 ioBroker languages.

---

## 🧩 System requirements

- ioBroker with the free adapter [GLX Chat](https://github.com/Dreamdancer100/GLX-Chat-ioBroker) 0.2.1 or newer

---

## 🧪 Trial & licence

Free and open source (MIT License).

---

## 🔗 More about this product

👉 [glx-tools.de](https://glx-tools.de/product/glx-chat-menue-adapter/)  
Support: **info@glx-tools.de**

---

## 💬 The GLX Chat family

- [GLX Chat cloud module](https://github.com/Dreamdancer100/GLX-Cloud-Server/blob/main/Module/Chat/README.md) – the messenger in your GLX Cloud
- [GLX Chat Windows](https://github.com/Dreamdancer100/GLX-Chat-Windows) – own program for Windows
- [GLX Chat Android](https://github.com/Dreamdancer100/GLX-Chat-Android) – the phone app
- [GLX Chat ioBroker adapter](https://github.com/Dreamdancer100/GLX-Chat-ioBroker) – smart home and built-in chat server
- [GLX Chat Menu](https://github.com/Dreamdancer100/GLX-Chat-Menue-ioBroker) – button menus with editor for ioBroker
- [GLX Chat Relay](https://github.com/Dreamdancer100/GLX-Chat-Relay) – nodes for Node-RED

🔎 [All GLX programs on GitHub](https://github.com/search?q=user%3ADreamdancer100+topic%3Aglx-tools&type=repositories)

---

## Changelog
<!--
    Placeholder for the next version (at the beginning of the line):
    ### **WORK IN PROGRESS**
-->
### 0.3.1
- Editor preview shows picture and format right after choosing them. README: where to use GLX Chat (browser, cloud, Windows, macOS, Android, iPhone).

### 0.3.0
- Pages can show a picture: "Bot's profile picture" (e.g. for "About me", needs chat module 0.3.4). Editor preview shows HTML and Markdown like the chat.

### 0.2.9
- Each new menu instance automatically uses the matching GLX Chat instance (.1 → glx-chat.1) and its own editor port (.1 = 8097, .2 = 8098 …). Help texts for port and chat instance.

### 0.2.8
- Every instance gets its own menu editor (next free port if the port is in use). Buttons without an action send their text to the bot like Telegram (glx-chat.X.communicate.request), no more 'does nothing' error. Needs chat module 0.2.1.

### 0.2.7
- Link button in Admin › Instances opens the menu editor reliably, also with your own web address (new field "Web address of the editor", e.g. for a reverse proxy). Includes 0.2.6.

### 0.2.6
- Empty reply (telegram-menu returnText " ") stays silent, no more "true" in the chat. The output comes from your flow.

### 0.2.5
- Unknown users (e.g. Telegram names) are removed on save, the menu still arrives. State picker remembers the last folder. Value with true/false buttons.

### 0.2.4
- Pick states from the ioBroker folder tree (expand/collapse, names, values) plus search. Themed dropdowns that open upwards when there is no room below. Target page lists all pages indented like the page tree.

## License
Copyright © 2026 Dreamworld GLX Tools (https://glx-tools.de)
Free and open source under the MIT License. The ready-made package is available with the releases.

---

<div align="center">Made with ❤️ by **Dreamdancer100**</div>
