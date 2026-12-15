# Older changes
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
