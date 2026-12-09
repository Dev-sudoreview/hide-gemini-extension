// Every CSS hide rule, by site and feature. content.js builds the stylesheet
// from this list and uses the same selectors to count what is being hidden.
var HG_RULES = (function () {
  const panel = ['.appsElementsSidekickRoot', '.docsSidekickSideSheetRoot'];
  const entry = '.appsElementsSidekickEntryPointRoot';
  const askWrappers = [
    'div[jscontroller="EdTKdf"]:has(button[aria-label="Ask Gemini"])',
    'div:has(> div[jscontroller="EdTKdf"] button[aria-label="Ask Gemini"])'
  ];

  return {
    workspace: {
      panel,
      askbutton: [entry],
      bottombar: ['.kixWizBarkickWrapper', '.kixWizBarkickContainer', '.magicBarViewContainer'],
      refine: [
        '.inlineFabBubbleContainerRefineButtonContainer',
        '.inlineFabBubbleContainerShortcutBadgeDivider',
        '.inlineFabBubbleContainer [class*="ShortcutBadge"]'
      ],
      listen: ['#textToSpeechToolbarButton'],
      menus: [
        // Any menu item with an AI "spark" icon
        '.goog-menuitem:has([class*="-spark-"])',
        '[role="button"][aria-label^="Create a slide" i]',
        '[role="button"][data-tooltip^="Create a slide" i]'
      ],
      sidetools: [
        '[aria-label^="Generate an image" i]',
        '[data-tooltip^="Generate an image" i]',
        '[aria-label^="Turn into video" i]',
        '[data-tooltip^="Turn into video" i]'
      ]
    },
    drive: {
      panel,
      askbutton: [entry, ...askWrappers],
      drivechip: [
        '#askGemini',
        '[role="main"] button[aria-label="Ask Gemini"]',
        '[role="main"] [role="button"][aria-label="Ask Gemini"]',
        '[role="main"] [data-tooltip="Ask Gemini"]'
      ],
      drivemenu: [
        '[role="menuitem"][aria-label*="Gemini" i]',
        '[role="menuitem"][data-tooltip*="Gemini" i]'
      ]
    },
    gmail: {
      panel,
      askbutton: [entry, ...askWrappers],
      compose: [
        '[command="sdt"]',
        'div[role="button"][aria-label^="Help me write" i]',
        'div[role="button"][data-tooltip^="Help me write" i]'
      ]
    },
    search: {
      panel,
      askbutton: [entry],
      overview: ['[jsname="ZLxsqf"]', '.MjjYud:has(> [jsname="ZLxsqf"])'],
      aimode: [
        'button[jsname="B6rgad"][jscontroller="jNZDL"]',
        '[role="button"][aria-label="AI Mode" i]',
        'button[aria-label="AI Mode" i]',
        'a[aria-label="AI Mode" i]'
      ]
    }
  };
})();

// Features that should be on the page every time it loads, with the paths
// where that is true. Only these can be reported as "may be broken";
// the others appear only after a click, a selection or for some searches.
var HG_ALWAYS_PRESENT = {
  askbutton: /./,
  bottombar: /^\/document\//,
  listen: /^\/document\//,
  sidetools: /^\/presentation\//,
  drivechip: /^\/drive\//,
  aimode: /^\/search/
};

// A feature that was found before, then missing on this many page loads in a
// row, is reported as possibly broken.
var HG_MISS_LIMIT = 5;

function hgSiteFor(hostname) {
  if (hostname === 'docs.google.com') return 'workspace';
  if (hostname === 'drive.google.com') return 'drive';
  if (hostname === 'mail.google.com') return 'gmail';
  return 'search';
}
