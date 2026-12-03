# Dual Search: Side-by-Side Split View

[![Available on Microsoft Edge Add-ons](https://img.shields.io/badge/Available%20on-Microsoft%20Edge%20Add--ons-0078D7?style=for-the-badge&logo=microsoftedge&logoColor=white)](https://microsoftedge.microsoft.com/addons/detail/dual-search-b%C3%BAsqueda-en-/fgjjaodpdhoffpbekefadkfpdcdddpfm)

A lightweight Chromium browser extension (Manifest V3) that automatically opens a secondary search engine in native **Split View** alongside your primary search—allowing you to compare results side by side in real time.

## Install

- **Microsoft Edge:** [Get it on Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/dual-search-b%C3%BAsqueda-en-/fgjjaodpdhoffpbekefadkfpdcdddpfm)

## Features

- **Automatic Split View:** Start typing in your address bar as usual; Dual Search detects your primary search and opens your chosen secondary engine right next to it using Chromium's native `splitWithTabId` API.
- **Multi-Engine Support:** Choose any combination of **Bing**, **Google**, **DuckDuckGo**, **Brave Search**, and **Yahoo** as your left (primary) and right (secondary) search engines.
- **Live Query Sync:** Refine or edit your search query in either pane and the companion search engine updates automatically.
- **Smart Tab Cleanup:**
  - *Same-tab navigation:* Automatically closes the unused search pane when you click a result so the destination page expands to full width.
  - *New-tab navigation:* Optionally closes both search panes when a result link opens in a new tab.
- **Quick Toggle & Visual Indicator:** Pause or resume the extension anytime from the toolbar popup (icon turns grayscale when paused).
- **Bilingual (`i18n`):** Full English and Spanish interface support.
- **100% Private:** Runs completely locally with zero analytics, tracking, or external servers.

## Requirements

- A Chromium-based browser supporting the native **Tabs Split View API** (Chromium **155+**).

## Local Installation (Developer Mode)

1. Download or clone this repository.
2. Open your browser's extensions page (`edge://extensions` or `chrome://extensions`).
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the `extension/` folder.

## Privacy Policy

Dual Search does not collect or transmit any user data. Read the full [Privacy Policy](https://deviceargent.github.io/Dual/).

## License

MIT License
