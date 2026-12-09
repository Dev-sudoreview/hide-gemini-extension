// Shared by the content script and the options page.
// Every feature is on (hidden) by default.
var HG_DEFAULTS = {
  panel: true,      // Gemini side panel
  askbutton: true,  // "Ask Gemini" button, top right
  bottombar: true,  // Docs bottom bar
  refine: true,     // "Refine" in the selection popup
  menus: true,      // "Gemini" menubar item + Gemini entries in menus
  drivechip: true,  // Drive "Ask Gemini" chip above the file list
  drivemenu: true,  // Drive right-click menu entry
  compose: true,    // Gmail "Help me write"
  overview: true,   // Search AI Overview
  aimode: true,     // Search "AI Mode" button/tab
  listen: true,     // Docs "Listen to this tab" toolbar button
  sidetools: true   // Slides side-rail "Generate an image" / "Turn into video"
};

var HG_LABELS = {
  panel: 'Gemini side panel',
  askbutton: '"Ask Gemini" button',
  bottombar: 'Docs bottom bar',
  refine: '"Refine" popup button',
  menus: 'Menu entries',
  drivechip: 'Drive "Ask Gemini" chip',
  drivemenu: 'Drive right-click entry',
  compose: '"Help me write"',
  overview: 'AI Overview',
  aimode: '"AI Mode" button and tab',
  listen: '"Listen to this tab"',
  sidetools: 'Slides side-rail AI buttons'
};

// Everything kept in storage.sync. customRules is { hostname: [selector] },
// pausedSites is { hostname: true }.
var HG_STORED = { ...HG_DEFAULTS, enabled: true, pausedSites: {}, customRules: {} };
