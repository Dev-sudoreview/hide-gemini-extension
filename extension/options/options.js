(function () {
  'use strict';
  const api = globalThis.browser ?? globalThis.chrome;

  const GROUPS = [
    { title: 'Docs, Sheets and Slides', items: [
      ['panel', 'Gemini side panel', 'The large sidebar (also applies in Drive, Gmail and Search).'],
      ['askbutton', '"Ask Gemini" button', 'Top-right button (also applies in Drive and Gmail).'],
      ['bottombar', 'Bottom bar (Docs)', 'The floating prompt bar with "Match doc format" chips.'],
      ['refine', '"Refine" in selection popup', 'The Gemini button that appears when you select text.'],
      ['menus', 'Menu entries', 'The "Gemini" menubar item, Gemini/AI items in menus (Tools, Insert, Slide, cell right-click) and the Slides "Create a slide" toolbar button.'],
      ['listen', '"Listen to this tab"', 'The text-to-speech button in the toolbar.'],
      ['sidetools', 'Slides side-rail AI buttons', '"Generate an image" and "Turn into video" in the right-hand sidebar.']
    ]},
    { title: 'Google Drive', items: [
      ['drivechip', '"Ask Gemini" chip', 'The chip above the file list.'],
      ['drivemenu', 'Right-click menu entry', 'Gemini items in the file context menu.']
    ]},
    { title: 'Gmail', items: [
      ['compose', '"Help me write"', 'The compose toolbar button and in-message prompt.'],
      ['gmailsummary', 'AI summaries', 'Summaries above emails and in mail search.'],
      ['smartreply', 'Suggested replies', 'The one-click reply suggestions under an email.']
    ]},
    { title: 'Google Search', items: [
      ['overview', 'AI Overview', 'The AI answer block above results.'],
      ['aimode', '"AI Mode" button and tab', 'Entry points to AI Mode.'],
      ['webonly', 'Web results only', 'Off by default. Opens searches in the plain "Web" view, without AI Overview or other extra boxes.']
    ]},
    { title: 'Chat, Meet and Calendar', items: [
      ['chatai', 'Chat AI summaries', 'Summarize buttons and prompts in Google Chat.'],
      ['meetai', 'Meet Gemini buttons', '"Ask Gemini" and "Take notes with Gemini".'],
      ['calendarai', 'Calendar Gemini buttons', '"Ask Gemini" and "Help me schedule".']
    ]}
  ];

  const status = document.getElementById('status');
  let timer;
  function flash(msg) {
    status.textContent = msg;
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = ''; }, 1500);
  }

  // Elements hidden with the toolbar popup's picker.
  function renderCustom() {
    api.storage.sync.get({ customRules: {} }).then(({ customRules }) => {
      const rows = [];
      for (const [host, selectors] of Object.entries(customRules)) {
        for (const selector of selectors) {
          const row = document.createElement('div');
          row.className = 'rule';
          const text = document.createElement('span');
          text.textContent = host + ': ' + selector;
          const remove = document.createElement('button');
          remove.type = 'button';
          remove.textContent = 'Remove';
          remove.addEventListener('click', () => {
            const rest = selectors.filter(s => s !== selector);
            const next = { ...customRules, [host]: rest };
            if (!rest.length) delete next[host];
            api.storage.sync.set({ customRules: next }).then(() => flash('Saved'));
          });
          row.append(text, remove);
          rows.push(row);
        }
      }
      const empty = document.createElement('p');
      empty.className = 'desc';
      empty.textContent = 'None yet. Open the toolbar popup on a Google page and choose "Hide an element".';
      document.getElementById('custom').replaceChildren(...(rows.length ? rows : [empty]));
    });
  }
  renderCustom();
  api.storage.onChanged.addListener(changes => {
    if (changes.customRules) renderCustom();
  });

  api.storage.sync.get(HG_DEFAULTS).then(stored => {
    const settings = { ...HG_DEFAULTS, ...stored };
    const container = document.getElementById('groups');

    for (const group of GROUPS) {
      const section = document.createElement('section');
      section.className = 'group';
      const h2 = document.createElement('h2');
      h2.textContent = group.title;
      section.appendChild(h2);

      for (const [key, name, desc] of group.items) {
        const label = document.createElement('label');
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = !!settings[key];
        box.addEventListener('change', () => {
          api.storage.sync.set({ [key]: box.checked }).then(() => flash('Saved'));
        });
        const text = document.createElement('span');
        const n = document.createElement('span');
        n.className = 'name'; n.textContent = name;
        const d = document.createElement('span');
        d.className = 'desc'; d.textContent = desc;
        text.append(n, d);
        label.append(box, text);
        section.appendChild(label);
      }
      container.appendChild(section);
    }
  });
})();
