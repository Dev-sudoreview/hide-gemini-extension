(function () {
  'use strict';
  const api = globalThis.browser ?? globalThis.chrome;
  const root = document.documentElement;
  const host = location.hostname;
  const site = hgSiteFor(host);
  const rules = HG_RULES[site];
  let settings = { ...HG_STORED };

  const isActive = () => settings.enabled && !settings.pausedSites[host];
  const customSelectors = () => settings.customRules[host] || [];

  // ---- Stylesheet ----
  // Rules are written as html:not(.hg-off-<key>) ..., so a feature is active
  // unless its "off" class is present. One CSS rule per selector, so a
  // selector the browser rejects cannot disable the others.
  const style = document.createElement('style');
  style.id = 'hg-style';

  function buildCss() {
    const css = [];
    for (const [key, selectors] of Object.entries(rules)) {
      for (const sel of selectors) {
        css.push(`html:not(.hg-off-${key}) ${sel} { display: none !important; }`);
      }
    }
    for (const sel of customSelectors()) {
      // Skip anything that is not a valid selector (storage could be edited).
      try { document.querySelector(sel); } catch { continue; }
      css.push(`html:not(.hg-off-custom) ${sel} { display: none !important; }`);
    }
    style.textContent = css.join('\n');
    if (!style.isConnected) root.appendChild(style);
  }

  function applyClasses() {
    for (const key of Object.keys(HG_DEFAULTS)) {
      root.classList.toggle('hg-off-' + key, !(isActive() && settings[key]));
    }
    root.classList.toggle('hg-off-custom', !isActive());
  }

  // ---- Menu text matching (Docs / Sheets / Slides only) ----
  const isWorkspaceEditor = site === 'workspace';

  function hide(el) {
    el.dataset.hgHidden = '1';
    el.style.setProperty('display', 'none', 'important');
  }

  function restore() {
    document.querySelectorAll('[data-hg-hidden]').forEach(el => {
      el.style.removeProperty('display');
      delete el.dataset.hgHidden;
    });
  }

  // Add new menu-item labels here. Tested against the item's label text.
  const HIDE_MENU_TEXT = [
    /^Gemini\b/i,
    /^Help me write/i,
    /\bwith Gemini\b/i,     // Sheets: "Fill column with Gemini", "Analyze with Gemini"
    /^Help me visualize/i,  // Slides > Insert
    /^Create a slide/i,     // Slides > Insert and Slide menus
    /^Beautify as image/i   // Slides > Slide
  ];

  const menusOn = () => isActive() && settings.menus;

  function sweep() {
    if (!menusOn()) return;
    const bar = document.getElementById('docs-menubar');
    if (bar) {
      bar.querySelectorAll('.menu-button, [role="menuitem"]').forEach(el => {
        const label = (el.getAttribute('aria-label') || el.textContent || '').trim();
        if (label === 'Gemini') hide(el);
      });
    }
    document.querySelectorAll('.goog-menuitem, [role="menuitem"]').forEach(el => {
      if (bar && bar.contains(el) && el.closest('.menu-button')) return;
      if (el.closest('.appsElementsSidekickRoot, .appsElementsSidekickBarkickPromptBoxContainer')) return;
      // Read the label from the first span so "New" badges are ignored
      const span = el.querySelector('.goog-menuitem-content span');
      const label = (span ? span.textContent : el.textContent).trim();
      if (HIDE_MENU_TEXT.some(re => re.test(label))) hide(el);
    });
  }

  // ---- Counting and broken-rule detection ----
  function matches(selectors) {
    const found = new Set();
    for (const sel of selectors) {
      try { document.querySelectorAll(sel).forEach(el => found.add(el)); } catch { /* unsupported */ }
    }
    return found;
  }

  function matchesFor(key) {
    const found = matches(rules[key]);
    if (key === 'menus') {
      document.querySelectorAll('[data-hg-hidden]').forEach(el => found.add(el));
    }
    return found;
  }

  // Count outermost elements only, so a button and its wrapper count once.
  function outermost(set) {
    const list = [...set];
    return list.filter(el => !list.some(other => other !== el && other.contains(el))).length;
  }

  // Health is kept per browser: { "<site>:<key>": { seen: bool, misses: n } }
  async function recordHealth() {
    // Meet's buttons only exist during a call, so absence proves nothing there.
    if (!isActive() || site === 'meet') return;
    const { health = {} } = await api.storage.local.get('health');
    for (const key of Object.keys(rules)) {
      const path = HG_ALWAYS_PRESENT[key];
      if (!path || !path.test(location.pathname)) continue;
      const id = site + ':' + key;
      const entry = health[id] || { seen: false, misses: 0 };
      if (matchesFor(key).size) {
        entry.seen = true;
        entry.misses = 0;
      } else {
        entry.misses = Math.min(entry.misses + 1, HG_MISS_LIMIT);
      }
      health[id] = entry;
    }
    await api.storage.local.set({ health });
  }

  async function report() {
    const { health = {} } = await api.storage.local.get('health');
    const features = Object.keys(rules).map(key => {
      const count = outermost(matchesFor(key));
      const h = health[site + ':' + key];
      return {
        key,
        on: !!settings[key],
        count,
        broken: !count && !!h && h.seen && h.misses >= HG_MISS_LIMIT
      };
    });
    return {
      host,
      enabled: settings.enabled,
      paused: !!settings.pausedSites[host],
      features,
      custom: { rules: customSelectors().length, count: outermost(matches(customSelectors())) }
    };
  }

  // ---- Element picker ----
  let stopPicking = null;

  const quote = value => '"' + CSS.escape(value) + '"';

  function isUnique(sel) {
    try { return document.querySelectorAll(sel).length === 1; } catch { return false; }
  }

  // Prefer attributes that survive a reload; fall back to the element's position.
  function selectorFor(el) {
    const tag = el.localName;
    // Ids containing ":" or long digit runs are usually generated per page load.
    if (el.id && !/:|\d{3,}/.test(el.id)) {
      const sel = '#' + CSS.escape(el.id);
      if (isUnique(sel)) return sel;
    }
    for (const attr of ['aria-label', 'data-tooltip', 'jsname', 'data-testid', 'title']) {
      const value = el.getAttribute(attr);
      if (!value) continue;
      const sel = `${tag}[${attr}=${quote(value)}]`;
      if (isUnique(sel)) return sel;
    }
    const parts = [];
    for (let node = el; node && node !== document.body && node !== root; node = node.parentElement) {
      if (node !== el && node.id && !/:|\d{3,}/.test(node.id) && isUnique('#' + CSS.escape(node.id))) {
        parts.unshift('#' + CSS.escape(node.id));
        return parts.join(' > ');
      }
      const same = [...node.parentElement.children].filter(c => c.localName === node.localName);
      parts.unshift(`${CSS.escape(node.localName)}:nth-of-type(${same.indexOf(node) + 1})`);
    }
    return 'body > ' + parts.join(' > ');
  }

  function startPicker() {
    if (stopPicking) return;
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;display:none;' +
      'border:2px solid #e8710a;background:rgba(232,113,10,.18);box-sizing:border-box;';
    const tip = document.createElement('div');
    tip.textContent = 'Click the element to hide. Press Esc to cancel.';
    tip.style.cssText = 'position:fixed;z-index:2147483647;pointer-events:none;left:50%;top:12px;' +
      'transform:translateX(-50%);padding:8px 14px;border-radius:8px;background:#1f1f1f;color:#fff;' +
      'font:14px system-ui,sans-serif;';
    root.append(box, tip);
    let target = null;

    const pickable = el => el instanceof Element && el !== root && el !== document.body;

    function onMove(e) {
      target = pickable(e.target) ? e.target : null;
      if (!target) { box.style.display = 'none'; return; }
      const r = target.getBoundingClientRect();
      Object.assign(box.style, {
        display: 'block', left: r.left + 'px', top: r.top + 'px',
        width: r.width + 'px', height: r.height + 'px'
      });
    }

    // Swallow the whole click so the page does not act on it.
    function swallow(e) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }

    function onClick(e) {
      swallow(e);
      const el = pickable(e.target) ? e.target : target;
      stopPicking();
      if (!el) return;
      const sel = selectorFor(el);
      const list = customSelectors();
      if (list.includes(sel)) return;
      const customRules = { ...settings.customRules, [host]: [...list, sel] };
      api.storage.sync.set({ customRules }).catch(() => {
        alert('Could not save this rule. Remove some custom rules in the options page and try again.');
      });
    }

    function onKey(e) {
      if (e.key !== 'Escape') return;
      swallow(e);
      stopPicking();
    }

    const handlers = [
      ['mousemove', onMove], ['click', onClick], ['keydown', onKey],
      ['mousedown', swallow], ['mouseup', swallow], ['pointerdown', swallow], ['pointerup', swallow]
    ];
    handlers.forEach(([type, fn]) => window.addEventListener(type, fn, true));

    stopPicking = () => {
      handlers.forEach(([type, fn]) => window.removeEventListener(type, fn, true));
      box.remove();
      tip.remove();
      stopPicking = null;
    };
  }

  // ---- Messages from the toolbar popup ----
  api.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === 'hg-report') {
      report().then(sendResponse);
      return true; // response is sent asynchronously
    }
    if (msg.type === 'hg-pick') {
      startPicker();
      sendResponse(true);
    }
  });

  // ---- Web results only (Search) ----
  // udm=14 is Google's "Web" view. Searches that already name a view
  // (Images, News, AI Mode and so on) are left alone.
  function useWebView() {
    if (site !== 'search' || location.pathname !== '/search') return;
    if (!isActive() || !settings.webonly) return;
    const url = new URL(location.href);
    const p = url.searchParams;
    if (!p.has('q') || p.has('udm') || p.has('tbm')) return;
    p.set('udm', '14');
    location.replace(url.href);
  }

  // ---- Load and watch settings ----
  function refresh() {
    useWebView();
    buildCss();
    applyClasses();
    if (isWorkspaceEditor) {
      if (menusOn()) sweep(); else restore();
    }
  }

  if (isWorkspaceEditor) {
    let timer;
    new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(sweep, 50);
    }).observe(root, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', sweep);
  }

  buildCss();     // defaults apply immediately, before storage answers
  applyClasses();
  const loaded = api.storage.sync.get(HG_STORED).then(s => {
    settings = { ...HG_STORED, ...s };
    refresh();
  }).catch(() => {});

  api.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    for (const [key, { newValue }] of Object.entries(changes)) {
      if (key in HG_STORED) settings[key] = newValue ?? HG_STORED[key];
    }
    refresh();
  });

  // Check once, well after load, because Google adds these elements late.
  const check = () => setTimeout(() => loaded.then(recordHealth).catch(() => {}), 10000);
  if (document.readyState === 'complete') check();
  else window.addEventListener('load', check);
})();
