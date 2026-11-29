# वाचक · Vachak Voice — बोलकर चलाइए

**Build for Bharat · Round 2 prototype.** A voice-first reader for the Bhagavad Gita, Hanuman Chalisa, aartis and Hindi stories, made for older people who find small print and phone menus hard. Press the mic and say what you want to hear. Vachak finds it and reads it aloud.

Based on the original Vachak reader: https://github.com/Jiten28/Vachak · https://vachak.vercel.app/

## Quick start (no API keys, no accounts)

    docker compose up --build        # then open http://localhost:8080 in Chrome

or, without Docker:

    python3 -m http.server 8000      # then open http://localhost:8000 in Chrome

Use **Chrome or Edge** (desktop or Android) for voice commands. Allow the microphone when asked.
Optional: `node scripts/fetch-voices.mjs` downloads the natural Piper voices; without them the device's own Hindi voice is used.

## The core voice flow

1. Press the big mic button (or the **M** key), or say “वाचक” in hands-free mode, and speak: **"गीता अध्याय दो श्लोक सैंतालीस सुनाओ"**.
2. Vachak shows what it heard, replies "अध्याय 2, श्लोक 47", jumps to that sloka and starts reading.
3. Carry on by voice: "धीरे पढ़ो", "तेज़ पढ़ो", "फिर से", "आगे", "पीछे", "रुको", "चलो", "यह लाइन याद रखो", "कल कहाँ रुका था".

| Say (Hindi, English or mixed) | What happens |
|---|---|
| गीता अध्याय दो श्लोक सैंतालीस · chapter 2 verse 47 · गीता 2.47 · दूसरे अध्याय का सैंतालीसवां श्लोक | Jumps to Gita 2.47 and reads it |
| गीता अध्याय अठारह | Opens chapter 18 and reads from the start |
| हनुमान चालीसा लगाओ · hanuman chalisa chalao | Opens and reads the Hanuman Chalisa |
| हनुमान चालीसा शुरू से · gita suru se · play the Gita from the beginning | Starts from the very beginning |
| हनुमान चालीसा वहीं से · gita continue · जहाँ रुका था | Continues where you stopped |
| हनुमान चालीसा सुनाओ (with progress saved) | Asks “वहीं से सुनाऊँ, या शुरू से?” Answer by voice (हाँ = continue, ना = start) or tap |
| शुरू से सुनाओ · start from the beginning | Restarts whatever is open |
| आरती सुनाओ · मंत्र सुनाओ | Opens the aartis or mantras |
| कोई कहानी सुनाओ · बीरबल की कहानी सुनाओ | Plays a story, or the one whose title matches |
| धीरे पढ़ो · तेज़ पढ़ो | Changes reading speed one step |
| फिर से · आगे · पीछे · रुको · चलो | Repeat, next, previous, pause, resume |
| यह लाइन याद रखो | Bookmarks the current line |
| कल कहाँ रुका था | Resumes from the last place you listened |
| हिंदी कहानी सुनाओ · play English story · बांग्ला कहानी | A story in that language, whatever the app language is |
| छोटी कहानी · रात की लंबी कहानी · short story | A short or a long story |
| अगला अध्याय · पिछला अध्याय · next page | Next or previous chapter or page |
| कौन सा श्लोक चल रहा है · what is playing | Says where you are, e.g. “गीता, अध्याय 2, श्लोक 47” |
| आज का श्लोक · verse of the day | Plays the sloka of the day |
| 15 मिनट का टाइमर · timer 30 minutes · टाइमर बंद | Sleep timer |
| अक्षर बड़े करो · smaller text | Text size |
| अंग्रेज़ी में बात करो · speak in Hindi | Switches the app language |
| मदद | Speaks the list of commands |

## Two ways to talk, two languages

