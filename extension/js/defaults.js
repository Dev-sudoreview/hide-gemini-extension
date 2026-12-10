// Shared by the content script and the options page.
// Every hide feature is on by default. webonly changes how Search behaves,
// so it is off until chosen.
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
  sidetools: true,  // Slides side-rail "Generate an image" / "Turn into video"
  gmailsummary: true, // Gmail AI summaries
  smartreply: true,   // Gmail suggested replies
  chatai: true,       // Chat summarize buttons and prompts
  meetai: true,       // Meet Gemini buttons
  calendarai: true,   // Calendar Gemini buttons
  webonly: false      // Search: open the plain "Web" results view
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
  sidetools: 'Slides side-rail AI buttons',
  gmailsummary: 'Gmail AI summaries',
  smartreply: 'Gmail suggested replies',
  chatai: 'Chat AI summaries',
  meetai: 'Meet Gemini buttons',
  calendarai: 'Calendar Gemini buttons',
  webonly: 'Web results only'
};

// Everything kept in storage.sync. customRules is { hostname: [selector] },
// pausedSites is { hostname: true }.
var HG_STORED = { ...HG_DEFAULTS, enabled: true, pausedSites: {}, customRules: {} };
