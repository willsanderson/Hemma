# Changelog

## 2.8.6

### New

- **Russian:** the dashboard and its settings are now fully translated. Thanks to @makiss92.
- **Traditional Chinese:** fully translated too, including alerts sent to phones. Thanks to @zetaho2003.

### Fixes

- **Restart required on Home Assistant 2027.1:** after updating something from the Marketplace, Updates still tells you a restart is needed. 2027.1 reports this in a new way.
- **TV remote:** the remote opens again when a TV's player and its remote come from two integrations, such as Google Cast and Android TV Remote. If it still doesn't, put the player and its remote in the same room in Home Assistant. With two TVs of the same model, give the player and its remote matching entity IDs, like `media_player.bedroom_tv` and `remote.bedroom_tv`.
- **Dashboards made in the old Hemma Studio:** they didn't show up anywhere in Dashboard Settings, so a second dashboard looked lost. They're now listed under Dashboards, where you can import them. The original isn't changed.
- **Cameras on Security:** hiding a camera on Home also hid it on Security. Each camera now has its own Show on Security switch. Cameras you already hid stay hidden on both until you turn it on.
- **Outdated camera pictures on Home:** if you picked another camera under Preview picture, Home ignored it and kept showing the camera's own picture, such as the last recording. It now shows the one you picked. How often pictures refresh now applies to the camera pop-ups on Home too.
- **Home Assistant menu:** in the Glass style, the menu was see-through when opened from the dashboard, so its text ran into the rooms behind it. It now has a solid background.
- **Include in Favorites:** the switch showed off after a reload while the tile was still in Favorites. Thanks to @AdamT77, and to @DDespo for finding the cause.
- **Saving twice in a row:** a quick second save could say the dashboard was changed on another device.

## 2.8.5

### Fixes

- **Missing light tiles when setting up rooms:** a wall switch or ceiling fan with both a fan and a light only got a tile for the fan. The light now gets one too, and so does each light on a two-way dimmer, and any light that isn't part of the room's light group. This applies when rooms are filled in, so existing dashboards stay as they are. To add a light to one, open the room in Dashboard Settings and add a tile.

## 2.8.4

### New

- **Rooms by floor:** if you use floors in Home Assistant, the sidebar can group your rooms under them, lowest level first. Turn on Group Rooms by Floor in Dashboard Settings, under Layout. Each floor folds away on its own. Suggested by @dbrussig.
- **Import and export in Dashboard Settings:** Dashboards now has Import from File, and each dashboard has Export Dashboard. If you have an older YAML dashboard, it's listed there to import too. Importing adds a dashboard next to the ones you have and no longer needs button-card.
- **Pictures on script tiles:** a script, button or scene with an `entity_picture` shows it on its tile, such as a radio station's logo.

### Changes

- **The old Hemma Studio page is gone from the sidebar.** Everything is in Dashboard Settings on Home, and the old address takes you there. If you still use an older dashboard with button-card, its Edit button opens the old editor as before.
- **After installing,** the link opens Home and sets it up right away. It used to open the old editor.

### Fixes

- **Room icons in the sidebar:** rooms showed a house until the settings had loaded, and always did for people who aren't administrators. A room without an icon of its own now uses its area's icon from Home Assistant.

## 2.8.3

### Fixes

- **"Configuration error" after installing:** opening Hemma Studio before Home made a dashboard that needed button-card, so without it you only saw a red error. Studio now sets up Home itself. If you already have the broken dashboard, opening it takes you to Home.
- **Uninstalling cleans up:** deleting the integration now also removes its dashboards, helpers and resources. The dashboards are backed up in `/config/hemma_backups/` first, and your layout is kept in case you install it again. If you still use an older dashboard with button-card, that dashboard stays.
- **Smoke and leak alerts after a restart:** if Home Assistant restarted within a minute of an alarm clearing, the next alarm from that sensor could stay silent. Thanks to @chr-braun.
- **PNG and WebP room photos** now show up, and blurred backgrounds from phone photos are no longer sideways. Thanks to @chr-braun.
- **Many rooms in the room bar:** the bar's background stays in place while you scroll through the rooms, and the room you're in scrolls into view. On tablets it no longer runs into the weather or the buttons in the top right corner.
- **Tablet and phone preview:** the preview in Dashboard Settings kept loading forever when Home had no tiles.
- **Song position:** holding the position line still for a few seconds no longer makes it jump away from your finger.
- **Large homes:** saving failed at around 45 rooms and setup failed at around 60. Both now work with up to about 65 rooms.
- **Rooms named only with an emoji:** two of them stopped the phone's room filters from being set up.

## 2.8.2

### Fixes

- **Dragging along the room bar:** on desktops and tablets, a second, larger room bar appeared in the top left corner. The selection now slides along the bar and follows your finger or the pointer, as it does on phones. Let go to open that room.

## 2.8.1

### New

