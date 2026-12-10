# Hide Gemini in Google Workspace

A small browser extension that hides Gemini and AI buttons, panels and prompts in Google Docs, Sheets, Slides, Drive, Gmail, Chat, Meet, Calendar and Search.

## Download

[![Download for Chrome](https://img.shields.io/badge/Download-Chrome-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://drive.google.com/uc?export=download&id=1P5lLqSrlp2ag0aRlfFRtnxFlAvfcFy3T)
[![Download for Edge](https://img.shields.io/badge/Download-Edge-0078D7?style=for-the-badge)](https://drive.google.com/uc?export=download&id=1opsBbIentCOPQ4IZZRl9f9Ht1cVi4Zmf)
[![Download for Firefox](https://img.shields.io/badge/Download-Firefox-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://drive.google.com/uc?export=download&id=1FXqEgVVROdSzke3p6HMTKEZVPTj4mdyV)
[![Download for Safari](https://img.shields.io/badge/Download-Safari-006CFF?style=for-the-badge&logo=safari&logoColor=white)](https://drive.google.com/uc?export=download&id=1oifr70MesVXIOrMmWQPPNGB3-g0CZ19X)

The extension is not in any browser's add-on store, so you install it by hand using the steps below.

<img src="docs/popup.png" alt="The toolbar popup, shown with sample data" width="360">

## Features

- **Per-feature toggles** for each thing it hides.
- **Web results only** (optional, off by default): opens Google searches in the plain "Web" view.
- **Toolbar popup** with a master switch, per-site pause and a count of hidden items.
- **Broken-rule warning** when an element that used to be found keeps going missing.
- **Hide an element:** click any other element on a supported page to hide it.

| Where | What it hides |
|---|---|
| Docs, Sheets, Slides | Gemini side panel, "Ask Gemini" button, Docs bottom bar, "Refine" popup button, AI menu entries, "Listen to this tab", Slides AI side buttons |
| Drive | "Ask Gemini" chip and right-click menu entry |
| Gmail | "Help me write", AI summaries, suggested replies |
| Chat | "Ask Gemini", AI summarize buttons |
| Meet | "Ask Gemini", "Take notes with Gemini" |
| Calendar | "Ask Gemini", "Help me schedule" |
| Search | AI Overview, "AI Mode" button and tab |

## Install

Unzip the download first, and keep the unzipped folder somewhere permanent.

### Chrome

1. Open `chrome://extensions`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the unzipped folder.

### Microsoft Edge

1. Open `edge://extensions`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and choose the unzipped folder.

### Firefox (121 or newer)

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Choose `manifest.json` inside the unzipped folder.

Firefox removes temporary add-ons when it closes. A permanent install needs a copy signed by Mozilla, which this project does not offer yet.

### Safari

1. In **Safari → Settings → Advanced**, turn on **Show features for web developers**.
2. In **Settings → Developer**, click **Add Temporary Extension** and choose the unzipped folder.
3. In **Settings → Extensions**, enable it and allow it on the Google sites.

Safari removes temporary extensions after a while and when it quits. A permanent install needs a signed app built with Xcode and an Apple Developer account.

## Browser status

| Browser | Status |
|---|---|
| Chrome | Docs features tried on real pages. New in 1.6.0 (Gmail summaries and replies, Chat, Meet, Calendar, Web results only) not yet tried on real pages |
| Edge | Same package as Chrome, not yet tested |
| Firefox | Not yet tested |
| Safari | Not yet tested |

## Privacy

The only permission requested is `storage`, used to save your settings. The extension makes no network requests and collects no data. If your browser syncs extension settings, your choices and custom hide rules sync with it.

## Limitations

- It only hides things on screen. It does not turn Gemini off or change what Google does with your data.
- Google can rename page elements at any time, which stops a rule from working.
- Some rules match English labels only.
- Chat is covered at chat.google.com, not the Chat panel inside Gmail.
- With "Web results only" on, the "All" tab also opens the Web view.
- Search is covered on google.com, google.ca, google.co.uk and google.com.au.

## Build from source

```bash
python3 build.py
```

This writes one zip per browser to `dist/`.

## Credits

Based on version 1.4.0 of the extension as shared on the [Linus Tech Tips forum](https://linustechtips.com/), published with the original author's permission. Version 1.5.0 adds the toolbar popup, broken-rule warnings, the element picker and per-browser packages.

Some Gmail and Chat selectors come from [Stevo's AI Blocklist](https://github.com/Stevoisiak/Stevos-GenAI-Blocklist) (MIT). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Contributors

- [@AfridexD](https://github.com/AfridexD)

## Disclaimer

This project is not affiliated with or endorsed by Google. Gemini and Google Workspace are trademarks of Google LLC.