- **Tap mode (default):** press the mic, say one command. Pressing the mic already pauses the reading.
- **Hands-free (Settings → हैंड्स-फ़्री):** the mic stays on but acts only after the wake word **“वाचक / Vachak”**: “वाचक, धीरे पढ़ो”, “Vachak, stop”, or just “वाचक” and then the command. Reading pauses the moment “Vachak” is heard. Everything else (TV, conversation, the app's own reading) is ignored. “वाचक, सुनना बंद करो” turns it off. A green ring on the mic shows it is listening.
- **App language (Settings → ऐप की भाषा):** हिन्दी or English. It sets the reply language and the button labels. Listening always uses the Hindi recogniser (hi-IN), which understands Hindi, English and mixed speech; after a miss, the next try uses the English recogniser (en-IN). So commands work in both languages in either mode, and book text always stays in its own language (an English reply still reads “हनुमान चालीसा” in Hindi).
- English commands said to the Hindi recogniser come back in Devanagari (“stop” → “स्टॉप”, “read slowly” → “रीड स्लोली”), so those spellings are understood too.

## Testing without a microphone

Open the browser console: `vachakVoice.run('गीता अध्याय दो श्लोक सैंतालीस')` runs a command, `vachakVoice.heard('वाचक धीरे पढ़ो')` simulates hands-free speech, `vachakVoice.parse('read slowly')` shows how a phrase is understood.

## Limitations

- Voice commands need a browser with speech recognition (Chrome, Edge, Samsung Internet on Android; Chrome or Edge on a computer) and an internet connection. If the mic fails, the panel shows the browser's error code in brackets. Firefox has no speech recognition. Safari on iPhone and Mac is unreliable. Reading, the library and the backup buttons work in every browser, offline.
- Hands-free on Android Chrome restarts the mic often and may beep. It works best on a laptop, or on a phone that is charging.
- Hindi spoken replies need a Hindi voice on the device (Chrome on desktop and Android usually has one). Without one, choose English as the app language.
- Commands are rule-based, so unusual phrasings are not understood until they are added to the word lists in `src/voice.js`.
- The built-in Gita has the Sanskrit text only, with no Hindi meanings yet.
- With the app language set to Hindi, the main screens and the voice panel are in Hindi; the deeper settings screens are still in English.

## When things go wrong

- **Mixed language and numbers:** Hindi number words (दो, सैंतालीस, सैंतालीसवां), English words (forty seven), digits (47, ४७) and ordinals (दूसरा) all work. अध्याय/chapter and श्लोक/shlok/verse are interchangeable, with fuzzy matching for common mishearings (शलोक, स्लोक, adhyaya).
- **Several guesses:** the recogniser returns up to 5 alternatives; the first one that makes sense is used.
- **Low confidence:** for a Gita jump heard with low confidence, Vachak asks "क्या आप अध्याय 2, श्लोक 47 सुनना चाहते हैं? हाँ या ना बोलिए" and listens for हाँ/ना.
- **Not understood:** it says "समझ नहीं आया, फिर से बोलिए", shows what it heard, and offers three big buttons (गीता, हनुमान चालीसा, कहानी). After two misses in a row it points straight to the buttons.
- **Silence or noise:** "मुझे सुनाई नहीं दिया, माइक के पास थोड़ा धीरे बोलिए". Listening stops after 8 seconds.
- **Out of range:** "गीता में 18 अध्याय हैं" or "अध्याय 2 में 72 श्लोक हैं".
- **No mic permission, no internet, unsupported browser:** a clear spoken and written message, with the buttons as a backup.

## What it depends on

- Speech recognition: the browser's built-in Web Speech API (`hi-IN`). Free and keyless, but in Chrome it is processed by the browser vendor's online service, so voice commands need internet. Reading itself works offline.
- Understanding commands: plain rule-based matching in `src/voice.js`. No AI model, no tokens, no per-user cost.
- Reading aloud: the device's text-to-speech, or the optional Piper neural voices running in the browser.

## Files changed from the original Vachak

- `src/voice.js` (new): listening, command parsing, spoken replies, fallbacks.
- `src/app.src.html`: mic button, the "heard" panel, styles.
- `src/build.py`: inserts `voice.js` into the build. `index.html` is rebuilt.
- `sw.js`: cache version bump. `Dockerfile`, `docker-compose.yml`, `docker/nginx.conf`: one-command start.

---

# Original Vachak reader

**Live app: https://vachak.vercel.app/**

Open a Hindi, Sanskrit or English PDF and listen to it in a natural voice. Click any line to start reading from it.
Installable on **iOS, Android, Mac and Windows**; works offline; handles PDFs of 2,000+ pages (pages are read lazily).

- Repairs legacy-font Devanagari (e.g. Gita Press scans with embedded text) into proper Unicode.
- Bhagavad Gita (701 slokas) built in.
- **Natural voice pack** (Piper neural voices, run fully in the browser) downloaded once inside the app, then offline.
- **Story shelf**: 34 Hindi, English and Bengali stories (moral, motivational, bedtime), grouped as long night reads, break-time stories and quick stories. Stories read page by page, like the Gita, with no chapter headings.
- **Spiritual shelf**: Hanuman Chalisa, common mantras and stutis, and five aartis. Please proofread against your own printed copy.
- **Bengali stories** (6) read with your device's Bengali voice. More languages can be added the same way.
- **Sleep timer** (15 min to 1 hour, or end of page) with a gentle volume fade, **bookmarks and highlights** (long-press a line), **search** inside the Gita, stories and PDFs, **reading stats** with a day streak, a continue-reading card and a Sloka of the day.
- **Pronunciation fixes**: tell the app how a word should sound (Settings > Pronunciation fixes).
- **Seek bar**: a draggable progress dot on the player. Tap or drag to jump to any page or line and playback continues from there.
- Compact (Spotify-style) or full player, with scrolling titles and a voice/speed popover.
- 11 flat, three-colour themes (background, text, detail), e.g. Cocoa, Oat, Racing, Tamra, each in light and dark (or follow system). Platform-shaped UI: iPhone, Android, Windows, Mac (Settings > Interface style to preview).
- Optional setting to keep reading when the phone screen is locked.

## Deploy (GitHub Pages)
1. Create a repo, push this folder, Settings > Pages > Source: **GitHub Actions**.
2. The workflow in `.github/workflows/pages.yml` downloads the voice files at deploy time (`scripts/fetch-voices.mjs`) and publishes the site.
3. Open the Pages URL on a phone/computer and use **Install app** (iOS: Share > Add to Home Screen).

## Run locally
    python3 -m http.server 8000     # then open http://localhost:8000
Voices are only present after running `node scripts/fetch-voices.mjs`.

## Rebuild after editing
Edit `src/app.src.html` (or `src/voice.js` for voice commands), then `python3 -I src/palettes.py && python3 -I src/stories.py && python3 -I src/build.py` (writes `index.html`).

## Notes and limits
- Scanned (image-only) PDFs have no text; OCR is not included.
- iOS Safari pauses audio when the screen locks unless the app is installed to the Home Screen.
- Check the licence of each Piper voice you ship (see `voices/README.md`).
- Libraries: PDF.js (Apache-2.0), piper-tts-web / onnxruntime-web (MIT).

## Security notes
- A strict Content-Security-Policy (script hashes, no `eval`, no third-party scripts) is embedded in `index.html` by `src/build.py`; the page also refuses to render inside a frame.
- PDFs are parsed with `isEvalSupported: false` (mitigates CVE-2024-4367 in the bundled PDF.js 3.11) and every piece of PDF text is HTML-escaped before display.
- Files never leave the device. Only the optional Google Cloud voice sends text (with your own API key) to Google; restrict that key to this site's address in Google Cloud.
- Voice names and file paths from the voice list are validated before use.

## Adding stories or another language
Stories live in `src/stories.py`, `src/stories_long.py`, `src/stories_night.py`, `src/stories_expanded.py`, `src/stories_spiritual.py` (use `cat='spiritual'`) and `src/stories_bn.py` (one `book(...)` call each, with a `lang` code). Write paragraphs in order; they are split into pages automatically. Start a closing paragraph with `सीख:` or `Moral:` to style it as the moral. Run `python3 -I src/stories.py && python3 -I src/build.py`. A new `lang` code gets its own shelf tab automatically; add its display name to `LNAME` in `src/app.src.html`.

## Author
Created and maintained by **Jiten Kumar**, AI/ML Engineer and Data Scientist, Hyderabad, India.
GitHub: [Jiten28](https://github.com/Jiten28) · Live app: https://vachak.vercel.app/ · Repository: https://github.com/Jiten28/Vachak

The stories on the shelf are original retellings written for this project. Please keep this credit if you fork or reuse the project.