- **Try it in your browser:** the [demo](https://willsanderson.github.io/Hemma/) is a made-up home you can tap through, settings included, with nothing to install.
- **Light effects:** lights with effects, such as LIFX, Hue, Govee and WLED, have an Effect menu in their popup. Long lists open as a page you can search. A group shows the effects of all its lights.

### Changes

- **Toggle buttons are off by default:** lock and thermostat tiles no longer show one, since tapping the icon or opening the popup does the same thing. To bring it back, turn on Toggle Button in the tile's settings.

### Fixes

- **New motion sensors show up:** when a room's old motion or occupancy sensor was removed or replaced, the room kept looking for it. A new sensor in the room now takes over, and a badge set to Automatic no longer uses an earlier pick on phones, in the sidebar or in room titles. On dashboards that use the classic sidebar, save once in Dashboard Settings to update it.
- **Opening Dashboards in settings:** the page slides in smoothly instead of jumping up partway, and its text no longer starts out inside a gray box.
- **Popups that opened empty:** if a popup's tile went away while it was open, every popup after it stayed invisible until you reloaded the page.
- **Dragging large tiles:** when you rearrange a dashboard, a large tile keeps its look while you drag it. It used to switch to the small tile's layout.
- **People without a photo:** their tile and popup show a person icon. On some dashboards the circle was empty.
- **Favorites count:** Home in Dashboard Settings now counts only the favorites that Home shows, not the hidden ones too.

## 2.8

### New

- **A dashboard for each person** ([#117](https://github.com/willsanderson/Hemma/issues/117)): give someone their own rooms, tiles and look. Under Dashboard Settings › Dashboards, add a dashboard, start from a copy of yours or from your rooms in Home Assistant, and choose who it opens for. They see it as soon as they sign in. People with the same name show their username, so you can tell them apart. Your current dashboard stays as it is, as the Default Dashboard.
- **A dashboard for a device:** a wall tablet or a shared phone can always open the same dashboard, whoever is signed in. Switch between dashboards from the … menu.
- **System tile:** one place for everything about your home that needs a look. It shows repairs, devices that have gone offline, low batteries and updates, and its popup adds your Home Assistant version, the last backup and how busy the server is. It stays off the dashboard until something needs attention. The Updates tile is still there if you prefer it.
- **Washers, dryers and dishwashers:** a new Appliance tile shows the time left with a ring that fills as the cycle runs, and says when it's finished or needs attention. Its popup has the program, the current step, the door, energy use and your recent cycles, with Pause and Start when the appliance allows it. Start asks first. It works with Home Connect, SmartThings, LG ThinQ, Miele and Whirlpool, with your own sensors, or with just a smart plug that measures power. Finished stays on the tile until the door opens or you choose Mark as Emptied, and the notification center tells you too. This is new and there are many models, so please open an issue if yours reads wrong.
- **More behind the System popup:** tap Last Backup for your backup schedule, recent backups, what's in each one, and a Back Up Now button. Tap Version for what's installed, what's new in it, details about the server, and a Restart button. Processor and Memory show a live graph and the apps using the most, and Storage shows what's taking up space. These pages are for administrators, and both buttons ask first.
- **One design for the detail popups:** System, Network, Energy, Server, Plant, Batteries and Software Updates now share the same layout on phones, tablets and desktops. The main numbers sit in their own tiles at the top, followed by a graph and a short list, and every page keeps the same height. Tap a Server tile for its graph, load and free space. The plant popup has a smaller photo, with the assessment right beside it. On phones the popup stays in place and its pages slide inside it. Row icons are now solid circles that stay readable on any background, and an arrow means the row opens another page of the popup.
- **System settings:** choose what the tile watches, how long a device has to be offline before it counts, and which devices to ignore. You can also show System as a badge on Home.
- **Tamper alerts:** when a lock, doorbell or sensor reports tampering, it shows in the notification center. Phones chosen under Dashboard Settings › Notifications › Alarm on Phones get a normal notification. You can turn it off there too.
- **Calendar changes show right away:** new, moved and deleted events appear on the Calendar tile, in the popup and on screensavers as soon as Home Assistant has them. Before, it could take five minutes.
- **Do Not Disturb for the screensaver:** under Dashboard Settings › Screensaver, add TVs, switches or helpers, such as a movie night switch. While one of them is on, motion won't wake the screen. It replaces "Don't wake during", takes more than one device and keeps the one you had. Show Now Playing is now a switch.
- **Zoom in on a camera:** in the full-screen view, pinch, scroll or double-tap to look closer, and drag to look around. Double-tap again for the whole picture. On a keyboard, + and - zoom and 0 resets.
- **Shuffle and repeat:** speakers that support them have both next to the play controls. Repeat switches between all songs, one song and off.
- **Move music to another speaker:** open the speaker list and tap Move, and the music carries on there. This works with Sonos and Music Assistant speakers.
- **A fourth button on tiles with buttons:** the Entity with Buttons tile now takes up to four, and a button can open a dropdown helper. In the tile's settings, each button has its own group.
- **Brazilian Portuguese:** the dashboard and its settings are now fully in Portuguese when that's your Home Assistant language. Thanks to [@acnazarejr](https://github.com/acnazarejr) ([#136](https://github.com/willsanderson/Hemma/pull/136)).
- **Spanish and Basque are complete:** every dashboard and settings text is now translated. Thanks to [@jokinzengotita](https://github.com/jokinzengotita) ([#138](https://github.com/willsanderson/Hemma/pull/138), [#139](https://github.com/willsanderson/Hemma/pull/139)).
- **German, French and Swedish are complete too:** the TV details, timers, sensor history and the newest settings are now translated.
- **What's new after an update:** the first time you open the dashboard on 2.8, a short introduction says hello and shows the main new features. Each person sees it once.
- **More icons** ([#140](https://github.com/willsanderson/Hemma/issues/140)): rooms can use a shower, bathtub, toilet, teddy bear, stroller, bookshelf, dumbbell, hanger, cabinet, stairs, tree or swimmer. Tiles also get light switches and five types of outlet. Rooms named in English, German, Spanish, Basque, French, Portuguese, Swedish or Chinese pick a matching icon by themselves.
- **Shorter device names:** under Dashboard Settings › General, set Device Names to Short Name to leave the device out, so "Entry Switch Front Door Light" shows as "Front Door Light" on tiles and in light, lock and cover popups. Names you typed yourself stay as they are. Also by [@acnazarejr](https://github.com/acnazarejr) ([#137](https://github.com/willsanderson/Hemma/pull/137)).
- **Clearer names in Dashboard Settings:** settings pages, tile settings and menus have shorter names written in one style, such as Return to Home, Auto-Cycle and Open at Start. Your choices stay as they were. Under Notifications, Include Me now sits right below People.

Restart Home Assistant once after updating to turn on dashboards for each person, tamper alerts on phones and the release notes of your current version.

### Fixes

- **Release notes on Home Assistant 2026.12:** many updates showed "[object Object]" in place of their release notes. They now show the full notes, along with any warning Home Assistant adds to an update.
- **Complete notes instead of a cut-off summary:** when an integration only supplies a short summary and links to GitHub, the full notes are read from there. Restart Home Assistant once after updating to turn this on.
- **Easier to read:** links to contributors and pull requests are left out, and an update that only calls itself "Server" or "Firmware" shows its full name.
- **Repairs open inside the dashboard:** tapping a repair in the Updates popup or the notification center shows what's wrong and the button to fix it, such as Restart, which asks before it restarts. Before, it took you to Home Assistant's settings.
- **Renamed rooms and tiles show everywhere** ([#117](https://github.com/willsanderson/Hemma/issues/117)): after renaming a room, phones kept the old name, new tile names could go missing there, and the room could lose its Climate and Lights groups on desktop. A home that already has this corrects itself the next time you save Dashboard Settings.
- **New rooms and room order reach the phone:** a room you add now gets its own section on Home, and moving a room moves its section too.
- **Days follow your home's time zone:** energy charts start the day at midnight at home, even on a phone or tablet set to another time zone. Sensor history, camera activity and "Yesterday" follow the time zone in your Home Assistant profile.
- **One light on:** in Portuguese, Spanish and French, a single light now reads correctly, such as "1 acesa" instead of "1 acesas".
- **Alarm history in Spanish and Basque:** alerts sent to phones are now in those languages too.
- **Tile settings preview:** the preview could show an empty circle the first time an icon was used. A tile that only shows when needed now previews with its real status while it's hidden, and it stays visible while you edit so you can reach it.
- **Dashboard Settings loading:** the placeholder now lines up with the list that replaces it.
- **People popup:** tapping someone's tile, or a notification that they arrived or left, opens their own popup with where they are, a map and their phone's battery. It had been opening Home Assistant's plain dialog. Single Camera and Doorbell tiles had the same problem. Someone at home without a photo also has a visible icon on their tile again. Tiles now have the same blue circle behind the photo as the popup.
- **Artwork opens smoothly from its tile:** on a TV, console or speaker that's playing, the picture now grows from the tile's round icon into the popup and back again. An empty shadow no longer stays behind, and the picture no longer jumps between shapes.
- **Rows that only show information:** they no longer react to the mouse in the Updates and System popups.
- **Clearing a device in settings:** once a sensor or other device was picked, there was no way to take it out again. Every optional device list now has None at the top.
- **Screensaver settings:** picking a motion sensor shows the rest of its settings right away instead of after a refresh, the list only offers motion, occupancy and presence sensors, and the preview has even space around it.
- **Network speeds in any unit:** a router that reports in kB/s, MB/s or bit/s now shows the right speed on the Network tile, in its popup and in the graph. If you changed the tile's limits to make up for this, set them in Mbit/s.
- **Motion is not a ring:** on a camera named "Doorbell", its motion and person sensors no longer say that someone rang, or show up as rings in the camera's activity.
- **One low battery level:** Low Battery Level under Notifications now also applies to the Batteries and System tiles, which always used 20%.
- **Notifications that open the right popup:** tapping a low battery alert opens Batteries, and tapping something recently added opens Recently Added, even when those tiles aren't on your dashboard.
- **One look for every settings page:** a tile's settings now match the rest of Dashboard Settings. Switches are the same size everywhere, and rows, headings and margins line up from page to page.
- **Going back in the media library:** Back now returns to the folder you were in, even while the next one is still loading, and keeps your filter and your place in the list.
- **Thermostats that start at 0°:** a thermostat whose lowest temperature is 0 can now be set over its whole range. One that doesn't report its limits gets sensible ones in Celsius too.
- **One speaker, one row:** a speaker that is in Home Assistant directly and again through Music Assistant shows once in Now Playing and in the media badge.
- **Home Assistant icon:** it sat a little low in its circle. It's now centered.
- **Speaker list in full screen:** on tablets and desktops it opens beside its button instead of stretching across the whole screen.
- **Number settings:** long names, such as "Carbon Dioxide Limit (ppm)", are no longer cut off.
- **Updates popup spacing:** on tablets and desktops, the Repairs heading no longer touches the updates above it.
- **The right font on phones:** with Home Assistant's default theme, the phone dashboard used Roboto while its popups and the tablet used the device's own font. They now match. A theme that sets its own font still applies.
- **Popups close smoothly:** in Focus on tablets and desktops, the dimmed background now fades all the way out with the popup instead of cutting off partway.
- **Many rooms on a tablet:** in Focus, a long room bar no longer covers the date and the temperature. Swipe it to reach the rest.

## 2.7.6

### New

- **What's in an update, before you install it:** tap an update in the Updates popup to read its release notes. For Home Assistant Core, the changes to integrations you use come first, and every version between yours and the new one is included. Restart Home Assistant once after updating to turn this on.
- **Calendar tile countdown:** within two hours of an event, the tile shows the event with "In 40 min", then "25 min left" once it has started.
- **Screensaver while someone is in the room:** with a motion or presence sensor under Dashboard Settings › Screensaver › Room Sensor, choose Show Screensaver to keep it up while someone is there and turn the screen dark once the room has been empty for a while. A touch still opens the dashboard.
- **Don't wake during:** pick a TV, a switch or a helper, and the room sensor leaves the screen alone while it's on, for example during a film.

### Fixes

- **Security keeps your cameras:** tapping the Security badge showed only locks and sensors and dropped the Cameras row. It now stays, on every layout and on phones. Opened from a room, it shows that room's cameras.
- **Cameras in rooms:** a room's camera row has its Cameras header, and cameras are the same size on Home, in rooms and on Security. In the Focus layout, a room's cameras now show at the start of its tile row.
- **Several Discord and Steam accounts:** when more than one person was playing, only the first Discord and Steam pair was merged and the rest showed twice in Now Playing. Every account playing the same game is now paired.
- **Clock format:** the time in the header, on the screensavers and in popups follows each user's 12 or 24 hour setting in Home Assistant.
- **Screensaver calendars and clocks:** events have the same colors as in the Calendar popup, and the time follows the Home Assistant time zone when your profile is set to use the server's.
- **Room names in Chinese, Russian and other scripts:** two rooms sharing a digit or a Latin word, such as 卧室1 and 书房1, could show each other's motion and occupancy, and a status badge could not be saved for a room without Latin letters. Badges for those rooms need one Home Assistant restart after updating.
- **New network tiles:** adding a Network tile picks the internet connection's speed over a single Wi-Fi band's, and fills in the upload sensor.
- **Popup tiles show their full text:** in the server, network and energy popups, a line such as "746 MB free" was cut short. The text now gets slightly smaller to fit first.

### Changes

- **Every settings page follows one layout:** Calendars, Scenes, Weather, Climate, Lights, People, Motion, Occupancy and the other badge pages now have the page's own options first, then each list in its own titled box, with notes underneath.
- **Energy popup:** it fills its height and is laid out like the network popup, with usage now and today at the top, a graph of the same size, then this month's total and the devices using the most power.

## 2.7.5

### Fixes

- **Rooms show only their own cameras** ([#134](https://github.com/willsanderson/Hemma/issues/134)): with the Cameras section on Home, a room's camera row showed every camera instead of the ones in that room. Thanks to @Tyraenor for the report and @yuga-hashimoto for the fix ([#135](https://github.com/willsanderson/Hemma/pull/135)).
- **Simplified Chinese is complete** ([#133](https://github.com/willsanderson/Hemma/pull/133)): every dashboard, settings and integration string is now translated, with wording that follows Home Assistant's own Chinese terms. Thanks to @fgprodigal.

## 2.7.4

### Fixes

- **No resize button in the tile preview:** with the dashboard in edit mode, the preview at the top of a tile's settings copied the tile's resize handle.
- **Add Cover, Add Lock and Add Sensor** are full rows under Device in a tile's settings, instead of a small + under the name.

### Changes

- **Room settings start with the room itself:** the room's icon and name share one card at the top. Tap the icon to choose another, tap the name to rename it, and clear it with the button on the right. Tiles and Badges come next, with Now Playing below them; on Home, Favorites comes first.
- **Clearer settings:** switches carry a short note underneath saying what they do; Show Streams From, Show Games From and a tile's Show are lists you tick instead of dropdowns; and with Selected Accounts or People, each one gets its own switch.

## 2.7.3

### Fixes

- **Lamp icons stay white when on** ([#131](https://github.com/willsanderson/Hemma/issues/131)): on the classic dashboards, a lit tile using the lamp, pendant, fan, light strip or console icons showed the glyph black inside its colored circle. Thanks to @d1nc174 for tracing it to the icon files.
- **Room name row on desktop and iPad:** the new Name row in a room's settings showed its name on a second line; it sits beside the label again.
- **Numbers only when there's more than one:** a badge with a single thermostat or temperature sensor shows "Thermostat" or "Temperature sensor", not "Temperature sensor 2" left over after removing the first. Add a second and they read 1 and 2.

## 2.7.2

### New

- **Style per device** ([#126](https://github.com/willsanderson/Hemma/issues/126)): under Dashboard Settings › Appearance, This Device can use Glass or Minimal whatever the dashboard's style is, for example Minimal on a slower wall tablet. The choice stays on that device. For a kiosk app with one start URL, add `?hemma_style=minimal` (or `glass`, or `default` to follow the dashboard again) to the address once.
- **TV details for LG TVs running Glasshouse:** when Glasshouse publishes the TV over MQTT, the TV popup gets an info button in its bottom-left corner. It opens picture, signal, sound and panel health, with pickers, sliders and switches for the TV's settings.

- **Cameras in one place, and in their rooms:** Dashboard Settings › Cameras now lists every camera automatically, each with its own page: Show on Home, Show in its room, and its preview picture. Rooms show their cameras at the top as live cards, from each camera's area, and a room's Tiles list shows them as "From Cameras", one tap from their settings. The Security badge no longer keeps its own camera list, and the Cameras tile Studio used to add on phones is gone. Press and hold a camera card for Camera Settings. A doorbell's banner and sensor live on its camera's page, and a camera without an area can be given a room there. Cameras are no longer added by hand as tiles; existing Cameras tiles keep working. Your current camera choices carry over.
- **Tile settings, redone:** each tile's settings open with a preview of the tile exactly as the dashboard draws it, then Device, Name and When Tapped, the tile's own options, and Visibility. A room's Tiles list groups its tiles, with Add Tile… at the end and Edit in the navigation bar for reordering. Add Tile slides up on phones and in from the right on desktop and iPad.
- **Badges settings read like the tiles:** Edit sits in the navigation bar, each badge's settings come in titled groups, and its rules use plain wording: Shows as On When, Any Is On, All Are On. Unset fields read None.
- **Room settings on the phone:** the room's name is a row you tap to edit, in place of a one-field Appearance page. Room Icon opens a picker of room icons only (Garage and Laundry are new), easy to read in light mode. A section that's switched off, like Now Playing, dims everything under it.
- **Network popup reads AsusRouter 1.0:** with the AsusRouter integration, the popup finds its own speeds for wired, 5 GHz and 2.4 GHz, counts connected Devices by router and mesh node (with each node's backhaul, and a node that drops off called out on the main page), and offers Restart All Nodes and Restart Router under System Settings, plus Reconnect for nodes linked over Wi-Fi. Buttons that no longer exist are hidden.
- **Now Playing sources find themselves:** Plex (with Tautulli's Active Streams sensors), PlayStation, Discord and Steam each have a Show Streams or Show Games switch that's on by default and shows every account or stream the integration reports, with nothing to pick. Show Streams From and Show Games From choose whose activity appears: Everyone, or selected people and accounts, with their avatars where the integration has them. The old one-account fields stay for setups without those integrations.

### Fixes

- **Performance mode works in the app again:** since 2.7 it only reached the classic dashboards. With it on (Dashboard Settings › General, or `?hemma_perf=on` once on a device), Glass keeps all of its glass. With a Gradient or Color background, tiles, chips and badges drop the blur that has nothing to soften there; with a photo nothing changes. For a slower tablet, Minimal on that device is the lighter choice.
- **Only Assist gives tap feedback** in the top pill: the bell no longer does.
- **Tile icons no longer shrink after loading:** each glyph's optical size is remembered on the device, so it draws at its final size from the first frame.
- **Doorbell banner is live:** it plays the camera's live stream within a few seconds, showing fresh pictures from the camera until then, and says Live only once video is playing. Swipe it up to dismiss it, as on iOS. Tap it and its picture grows into the full camera view, which picks up from that frame while its own stream connects. Home Assistant's camera player could not connect from the dashboard, so it never drew a frame before.
- **Spinning fan keeps its hub still:** the fan glyph was a fraction of a pixel off-center, so its center circle wobbled as it turned.
- **Gradient keeps its shape with Match Artwork:** artwork colors now take the palette's light and dark areas instead of flattening into a single tint, on the dashboards and the screensaver.
- **Popup scroll header reaches the top of the screen:** on the phone, the small title band of a scrolling popup now covers the status bar as one veil, like the dashboard's header, and the title no longer jumps when you start to scroll.
- **Long second pages stay inside their popup:** on the phone, a server's Docker list (and any long second page) ran past the bottom of its panel.
- **Popup corner buttons fade in once:** the buttons in a popup's bottom corners faded in, dropped out and faded in again as it opened.
- **Touch menus open and close quickly:** the glass menu swells in from a blob in about 150ms and the field is back within about 180ms of closing, about twice as fast as before.
- **Balanced top pill on phones:** the space at its ends now matches the space between its buttons.
- **Calendar popup grows out of its tile** and shrinks back into it, like the other tiles; its header no longer shifts once the day's events load.
- **Slider icons keep their shade as a popup opens:** on a low volume, the speaker glyph flew in dark and turned light when it landed.
- **Media tiles open their popup on phones too:** a playing tile with artwork opened the full-screen player; it now grows into the media popup like every other tile. Now Playing still opens the full-screen player.
- **Removed cameras stop counting as offline:** a camera taken out of its integration (Home Assistant keeps a placeholder for it) no longer shows as "1 Offline" or in the camera views.
- **Home Assistant's own dialogs keep their layout** ([#132](https://github.com/willsanderson/Hemma/issues/132)): after visiting a dashboard, Hemma's dialog styling also reached Home Assistant's settings pages, which pushed the Restart button of the Repairs dialog off the bottom of an iPhone. It now applies only on Hemma's own pages, and never pushes a phone dialog down. Thanks to @d1nc174.
- **Tiles keep their names while Home Assistant starts:** a tile whose device hasn't loaded yet shows the name it had last time instead of its entity ID.
- **Update notifications open the Updates popup** instead of the update's own Home Assistant dialog.
- **Plant AI field is now AI Task,** Home Assistant's own name for it.
- **Edge swipe only goes back:** on phones, swiping in from the left edge returns from a page you pushed into, like a light's member list. It no longer closes a popup's main page, which also left a copy of the popup on screen for a moment.
- **Calendar tile is blue,** with a lighter blue glyph when nothing is coming up so it reads on Glass.
- **Hidden scenes stay hidden on Home** ([#130](https://github.com/willsanderson/Hemma/issues/130)): scenes hidden under Scene Order still showed in Home's scene row. Thanks to @florentsuc for tracking down the cause.
- **Climate in Simplified Chinese** ([#128](https://github.com/willsanderson/Hemma/pull/128)): now 温控, Home Assistant's own term, instead of 空调 (air conditioner). Thanks to @cuijinlin.

## 2.7

### New

- **Hemma keeps its own layout:** your rooms, tiles, Favorites and dashboard settings now live in Hemma's own file (`/config/.storage/hemma.layout`) instead of two hidden Lovelace dashboards, and desktop, tablet and phone all read the same layout. Every tile gets a lasting ID, so editing, Favorites and history always work on the exact tile.
- **Moving over happens on its own:** after updating, Hemma copies your current dashboards into its layout the first time Home Assistant starts, but only when the copy matches them exactly, and it saves a backup of both dashboards in `/config/hemma_backups/` first. Nothing changes on screen. From your first save in Dashboard Settings, Hemma's layout is the one in use. If a setup ever can't be stored exactly, Hemma simply keeps using your dashboards and saving works as before.
- **Safer saving and Version History:** every save keeps the version it replaced, and Version History in the Dashboard Settings ⋯ menu brings back any of the last 30 (the layout you had stays in the list, so you can switch back). A save from one device can no longer silently overwrite a change made on another. Renaming an entity in Home Assistant and Hemma's own template updates now reach your layout too.
- **The old dashboards can go:** once you've saved in Dashboard Settings, Hemma no longer reads the two old Hemma dashboards. It keeps them up to date as a backup, so going back to 2.6.8 shows your latest layout, but changes made directly in them are no longer picked up. Delete them in Settings › Dashboards whenever you like. Dashboards in YAML mode keep working as before.

- **Calendar tile:** add Calendar from Add Tile to see today's date and your next event at a glance. Its popup shows the month with a dot in each calendar's color, the chosen day's events, each event's details, and an Add button that creates events in calendars that allow it. Pick which calendars count under Dashboard Settings › Calendars, which the screensavers now follow too, along with a default calendar for new events and the first day of the week.
- **Assist starts listening:** the Assist button starts listening as soon as it opens, so you can tap and talk. Without a speech-to-text engine it opens for typing as before. Its icon shows which one you get: a microphone when tapping will listen, the speech bubble when Assist opens for typing.

### Fixes

- **Show Assist works on phone and tablet:** the Assist button only appeared on desktop. It now sits next to the bell on every device, and on iPad in Focus the weather moves over to make room.
- **Firefox: Dashboard Settings pages** ([#124](https://github.com/willsanderson/Hemma/issues/124), [#125](https://github.com/willsanderson/Hemma/issues/125)): Add Tile and Version History no longer show on top of the page they came from, and each page's title bar, with its back and + buttons, shows again. Thanks @Tyraenor.
- **Popups close when you leave the dashboard:** opening Device Info (or another Home Assistant page) from a device's details while a popup was open left the popup on top of that page. It now closes.
- **Repairs open in front:** tapping a repair in the Updates popup opened Home Assistant's Repairs page behind the popup. The popup now closes first.
- **Dialogs in Home Assistant's settings:** with the Hemma theme, a dialog's button bar could turn near-black in light mode (like when deleting a backup). Dialogs now use one color throughout, white in light mode and dark gray in dark mode.
- **Rounded cards in Home Assistant's settings:** with the Hemma theme, a row's hover highlight (like in Repairs) spilled past the card's rounded corners. It now stays inside.
- **Room slide like Apple Home:** on desktop and iPad, opening a room slides it in from the right, with its own photo, over Home, which drifts back underneath; going back reverses it. The back button, tiles and badges move with the page and keep their frosted glass, the sidebar stays put, and the motion is smooth instead of stuttering. The timing matches Apple Home.
- **Lighter Glass photo by day:** the dim layer over the Glass background photo is lighter during the day.
- **Accent color with photo backgrounds:** with a background photo, "Match Background" uses the default orange, and Dashboard Settings now shows it that way. With Accent Follows Artwork, an old album's color no longer lingers after a reload when nothing is playing.
- **Badges set themselves up:** every badge now works like Apple Home out of the box. Climate, Lights, Media, Security and Energy fill in from the room's tiles, temperature and humidity come from the sensors in the room's Home Assistant area, and People shows everyone in your home, so adding tiles is all a room needs. Each badge's page in Dashboard Settings has a Source of Automatic or Custom: Automatic lists what the badge is using, Custom lets you pick the entities yourself, and switching between them never loses your picks. The Badges list shows which way each badge is set. Automatic skips sensors that aren't about the room, like a TV's chip, a plant sensor or a server's disks, and counts each person and each door once. Badges you've already set up keep your choices.
- **One copy of every badge setting:** Home's badges now read Home's own settings on every device, instead of a separate copy kept for the phone, so phone, tablet and desktop can't disagree.
- **Separate climate badges is gone:** the option that split the Climate badge into Temperature, Humidity and Air Quality badges has been retired. Every room already shows those readings under its name.
- **Alerts look like iOS:** the editor's alerts are nearly opaque, with left-aligned text and red text for Discard, Delete and Remove, so they stay readable over any background.
- **Motion and Occupancy are badges of their own:** the old Room Activity setting picked one sensor for both badges, and which one it became depended on the device. Now Motion (your cameras' and doorbells' motion) and Occupancy (the room's motion, occupancy and presence sensors) each have a show switch and Automatic or Custom in Dashboard Settings. The dot beside a room in the sidebar follows Occupancy. An existing pick moves to the right badge on its own.
- **Large tiles like Apple Home:** the resize button now makes a tile large on iPad and desktop too, and large tiles keep the icon where a small tile has it, with the name and state below it.
- **Batteries stay useful when one goes offline:** the tile shows how many batteries are offline instead of going offline itself, and its popup lists them by device.
- **Sensor popups:** Motion and Occupancy open Hemma's own popup, titled after the badge, with the same time as the badge. The history list has more room and scrolls inside its card, the 24 Hours and 7 Days switch slides like the rest of Hemma, and the time labels never run into Now.
- **Automatic climate uses hub sensors:** temperature and humidity sensors on a hub, like a SwitchBot hub, now count for a room's Climate badge, so a room doesn't need a tile for them.
- **Occupancy prefers occupancy sensors:** with both kinds in a room, Automatic uses occupancy and presence sensors over plain motion sensors, so a duplicate copy of a device can't keep it showing Detected.
- **Vacuum badge:** it appears with the rest of the room instead of a moment later, its icon is full size, and each room has a switch to hide it.
- **Add Tile is grouped:** tiles sit under Devices, Home, Media, Groups and Other.
- **Entity pickers open on the current entity,** with its name and ID, even in long lists, and tapping a field clears it for typing.
- **Icons and edges in Safari:** icons in Dashboard Settings no longer lose their right edge, grouped notifications keep a clean shadow, and the hold menu on a tile opens at its full height.
- **Dashboard loads in place:** tiles no longer move around a moment after the dashboard opens.
- **Assist icon:** the button shows a microphone when Assist will listen and the chat bubble when it opens for typing, and it's right from the first frame.
- **Tiles show their device's name:** a tile without a name of its own now shows its device's name in Dashboard Settings, grayed in the Name field until you type your own, instead of "(unnamed)". Icons are listed by name too, like "PlayStation".
- **Lights set themselves up from your tiles:** a room's Lights badge, the light summary under its name and Home's Lights badge now come from the light tiles you add to the room, so there's no separate Light group to set. A light group tile has a new Show Each Light switch: on, the room page and the Lights page show each of its lights (Home and Focus keep it as one tile); off, it stays one tile everywhere. Hemma turns it on for the group it picks when it builds a room, and rooms set up before keep working as they are. An Energy badge with no power sensor set uses the room's Energy tile.
- **Light groups you add stay one tile** ([#122](https://github.com/willsanderson/Hemma/issues/122)): only a room's own light group (its Light group setting) is shown as one tile per light. Any other light group you add to a room now shows as a single tile, like in Home Assistant.
- **Editing the right tile when two share a device:** with a lock (or any device) used both in a group tile in Favorites and in its own tile in a room, Edit Tile and More Options on the room tile could open the Favorites tile instead, and its Include in Favorites switch showed on when it wasn't. Renaming a tile in More Options also jumped to the Favorites tile list. Each tile now opens, stays open and edits only itself.
- **Media tile icons work like Apple Home:** tapping the icon of a TV, soundbar or console turns it on or off again, while an Apple TV or HomePod icon opens its player. Speakers without power control still open the player. 2.6.8 had made every media icon open the player.
- **Room stays selected on its badge pages:** tapping a room's Lights (or any) badge on iPad and desktop showed that room's tiles but highlighted Home in the top bar. The room now stays highlighted.
- **Media library on every player:** the library button sat in the controls row, where TVs and Apple TVs show the remote, so it disappeared while video played. On desktop and tablet it is now a round button at the end of the title, like Apple Music; in the iPhone full-screen player it is a Library button next to Remote and Apps.
- **Glass menu readable over light tiles:** the top-right menu gets a soft dim while it is open, fading in as it opens and out as it closes, so its text stays readable over bright tiles while the closed button looks the same. The room title in the top bar now stays behind the menu.
- **Card templates up to date:** the media tile template change described in 2.6.7 now ships to the classic dashboards too.
- **Welcome home only when you arrive:** after Home Assistant restarted, the greeting said "Welcome home" for ten minutes even if you had been home for hours. It now shows only for a real arrival.
- **Settings messages always show:** on iPad and desktop, questions from Dashboard Settings (like "Dashboard Changed Elsewhere") opened outside the settings panel and couldn't be seen; on iPhone, they and save errors never appeared, so a save could wait on a hidden question. They now show in the panel on iPad and desktop, and as Hemma's own dialog and message on iPhone, and a failed save now shows a "Couldn't Save" alert in plain words instead of a line of red text.
- **Entity picker is readable in light mode:** entity IDs like light.living_room, the icons and Cancel in the entity list were dark on the dark sheet. They are now light and easy to read.
- **Home Assistant's own pages readable in dark mode:** with the Hemma theme, help text under dropdowns and options (like an add-on's Configuration page) was dark gray on black, and a discovered device's name was white on pale green. Both now use proper dark colors.
- **Spanish and Basque are complete** ([#123](https://github.com/willsanderson/Hemma/pull/123)): timers, sensor history, repairs, hazard alerts and the newest Studio strings are now translated. Thanks @jokinzengotita.

## 2.6.8

### New

- **A calmer Dynamic gradient that follows the sun:** Dynamic now runs from cold blues in the dark, warming through the morning to soft sand at midday and early afternoon, then cooling through golden hour and sunset back to blue by night. Its colors sit at the same gentle level as the other gradient themes, and light and dark mode show the same colors, since Dynamic already darkens itself at night.

- **Blended uses the screensaver's colors:** the dashboard's Blended background now takes its colors from the same picker as the screensaver's Blended background, in the same gradient layout as every other mode. Starting music, changing tracks and stopping all fade smoothly, like Tinted. Its colors are kept as gentle as the other theme colors, so a bright cover tints the dashboard instead of flooding it.

- **Minimal tiles stand out on gradients:** over Gradient and Color backgrounds, Minimal's off tiles are now clearer frosted panels with white text, and with dark text they become translucent dark tiles like Apple Home, so off and on tiles are never confused. On the phone, the tab bar becomes dark frosted glass with a soft shadow, so it stays distinct over both light and dark tiles.

- **Match Artwork works with every background:** the setting is now available with Photo and Color backgrounds too, in both styles, so the accent, sidebar and tile tints follow the artwork whatever the background.

- **Simpler Text & Background settings, one device at a time:** Text & Background now has a Desktop & Tablet / Phone switch, and Text in Light Mode lives there too. Each device picks one background (Photo, Gradient or Color) and only that type's options show. The phone shows and uses the Desktop & Tablet choice until you pick something different for it, and its gradient and color are stored separately, so changing one device never brings back a hidden color on the other. The accent's artwork toggle is now called Accent Follows Artwork.
- **Dynamic as a solid color:** the Color background has a Dynamic option that changes through the day exactly like the Dynamic gradient, as one flat color.
- **Tighter spacing between Focus sections:** the gap between sections in the Focus tile row is now 18px, closer to Apple Home.

- **Sidebar sections fold, and the sidebar resizes in Overview:** tapping the Rooms or Categories header folds that section away and remembers it; the sidebar can be dragged wider or narrower in the desktop Overview layout too, as it already could in Focus and on iPad.

### Fixes

- **Glass navbar and top-right pill look right again on iPad and desktop:** a brighter lens style added in 2.6.5 made them pale over bright photos. They are back to the dimmed glass, and the navbar no longer changes look or jumps sideways when the sidebar folds back into it.
- **Glass with dark text on iPad:** the background showed faint grid lines and the navbar looked flat like Minimal's. The background now uses the same soft photo as light text under the same light wash as Minimal, on iPad and desktop, and the navbar, the top-right pill and its menu share one lighter frosted glass.
- **Sidebar section headers line up with the icons** on desktop.
- **Minimal back button and top-right pill match on desktop Overview:** both now use the same tinted glass as the iPad and Focus layouts.
- **Phone text setting works:** the phone's own light mode text was only shown in Studio's preview; the dashboard now uses it, in both Minimal and Glass.
- **Category pages keep your photo in Minimal:** with a Photo background, category pages on desktop and iPad showed a flat color instead of the photo. They now sit on the photo like room pages, and tiles keep their blur while the page animates in.
- **Match Artwork no longer recolors the dashboard when nothing plays:** a phone using a different background from the desktop could fall back to an old, hidden color, and a stale album color could linger on a device. Both are fixed.
- **Focus title stays centered after picking a room chip:** choosing a room on a category page (such as Lights › Bedroom) no longer jumps the title to the top on iPad, and Climate's sub-badges line up with the badges above on iPad.
- **Settings preview bar readable in Glass with dark text:** the Desktop, Tablet and Phone switcher at the top of Dashboard Settings showed black labels on a dark bar and a blank white selection. It now uses the same dark bar as every other mode.
- **Dashboard Settings readable with dark text:** with dark text in light mode, the settings panel, its search field and the Add Room link now keep their dark, readable look instead of turning mid-gray over the light page.
- **Sky removed from the background colors:** it was a test color. Dashboards already using it keep working.
- **Plant popup is readable in Minimal:** the sensor list, the watered pill and their icons sit on a darker panel, the Act now row and advice panel match it, readings that need attention use a lighter orange, and Check Again is a compact, readable button, so nothing washes out on Minimal's light popup.
- **Home Assistant's own pages match Hemma**: with the Hemma theme, HA's settings and tools pages were gray on gray with white text. They now use Apple's standard settings colors, like Apple Home's settings: white cards and black text on a light gray page, or dark cards on black in dark mode, with an orange accent and Apple's green toggles, including the sidebar and the iPhone status bar. HA's own controls keep HA's normal colors there, so buttons, icons and sliders stay readable. Cards lose their outlines and get larger rounded corners, search and text fields become filled rounded fields, and the pages use Apple's system font (SF Pro). Pressed cards stay solid instead of turning see-through.
- **All cameras show on the desktop dashboard's Home** ([#119](https://github.com/willsanderson/Hemma/issues/119)): with the HomeView style, Cameras was held to one narrow column beside Now Playing, so only the first camera fit. It now uses the rest of the row, and the full width when nothing is playing.
- **Phone-only Favorites can be edited and removed** ([#121](https://github.com/willsanderson/Hemma/issues/121)): a tile that sits only in the phone layout's Favorites showed on the Hemma app view's Home but couldn't be edited or removed ("Couldn't remove…"). Every layout now shares one tile list: a tile found only on the phone layout joins its room on the desktop/tablet layout too (saved with your next Studio change), so it can be edited and removed like any other tile.
- **Home badge settings work in the Hemma app view** ([#120](https://github.com/willsanderson/Hemma/issues/120)): turning a Home badge off, reordering the badges and adding Status badges now shows on the Hemma app view's Home, not only on the dashboard and in Studio. Status badges sit where Status is in the badge order.
- **Media tile icons never toggle the player:** tapping the icon of a media tile set up in the dashboard's YAML, like an Apple TV, opened the player in 2.6.7 for template tiles but still turned it on or off on the native dashboard. It now opens the popup everywhere.
- **Missing artwork shows the device icon:** when a player lists artwork that won't load (paused Sonos speakers often do), the tile shows its usual icon instead of a broken image, and opening the player grows the card instead of flying a broken cover.

## 2.6.7

### New

- **Playing music keeps you in the library:** tapping a song or podcast episode plays it and stays on the page, like Apple Music and Spotify, with animated bars on the playing row. Movies, shows and other video still start and return to the player.
- **Blended artwork backgrounds:** with Match Artwork on and a Gradient background, a new Artwork Style setting offers Blended, which takes up to three colors from the cover and blends them across the background. Tinted keeps the one-color look.
- **More SF Symbols for media tiles:** a TV with a speaker, a TV with a media box, a display, a full-size HomePod, a music note and a game controller. In the media library, My media, Radio stations and Audiobooks get their own icons too. Service logos like Plex and Spotify now sit on their own, without a tile behind them, to match the symbols.

### Fixes

- **Reordering rooms no longer swaps their contents** ([#118](https://github.com/willsanderson/Hemma/issues/118)): moving or deleting a room on desktop kept the phone dashboard's sections paired by position, so the next save copied tiles into the wrong rooms. If your rooms were swapped, a plain save in Dashboard Settings puts them back.
- **Media tile icons open the popup:** on the dashboard, tapping a media tile's icon no longer turns the player on or off; like the rest of the tile, it opens the popup.
- **Poster-shaped artwork lands in the tile's circle:** closing the full-screen player with a movie or show poster now shrinks it into the round tile icon instead of a tall rectangle.
- **Media popups open from the artwork on desktop:** opening a playing media tile on a Mac or iPad now grows its artwork out of the tile's circle into the popup's cover, as on iPhone, instead of a blank box that turned dark before the player appeared.
- **Brighter Dynamic gradient at night:** the Dynamic gradient no longer goes nearly black after dark; it keeps its night blue, so tiles, badges and Now Playing stand out.
- **Screensaver artwork without frames:** covers with a built-in black border, like PlayStation game art, are now trimmed on the screensaver and its Now Playing pill, as they already were in the player.
- **Artwork Style only shows when it applies:** the row slides away when Match Artwork is off or the background isn't a palette Gradient, and slides back when it is.
- **Dashboard Settings shows each tile's own icons:** the icon list for a tile now matches the tile settings picker (fan icons for a fan, media icons for a media player), and includes HomeView.

## 2.6.6

### New

- **Media library in the player** ([#113](https://github.com/willsanderson/Hemma/issues/113)): speakers that Home Assistant can browse (Sonos, Spotify, Plex, Music Assistant, SpotifyPlus and others) get a Library button in their popup and full-screen player, and a Library pill on the phone. It opens inside the popup: your sources, then their sections, then covers to tap. Everything plays on that speaker, a filter field narrows long lists as you type, and a view button switches between Auto, Grid and List like Home Assistant's browser (remembered on each device). A spinner shows while a page loads, and the page appears whole, covers included. Swipe from the left edge or tap back to go up a level.
- **Playlist, album and artist pages like Apple Music:** the artwork fills the top and fades into its own color, with a large title, a Play button, Shuffle, and Play Next or Add to Queue on players that can queue. Albums list numbered tracks, artists show their albums, and a compact title bar fades in as you scroll. Lists fade and blur softly under the header as they scroll.
- **Smoke or Leak badges** ([#114](https://github.com/willsanderson/Hemma/issues/114)): the Security badge offers a Smoke or Leak type for smoke, carbon monoxide, gas, leak, heat and safety sensors. It shows the sensor's state and turns into an alert when it goes off.
- **Spanish and Basque** ([#115](https://github.com/willsanderson/Hemma/pull/115), [#116](https://github.com/willsanderson/Hemma/pull/116)): the dashboard, Studio and the integration's setup are now available in Spanish and Basque. Thanks @jokinzengotita.
- **Home Assistant in the ••• menu on phones:** the phone's ••• menu opens Home Assistant's sidebar, in the Home Assistant app and in Safari or other browsers. The sidebar slides in from the left and back out without leaving an empty strip behind.
- **PlayStation, Xbox and Nintendo consoles:** consoles are recognized by their integration or their name. Tiles, energy devices and the player use new PlayStation, Xbox and Nintendo symbols (the colored PS5 logo is gone), and when a console is off or has no game picture, the player shows its symbol in place of the music note. Games with a picture already fill the player, as music does.

### Fixes

- **Album backgrounds at night show the cover's color:** the night background takes far more of the artwork's hue instead of a near-gray wash.
- **Light mode with dark text stays light:** gradient and album-art backgrounds no longer turn dark toward the bottom, so dark text stays readable over them.
- **Menus with dark text:** the phone's ••• and Rooms menus in Minimal keep white text on their dark fill.
- **The Glass navbar with dark text** dims bright tiles behind it like the white-text navbar, so its labels stay readable.
- **The Media badge with dark text** shows its icon when nothing is playing.
- **Edge swipes in the iPhone app go back:** on room and category pages, in popups and in the media library, a swipe from the left edge goes back instead of opening Home Assistant's sidebar. On Home it still opens the sidebar.
- **Popup pages use one panel:** the Network Speeds and System Settings pages and the Proxmox Storage page no longer show a rounded list inside the rounded panel.
- **Edge swipes in every popup page go back:** pages opened inside the Batteries and Vacuum popups now swipe back to the popup's first page instead of closing it, and a popup swiped away no longer leaves its page on screen. Swiping back is silent; only tapping the back button plays a haptic.
- **The Now Playing heading fades** with the rest of Home when switching to another category.
- **The light popup's light list:** a swipe from the left edge drags back to the main light controls instead of closing the popup.
- **Opening a player from an icon tile:** the cover grows out of the tile's icon, and the icon fades where it is instead of swelling to full size.
- **The full-screen player's lower blur** no longer comes out empty for some covers in Safari (game art from Now Playing showed a gray box under the cover).
- **Media tiles show their artwork** in the icon circle while playing, and it grows into the player's cover when the tile opens. On a phone, a playing media tile opens the same full-screen player as Now Playing, with its color reaching the top and bottom of the screen.
- **Choosing a tile's icon** shows only that kind's icons (fan icons for a fan), with the current one selected. Fans, humidifiers, vacuums and media players can now change their icon too. Fans add desk, floor and ceiling fan icons (only the standard fan icon spins). Lights get eleven new SF Symbols (ceiling, table, floor and desk lamps, chandelier, recessed, panel, strip and ribbon lights) in place of the old lamp and pendant icons, which now show their new versions.
- **TV tiles grow into the power button** when they open, and shrink back into the tile on close, as in Apple Home.
- **Media artwork morphs smoothly** between the tile's circle and the player's rounded cover, in both directions.
- **Now Playing holds still between Home and Media:** like the badge row, it stays put while the rest of the page slides, and the "+1" pill no longer glows during the change.
- **Light tiles keep their own icon,** including single lights from a group (such as one light on a room's Lights page).
- **Framed covers match everywhere:** covers served from another site (such as PlayStation game art) now get the same frame trim in the player and on tiles as on the Now Playing card, so the cover no longer changes as it flies between them.
- **The Speakers icon** no longer clips on its right edge.
- **Full-screen artwork:** a copy of the artwork from the opening animation can no longer stay on screen after the player opens.
- **Camera view and TV remote buttons** use the same glass as the other popup buttons.
- **The Dashboard Settings X** is dark on the light settings sheet in Glass with dark text.
- **Timers from automations stay quiet:** only timers placed on the dashboard play the chime, close the screensaver and show "Timer done".
- **Repairs in the Updates popup** use the integration's own title, and are capitalized when it has none ("Restart required", not "restart required").
- **Discord artwork** shows on the phone for games that only send Discord's small image.
- **Clearer settings:** the weather's unit toggle reads "Unit after temperature", and "Light mode text" offers Light and Dark.

## 2.6.5

### New

- **Phone navigation follows Apple Home:** tapping a category chip on Home filters the page in place, with the old page blurring away and the new one rising in, and tapping the chip again returns Home. The ••• pill shows on Home and room pages and evaporates as you leave them. Rooms slide in (see the next entry) and have a round glass back button; categories go back with the chip or the tab bar. On other pages the small title in the top veil is centered, and in Glass the veil fades the page into your wallpaper under a soft blur, never tinting it.
- **Phone rooms slide like the tablet:** Home to a room pushes the room in from the right, and the back button slides it away, with the tablet Overview's timing. On a room page, a swipe from the left edge drags the room back to Home and lets go to finish or spring back; on Home the edge still opens the Home Assistant sidebar. The Cameras page (Cameras › on Home) pushes in the same way and goes back with its back button or the same edge swipe, which also closes the camera popup and other full-screen popups.
- **Glass navbars, ••• pill and back button** take their color from what's behind them like Apple Home's, on the phone, tablet and desktop: the fill lifts the background instead of darkening it, the edges glow in its color, and over light tiles the phone navbar dims so its labels stay readable.
- **Timers:** add a Home Assistant Timer helper from the new Timer tile in the Add sheet. The tile counts down live, and tapping its icon while it runs pauses the timer. Its popup offers HomeView's presets; a tap starts the timer at once and grows the preset into an iOS Clock style ring of 60 ticks that dim as time runs out, with the end time, pause and cancel. On the phone the presets (1 minute to 3 hours) fill a card that the tile grows into and shrinks back into. When a timer finishes, a chime plays, a running screensaver closes and the bell shows "Timer done".
- **Sensor history popup:** door, window, garage, motion, presence and alarm sensors open their own popup from room badges, the bell, and Hemma's other popups: how long the current state has lasted, the last 24 hours or 7 days as a band, and every change with its duration. Colors follow the kind of sensor (orange for openings, red for alarms, teal for motion), never the badge's current state.
- **Safety alarms on your phones:** pick phones under Studio › Notifications › Alarm on Phones, and a smoke, gas, carbon monoxide, water or safety sensor going off, or an alarm system triggering, sends a critical alert that sounds even in Do Not Disturb and names the room ("Smoke detected: Kitchen"). A minute after it calms down, an all-clear with the times replaces it on the lock screen. One alert per alarm, none again after a restart, and Send Test Alert checks it. On iPhone, allow Critical Alerts for the Home Assistant app.
- **Ended alarms stay in the bell:** once a detector calms down, the bell keeps a calm row with its start and end, such as "Smoke detected · Kitchen · 1:47 PM to 1:51 PM", on every device until you clear it.
- **Clean one room from its room page:** if your robot vacuum supports cleaning by area (Home Assistant 2026.3+, with its segments mapped to areas in the vacuum's settings), the room page shows a Vacuum badge with the robot's state. Tapping it opens the vacuum popup with that room already picked, so Start cleans just that room.
- **Home Assistant repairs on the bell:** open repairs from Settings > Repairs show as one row in the notifications (for admins), and tapping it opens the Repairs page. The Software Updates popup lists them too, under its own Repairs heading.
- **Phone landscape follows Apple Home:** a small centered title sits level with the ••• pill, which no longer touches the top of the screen. Content is inset from the screen's curves like Apple's, the header veil is taller when you scroll, and the tab bar is compact with each icon beside its label. The weather is hidden in landscape.
- **Edit Home View and Edit Room View** now lead the press-and-hold tile menu, above a divider, and name the view you're on.
- **Sky backdrop color:** the blue of Apple Home's own wallpaper, the same in light and dark mode.
- **A HomeView icon** for tiles, drawn to match Apple Home's: pick `homeview` in the icon picker.
- **Simplified Chinese** ([#112](https://github.com/willsanderson/Hemma/pull/112)): the dashboard, Studio and the integration's setup are now available in Simplified Chinese, following Home Assistant's own terms. The room badges, time-ago text, tile picker and Studio previews are translated in every language too. Thanks @fgprodigal, Hemma's first Chinese contributor.

### Fixes

- **Lock popup on iPhone:** the lock control sits 29pt lower, where Apple Home places it.
- **Security slots use the right words:** sensors that aren't doors or windows (smoke, leak, occupancy, vibration and others) read in Home Assistant's own words, such as "Detected", "Wet" or "Clear", instead of "Open" and "Closed". Smoke, gas, leak and similar alarms count as alerts.
- **The PS5 popup** shows who is playing, the playtime and when the session started again, now that the PS5 reports as a media player with no controls.
- **Now Playing tiles from players with outside artwork** (like the PS5) load with their tint and blur again. The tile now uses Home Assistant's local copy of the artwork, so it no longer appears blank and then flat.
- **Dynamic Gradient in dark mode** is lighter: the palette already darkens itself at night, so dark mode no longer darkens it as much on top.
- **The phone's Rooms and Devices menus** turn dark in dark mode, matching the press-and-hold tile menu, and in light mode a pale accent color on the current room's icon is deepened just enough to stay readable.
- **Dashboard Settings are simpler:** the Dialogs section and the Weather and date settings in General, which only the classic dashboard read, are gone; the weather always shows its temperature and description beside the icon.
- **The Energy page always shows today's data:** the charts could show the numbers from when the dashboard was first opened (0.00 after a night in the background) until a reload. They now refresh whenever the page is shown or the app comes back to the front.
- **A repeated alarm counts as new:** an alarm that goes off again lights the bell's dot again, while one that lasts through a restart stays read.
- **Popup buttons in Glass** match Apple Home's: a hairline edge, a thin bright rim and the same lift, and they appear at once and keep their look while the popup opens.
- **Swipe down to close Dashboard Settings** on the phone and tablet: drag the sheet down from its title or from content that is already at the top, and let go to close it, as with the X.
- **Scrolling after the notifications on the phone:** dismissing the bell could hand the next swipe to the Home Assistant app's pull to refresh, and the dashboard would not scroll. The bell's blur now stops catching touches the moment it closes.
- **Closing a popup after tiles moved** shrinks it into the tile's new place instead of leaving its last frame on screen, when Smart Sort or a state change rebuilt the tiles while it was open.
- **Now Playing no longer shows a player that stopped:** a PS5 or Spotify that had ended could keep coming and going on a dashboard left open, until a reload. Pausing or resuming no longer makes the artwork flicker either.
- **The +N badge next to Now Playing** keeps its glass during page transitions.
- **The phone navbar dims bright tiles behind it** a little more, like Apple Home's, so its icons stay readable over lit tiles.
- **Open dashboards pick up every update:** a change to any of Hemma's scripts now reloads an open dashboard once, instead of only a change to the panel itself.
- **Only the fan icon spins:** air purifiers and other fan devices with their own icon no longer spin on the Home page, the classic dashboard or in Studio's preview.
- **The Standby Digital clock** fits its digits once it's on screen, so they no longer run under the Dynamic Island in landscape.

## 2.6.4

### New

- **Rain and snow over the house photo:** when your weather says rain or snow, it falls lightly over the Home page's photo, behind the greeting and fading out above the tiles. It rests on the screensaver and with reduced motion; turn it off under Weather.
- **Custom cards on the Home page** ([#108](https://github.com/willsanderson/Hemma/issues/108)): custom card tiles you added in Studio show on the new Home page as normal Hemma tiles, and a tap opens the card in Hemma's popup. Add new ones from Edit › Add › Custom card by pasting the card's YAML, and change a card or its tile icon from the tile's settings. A card whose code isn't installed reads "Card not loaded" and says which card is missing. Tiles take the card's entity color, and the dialog starts empty with an example.
- **Covers with a frame** around the artwork have only the frame trimmed off, so the rounded corners never look clipped. Hemma checks each cover for a solid band on all four sides, and covers without one are shown exactly as before. This applies to Now Playing tiles, the full-screen player and the Today screensaver.
- **MDI icons on tiles:** a tile or custom card with an `mdi:` icon (or any `prefix:name` icon set) shows it. The icon picker still offers Hemma's own icons.
- **The Climate badge shows what your system is doing**, like Apple Home: orange while heating, teal while cooling or running the fan, and the room's temperature color when the thermostat is idle or off. Its fan spins while the system runs. The badge also sees the first thermostat again; it had been ignored on the Home page.
- **Fan tiles spin again on the new Home page**, speeding up when the fan turns on and coasting to a stop when it turns off.
- **Tiles whose device is gone** read "Not found", and Dashboard Settings flags them with a one-tap fix when a likely replacement exists.
- **Offline tiles say so:** a device that's unavailable dims its tile and reads "Offline · 2h" instead of looking off, and a light tile with lamps missing reads like "2 On · 1 offline".
- **Diagnostics download** on the Hemma integration in Home Assistant, with private data left out, to attach to bug reports.
- **Renamed entities are followed:** change an entity ID in Home Assistant and Hemma updates its dashboards and settings to match, saving a copy of each first in hemma_backups.
- **Wake on motion:** pick a motion, occupancy or presence sensor under Screensaver › Wake on, and a wall tablet leaves its screensaver when someone walks in, and won't start it while they're there.
- **The doorbell comes to the front:** when a doorbell camera rings, every open Hemma dashboard leaves its screensaver and shows a banner in the top corner with the camera's picture and who rang. Tap it for the full camera view; it leaves by itself after 30 seconds. Turn it off under Cameras › Open camera when doorbell rings. If your doorbell's ring comes from a different integration than its camera (for example Scrypted over MQTT), pick it under Cameras › Doorbell sensor.
- **Hemma as start page:** a switch in Dashboard Settings, under General, makes Hemma's Home the page Home Assistant opens, for everyone and for you. Switch it off and the page you had before comes back.

### Fixes

- **Updating or reloading Hemma** no longer sends open dashboards to Home Assistant's Overview; Home stays registered while Hemma reloads.
- **Artwork colors in Safari** match the cover: Safari picked a duller color than other browsers, such as brown instead of purple. Now Playing tiles, the full-screen player and the screensavers all sample the cover the same way.
- **Track changes crossfade again on the Focus Now Playing tile:** the old cover and its blur dissolve into the new one in place, with the color held throughout, instead of the tile going blank or losing its tint for a moment. The blur behind the title is also baked about four times faster.
- **The Now Playing tile appears whole when the dashboard loads**, with its cover, blur and color together, instead of filling in one layer at a time. Returning to Home no longer drops its color for a moment.
- **The Focus Now Playing tile's blur** fades in gradually and stays sharp on Retina screens, with no hard line where it starts, the title's shadow is no longer clipped into boxes, and the tile is cut once with Apple's continuous corners, so its edges stay clean, with no light rim and no trace of the previous cover during a crossfade.
- **Closing the full-screen player** shrinks the cover back into the Now Playing tile at the tile's own shape, with the blur and color fading in as it lands.
- **Opening the player from the Today screensaver** carries the cover's drop shadow as it grows, instead of the shadow popping in once the cover lands.
- **Phone popups that open a list**, like a room in Batteries or Usage by Device in Energy, show one clean container instead of a card inside a card, matching desktop and iPad.
- **The fan icon on tiles** is a touch larger, so it matches the bulb and other icons beside it.
- **Opening a speaker or player with no cover** grows the tile into the player card, instead of the tile's icon swelling to the size of the artwork.
- **The Entity with buttons popup** keeps its slider icon through the open animation in Safari, instead of losing it for a moment as it lands.
- **Custom card popups** wait for a card's code if it is still loading instead of showing an error, and the card's own messages (such as a gauge warning) are no longer blank.
- **The Minimal style on YAML dashboards** no longer shows a red ButtonCardJSTemplateError on room cards. A variable name was reused, so the color animation crashed whenever the background changed (#111, thanks @diggi-85).
- **The PS5 and other Now Playing tiles without a cover address** get the blur and album color too.
- **Family members without admin rights** no longer risk an IP ban: the Home page only asks Home Assistant for scene details in an admin's browser, since the refused request counted as a failed login.

### Changes

- **Players without playback controls,** like Spotify, show their speaker button beside the song title in the media popup, instead of alone on an empty row.
- **French is more natural throughout Studio and the dashboard,** with wording from a native speaker. Thanks @iblur01 (#106).
- **Blurred covers are built on the GPU:** the Now Playing tile, the full-screen player and the Today screensaver make their frosted covers about 400 times faster than before (under a millisecond instead of up to a second per cover), so older wall tablets no longer stall on a track change or when the player opens. The full-screen player's blur is now built at the screen's own resolution and scaled up smoothly, so it no longer looks soft or blocky on Retina screens. In Performance mode the Focus Now Playing tile skips the blur and keeps only the color.

- **Show on Home** is gone from Now Playing settings. Every layout shows one Now Playing tile, with a +N tag when more is playing; tap it for the Media page.

## 2.6.3

### Fixes

- **Photo backgrounds on iPhone** no longer have a dark band across the top of the screen. The photo runs up to the status bar, and the status bar takes the photo's color.

## 2.6.2

### New

- **Focus puts everything in one row.** Now Playing and Cameras join the tile row ahead of Favorites and scroll with it, and the greeting and badges sit at the same height on every Focus page.
- **The Now Playing tile shows the whole cover**, with the full-screen player's blur behind the title, a soft wash of the album's color and a play button with a progress ring. Track changes crossfade the cover, color and title together.
- **Entity with buttons** presses button entities (now the default for them) and shows when each was last pressed, controls a number entity with a slider and minus and plus buttons, and takes a third button ([#109](https://github.com/willsanderson/Hemma/issues/109)).
- **Hide while unavailable**: every tile can hide while its entity is unavailable, and the Show setting now works on the Home page ([#107](https://github.com/willsanderson/Hemma/issues/107)).

### Fixes

- **Album colors on iPhone and iPad** still fade slowly but no longer reload the Companion app while media plays ([#105](https://github.com/willsanderson/Hemma/issues/105)).
- **Two tiles for the same entity** both show on the Home page, and Escape closes an open select menu before the popup ([#110](https://github.com/willsanderson/Hemma/issues/110)).
- **Smart Sort off** is respected on Home and room pages without a phone layout ([#103](https://github.com/willsanderson/Hemma/issues/103)).
- **Rooms with non-Latin names** get their own keys in Studio's chips and status badges, the screensaver and the old mobile dashboard ([#104](https://github.com/willsanderson/Hemma/issues/104)).
- **Now Playing** widens to fit longer names in Overview, and names that still don't fit scroll.
- **Gradient and Color backgrounds** no longer flash the Home room photo while the dashboard loads.
- Swiping the Focus row over the camera tile in Chrome scrolls the row instead of nudging the tile.

## 2.6.1

### Fixes

- Dashboard Settings is light in light mode on iPhone and iPad, with dark text on light rows. Desktop keeps its dark side panel.
- **Smart Sort** is one switch in Dashboard Settings, under General. Turn it off and every room keeps the order you set ([#103](https://github.com/willsanderson/Hemma/issues/103)).
- Rooms named in non-Latin letters, like Cyrillic, each get their own motion and occupancy sensors, and new rooms take their address from the matching area ([#104](https://github.com/willsanderson/Hemma/issues/104)).
- The iPhone app no longer reloads Home while music plays in Minimal. The album color now fades over a moment instead of 12 seconds on touch screens ([#105](https://github.com/willsanderson/Hemma/issues/105)).
- Screensavers fade between album colors when the track changes.
- **Safari on a Mac no longer freezes the whole screen** in full screen when the track changes.
- **Album colors match the cover the way Spotify does**, taking the color that covers most of the artwork instead of a small bright detail.
- Now Playing takes the album's color in Safari for covers that used to leave it gray.
- **Swipe between rooms** and **Hide the HA header** are gone from Dashboard Settings, since the new dashboard doesn't use them.

## 2.6.0

Hemma gets a new home. The dashboard is rebuilt from the ground up as a full-screen app inside Home Assistant, with an Apple Home look on every screen, popups that fit without scrolling, and settings you change while you watch the dashboard update.

**After updating, restart Home Assistant.** Then open **Home** in the sidebar. Hemma moves your setup over on its own: your rooms, tiles, photos, style and phone layout all carry across.

### Nothing else to install

- Hemma no longer needs button-card, card-mod or UI eXtension. Download Hemma, restart, and you're set. You can remove them if nothing else of yours uses them; your old Hemma dashboards still need them only if you open those directly.
- On a new install, the first time an admin opens **Home**, Hemma builds your rooms from your Home Assistant areas, each with its devices in it. Anyone else who opens it first is asked to let an admin finish setting up.
- Hemma Studio no longer stops you to install anything.
- With the Hemma theme on, Home Assistant's own Settings pages read properly: integration cards highlight on hover, error and warning cards are readable in dark colors, and hovered rows follow their card's rounded corners.
- Home Assistant's Settings pages no longer turn white in Glass after you visit Home with the Hemma theme on.
- The Hemma theme is optional. Hemma keeps it up to date in `themes/hemma/`, but no longer raises a Repairs warning when your configuration doesn't load themes. Turn it on with **Use Hemma theme everywhere** in Dashboard Settings, which tells you the one line to add if it's missing.
- A new home's empty Favorites section stays out of sight until you add a favorite, and shows in Edit View.
- Camera and map popups work even when Home is the first page you open.

### Moving to the new dashboard

- The new dashboard lives at `/hemma` and appears in the sidebar as **Home**.
- Your existing Hemma dashboards are kept, renamed with (Old) on the end, like **Home (Old)** and **Home Mobile (Old)**, and hidden from the sidebar. Nothing is deleted.
- **A short tour** opens the first time each person opens Home: the new Home, tapping and holding tiles, editing right on Home, Dashboard Settings and, after an update, where your old dashboard went. It shows once per person, whichever device they use first.
- Links to your old dashboards (bookmarks, wall tablets, the iOS app's default dashboard) now open the new one. To look at an old dashboard anyway, add `?old` to its address.
- Everyone in your household can open the dashboard. Editing it and changing its settings stays with admins.
- Dashboards you wrote yourself in `configuration.yaml` are left alone.

### Home

- **Two layouts.** Focus puts a large greeting over your room photo with status badges, Now Playing, Cameras and Favorites along the bottom. Overview lists every room's tiles in sections. Choose one for desktop and one for tablet, or keep them the same.
- **Favorites.** Whole-home tiles (network, energy, batteries, servers, updates) live in Favorites, and any room tile can join with **Include in Favorites**.
- **Cameras** sit next to Now Playing with their own heading, and on phones as a section you can move in Edit View. When cameras are on, Home shows one media card; the count beside Now Playing opens the rest.
- **Sidebar.** Open it from the button in the navigation bar; the time moves into it and the bar slides aside.
- **Category pages.** Tap a badge (Climate, Lights, Energy and the rest) to see every matching tile across your home.
- **The phone tab bar is back.** Home, Rooms and Devices sit along the bottom of the screen again, and it's on by default. Turn it off with **Phone tab bar** under Layout in Dashboard Settings.

### Now Playing

- The tile takes a light tint of the artwork's color, and when the track changes, the artwork and the tint cross-fade to the next one.
- Long titles and artists scroll like Apple's player again, with soft fades on both edges.
- The play, pause and skip buttons dim and press in when tapped, and grow slightly under the pointer on a Mac.
- In Focus, when media starts, the cameras slide aside and Now Playing grows into place; when it stops, the cameras slide back.
- On Overview and phones, the sections below slide to make room when Now Playing appears and close up when it leaves.
- When more than one thing is playing, a count beside **Now Playing** opens the rest on every device, phones included. It's a glass capsule in Glass and a flat one in Minimal, and it glows or dims when tapped like the buttons beside it.
- Long titles scroll whenever they don't fit, even by a few pixels.
- In Focus, Now Playing and the camera are the same width, so neither crowds the other.
- The waveform in the screensaver's Now Playing pill moves like real audio and takes the color of the artwork.

### Editing

- **Edit View** rearranges, resizes, hides and removes tiles right on the dashboard, and adds any kind of tile from one picker.
- **Dashboard Settings** opens beside a live preview you can switch between desktop, tablet and phone, and between day and night.
- Every save keeps a version, so you can go back to an earlier layout.

### Popups

- **One layout for every status popup.** Server, network, battery and energy popups open with stat tiles, one chart, and a short list. Nothing scrolls: details open on their own page.
- **Unraid.** CPU, memory and array tiles, a live inbound and outbound chart over the last 10 minutes, and pages for Disks (with temperatures that turn orange and red when a drive runs hot) and Docker.
- **Proxmox.** CPU, memory and disk tiles, a live CPU chart over the last hour, and pages for Home Assistant, containers and storage. Memory warnings start at 97%, since VMs routinely sit near full.
- **Network.** Download and upload tiles, a speeds chart, a Speeds page, and System Settings with Rebuild Mesh and Reboot Router.
- **Batteries.** Homes with more than five batteries see the three lowest first, then a By Room list.
- **Energy.** In use, Today and This month above the chart, and Usage by Device lists every plug, busiest first.
- Usage by Device says No Response for a plug that isn't reporting, as Apple Home does.
- On phones, pages pushed from a popup (Usage by Device, Disks, Docker, System Settings) use the same rounded container as the popup itself, with rows inset to fit its corners.
- Chart readouts are solid and easy to read, and the Day, Week and Month controls glide without overshooting.
- Glass with a gradient or color backdrop slides between rooms as smoothly as Minimal.
- **Match Background** accent now works with Glass too, when the backdrop is a gradient or a color. The sidebar and navigation bar take their color from the background.
- With Match Background and the background's Match Artwork both on, the sidebar follows the background's soft artwork color instead of the raw artwork, and artwork accents stay soft even with bright cover art.
- **Temperature steps.** A thermostat tile can step in whole or half degrees, whatever the thermostat itself reports. Set it on the tile in Dashboard Settings.

### Cameras

- Closing the full-screen camera view flies the picture back into its tile.
- Cameras always appear on the Security page.
- Camera settings are simpler: pick cameras as chips under **Show these cameras**.
- The arrow beside the Cameras heading opens every camera on the dashboard, even when Home shows just one.

### Screensavers

- **Night Mode** now works on tablet and desktop screensavers too. In a dark room or during the hours you choose, the screensaver turns a soft red, like the iPhone's bedside clock. Set it up under Screensaver, Night.
- **Recently Added** follows the time of day: a light background with dark text by day, a deep one with white text at night.
- Its detail page keeps the poster at the top and sets the description on a solid panel, so it reads clearly over any poster.

### iPhone and iPad

- Tiles grow into their popup and shrink back, and the status bar matches a full-screen popup.
- On iPad and iPhone, the **...** button grows into its menu.
- The landscape clock screensaver looks more like Apple's StandBy, with clear space around the numbers and a rounded font for the weather.
- The iPhone **Analog** screensaver is redrawn after Apple's StandBy face: even minute ticks, bold hour ticks on a rounded frame, numbers inside the ticks, and your next event and the date beside the 9 and the 3. Its example in Dashboard Settings matches.

### Settings

- **Gradients.** Choose Lagoon, Sunset, Orchard, Mist, Ember, Dune, Harbor or Slate, each with a deeper version for dark mode. **Dynamic** moves through them with the sun, from Dune at dawn to Slate late at night.
- **Match Artwork** now works with gradients too: the background takes the colors of what's playing and fades back to your gradient when it stops.
- The Background section shows the row that fits your backdrop: **Gradient** for a gradient, **Color** for a single color, and **Tint** for Minimal over a photo. When the phone has its own backdrop, a **Phone gradient** or **Phone color** row appears for it.
- **Smart Sort** keeps status tiles where their look says they belong. When Network, Energy or a server tile lights up or goes quiet, it glides to its new place, and Network waits two minutes of quiet before it moves back down.
- Smart Sort waits two seconds after a device changes before tiles move, and holds still while you're touching the screen or a popup is open.
- Adding a room tile to Home View no longer animates the tile in the room.
- Empty sections stay hidden until they have a tile to show.
- Room photos change instantly when you move between rooms, even over a slow or remote connection.
- Glass can use the Gradient and Color backdrops too, including a backdrop that follows the artwork of what's playing, as Minimal's does.
- The navigation bar's selected button keeps your accent color instead of changing with the artwork.
- Plex, PlayStation, Discord and Steam settings only appear when that integration is installed.
- **Show °F or °C** adds the unit to the dashboard's temperature.
- The Today screensaver's Lights button turns every light on or off, like Apple Home.
- "Show on" (desktop only or phone only) is gone: every tile shows on every device.

### Languages

- French is complete, thanks to the translation contributed in #101. Every new string is translated into French, German and Swedish.

## 2.5.4

### Fixes

- Poster and artwork links in the Recently Added screensaver and the Now Playing card are escaped before they go into the page.
- The example dashboards point room photos at Studio's upload or `/config/hemma/rooms/` instead of the old public folder.

## 2.5.3

A new home for your room photos, and fixes from the HACS review.

**After updating, restart Home Assistant.** Your dashboards pick up the changes on their own, so there's nothing to save. If a dashboard looks unchanged, clear your browser's cache (in the iOS app, clear the app's cache).

### Room photos

Room photos you upload in Hemma Studio are now kept in `hemma/rooms` in your config folder. Hemma moves your existing photos there when Home Assistant restarts, and your dashboards keep showing them as before. Hemma's demo photos are unchanged.

If you linked to a room photo by its `/local/hemma/rooms/...` address somewhere outside Hemma, update that link.

### Check your theme line

Home Assistant loads Hemma's theme through this line in `configuration.yaml`:

```yaml
frontend:
  themes: !include_dir_merge_named themes
```

If it isn't in your `configuration.yaml`, add it and restart Home Assistant.

### Fixes

- **layout-card:** with layout-card also installed, editing a card in a layout-card view with the visual editor no longer loses the card's grid position when you save.
- **No surprise reload:** opening a dashboard on a new device, or after changing the style in Studio, no longer reloads the page by itself. The cards redraw in their new style instead.
- **Your theme edits are kept:** if you edited `themes/hemma/hemma.yaml`, an update now saves a copy to `hemma_backups` before replacing it, every time.
- **Artwork with a quote in its link** no longer breaks the tile's style.
- **The full-screen player on phones** sits in the middle of the screen instead of too high.

## 2.5.2

Housekeeping for the HACS default list: the integration's brand folder now holds only the PNG images Home Assistant uses. Nothing changes on your dashboards.

## 2.5.1

Hemma now works alongside layout-card, keeps your own Home Assistant theme, and adds wider tiles and faster loading.

**After updating, restart Home Assistant.** Your dashboards pick up the changes on their own, so there's nothing to save. If a dashboard looks unchanged, clear your browser's cache (in the iOS app, clear the app's cache).

### Works alongside layout-card

- **No more clashes with layout-card.** Hemma's built-in copy of layout-card now has its own names, so it no longer collides with layout-card installed from HACS. Before, whichever loaded second failed, which broke either Hemma's dashboards or your own.
- **Your dashboards update themselves.** When Home Assistant restarts, Hemma switches its dashboards to the new names and saves a copy of each in `hemma_backups` first. For a Hemma dashboard in YAML mode, Home Assistant's log names the lines to change.
- **Other add-ons' resources are left alone.** Hemma only updates dashboard resources in its own folders, so a resource from another add-on with the same file name is never touched.

### Your theme stays yours

Hemma no longer makes itself Home Assistant's default theme ([#100](https://github.com/willsanderson/Hemma/issues/100)). Hemma's pages always look like Hemma, and the rest of Home Assistant keeps the theme you chose.

- **Hemma's look everywhere:** turn on **Use Hemma theme everywhere** in Hemma Studio's General section.
- **Nothing changes** if Hemma is already your default theme.

### Wider tiles

**Tile width** in Hemma Studio's Layout section makes tiles Wide or Extra Wide on desktop, so longer names fit ([#98](https://github.com/willsanderson/Hemma/issues/98)). Tiles keep their height, and touch screens are unchanged.

### Screensavers

- **Lock your doors from Today.** Tap the locks row to lock any unlocked doors. When everything is locked, it opens the lock popup instead, so a tap never unlocks.
- **Popups open above the screensaver** when you tap a row, instead of behind it.
- **The Rooms screensaver is gone.** Dashboards that used it show Today instead.

### Now Playing

- **One card per PlayStation.** A console that is also a media player shows one card with the game's artwork instead of two. With two accounts playing on one console, each account gets its own card.
- **Simpler settings.** Advanced options that rarely helped are gone: renaming the Discord and Steam sources, choosing which card to keep when both report the same game, and the paused timeout. Hemma keeps one card per game and hides paused players after 10 minutes.

### Room Activity

A new **Room Activity** section in Hemma Studio picks the motion sensor that pulses a dot beside each room in the navigation. **Automatic**, the default, uses the room's own motion or occupancy sensor, on phones too.

### Minimal

- **Popups stand apart from the page:** a lighter tint in light mode and a deeper one in dark mode, so a popup no longer blends into the dashboard behind it.
- **The notification count** with white text takes a darker shade of your background instead of black.

### Faster

- **Smaller downloads.** Hemma's scripts are sent compressed and cached by the browser until they change. Phones download about a third less when a dashboard opens.
- **Lighter pages.** Now Playing builds its players only when something plays, so pages carry far fewer elements, about a third fewer on phones.

## 2.5.0

Five new screensavers, light control right from the screensaver, a choice of which screensavers take turns, and German.

**After updating, restart Home Assistant.** Your dashboards pick up the changes on their own, so there's nothing to save. If a dashboard looks unchanged, clear your browser's cache (in the iOS app, clear the app's cache).

### New screensavers

Five new styles join Today, Clock and Recently Added. Pick them in Hemma Studio's Screensaver section.

- **Rooms** shows your room photos full screen with a slow pan, the time, the weather and the room's name. On its own it moves to the next room every 20 seconds. When screensavers take turns, each visit shows a different room, so your rooms are spread through the rotation, and you can swipe up or down to move between rooms. A soft wash of your Background color, or the artwork's color while music plays, ties the photos to the other screensavers.
- **Now Playing** fills the screen with the full-screen player for whatever is playing, artwork, controls and all. When screensavers take turns it joins in only while something plays; on its own, it shows Today when nothing is playing.
- **Week** lays out the next 7 or 5 days with the forecast and your calendar events. Choose the days and which calendars to show in Studio. On a portrait iPad the days become rows.
- **Calendar** shows the month with today's date drawn large behind it, in the style of a classic wall calendar. Dates the numeral crosses turn dark so they stay easy to read, it switches to a dark version at night, and with Artwork Color on it takes on the color of what's playing. On a portrait iPad the rows grow taller to fill the screen.
- **Cameras** shows every camera as a snapshot that refreshes every few seconds, in a grid that sizes itself to how many you have. Tap a camera to bring it full screen with the live feed; tap again to return to the grid with a fresh snapshot. It shows every camera automatically, or pick which ones in Studio. A Home button in the corner takes you back to the dashboard.

### Light control from Today

On the Today screensaver with Home at a glance, tap the lights row to turn the whole screen into a brightness slider in your lights' color, like a wall panel.

- **Drag anywhere** to dim, or tap to turn the lights off and on.
- **Rooms** use each room's light group from Studio, and All controls every light that's on.
- **Color**: tap the color button for your light's favorite colors, the same ones as in its popup.
- It opens and closes with a soft depth fade, and closes on its own after 10 seconds.

### Screensaver improvements

- **Start a screensaver any time** from the ••• menu at the top right, for when a tap wakes the dashboard by accident.
- **Choose which screensavers take turns.** With Rotate screensavers on, Cycle Through lists every style with a checkmark, so only the ones you pick are shown.
- **Stacked clock** digits are lighter and narrower, closer to Apple's.
- **Today** fades its list out and brings Now Playing in smoothly when music starts.
- The Now Playing pill sits in the same place on every screensaver.
- **Artwork backgrounds match everywhere.** With Artwork Color, every screensaver with a background color uses Today's soft gradient of the cover's color. With Color Clouds, they all show the cover's colors as clouds that drift slowly across the whole screen, not just Today, and Recently Added's Poster color does too. Both blend slowly into the next song's colors, and pick the right color straight away after the dashboard reloads.
- **Stacked clock** has a light version by day, with dark digits on the same background as the other clocks.
- Calendar events and the forecast are ready before a screensaver slides in, instead of appearing after.
- **Recently Added** is brighter: Poster color takes the poster's main color the same way Artwork Color does, or the album's color while music plays, Backdrop is lighter, and the poster keeps its shadow as it slides into its details.

### German

Hemma now comes in German, the dashboard and Hemma Studio both. It turns on by itself when your Home Assistant language is set to German. This first version was written without a native speaker, so if something reads oddly, a pull request to `custom_components/hemma/translations/dashboard/de.json` is very welcome.

### Minimal

- **Lights grouped by room** in a light group's list, with the room name above each section.
- **Clearer light lists in light mode with dark text**: each light sits on a white row with a solid color circle and a white bulb, so pale and warm-white lamps are easy to see.
- **Match Now Playing on a photo backdrop**: the room photo and the Overview sidebar take on a soft tint of the cover art, the same way Color and Gradient backdrops do.

### Fixes

- **Color Clouds on Today** no longer draws a dark line along the bottom of the screen while the Now Playing pill is showing.
- **Tiles that showed an error on load** now fix themselves. When Hemma's icons finished loading after the dashboard had drawn, some tiles showed "ButtonCardJSTemplateError" until you refreshed, most often on phones.
- **Phone media popup:** a playing media player no longer stops short of the status bar and the home indicator in Minimal.
- **Home Assistant's menus** in Minimal are solid instead of see-through.
- **Home Assistant's switches** in light mode show a white knob on a gray track instead of white on white.
- **The full-screen player's volume icons** match: both speakers are filled, as in Apple's player.
- **README images** no longer show a light edge around the popup corners in dark mode.

### License

Starting with 2.5.0, Hemma is licensed under the GNU General Public License v3. Hemma stays free and open source; anyone who builds on its code from now on shares their changes under the same terms. Versions up to 2.4.1 remain under the MIT License, and the credits for Homio and Casora are kept in NOTICE.

## 2.4.1

Fixes for flicker after the dashboard sits idle, dark and white text in Overview, the selected badge, foldable phones and a few Safari glitches.

**After updating, restart Home Assistant.** If a dashboard looks unchanged, clear your browser's cache (in the iOS app, clear the app's cache).

- **No more flicker when you come back to the dashboard.** After the dashboard sat in the background, Hemma refreshed its photos and icons in a way that made them blink. Each one is now ready before it's swapped in, so nothing flashes.
- **Glass with dark text now reads right in Overview.** The room photo is lighter, and the weather, thermostat numbers, media icons and Now Playing turn dark to match. Studio's preview matches.
- **Icons keep their bright colors with dark text**, the same yellow, teal and green as the tiles, instead of darker versions.
- **The selected badge stands out with dark text**, in Glass and Minimal. It turns into a dark pill with white text and a bright icon, so you can always tell which one is selected. A room's Lights and People chips keep dark text too.
- **White text in Overview stays readable by day.** In Minimal the photo now darkens to match when you switch text color or the device switches between light and dark, and in Glass a soft shade behind the title keeps it clear of a bright sky.
- **Minimal's light toolbar pill and tab bar are solid**, so tiles scrolling under them no longer show through.
- **The Home Assistant button always opens HA's sidebar**, even when that browser has the sidebar docked (for example on a second address like homeassistant.local). It slides in over the dashboard without changing your sidebar setting, and a docked sidebar no longer shows behind Hemma's.
- **The dashboard appears in one piece on load**, back button included.
- **Minimal with white text in light mode:** tiles that are off look like darker tinted glass, the notification badge matches dark text, and Home Assistant's own pages use white text instead of dark text on slate.
- **Foldable phones keep the phone layout** when unfolded, with two, three or four tiles across depending on the screen's width.
- **Off tiles no longer lose their icon in Safari** when another tile with the same icon is on, such as two fans with one running.
- **Leaving Home for a room slides cleanly**, without the page dropping for a frame.
- **The plant popup's advice closes smoothly** and the readings stay in place.

## 2.4.0

Hemma's biggest update yet: setup without YAML, a second style, Minimal, alongside Glass, new popups for every tile, three screensavers for your tablet, and a redrawn Energy page.

**After updating, restart Home Assistant.** Your dashboards pick up the new templates on their own, so there's nothing to save. If a dashboard looks unchanged, clear your browser's cache (in the iOS app, clear the app cache).

### Setup

- **Set up without YAML.** Add the integration, open Hemma Studio and follow the setup assistant. Hemma creates its own helpers, registers its dashboard resources and selects its theme, unless you already use a theme of your own. Nothing is written to `configuration.yaml`.
- **A setup assistant.** It checks that uix and button-card are ready, then asks for a layout, a style and your rooms. Your Home Assistant areas are the starting point, and each area's devices are placed in its room for you, likeliest first. A preview shows every tile before anything is created, and you can leave out any tile you don't want.
- **Weather is found for you**, so the greeting shows the forecast without a setting.
- **Setup picks up where you left off** after a reload, and Run setup again in Hemma Studio starts it over.
- **Repair.** If a helper Hemma needs goes missing, Studio says so and creates it again with one tap. If Save is blocked because the dashboard holds something the editor can't keep, Repair puts back Studio's version.
- **Updates reach your dashboards on their own.** After you update Hemma and restart, every Hemma dashboard picks up the new templates, with no need to open Studio or press Save.
- **Coming from 2.3.** Hemma takes over the helpers from `packages/hemma_helpers.yaml`, so you can remove that file, its `packages:` line and the `frontend: themes:` line whenever you like.
- **Export and import.** Export dashboard in Hemma Studio saves your dashboard to a file, and Import from file brings it back, on the same Home Assistant or another one. Export uses the saved version, so unsaved changes aren't included.

### Minimal

- **Minimal, a new style.** Choose Glass or Minimal under Appearance > Style in Hemma Studio. Minimal is a clean, flat look on a solid background in Gray, Sand, Sage, Blue or Rose, and each color has its own darker shade at night. Glass keeps your room photos. Popups, menus, notifications, the screensaver and Studio's preview all follow the style you pick.
- **Match Now Playing.** In Minimal, turn on Match Now Playing under Background and the dashboard takes its color from whatever is playing, going back to your Background color when nothing is.
- **Artwork Color.** With Match Now Playing on, the background blends your Background color with the artwork's, so the room keeps a hint of your color instead of jumping to the cover's.
- **Minimal's accent is a soft ink** instead of Home Assistant's blue, so switches, sliders and selections in Home Assistant's own dialogs match the dashboard.
- **The selected badge turns white** and its icon takes the category's color, teal for Climate, yellow for Lights, and so on.
- **Badges line up with the sidebar.** On a Mac they're the same height as the sidebar's Home pill, and every badge icon is the same size, with nothing clipped.
- **At night the toolbar, buttons and Now Playing sit a shade darker** than the background, recessed rather than lit, and the iPad's tab bar follows.
- **The media popup in Minimal takes one muted color from the artwork**, so each song or show tints it a little differently.
- **Badge text is a point smaller on Mac and iPad**, so the badges no longer outweigh the tiles.
- **Home Assistant's own screens follow Minimal.** Its sidebar is solid in your color, its header and Settings pages use dark text in light mode, and its notices, like a new frontend version, turn light.
- **No glass glow on taps in Minimal.** The iPad's tab bar answers by moving its selection, and the top right buttons dim for a moment; Glass keeps its glow.
- **Opening a dashboard on a new device starts in Minimal**, without a flash of Glass first.
- **Backdrop.** Minimal sits on your room photo with a soft blur, a gradient, or a flat color, and Light mode text chooses dark or white text by day.
- **Separate phone choices.** Phone backdrop and Phone light mode text let the phone use its own backdrop and text color, while Mac and iPad keep theirs.
- **At night the toolbar, tab bar, back buttons, badges and notification cards share one dark fill**, and off tiles, popups and notification cards are tuned for each text color so everything stays easy to read.
- **Minimal fixes:** the Energy tile's icon stays neutral until it's active, popup buttons are flat in light and dark, light-mode popups use dark icons, battery percentages are easier to read, and the tab bar and buttons on iPad no longer have a hairline edge.

### Dashboard

- **Glass in light mode can use dark text.** Set Light mode text to Dark in Hemma Studio and Glass lays a light wash over the photo with dark text, buttons and icons by day; at night it goes back to white.
- **Glass badges follow the text color.** With dark text they're a light pill with deeper icon colors that hold up on white; with white text, and at night, they're a translucent gray pill with softer colors.
- **Glass photos are sharper**, blurred just enough to keep text and tiles readable, so the rooms are easier to see. At night a soft lift keeps dark photos from turning black, and the grain over the photo is lighter.
- **Glass on phones fills the screen with the room photo.**
- **More room on Mac and iPad.** The side margins in Focus are narrower, so the greeting, badges and tiles sit closer to the left edge and the top right buttons closer to the right.
- **Category pages sit higher** when the sidebar is open, level with the toolbar.
- **The top right pill's edges match the tab bar's.**
- **The ... menu dims Now Playing** behind it, as Notifications do, so the two never stack.
- **Pages open at their final width with icons already drawn**, instead of resizing or filling in after they appear.
- **Badges no longer slide up and snap back** when a page's badge row rebuilds.
- **A selected badge's icon takes a deeper color**, so yellow and mint read clearly on the white pill.
- **On a Mac with the sidebar closed, a category page's back button sits below the clock** instead of on top of it.
- **On the iPad, content blurs as it scrolls under the top bar in Safari too.** With Minimal on a photo, it fades under blur alone, with no color tint.
- **A swipe up or down that starts on a scene tile scrolls the page.**
- **Light and dark mode follow your device as it changes**, with no refresh.
- **The sidebar's Climate and Lights icons no longer blink** in Safari when a page loads or you switch rooms.
- **In Overview with the sidebar open, a room's small title sits beside the back button** as you scroll.
- **A refresh shows the dashboard all at once.** The top right buttons and the iPad's tab bar no longer appear ahead of the page.

- **Glass badges on a Mac match Minimal's height**, 44 points like the sidebar's Home pill, with their text a point larger.
- **A new header on Mac and iPad.** The greeting sits beside a large weather reading with the condition and the day's high and low, and the badge row lines up on every page. On a Mac the date sits above the clock in the sidebar, with the greeting on the clock's line and the badges level with Home; the iPad leaves the date to its status bar.
- **A cleaner phone header.** In Minimal the date is gone, since your phone already shows it, the weather sits beside the bell, and everything below moves up. Long names shrink to fit one line.
- **Now Playing shows one tile on Home.** When more than one thing is playing, the Now Playing title gets an arrow that opens the Media page with everything. It works the same on every device, in both styles.
- **The Energy page is redrawn like Screen Time:** the day's total, stacked bars by device with an average line, Day, Week and Month, and a device list with each device's share. Tap a device to see it alone, tap a bar to read its hour, and long press a device for its details.
- **The Energy page on phones** puts the chart and its device list together in one Devices card, with a capsule Day, Week and Month control and All Devices at the right end of its row.
- **Notifications on phones blur the whole screen behind them**, like iPhone Notification Center, and the header stays in place.
- **Opening Notifications no longer hides the weather.**
- **Moving between categories on Mac and iPad is instant.** Only leaving Home slides the category page up.
- **On phones in Minimal, the badge row fades into the header** as you scroll, like everything else.
- **Tiles no longer slide in.** The dashboard appears at once, on first load and when you come back to it.
- **Now Playing's artwork crossfades** between tracks.
- **The iPad's status bar battery is dark in light mode**, like the time beside it.
- **Coming back to the Home Assistant app shows the dashboard as you left it**, with no blank screen, even when iOS has reloaded the app in the background.
- **The phone's weather condition is a little dimmer**, so the temperature leads.

### Screensavers

- **Three screensavers for wall-mounted iPads**, set up in Hemma Studio's Screensaver section, and colors that match your dashboard by day and at night.
- **Today** shows the date, a clock and the weather, plus a widget of your choice: your calendars, Home at a glance (locks, lights, inside temperature and notifications) or nothing. Whatever's playing takes the widget's place, with Play and Pause. Tap the weather for the week's forecast, or the notifications for the list; tapping a notification wakes the dashboard with it open.
- **Up Next.** With nothing left on today's calendar, the calendar on Today shows what's coming up instead, each event with its day.
- **Clock** fills the screen with one of two faces: Numerals, huge numbers in your Background color with the date in the corner, or Classic, with ticks out to the screen's rounded corners. Both take your Background colors, or the artwork's color while something plays, and have a smoothly sweeping second hand, a dark version at night, and a Now Playing pill that pops in while music plays.
- **Recently Added** shows your newest Plex posters over their backdrop, the current one centered with its title, then the episode (like S01E04 · Vibes Are Rancid) or the genre and year, then its runtime and when it was added.
- **Background** follows your dashboard's color, any of Hemma's colors, black, or the artwork of whatever's playing.
- **The screensavers follow light and dark mode.** When the dashboard switches, the screensaver eases into its day or night colors over a couple of seconds.
- **Slide or fade.** A new Transition setting slides each screensaver in from the right instead of fading when they take turns.
- **Classic's ticks and hands sit at true clock angles** along the screen's edge, so the corners hold minute ticks rather than hour ticks.
- **The screensaver comes back after a reload**, instead of leaving the iPad on the dashboard until it times out again.

### Popups

- **Popups for every tile.** Tapping a tile on desktop or tablet grows its popup out of the tile, and on phones it opens full screen and swipes down to close. Every kind of tile has its own popup: lights, climate, fans and air purifiers, humidifiers, locks, covers, vacuums, media, plants, energy, network, batteries, updates, cameras and Recently Added.
- **Lights.** A brightness capsule, your favorite colors and a color or white picker. A light group's list button opens every light in it, each with its own dimmer.
- **Climate.** A dial for the temperature, and Mode, Preset, Fan and Swing as labeled tiles. A climate group lists its rooms, and tapping a room's circle turns it on or off as the dashboard tile does.
- **Fans and air purifiers** have a speed control and labeled tiles for Power, Mode, Oscillation and Direction, so nothing changes on a single tap.
- **Humidifiers** have a level control and state and mode menus.
- **Covers.** A group's list button opens each cover with its own position bar.
- **Locks** list every lock in a group, and a lock reached through two integrations shows once.
- **Vacuums** read Ready on both the tile and the popup, and Send to Dock lines up with the corner buttons.
- **Media.** Artwork fills the popup, with 10-second skips for video and volume buttons for players without a volume level. Games from Steam and PlayStation show the game's own art.
- **Recently Added** swipes through your newest posters over a wash of their colors. Tapping a poster opens its details over the title's backdrop, and tapping it again goes back.
- **Cameras.** A Cameras section on Home, in each room and on the Security page, and a full-screen camera view with a timeline of today's motion and doorbell events. On phones the camera shrinks back onto its tile when you close it, and the tile keeps the last frame you watched.
- **Energy, network, battery and update popups** with clean, flat charts. Energy costs show cents at full size, and network rows color by direction.
- **New menus in popups.** On phones and tablets a menu grows out of its selector as glass and shrinks back into it; on desktop it appears at once and fades away. Menus stay centered on their selector and never cover the popup's main control.
- **Popup titles stay put when you scroll**, behind the same frosted veil on every popup.
- **Glass buttons in popups light up where you touch them**, like the dashboard's.
- **A full-screen player.** The expand button in a media popup opens the player full screen over the artwork's colors. Games show who's playing and how long the session has run, Plex shows who's watching, the device, the stream and the connection, and closing it shrinks the artwork back into its tile.
- **The Plex popup fits without scrolling** on every device.
- **The Updates popup on phones** matches the Mac and iPad, with Update All at the bottom.
- **Phone popups are sized like iPhone controls**: tall rounded sliders, the title and status in the same place on every popup, and smaller phones shrink the slider so nothing overlaps.
- **Plants.** A compact popup with the plant's readings, and on Mac and iPad they're one list, with any reading out of range in orange and each row opening its sensor's details. An Assessment card that checks the last week of readings against the plant's needs using Home Assistant's AI Task and says what to do. Tap it and it grows over the readings to show the full advice, with Check Again at the bottom. Choose the AI under AI for assessments in Hemma Studio; without one, the card stays hidden.
- **The Now Playing tile's shadow stays put** when its waveform turns on or off.
- **The full-screen player slides up cleanly in Safari**, without a half-drawn band at the bottom.

### Hemma Studio

- **The sidebar entry is called Hemma Studio.**
- **The Stacked screensaver's preview shows the weather**, as it does on the dashboard.
- **Hemma Studio's Appearance settings are simpler.** Background picks the color and shows its light and dark shades side by side, Match Now Playing sits right under it, and Wallpaper (your room photos) only appears when the style uses photos. Studio's preview matches the dashboard in Minimal, including the one-tile Now Playing.
- **The screensaver's Preview button uses your settings**, so you can try each Background color from Studio.
- **Hemma Studio:** the line above the greeting can show the date and weather together, and on phones each Background color in the dropdown shows its day and night shades.
- **Studio's preview matches the dashboard more closely**: Now Playing and Cameras side by side on Overview, the Glass photo and its wash, the narrower margins, the Media count, the top right pill lined up with the tab bar, the weather line on the iPad, and Minimal Overview's columns.
- **Studio's preview matches the dashboard** in both styles: the back button beside a category's title, Climate's temperature, humidity and air quality row, the selected badge's color, and badges that keep their fill on hover.

### Everything else

- **Hide your own arrivals and departures.** Turn off My arrivals and departures under Notifications > Advanced in Hemma Studio and each person stops seeing notifications about themselves, including from a second account under the same name; everyone else's still show.
- **The phone follows your notification settings.** Studio's Notifications switches used to apply only on Mac and iPad; after a Save, the phone uses them too.
- **Battery icons match iOS 27's**, and a charging device shows the green battery with its bolt instead of a dimmed row.
- **The Media page on phones keeps Now Playing** when you switch to it from another category.
- **The notification count stays inside the iPad's button pill**, instead of being cut off at its top edge.
- **The Network popup's Reboot confirmation** reaches the bottom of the card on phones.
- **The Security badge counts the devices in its "One badge each" slots**, reading "1 Unlocked", "2 Open" or "3 Alerts". Hemma Studio adds Door or Window and Garage or Gate to the slot menu, and its preview words each device by its kind. On phones, the home-wide Security badge also counts door and window sensors that belong to a room. Reported by [@Eunanibus](https://github.com/Eunanibus) in [#92](https://github.com/willsanderson/Hemma/issues/92).
- **Hemma Studio checks button-card's version.** An older button-card loads but lays tiles out wrongly, so Studio now asks you to update it in HACS when it's older than 7.0.0. Reported by [@awildeone](https://github.com/awildeone) in [#93](https://github.com/willsanderson/Hemma/issues/93).
- **Status badges.** Show any device's state as a badge, like a robot vacuum that's Cleaning or a washer with 12 min left, on Home and on the rooms you choose. Each state gets its own color, icon and optional text, or hides the badge, and the wording comes from Home Assistant so it's already in your language. Set them up under Badges > Status in Hemma Studio. They're stored by the integration, so once your dashboard has been saved in Hemma after updating, a badge you add shows on every dashboard and device right away. Suggested by [@krazylenni](https://github.com/krazylenni) in [#88](https://github.com/willsanderson/Hemma/discussions/88).
- **Material Design Icons for Status badges.** When Hemma's icons don't have what you need, search the full Material Design set that Home Assistant already includes. They take the badge's color and size like Hemma's own icons.
- **Choose what a tap does on each tile.** A new Tap setting in each tile's settings in Hemma Studio: Normal, Ask First, which asks before a tap turns something on or off, locks or unlocks, or changes the temperature, or View Only, which shows the tile's state and ignores taps and holds. On desktop and tablet, Ask First's question grows out of the tile you tapped. Once you press Save it applies on every dashboard and device, so a phone or tablet you hand to someone else can't change things by accident. Suggested by [@aussielabber](https://github.com/aussielabber) in [#84](https://github.com/willsanderson/Hemma/issues/84).
- **Your own icons work as room icons.** Icons you add to `/config/www/hemma/icons/` now show in the dashboard's sidebar and in Hemma Studio, and Studio's room icon menu lists them under Your Icons. You can remove any workaround script you added for this. Reported by [@Eunanibus](https://github.com/Eunanibus) in [#91](https://github.com/willsanderson/Hemma/issues/91).
- **New icons:** washer, dryer, dishwasher, garage open and closed, status, and dining, which a room named Dining Room picks automatically.
- **The Security badge watches your locks** when you haven't chosen any, and a lock added through two integrations counts once.
- **An empty room page lists the room's devices.** A category page with nothing set, like a room's Climate page, now shows the devices Home Assistant has in that area, starting with the ones its badge sums up.
- **Status badges in a room's badge row match the other badges** in size and weight.
- **Studio's preview shows Motion and Occupancy as the dashboard does**, like "16 minutes ago", instead of Not Detected or a months-old time.
- **Hemma Studio on phones follows iOS sizing:** 17 pt text, taller rows, larger back and + buttons that match the dashboard's, and slightly tighter corners on the section cards.
- **The day and night photos in Appearance span the card**, lined up with the fields above them.
- **Swedish covers Status badges and the Tap setting.**
- **Adding a night photo no longer hides a room's photos.** Studio used to ask for a name and point the room at it, so typing anything other than the day photo's name left the room on a set with no day image: both slots went empty and the field said "not on disk". The night photo now always joins the room's current day photo without asking, and a room still on a demo photo is asked for a day photo first. The name prompt suggests the room's name instead of the demo photo's, so accepting it can't replace the demo photo for every other room, and names ending in -demo or -night are refused. A set with only a night photo now shows in the list as "no day image". Reported by [@Eunanibus](https://github.com/Eunanibus) in [#89](https://github.com/willsanderson/Hemma/issues/89).
- **Hemma Studio opens your Hemma dashboard in a new browser.** With nothing remembered, it picked the first dashboard in the list, such as Map, and said "This dashboard has no pages", and Save there would have written over it. Studio now reads each dashboard to find the one Hemma made, whatever it's called, and shows the welcome screen when there isn't one. Reported by [@Eunanibus](https://github.com/Eunanibus) in [#90](https://github.com/willsanderson/Hemma/issues/90).
- **Saving no longer silently overwrites changes made elsewhere.** If the dashboard was saved from another tab, another browser or Home Assistant's own editor after you opened it in Studio, Save now asks first: Replace those changes with yours, Reload to pick them up, or Cancel. Suggested by [@Eunanibus](https://github.com/Eunanibus) in [#89](https://github.com/willsanderson/Hemma/issues/89).
- **Studio remembers your dashboard across browsers.** The last dashboard you edited is kept with your Home Assistant user, so a new browser or device opens it too, not just the one you last used.
- **A remote for your TV in the media popup.** Players with a remote in Home Assistant get a remote button left of the controls: a touch area to swipe and tap like the Siri Remote (press and hold included), Play/Pause, Back, Home, power and volume. On an iPad it opens full screen, and on a Mac the touch area becomes a clickpad ring you click. The room pill switches between your TVs, each with its icon. It works with Apple TV, Roku, Android TV and Google TV, Samsung, Philips and Sony Bravia.
- **Apps and Speakers next to the media controls.** An Apple TV or TV lists its apps to open; Sonos speakers that can group show a speaker picker with a volume bar for each.
- **Long titles scroll** in the media popup, as they do on the Now Playing tile, and the 10-second buttons show "10" when the app skips ten seconds (YouTube) and plain arrows otherwise.
- **Menus fit the screen.** A long menu, like an Apple TV's apps, stays on screen and scrolls, and menus near the bottom of a popup open upward.
- **A lock tile reads "Door Open"** while a door sensor set for it is open, and its popup says so too.
- **Tapping a Status badge opens that device's popup**, sliding up, for lights, fans, purifiers, covers, locks, media, thermostats and vacuums.
- **Vacuums use orange**.
- **The room photo no longer loses its right side** when you come back to the Home Assistant app on an iPad.
- **Template names from 2.3 still work.** `hemma_popup_light`, `hemma_popup_energy`, `hemma_popup_network`, `hemma_popup_recently_added` and `hemma_climate_popup` were replaced by new popups; a dashboard that lists one directly now opens the new popup.

## 2.3.4

- **Hemma installs and updates its own theme.** The theme is still a normal Home Assistant theme in `/config/themes/hemma/`, but Hemma now writes it there on setup and replaces it on every update, so it can never fall behind the dashboard again. Don't edit that file: to make your own version, copy it and give the theme a new name. If your copy had changes, Hemma saves it once to `/config/hemma_backups/` and says so under Settings > Repairs. Repairs also tells you when the theme isn't loading, with the line to add to `configuration.yaml`.
- **Adding the integration links straight to setup.** The success message now has an Open Hemma link to create your dashboard, instead of leaving you to find Hemma in the sidebar.
- **Icons, fonts and demo room photos come with the integration.** New installs no longer copy `www/hemma/`, and HACS keeps these up to date with everything else. Hemma also registers its font stylesheet for you, and moves an existing one over. Your own room photos stay in `/config/www/hemma/rooms/` and still win over a demo photo with the same name. Keep that folder for now: dashboards you haven't saved since updating still read from it.
- **The phone dashboard no longer jumps up and down.** A row whose tiles were all hidden, such as a Favorites row with nothing to show, kept reappearing for half a second whenever any entity updated, pushing everything below it down and back. Reported by [@furiaceka87](https://github.com/furiaceka87) in [#87](https://github.com/willsanderson/Hemma/issues/87).
- **Now Playing opens and closes smoothly on Overview and on phones.** The page below eases into motion and settles gently instead of being shoved, and each tile fades in with a slight settle, its glass, tint and blur included, instead of being wiped in by the opening section. Press Save once in Hemma for the full fade; until then the tiles fade their contents and blur.

## 2.3.3

- **Hemma Studio no longer says UI eXtension is missing when it is only waiting to be added.** Downloading it in HACS is half the setup; Studio now tells you it still needs adding under Settings > Devices & services and links straight there, or says when it was added but failed to start. Reported by [@mauromortier](https://github.com/mauromortier) in [#85](https://github.com/willsanderson/Hemma/issues/85).
- **Choose the sidebar's icon color.** Pick any of Hemma's colors under Layout > Sidebar icons in Hemma Studio. The default is a slightly brighter Hemma teal, so the icons stand out against the sidebar's glass and still match the tiles and badges.
- **No more blurred band behind Notifications on phones.** The title uses the same soft text shadow as on tablets and desktops, and "No recent notifications" adds only a barely visible patch behind it.
- **Desktop notifications in dark mode diffuse what is behind them like macOS's**, so a bright tile under a card reads as a soft glow instead of a shape.
- **Notification cards and buttons have even edges on iPhones.** Their dark outline was a pixel heavier along the bottom and right; it is now the same all the way around.
- **Crisper notification edges on iPhones in light mode**, measured off iOS 27: a clear dark hairline down the sides that fades smoothly into the rounded corners, a bright line along the top and a brighter one along the bottom, on the cards and their buttons alike.
- **Stacked notifications show their count in a light gray pill in light mode**, as macOS does, instead of a dark circle.
- **Notification buttons match the cards on phones and tablets.** Show less, Clear and the top Clear button have the cards' soft glow and shadow instead of looking flat, and a group's name no longer shows a clipped box around its shadow.
- **Show less has a down arrow** matched to iOS 27's, resting on the text's baseline with the same spacing and text size, both Clear buttons are the same size, and the expanded top button reads Clear instead of Clear All.
- **The Notifications title on phones is bold**, matching tablets and desktops, at a size just above the group names.
- **A group's Show less and Clear buttons no longer shift as it opens.** They kept their glass during the animation instead of gaining it a moment after.
- **Notifications keep clear of the header on phones.** Opened after scrolling down, the panel's Clear button no longer touches the bottom of the header's frosted band.
- **The phone's top right pill has matching edges.** Its dark edge line was thicker on the left than the right on iPhones; both sides now match.
- **Clear All clears everything at once.** The notifications, the Notifications title and the Clear All button leave together, instead of the title waiting for the cards and the button briefly coming back. On phones, the page title and weather fade back in as they go, as one cross-fade.

## 2.3.2

- **New on Plex shows up in Notifications.** Movies and episodes added in the last three days appear with their poster, and tapping one opens Recently Added. Several stack into one Plex group. Turn it off with Recently Added in Hemma's notification settings.
- **Notification settings are in alphabetical order** in every language, and the Recently Added and Plants switches take Plex's orange and the plant tiles' green.
- **Notifications close once you clear the last one**, instead of leaving "No recent notifications" over the dashboard. That line now only appears when you open Notifications with nothing new.
- **Opening a notification clears it**.
- **With nothing new, the phone's title stays put.** Only the weather steps aside for the "No recent notifications" line; the title waits until there are notifications to show.
- **Swiping a notification reveals a glass Clear button**, styled like the notifications themselves. It grows out of the card's edge as you swipe, so the two never pass through each other, and it replaces the red button, whose color bled into the card beside it.
- **Custom cards work in the tile row.** A card added with Custom card showed [object Object] and ignored taps; it now draws and responds like it does on any dashboard. Reported by [@aussielabber](https://github.com/aussielabber) in [#84](https://github.com/willsanderson/Hemma/issues/84).
- **Motion and Occupancy show when they last saw someone**, like "11 hours ago", instead of Not Detected. The time comes from Home Assistant's history, so a restart doesn't reset it. On cameras it also reads the device's last-activity sensor, since Ring's motion event can stop updating.
- **Now Playing tiles on Overview share one height.** A source without playback controls matches the tiles that have them, even when the row wraps.
- **Now Playing slides in and out on Overview.** When something starts playing, the section opens and eases the rest of the page down, and it closes the same way when playback stops, instead of popping in and out.
- **Now Playing's title and artist sit closer together**, spaced like a lock screen player instead of drifting apart.
- **Discord games keep their artwork.** When the Discord integration briefly drops a game's image, the tile keeps showing the last one it had instead of going blank.
- **Now Playing is the same tile on every device.** Tablets use the desktop and phone tile instead of a smaller copy, and the space above and below the artwork now matches the space beside it.
- **Opening Notifications no longer dims the pill above it** on tablets.
- **No more white haze above the first notification** on phones and tablets. The blur behind the Notifications title reached into the top card and smeared it upward.
- **The tablet's nav bar keeps its dark edge on both ends.** Depending on the room names, Safari could drop the line on the right side.
- **The tablet's nav bar and top right pill catch a little more light** along their top and bottom edges, closer to the notifications' glass.
- **Swedish picks up the newest strings**, including the greetings, thanks to [@DewGew](https://github.com/DewGew) in [#83](https://github.com/willsanderson/Hemma/pull/83).

## 2.3.1

A quick update with fixes for 2.3.0, and a refreshed Notification Center on phones and tablets.

### Notifications

- **iOS-inspired restyle on phones and tablets**, with larger cards, text and touch-sized buttons, and softer glass edges.
- **Readable anywhere.** The title and group headers carry their own soft blur, so they stay clear over tiles as well as the photo.
- **Scrolling the dashboard closes Notifications**, the way a popover does.
- **Light mode is better balanced** between the top and bottom edges.

### Fixes

- **Swiping a notification** now stops beside the Clear button instead of running off the panel, and a stack slides as one.
- **Switching between Overview and Focus** is instant after saving in Hemma.
- **Now Playing keeps its width** in Focus when the source has no playback controls.
- **Stacked notifications** no longer show the card behind through the glass.
- **In landscape on the phone**, the top right buttons stay clear of the screen's edges.

**After updating, restart Home Assistant and reload the dashboard.** The Now Playing fix also needs one Save in Hemma.

## 2.3.0

**After updating, restart Home Assistant, then clear your browser's cache if Hemma looks unchanged.** On the iOS app that means clearing the app cache; in a desktop browser a hard reload usually does it. The new options and template changes also need one Save in Hemma Studio.

This release brings a new design to tablets and desktop: a sidebar, a page for each category, and a second layout, Overview. The tablet also picks up the phone's design, with the same badges, tiles and filter pages.

### Two layouts

- **Overview, a new layout.** Home shows the greeting and badges at the top, then Now Playing, your scenes in one row, your favorites and each room's tiles. Each room opens as a page of its own tiles, with the room's sensor chips at the top.
- **Focus, Hemma's layout, stays the default.** The big room photo, the room name and a row of tiles, as before.
- **Choose per device.** The new **Layout** section in Hemma Studio sets the desktop and the tablet separately. The tablet follows the desktop unless you change it.
- **Overview on desktop** keeps the sidebar open. The title sits in the toolbar row level with the clock, with the weather beside the buttons, and tiles have smaller corners.
- **Smart Sort** moves active tiles to the front, in both layouts. On Overview, rooms are packed in rows with no gaps before a later tile.

### The sidebar

- **A sidebar.** Tap the sidebar button in the nav bar to open it. It lists Home, your rooms and your categories, and both lists fold away.
  - On desktop the button is the first item in the tab row. In Focus, ⌃⌘S opens and closes it.
  - **Scenes** sits under Home and opens a page with all your scenes. Overview shows your scenes on Home instead.
  - **Home Assistant** in the **...** menu opens Home Assistant's own sidebar. It replaces the faint menu button in the top left corner on tablets and desktop. YAML dashboards get the **...** menu too, with Refresh and Home Assistant.
  - In landscape, and on desktop, it moves the room aside and stays open while you switch rooms. Overview starts the page 20pt after it on a tablet and 15pt on desktop, and Focus leaves a little more room. On desktop the clock moves into the sidebar, and the top right buttons and Now Playing move in to match. Drag its edge to make it a little wider or narrower.
  - In portrait it opens over the page and closes as you pick a room.
  - Rooms with motion show a motion icon.
  - Turn on **Open sidebar on load** under Layout to have it open when the dashboard loads.

### Category pages

- **A page for each category.** Tap Climate, Lights, People, Media, Security or Energy in the sidebar to see that category's tiles from every room, the way the phone's filter pages work. It has the phone's badges and sub-badges at the top, and tapping a badge switches category. A category with nothing in it is left out of the sidebar.
- **Lights lists every light on its own**, with its brightness, rather than one tile per room. A light group inside a room stays one tile and shows All On or how many are on.
- **Scenes that touch a category** show at the top of its page.
- **Badges open their category page**, as they do on the phone. On Home a badge shows that category across the whole house; in a room it shows just that room. Tap the selected badge again to close the page. The rows of sub-badges that used to open under the badges are gone; the category page shows them at the top.
- **An Energy page.** Your Energy tile, plus today's usage by the hour and each device's total, from the devices in your Home Assistant Energy settings. Tap either chart for the energy popup.

### Motion

- **A category page rises from the bottom** while the room sinks back, and when it closes the room comes forward again, title, badges and tiles together. Switching categories changes the page in place.
- **Home to a room slides**, and back to Home slides the other way, with the room's photo drifting in under it. Moving between rooms swaps them with a quick fade.
- **Overview moves the moment you tap.** The room's page and its photo change in the same frame, and Home Assistant catches up once the slide has landed, so the motion never waits on it.
- **The dashboard loads in one piece.** On desktop the clock and the page no longer slide into place, and Overview appears whole, already sorted, instead of the greeting first and the tiles after it.

### New on tablets

- **A new nav bar.** Neutral glass that keeps the color of the photo behind it, with light edges at the top and bottom, a fine dark line at each end, and room names in the system font. It shows the rooms that fit in landscape, and Home, the current room and Scenes in portrait. The sidebar button is a simple outline the height of the text.
- **The top buttons share one glass capsule**, with the Now Playing waveform inside it. Desktop keeps its separate buttons.
- **A status bar.** The time and date sit at the top left and the battery at the top right. Choose the battery sensor under General > Status bar.
- **The sidebar and back buttons are true circles** of glass, lit from the top left, and glow softly when pressed, as the nav bar does.
- **The Lights and Batteries popups use the whole screen.** They no longer stop short of the bottom, and what you scroll past slides under the header behind a blur instead of being cut off.
- **Tiles are a little tighter** on tablets and desktop.

### Notifications

- **Notification Center.** The bell slides your notifications in from the right edge as macOS-style floating glass cards. Tap one to open it. Hover over a card and click its ✕, or swipe it left on a touchscreen, to clear it; the ✕ beside the title becomes Clear All. On a phone the cards line up with your tiles, and the weather steps aside while it's open. With nothing new, "No recent notifications" slides out under the bell.
- **Light and dark.** In light mode the cards are a bright frost with dark text; in dark mode, a darker glass. They follow Home Assistant's dark mode setting.
- **Clearing syncs.** Clear a notification on one device and it's gone on every device and for everyone using the dashboard.
- **Repeats stack.** Several notifications from the same thing fold into one card with a count and the others peeking out beneath it. Tap it to fan them out under their own header, with Show less and a ✕ that clears the group.
- **Safety alarms are marked Time Sensitive** and stay at the top while they are still going: smoke, carbon monoxide, gas, water and a triggered alarm. Everything else is newest first.
- **Times at a glance:** "now", "12m ago", then the clock time for earlier today, then Yesterday or the day of the week.
- **A second line only when it adds something:** the room for doorbells, locks, doors, alarms and carbon dioxide, or the level for a low battery. A dot marks anything new.
- **A long list fades softly at the bottom edge** while there's more to scroll.

### New everywhere

- **A greeting on Home.** Set Home > Appearance > Title to Greeting for "Good morning" in place of the room name.
- **Show the date, and choose where the weather goes.** Hemma Studio has a new Weather and date panel under General. Pick what sits above the room name, the weather or the date, and the other one moves next to the time. Nothing changes until you use it. Requested by [@DewGew](https://github.com/DewGew) in [#81](https://github.com/willsanderson/Hemma/issues/81).
  - With the weather above the room name, **Conditions** shows its icon (74° ☀), a description (74° Sunny) or just the temperature.
  - **Show date** adds the date next to the time, and **Show on** chooses desktop, tablet or both.
  - **Date style** switches between Tue Sep 29 and Tuesday, September 29. The date follows your Home Assistant language and date format.
  - The weather section can show °F or °C after the temperature.
- **The weather icon is a little smaller on tablets and desktop**, with more room between it and the temperature.
- **One tile switch.** Tiles with a switch use the same size everywhere.
- **The ... menu uses the notifications' glass**, light or dark to match Home Assistant, with the same bright edge along the top.
- **Badge names are semibold** instead of bold, in whichever font you picked in Hemma Studio.
- **The phone's room popup shows every light** as its own tile.
- **Performance mode covers the new glass.** The nav bar, sidebar buttons, category pages and Now Playing turn solid too.
- **Hemma Studio's options slide in.** Settings that only apply once you turn something else on now appear and disappear in place, instead of the whole panel redrawing.
- **Hemma Studio's preview follows the new layouts.** The tablet and desktop previews show Overview and the sidebar, and you can tap the preview's nav bar, weather, date or time to go straight to their settings.

### Translations

- **Swedish is almost complete**, about 97% of Hemma, thanks to [@DewGew](https://github.com/DewGew) in [#80](https://github.com/willsanderson/Hemma/pull/80).
- **Weather conditions are translated on the phone**, also from [@DewGew](https://github.com/DewGew) in [#82](https://github.com/willsanderson/Hemma/pull/82).

### Fixes

- **Restarting Home Assistant no longer rings the doorbell.** A Ring doorbell resets on every restart, and each restart showed up as "Front Door rang".
- **The Scenes row scrolls out to the edge** on Overview instead of being cut off short of the sidebar.
- **Phone filter pages open in the right place.** The first time you opened one it could sit too high, with the rooms under the badges.
- **Phone filter pages no longer jump after a dashboard change.** Once the dashboard had been edited or Hemma updated, every badge's page slid up too far and then snapped down until you reloaded.
- **The Climate filter page shows its tiles.** It could open with only the sub-badges and nothing below them. Favorites could go missing the same way.
- **The phone no longer opens too low.** A cold start could leave a gap the height of Home Assistant's header above the page.
- **The room photo fills the screen on a tablet.** After rotating, or coming back to the app after a while, it could stop short of the right edge until you changed rooms.
- **Ready for Home Assistant 2026.10.** Changing rooms with the sidebar open could close it and open it again each time.
- **The Now Playing title scrolls again** when it's too long to fit.
- **Hemma Studio fits an iPad screen** instead of scrolling slightly.
- **Hemma Studio's preview stays put.** It could jump when you switched sections, and after a refresh it could load too high and then drop into place.
- **The Air Quality sub-badge in the preview matches the dashboard.** It read the sensor's raw state, so the preview could say good while the dashboard said Excellent.
- **Return to Home when idle resets everything on a tablet.** A category page or the sidebar could stay open over the Home screen.
- **`input_select.hemma_expanded_row` is gone** from `packages/hemma_helpers.yaml`, with the automation that opened it when media played. Nothing has used it since badges started opening category pages; remove it from your own copy if you keep one.

## 2.2.0

**If Hemma looks unchanged after updating, clear your browser's cache.** On the
iOS app that means clearing the app cache; in a desktop browser a hard reload
usually does it. The template fixes below also need one Save in Hemma Studio.

Hemma now follows your Home Assistant language, on the dashboard and in Hemma
Studio. Only a little of it is translated so far, so this release is mostly
about making translation possible. If you'd like Hemma in your language, see
**Translating Hemma** below.

### Translations

- **Hemma uses your Home Assistant language.** Words Home Assistant already
  translates, like On, Off, Locked, Home and Away, now come from Home
  Assistant, so they match the rest of your setup. Everything else Hemma says
  is in one translation file, about 980 lines covering the badges, tiles,
  popups, notifications and all of Hemma Studio. Anything that isn't
  translated yet shows in English. Requested in
  [#68](https://github.com/willsanderson/Hemma/issues/68).
- **Swedish is the first language.** The badge and filter names, the People
  badge and Hemma's setup dialog are in Swedish, thanks to
  [@DewGew](https://github.com/DewGew) in
  [#77](https://github.com/willsanderson/Hemma/pull/77). The rest is still
  English for now.
- **Numbers and money follow your settings.** Decimals, thousands separators
  and currency now use your Home Assistant profile and currency, so a Swedish
  setup shows 0,4 kWh and 1 588 ppm. In English you'll only notice a thousands
  separator: 1588 ppm is now 1,588 ppm.

### Translating Hemma

Copy `custom_components/hemma/translations/dashboard/en.json`, name it after
your language (`de.json`, `fr.json`), and translate the text on the right of
each line. You don't have to do it all at once. Anything you leave out stays in
English. When you're happy with it, open a pull request.

To try it on your own Home Assistant first, put the file in that folder and
reload the Hemma integration. There's nothing to run. The
[README](https://github.com/willsanderson/Hemma#translating-hemma) has the
details, including the few things to leave as they are.

### Also new

- **Favorites can be renamed.** Hemma Studio has a new Name on phone field
  under Home > Appearance, just below Room name, so you can call it anything,
  in your own language too. Nothing changes until you use it.

### Fixes

- **Tiles that only show when needed no longer push the page down.** Tiles
  like Plex Recently Added and Updates used to draw at full height on load and
  then collapse, which moved everything below them. Closing a filter could
  also leave extra gaps.
- **Switching Home Assistant's language no longer breaks tiles.** For a moment
  after switching, some tiles showed a ButtonCardJSTemplateError until you
  refreshed.
- **No more error toast when Home Assistant restarts.** A dashboard open
  during a restart could show "Failed to perform the action
  input_datetime/set_datetime". Reported in
  [#78](https://github.com/willsanderson/Hemma/issues/78) by
  [@SH1FT-W](https://github.com/SH1FT-W), who also tracked down the cause.
- **The Lights badge counts rooms set up with only a light group.** It used to
  say All Off no matter how many lights were on.
- **The Air Quality badge agrees with its popup.** With high CO₂ the badge
  could say Excellent while the popup said Poor. They now use the same reading.
- **One notification per door.** A lock with a built-in door sensor plus a
  separate contact sensor listed "Front Door is open" twice.
- **The battery popup is the right width.** With no low batteries it could
  open at double width, because a low battery somewhere else in the house
  counted too.
- **Now Playing shows up right away on a phone.** On a fresh load it could
  stay hidden for a few seconds.
- **Even spacing above Scenes on a phone.** With nothing playing, Scenes sat
  about 8px lower than the other sections.
- **The skip forward button is no longer cut off** on a phone, and play and
  pause lost the faint ring it had at rest. A follow-up to
  [#74](https://github.com/willsanderson/Hemma/issues/74).

## 2.1.2

**If Hemma looks unchanged after updating, clear your browser's cache.** Hemma
stamps its scripts so a browser should fetch the new ones, but Home Assistant's
frontend caches hard enough that the stamp does not always win. On the iOS app
that means clearing the app cache; in a desktop browser a hard reload usually
does it. Template fixes also need one Save in Hemma Studio, as in 2.1.1.

- **Each phone keeps its own filter.** The overlay you get from tapping a badge
  or a room header was stored in a Home Assistant helper, and a helper is one
  value for the whole house, so two phones open at the same time drove each
  other: tapping Lights on one opened it on the other, and closing it closed
  both. Each device now remembers its own. The helper is still set, so anything
  you automate against it keeps working, and the other phones simply ignore it.
  Reported in [#76](https://github.com/willsanderson/Hemma/issues/76).

- **The skip buttons use rounded glyphs.** Previous and next were the triangle
  and bar from Material. Music players, the iOS now playing sheet and Control
  Center all use two rounded triangles with no bar, and Hemma's play and pause
  already came from that set, so the two of them stood out. They sit slightly
  smaller than play and pause and are nudged off
  center because a triangle looks heavy on its flat side. The faint ring that
  sat behind them at rest has gone with it: those two buttons carried a halo
  three times stronger than play's, which on a flat card read as an outline
  nobody asked for. Suggested, with the glyphs, in
  [#74](https://github.com/willsanderson/Hemma/issues/74).

- **Conditional cards in a tile row are left alone.** 2.1.1 wrapped every card
  in a row that was not one of Hemma's own into a host tile, so it could give a
  pasted card Hemma's surface and sizing. A `conditional` card is not a tile
  though: it decides for itself whether to appear, and the host stayed behind
  when the inner card hid, leaving an empty tile that also broke sorting. Worse,
  the rewrite made the phone layout fail its round trip, so Studio quietly
  skipped saving the phone half and the two dashboards drifted apart. Hemma now
  hosts only cards that behave like a tile, and a stack, a carousel or anything
  else carrying cards of its own is passed through untouched. A dashboard
  already rewritten by 2.1.1 is put back as it is read. Reported in
  [#75](https://github.com/willsanderson/Hemma/issues/75).

- **Performance mode keeps Hemma's animations.** It switched off the entrance
  along with the blur, on the assumption that animation was part of what makes a
  slow device struggle. It is not. Every entrance in Hemma animates opacity and
  transform only, which a browser hands to the compositor and draws without
  repainting anything; the cost was always the blur behind them. Switching it off
  also raced with the timing each row writes onto its own tiles as it builds, so
  the entrance often played half way and the tiles arrived in a stagger that
  looked like a fault. Performance mode now changes the blur and the surfaces
  that depend on it, and nothing else.

- **The buttons above a phone dashboard crowd the corner less.** The pill
  holding them is 40px tall rather than 44px.

## 2.1.1

**Open Hemma Studio and press Save once after updating.** Several fixes below
live in Hemma's card templates, and those reach your dashboard when Studio
saves, not when HACS updates the integration. Until you save, the update is
installed but the templates in your dashboard are still the old ones. This
applies to the Firefox toggle fix in particular.

- **The Save button no longer reads "Save changesSave".** Hemma Studio carries
  both a wide and a narrow label for that button and only ever hid the wide one
  on a phone, so every other width drew the two of them back to back.

- **Toggles are the right size in Firefox.** A tile's toggle sized itself from
  a ratio of two lengths. Chrome and Safari work that out; Firefox does not, and
  because a custom property that fails takes every property built on it down
  with it, the toggle lost its width entirely and grew to fill the tile. The
  size is a fraction of the tile height now, which every browser accepts, and
  the toggle is the same size as before everywhere else. Reported in
  [#72](https://github.com/willsanderson/Hemma/issues/72).

- **Hemma Studio on a phone is the same editor as on a desktop.** The phone had
  no equivalent of the sidebar, so Badges and Tiles were unreachable and the
  sections came in band order with no grouping. It now shows the same grouped
  list, under the room's name and Dashboard, with Badges and Tiles as rows. The
  large title also stopped being hidden behind the toolbar, which had left the
  header collapsed for good.

- **Hemma's scripts ship with the integration.** They used to be served from
  `www/hemma/scripts/`, the folder you copy in by hand, which HACS never
  updates. Updating to 2.1 therefore paired the new Studio with 2.0's
  JavaScript, and every element added in 2.1 was undefined: room navigation
  broke with "Custom element doesn't exist: hemma-nav", and the popups with it.
  The scripts now live inside `custom_components/hemma/`, so HACS updates them
  with everything else and there is nothing to copy. Anything left in
  `/config/www/hemma/scripts/` is no longer read and can be deleted. Reported in
  [#69](https://github.com/willsanderson/Hemma/issues/69).

- **A template you have edited is kept.** Every save used to copy all of
  Hemma's templates over whatever was in the dashboard, so a hand edit, a
  translation, or a template of your own with a `hemma_` name was reverted or
  deleted by an unrelated save. Hemma now records a hash of what it last wrote
  for each template and compares before touching it: its own it may update,
  yours it leaves alone and names in the log. The same check gates deletion, so
  the name no longer decides anything. The panel also re-reads the dashboard at
  save time, so `kiosk_mode` and anything else changed elsewhere is no longer
  overwritten by a stale copy. Reported in
  [#66](https://github.com/willsanderson/Hemma/issues/66).

- **A tile placed only on the phone stays there.** Syncing a linked desktop and
  phone dashboard dropped any phone tile with no desktop twin, and the log line
  for it said "left as it is". Hemma now marks the tiles it copies out of a room
  and only those follow their twin out.

- **Cards of your own, in the tile picker.** The type dropdown ends in Custom
  card, which takes the same YAML or JSON you would paste into Home Assistant's
  raw editor and places it either in the tile row or below the tiles. A card in
  the row is hosted by a Hemma tile, so it gets the same surface, radius, blur
  and size as everything beside it, and it can be named, sized, hidden per
  surface, edited, copied to another room or moved below the tiles afterwards.
  A card below the tiles can be edited, moved back up or removed, and the view
  still fits one screen: the room photo shortens by the height of whatever sits
  under the tiles instead of the dashboard scrolling. The same box also takes a
  `button_card_templates` entry, which becomes a reusable tile type offered in
  every room, with a settings field per key its `variables:` block declares.
  Templates of your own that a tile already uses appear there on upgrade.
  Reported in [#67](https://github.com/willsanderson/Hemma/issues/67).

- **Rooms you add or delete reach the phone layout.** Hemma matched each
  desktop room to a phone section by name and worked out which had no partner,
  but that only ever reached the log, so deleting a room left its section on the
  phone with nothing to remove it, and a new room never got one. Saving now
  keeps them in step both ways. A section holding a tile you placed by hand is
  never removed, only ones whose tiles all came from the room. Reported in
  [#72](https://github.com/willsanderson/Hemma/issues/72).

- **The notification center takes sources of your own.** Adding a letterbox, a
  weather warning or a bin collection meant editing `hemma-core.js`, which an
  update then overwrote, so the same patch had to be reapplied every time. There
  is now a hook: put objects on `window.HEMMA_NOTIFY_EXTENSIONS` with any of
  `watch` (extra entities to read from the logbook), `describe` (turn a logbook
  entry into a row, or return `undefined` to let Hemma's own rules handle it)
  and `standing` (add to or replace the live rows). Each gets a small `api` with
  `on`, `nameOf`, `tidyName` and `dc` so a source of yours reads like a built-in
  one. An extension that throws is logged and skipped rather than taking the
  notification center down with it. Proposed in
  [#71](https://github.com/willsanderson/Hemma/issues/71).

- **A wall tablet can return to Home on its own.** Left on a room, a tablet
  stays there, so whoever walks past next sees the bathroom rather than the
  house. Hemma Studio > General > Dashboard has "Return to Home when idle" with
  a wait of 1, 2, 5 or 10 minutes, off by default. Tablets only, on the same
  test the tablet navigation uses, so a desktop browser and a phone are never
  affected. Any touch, key or scroll resets it, an open popup pauses it so it
  never pulls you away from a camera, and a tablet waking from sleep is checked
  straight away rather than at the next tick. Requested in
  [#73](https://github.com/willsanderson/Hemma/issues/73).

- **Hemma's own text can be translated.** Dashboard strings were written into
  the templates in English with no way to change them short of editing the
  templates, which an update then overwrote. There is now a translation layer:
  English stays at the call site as the fallback, and any other language is
  read from `custom_components/hemma/translations/dashboard/`. The first
  strings through it are the phone's filter pills, the people badge, the
  thermostat and the mobile weather card. Only English ships so far, so nothing
  looks different yet; adding a language is a JSON file and a rebuild, and
  Home Assistant's own vocabulary already follows your HA language. More of
  Hemma's text moves across in later releases. Raised in
  [#68](https://github.com/willsanderson/Hemma/issues/68).

- **Performance mode.** Backdrop blur is what makes Hemma crawl on a cheap
  tablet: every blurred layer is a full screen GPU readback per frame, and they
  stack. Studio > General > Performance makes the dashboard's own surfaces
  opaque instead, set to Off, On, or Automatic, which switches on below 4GB of
  memory or 4 cores. Tiles, cards, the sidebar, badges, pills, the header,
  scene chips and the room photo all lose their blur, and the entrance
  animations go with them. Popups keep theirs: they paint only while open, so
  they are not what makes a tablet feel slow. The device that needs it is
  usually one tablet rather than the house, so opening the dashboard there once
  with `?hemma_perf=on` pins it for that device and beats the dashboard
  setting. Suggested in
  [#65](https://github.com/willsanderson/Hemma/issues/65).

- **A low battery has to stay low before it says so.** Some devices report a
  bogus reading for a moment (`100 -> 3 -> 100`), which raised a "Battery low"
  notice for a device that was fine. A battery now counts as low only once it
  has read low for 30 minutes without a break. Set the wait under Notifications
  > Advanced > "Low battery hold (minutes)"; 0 restores the old immediate
  notice. A battery that has been low since before the page loaded
  still shows straight away, and a drop from 19% to 18% no longer restarts the
  wait. Reported in [#70](https://github.com/willsanderson/Hemma/issues/70).

- **The README leads with the install steps.** Installation sat behind every
  screenshot, which in the HACS panel meant scrolling past all of them to
  reach it. The screenshots now follow it, under their own heading.
- **The wide screenshots scale to the panel.** They carried fixed pixel
  widths up to 1729. GitHub quietly caps those at the page width, but the
  HACS renderer honors them, so the hero overflowed and was cropped.
- **`configuration.yaml` no longer contradicts the install steps.** Its header
  still said to add Lovelace resources by hand under Settings > Dashboards >
  Resources. Hemma has registered those itself since 2.1.0. The `lovelace:`
  block is now marked as belonging to the hand-written YAML setup in
  [docs/ADVANCED.md](docs/ADVANCED.md), which is the only place it applies.

## 2.1.0

Hemma is now installed and configured from a UI. You add it as an integration,
open **Hemma** in the sidebar, pick your rooms and entities, and press
Save. There is no dashboard YAML to write and no card configuration to paste.

Everything below still works if you prefer writing it by hand. Hemma and YAML
produce the same dashboard, and you can move between them in either direction.
See [docs/ADVANCED.md](docs/ADVANCED.md).

### Building your dashboard

- Build the whole dashboard from the sidebar: rooms, entities, badges, tiles,
  scenes, weather, the clock and Now Playing.
- **Import from YAML** reads an existing dashboard and rebuilds it. Hemma
  writes a new dashboard and leaves the original untouched, so you can compare
  the two before switching.
- **Cards Hemma does not manage are listed, and removable.** A dashboard
  imported from YAML can carry cards Hemma knows nothing about. They are kept
  exactly as they are, below the tiles, and now appear under **Other cards** in
  that room's settings, so one you do not want can be removed.

### Installing

- Hemma installs as a HACS integration.
- **Dashboard resources register themselves.** Where 2.0 asked you to paste
  eight entries under Settings > Dashboards > Resources, setup now writes them.
  An entry still loading from `/local/hemma/scripts/` is repointed in place
  rather than duplicated, so upgrading does not load anything twice.
- Scripts are served with caching off at a stable URL, so a fix can no longer
  be hidden behind a 30 day browser cache and there is no `?v=` to remember.
- New icon, in the sidebar and in HACS.
- **The phone's filter pills follow your rooms.** Their options used to be a
  hand-written list in `packages/hemma_helpers.yaml`, so a fresh install
  inherited whichever rooms happened to ship in it. Hemma writes that list
  itself now, every time you save.

### Popups

Every popup is Hemma's own element now rather than a browser_mod dialog, which
drops a dependency and puts the whole surface under Hemma's control.

- Thirteen popups: lights, locks, covers, climate and air quality, energy,
  network, plants, batteries, cameras, scenes, system updates, Plex and
  recently added.
- One surface behind all of them, with its own scrim, header and close button,
  so every popup opens, scrolls and dismisses the same way.
- A grab handle and swipe to dismiss on a phone.
- If Hemma's scripts have not loaded yet, a tap opens Home Assistant's
  more-info dialog rather than doing nothing.

### Now Playing

Rebuilt around a single collector, which fixes a family of bugs where a media
tile could duplicate, vanish, or show the wrong artwork.

- One ranked list feeding one uniform stack, on every device.
- Per card state, so two dashboards open in one session no longer trample each
  other. This is what caused the duplicate tile clipped below the real one
  after a restart.
- **Steam and Discord are one entity each.** Point Hemma at the account sensor
  and the game, artwork and detail line all follow. 2.0 wanted three separate
  Steam sensors.
- **Tautulli works unwrapped.** A session sensor from the Tautulli Active
  Streams integration can be used directly; the title, viewer and poster all
  follow from it. No template sensor needed.
- **Exclude specific Plex viewers**, so your own streams can be hidden from the
  dashboard.
- PlayStation artwork now resolves from the image entity alongside the session
  sensor.

### Navigation and theme

- **`hemma-nav` replaces navbar-card.** Navigation is Hemma's own now, with an
  anchored desktop row.
- The Edit, Notifications and Scenes dropdowns match Hemma's own corners.
- Reworked theme.

### Layout

Tiles, their icon circles and their toggles now come from one bounded scale, so
a dashboard holds its proportions from a phone up to a desktop instead of
jumping at a width threshold. The tile row sits against the screen edge rather
than being lifted off it by the header.

### Upgrading from 2.0

Your existing YAML dashboard keeps working. Nothing is removed or rewritten.

To move it into Hemma, open it from the sidebar and choose **Import from YAML**.

Five things changed that are worth knowing:

- **browser_mod is no longer required.** Every popup is Hemma's own. Remove it
  if nothing else uses it.
- **navbar-card is no longer required**, replaced by `hemma-nav`.
- **Dashboard resources moved** and are registered for you. If the log warns
  about a resource pointing at a script Hemma no longer ships, remove that one
  entry by hand. Hemma never deletes a resource itself, because that list holds
  every card you have installed.
- **Weather appears only where you configured it.** The weather entity was
  remembered per browser rather than per dashboard, so a second dashboard could
  draw the first one's forecast and temperature. If a dashboard has been
  showing weather you never set up there, it stops after upgrading.
- **Motion dots are set per room now.** The pulsing dot beside a room in the
  navigation is configured in Appearance rather than through a helper. Pick the
  room's motion sensor once and it covers both the navigation and the phone. An
  imported dashboard starts without one, so set it on each room you want it on.
