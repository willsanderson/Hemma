<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/header-dark.webp" />
  <img src="docs/images/header-light.webp" alt="Hemma. Make Home Assistant feel like home. A native dashboard for your desktop, tablet and phone." />
</picture>

[![Version](https://img.shields.io/github/v/release/willsanderson/Hemma?style=flat-square&label=version&color=E07A4E&labelColor=2A2420)](https://github.com/willsanderson/Hemma/releases/latest)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-2026.9%2B-E07A4E?style=flat-square&labelColor=2A2420&logo=homeassistant&logoColor=white)](https://www.home-assistant.io)
[![Marketplace](https://img.shields.io/badge/Marketplace-Hemma-E07A4E?style=flat-square&labelColor=2A2420)](https://my.home-assistant.io/redirect/hacs_repository/?owner=willsanderson&repository=Hemma&category=integration)

<a href="https://willsanderson.github.io/Hemma/"><b>Try the demo</b></a>&emsp;<a href="#make-it-yours">Make it yours</a>&emsp;<a href="#install">Install</a>&emsp;<a href="#set-up">Set up</a>&emsp;<a href="#using-it">Using it</a>&emsp;<a href="CHANGELOG.md">Changelog</a>

https://github.com/user-attachments/assets/6dbb8408-a807-4978-9bd4-3b09275ef7c6

</div>

<br/>
Install Hemma and it builds a dashboard from the rooms and devices you already have in Home Assistant. Every room gets its own page, along with climate, lights, people, media, security and energy.

**[Try the demo in your browser](https://willsanderson.github.io/Hemma/)**. It's a made-up home, so tap anything.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.webp" />
    <img src="docs/images/hero-light.webp" alt="The Living Room on an iPad and an iPhone, over a photo of the room." />
  </picture>
</p>

## Home

Home opens with a greeting and badges for what matters right now: the temperature, the lights that are on, who's home, what's playing, the locks and your power use.

**Focus** gives that view the whole screen, over a photo of your room. **Overview** puts every room on one page, in sections. Use one on the desktop and the other on the tablet.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.webp" />
    <img src="docs/images/home-light.webp" alt="Home on a desktop in the evening, in Focus and in Overview, both over a photo of the house." />
  </picture>
</p>

## Glass and Minimal

Two looks for the same home. **Glass** lays frosted tiles over your room photo. **Minimal** is calm and flat, with lighter tiles. Both follow light and dark mode on their own.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/styles-dark.webp" />
    <img src="docs/images/styles-light.webp" alt="The same room in Glass and in Minimal." />
  </picture>
</p>

## Backgrounds

A photo of your room, a color, or one of eight gradients. **Dynamic** shifts with the sun, from a soft dawn to deep blue at night. **Match Artwork** takes on the colors of what's playing.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/gradients-dark.webp" />
    <img src="docs/images/gradients-light.webp" alt="Three iPhones showing the Dynamic background in the morning, at midday and at night." />
  </picture>
</p>

## Popups

Tap a tile and its popup grows out of it, built around the one control you came for. Lights, climate, fans, media with a TV remote, locks, curtains, cameras, plants and more.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/popups-dark.webp" />
    <img src="docs/images/popups-light.webp" alt="Four Hemma popups on iPhone: a lamp's brightness and colors, a TV show on the Apple TV, a thermostat cooling and the bedroom curtains." />
  </picture>
</p>

## Status

Your server, network, energy and batteries share one layout: the numbers, one live chart and a short list.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/status-dark.webp" />
    <img src="docs/images/status-light.webp" alt="Four status popups on iPhone: Unraid, Network, Energy and Batteries." />
  </picture>
</p>

<a id="make-it-yours"></a>
## Make it yours

Rearrange, resize and add tiles right on the dashboard. **Dashboard Settings** opens beside a live preview, so you see every change on desktop, tablet and phone, by day and by night, before you keep it.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/editor-dark.webp" />
    <img src="docs/images/editor-light.webp" alt="Dashboard Settings beside a live preview of Hemma on a laptop." />
  </picture>
</p>

- **Every save keeps a version.** Version History, in the **...** menu of Dashboard Settings, brings back any of your last 30 layouts.
- **Choose what a tap does** for each tile: Normal, Ask First, or View Only for a tablet you hand to a guest.

## Screensavers

For a tablet on the wall or on a stand. A clock, the weather, your calendar, what's playing and what's new, in a bold color, your dashboard's gradient, or the colors of the music.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/screensavers-dark.webp" />
    <img src="docs/images/screensavers-light.webp" alt="Nine Hemma screensavers on iPads." />
  </picture>
</p>

## Standby

Turn your phone on its side and it becomes a bedside clock. Swipe between six screens, or let Now Playing take over when the music starts. At night, **Night Mode** turns everything a soft red.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/standby-dark.webp" />
    <img src="docs/images/standby-light.webp" alt="Six phone screensavers in landscape: Clock and Weather, Clock and Calendar, Analog, Digital, Now Playing and Recently Added." />
  </picture>
</p>

<a id="install"></a>
## Install

[![Open in the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=willsanderson&repository=Hemma&category=integration)

Open the link above, or add `https://github.com/willsanderson/Hemma` as a custom repository under **Settings > Marketplace** (called HACS before Home Assistant 2026.11). Download **Hemma**, then restart Home Assistant. Nothing else is needed: Hemma doesn’t need button-card, card-mod or UI eXtension.

You need **Home Assistant 2026.9** or newer.

### Optional: the Hemma theme

Hemma works with any theme. For the best experience, use the Hemma theme as well, so the rest of Home Assistant matches your dashboard. Hemma keeps it up to date in `themes/hemma/`. To turn it on, make sure your `configuration.yaml` loads themes, restart, then switch on **Use Hemma theme everywhere** in Dashboard Settings:

```yaml
frontend:
  themes: !include_dir_merge_named themes
```

For a glass sidebar and glass details dialogs to match, also install **[UI eXtension](https://github.com/Lint-Free-Technology/uix)**. Both are optional.

<a id="set-up"></a>
## Set up

1. **Add the integration** under **Settings > Devices & services > Add integration > Hemma**.
2. **Open Home** in the sidebar. The first time an admin opens it, Hemma builds your home from your Home Assistant areas: each area becomes a room, with its devices in it.
3. **Make it yours.** Choose **Edit View** to arrange tiles, or **Dashboard Settings** to pick a style, photos and colors with a live preview. Both are in the **...** menu.

Hemma creates its own helpers and registers its resources. Nothing is written to `configuration.yaml`, and updates reach your dashboard on their own.

<a id="using-it"></a>
## Using it

| You | Hemma |
|:--|:--|
| Tap a tile | Opens its popup |
| Tap a badge | Shows that category's tiles from every room |
| Open the sidebar or the tab bar | Moves between rooms, categories and Home |
| Open the bell | Shows your notifications: arrivals, doorbells, open doors, low batteries and updates |
| Tap **...** | Edit View, Dashboard Settings, a screensaver, or back to Home Assistant |
| Leave a tablet idle | Starts a screensaver |

Everyone in your home can use the dashboard. Editing it and changing its settings is for admins.

## Your data

- **Everything stays home.** Hemma runs inside Home Assistant, with no account, no analytics and no telemetry.
- **AI only when you ask.** The plant assessment runs when you tap Check Now, on the AI task you set up in Home Assistant, and stays hidden if you don't have one.
- **Online only for logos and release notes.** Integration logos come from `brands.home-assistant.io`, and opening an update can read its release notes from GitHub. Everything else is served by your own Home Assistant.

<details>
<summary>Everything Hemma does</summary>
<br/>

- **Badges** for climate, lights, people, media, security and energy, plus **status badges** for any device, like a washer with 12 min left.
- **Popups for every tile:** lights, climate, fans and air purifiers, humidifiers, locks, covers, vacuums, media with a TV remote, cameras, energy, network, servers, plants, batteries, updates and Plex.
- **Now Playing** with artwork, controls and a tint of the artwork's color, and a full-screen player. Understands media players, Plex and Tautulli, Discord, Steam and PlayStation.
- **Cameras** on Home and on the Security page, with a full-screen live view and today's motion and doorbell events.
- **System:** repairs, offline devices, low batteries, updates and backups in one tile that stays hidden until something needs attention.
- **A dashboard for each person**, or for a device like a wall tablet, each with its own rooms, tiles and look.
- **Appliances:** time left, program and finished alerts for washers, dryers and dishwashers, even with only a smart plug.
- **Server:** one tile for Unraid, Proxmox, TrueNAS, QNAP, Glances or System Monitor, with live charts, disk temperatures, containers and virtual machines.
- **Energy** with what's in use, today and this month, usage by device, and Day, Week and Month.
- **A plant assistant** that checks a plant's last week of readings against its needs and tells you what to do, using Home Assistant's AI Task when you have one set up.
- **Backgrounds** in your own photos, a color, or eight gradients, with Dynamic to follow the sun and Match Artwork to follow the music.
- **Screensavers** for tablets and a bedside display for iPhone in landscape, each with a red Night Mode for dark rooms.
- **Your language.** Hemma comes in English, Basque, Brazilian Portuguese, French, German, Russian, Simplified and Traditional Chinese, Spanish and Swedish, and follows your Home Assistant language and number formats.

</details>

<details>
<summary>Upgrading from 2.6</summary>
<br/>

Update Hemma in the Marketplace and restart Home Assistant. Nothing changes on screen: Hemma copies your layout into its own file, after saving a backup of both dashboards in `/config/hemma_backups/`.

From your first save in Dashboard Settings, Hemma reads only its own layout. It keeps the old dashboards up to date as a backup, so going back to 2.6.8 shows your latest layout, but changes made directly in them are no longer picked up. Delete them in Settings > Dashboards whenever you like. Dashboards in YAML mode are left as they are.

</details>

<details>
<summary>Upgrading from 2.5</summary>
<br/>

Update Hemma in the Marketplace, restart Home Assistant, and open **Home** in the sidebar. Hemma moves your setup over on its own: rooms, tiles, photos, style and phone layout.

Your old dashboards are kept, renamed **Home (Old)** and **Home Mobile (Old)**, and hidden from the sidebar. Their links, including the iOS app's default dashboard, now open the new one. To look at an old dashboard anyway, add `?old` to its address. Nothing is deleted.

</details>

<details>
<summary>Upgrading from 2.3 or earlier</summary>
<br/>

Update as above. If you copied `packages/hemma_helpers.yaml` for 2.3, Hemma takes those helpers over and you can remove the file and the `packages:` line whenever you like. Keep the `frontend: themes:` line: Home Assistant loads Hemma's theme through it.

Coming from Hemma 2.0 and its YAML dashboards? Open **Dashboard Settings**, choose **Dashboards** and import it from the list. Hemma reads your rooms, entities and badges and builds a new dashboard from them. Your YAML dashboard isn't changed.

</details>

<details>
<summary>Translating Hemma</summary>
<br/>

Hemma's text lives in one file per language in `custom_components/hemma/translations/dashboard/`. Copy `en.json` to your language code (like `es.json`) and change only the text on the right. Keep the name on the left, anything in braces like `{n}`, and any `%` signs. Lines starting with `studio.` are Hemma Studio; the rest is the dashboard. Anything you leave out shows in English.

`python3 tools/i18ncheck.py --missing es` lists what a language still needs. To share a translation or improve an existing one, open a pull request with your file.

</details>

<details>
<summary>Writing your own YAML</summary>
<br/>

Hemma keeps your layout in its own file and builds ordinary Home Assistant dashboards from it, so custom templates and per-card overrides keep working. Make those changes in Dashboard Settings, or run your dashboard in YAML mode: once Hemma's layout is in use, edits made directly in the old Hemma dashboards aren't picked up. See **[docs/ADVANCED.md](docs/ADVANCED.md)** for the folder layout, template variables and the card reference.

</details>

## Credits

- **[Homio](https://github.com/iamtherufus/Homio)** by [@iamtherufus](https://github.com/iamtherufus), the original concept and base implementation.
- **[@SH1FT-W](https://github.com/SH1FT-W)**, for finding and fixing more of Hemma's rough edges than anyone, and for [Casora](https://github.com/SH1FT-W/casora), whose ideas several 2.4 features build on.
- The French translation was contributed in [#101](https://github.com/willsanderson/Hemma/issues/101).
- The Brazilian Portuguese translation was contributed by [@acnazarejr](https://github.com/acnazarejr) in [#136](https://github.com/willsanderson/Hemma/pull/136).
- The Russian translation was contributed by [@makiss92](https://github.com/makiss92) in [#150](https://github.com/willsanderson/Hemma/pull/150).
- The Traditional Chinese translation was contributed by [@zetaho2003](https://github.com/zetaho2003) in [#154](https://github.com/willsanderson/Hemma/pull/154).
- Built and maintained by [@willsanderson](https://github.com/willsanderson).
- Developed with [Claude Code](https://claude.com/claude-code). Every feature is my design. I test on real phones, tablets and desktops, and the release notes say when something still needs testing on real devices. A release ships only after the automated test suite passes.

[GPL-3.0](LICENSE). Versions up to 2.4.1 were released under MIT; see [NOTICE](NOTICE).

#### Enjoying Hemma?

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/V7V31RK6FB)

<sub>Hemma is an independent project and is not affiliated with Home Assistant or Nabu Casa.</sub>
