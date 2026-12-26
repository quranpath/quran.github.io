# Quran

Run `node server.mjs` in this directory and open http://127.0.0.1:4173/.
The server listens only on this computer. Stop it with Ctrl+C.

The player starts audio on demand. Local playback uses audio/001.mp3
through audio/114.mp3 with HTTP byte ranges. The audio directory is excluded
from Git. On GitHub Pages, or if a local file is unavailable, the player
streams from MP3Quran. That requires internet access. Keep the relative
paths intact when hosting in a subdirectory.

The space bar pauses or resumes playback when no control has focus.
Select a surah’s three-dot menu to save a favorite or add it to a playlist.
Playlists, history and favorites stay in the browser for that
site. They do not sync between localhost and a published site.

## Credits

- Mishary Rashid Alafasy, Hafs ‘an ‘Asim, via [MP3Quran](https://www.mp3quran.net/eng/afs).
- Chapter metadata via [Quran.com](https://api.quran.com/api/v4/chapters).
- [Lucide](https://lucide.dev) icons, see lucide-license.txt.
- Original AI-generated cover artwork.
