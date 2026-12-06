# Prime Loadingscreen

**by PrimeCore Studio** · resource name: `prime_loadingscreen`

Customizable FiveM loading screen with music, rules, staff, news and tips - all editable **in-game**.

## Install
> **Note:** The background video is not included in this repo (file too large).
> Put your own `background.webm` in `html/videos/`, or switch the background to Image / Gradient in `/lsedit`.

1. Copy the `prime_loadingscreen` folder to your `resources` folder.
2. Add to `server.cfg`:
   ```
   ensure prime_loadingscreen
   add_ace group.admin loadscreen.admin allow
   ```
   (Or give one player access: `add_ace identifier.license:xxxx loadscreen.admin allow`)
3. Remove/stop any other loading screen resource (only one `loadscreen` can be active).

## Edit in-game
- `/lsedit` -> opens the editor (General, Music, Rules, Staff, News, Tips) -> **Save**.
- Changes are written to `data.json` and shown to every player who joins after that. No restart needed.
- `lsreload` (console) reloads `data.json` if you edited it by hand.

## Music
- Put `.mp3`/`.ogg` files in `html/music/`, **restart the resource**, then add them in the editor as `music/yourfile.mp3`.
- Direct `https://` links to audio files also work (no restart needed). YouTube links do not work.

## Background (Image / Video / Gradient)
In `/lsedit` -> General -> Background pick one:
- **Image** - one or more image URLs (several = slideshow).
- **Video** - an `.mp4` or `.webm` file. Put it in `html/videos/`, restart the resource, and use `videos/background.mp4`
  (or a direct `https://` link). Muted by default; tick "Play video sound" if you want its audio (then turn Music off).
  If the video fails to load, the images are shown instead.
  Keep it under ~20-30 MB. If an mp4 won't play, convert it to `.webm` (VP9) - e.g. `ffmpeg -i in.mp4 -c:v libvpx-vp9 -b:v 2M -an background.webm`
- **Gradient** - animated gradient in your accent color.

## Images
- Logo/backgrounds/avatars: any `https://` image link, or files in `html/assets/` (e.g. `assets/bg1.jpg`, restart after adding).

## Multicharacter / spawn selector
The loading screen closes on `playerSpawned`. If your framework spawns differently, set
`Config.ShutdownOnSpawn = false` in `config.lua` and call one of these from your client script when the player should see the game:
```lua
exports['prime_loadingscreen']:Shutdown()
-- or
TriggerEvent('loadscreen:shutdown')
```
