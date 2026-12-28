# Audio Asset Directory (`/public/audio`)

Place your licensed, royalty-free (or original recorded) audio files in this exact folder using the filenames below. The app loads these automatically via **Howler.js** (`src/utils/audioManager.ts`).

No placeholder or fake audio files have been bundled here. When these files are missing, the app handles load errors silently with zero console errors, displays a clear status inside the floating **Audio** panel, and allows optional built-in Web Audio preview chimes if you want temporary sound while gathering assets.

## Required Files & Mixing Guidelines

| Filename | Type | Recommended Duration | Loudness / Peak Target | Notes |
| --- | --- | --- | --- | --- |
| `romantic-original-instrumental.mp3` | Music (Loop) | 2:00 – 4:00 | -16 LUFS, peak ≤ -2 dB | Soft piano, warm pads, gentle strings, no vocals, seamless loop |
| `firework-launch.wav` | SFX | 0.8 – 1.4 s | peak ≤ -4 dB | Rocket whoosh/whistle rising before burst |
| `firework-small-explosion.wav` | SFX | 0.9 – 1.6 s | peak ≤ -3 dB | Distant crisp pop & short boom |
| `firework-large-explosion.wav` | SFX | 1.6 – 2.8 s | peak ≤ -2 dB | Warm deep boom with gentle low end (avoid harsh sub distortion) |
| `firework-crackling.wav` | SFX | 1.4 – 2.5 s | peak ≤ -6 dB | Sparkling crackling tail played as embers fade |
| `fireworks-finale.wav` | SFX | 4.0 – 8.0 s | peak ≤ -2 dB | Layered distant grand finale salvo |
| `balloon-inflate.wav` | SFX | 0.8 – 2.0 s | peak ≤ -8 dB | Soft elastic air-filling cue |
| `balloon-pop.wav` | SFX | 0.2 – 0.5 s | peak ≤ -4 dB | Clean, gentle pop (not startlingly loud) |
| `sparkle.wav` | SFX | 0.6 – 1.4 s | peak ≤ -6 dB | Delicate crystalline chime for star/wish interactions |
| `celebration.wav` | SFX | 1.8 – 3.2 s | peak ≤ -3 dB | Warm uplifting chime swell for `HELLO, 2027!` |

## Licensing Reminder
Use only original recordings, CC0/public-domain libraries (e.g., Freesound CC0-filtered, Pixabay Audio, Mixkit), or properly licensed royalty-free assets. Do not use copyrighted commercial songs.
