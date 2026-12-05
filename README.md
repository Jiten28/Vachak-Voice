<div align="center">

<img src="icons/icon-192.png" width="96" alt="Vachak Voice logo">

# वाचक · Vachak Voice

### Just say what you want to hear. The Gita, Hanuman Chalisa, stories and your own PDFs, read aloud in Hindi, Sanskrit, English and Bengali.

**Voice-first · free · no account · no AI cost per user**

[**Open the live app →**](https://vachak-voice.netlify.app/) &nbsp;·&nbsp; [Code](https://github.com/Jiten28/Vachak-Voice)

![Voice](https://img.shields.io/badge/voice-Hindi%20%C2%B7%20English%20%C2%B7%20Hinglish-8A2416?style=flat-square)
![Hands-free](https://img.shields.io/badge/hands--free-say%20%22Vachak%22-E07B24?style=flat-square)
![PWA](https://img.shields.io/badge/PWA-installable-0E5566?style=flat-square)
![No keys](https://img.shields.io/badge/API%20keys-none-3C5A5E?style=flat-square)

<br>

<img src="docs/img/home-mobile.png" width="260" alt="Vachak Voice home screen with the microphone button">
&nbsp;&nbsp;
<img src="docs/img/voice-ask-mobile.png" width="260" alt="Saying the Hanuman Chalisa: Vachak asks whether to continue or start from the beginning">
&nbsp;&nbsp;
<img src="docs/img/reader-mobile.png" width="260" alt="Reading Gita 2.47 with the microphone in the player">

</div>

---

## What it is

Vachak Voice is the voice-first version of the Vachak reading app, made for people who find small print and phone menus hard: older readers, and anyone who would rather listen than read. Press the **microphone** (or say **"Vachak"** in hands-free mode) and speak: **"गीता अध्याय दो श्लोक सैंतालीस सुनाओ"**. It finds the verse and reads it aloud, line by line, while the text follows along.

It keeps everything the main Vachak app has: the home shelves, search that forgives typos, sharing a verse as a picture, learning by repeating, your own PDFs, bookmarks and backup. It installs like an app on **Android, iPhone, Windows and Mac**, and reading works **without internet** after the first visit. Only voice *commands* need internet (see below).

<div align="center">
<img src="docs/img/voice-firstrun-mobile.png" width="260" alt="First-time voice tips on the home screen">
&nbsp;&nbsp;
<img src="docs/img/voice-heard-mobile.png" width="260" alt="Vachak shows what it understood: chapter 2, verse 47">
&nbsp;&nbsp;
<img src="docs/img/voice-settings-mobile.png" width="260" alt="Voice settings: app language and hands-free">
</div>

---

## Talk to it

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

### Two ways to talk, two languages

- **Tap mode (default):** press the mic, say one command. Pressing the mic already pauses the reading.
- **Hands-free (Settings → हैंड्स-फ़्री):** the mic stays on but acts only after the wake word **“वाचक / Vachak”**: “वाचक, धीरे पढ़ो”, “Vachak, stop”, or just “वाचक” and then the command. Reading pauses the moment “Vachak” is heard. Everything else (TV, conversation, the app's own reading) is ignored. “वाचक, सुनना बंद करो” turns it off. A green ring on the mic shows it is listening.
- **App language (Settings → ऐप की भाषा):** हिन्दी or English. It sets the reply language and the button labels. Listening always uses the Hindi recogniser (hi-IN), which understands Hindi, English and mixed speech; after a miss, the next try uses the English recogniser (en-IN). So commands work in both languages in either mode, and book text always stays in its own language (an English reply still reads “हनुमान चालीसा” in Hindi).
- English commands said to the Hindi recogniser come back in Devanagari (“stop” → “स्टॉप”, “read slowly” → “रीड स्लोली”), so those spellings are understood too.

### When things go wrong

- **Mixed language and numbers:** Hindi number words (दो, सैंतालीस, सैंतालीसवां), English words (forty seven), digits (47, ४७) and ordinals (दूसरा) all work. अध्याय/chapter and श्लोक/shlok/verse are interchangeable, with fuzzy matching for common mishearings (शलोक, स्लोक, adhyaya).
- **Several guesses:** the recogniser returns up to 5 alternatives; the first one that makes sense is used.
- **Low confidence:** for a Gita jump heard with low confidence, Vachak asks "क्या आप अध्याय 2, श्लोक 47 सुनना चाहते हैं? हाँ या ना बोलिए" and listens for हाँ/ना.
- **Not understood:** it says "समझ नहीं आया, फिर से बोलिए", shows what it heard, and offers three big buttons (गीता, हनुमान चालीसा, कहानी). After two misses in a row it points straight to the buttons.
- **Silence or noise:** "मुझे सुनाई नहीं दिया, माइक के पास थोड़ा धीरे बोलिए". Listening stops after 8 seconds.
- **Out of range:** "गीता में 18 अध्याय हैं" or "अध्याय 2 में 72 श्लोक हैं".
- **No mic permission, no internet, unsupported browser:** a clear spoken and written message, with the buttons as a backup.

### Testing without a microphone

Open the browser console: `vachakVoice.run('गीता अध्याय दो श्लोक सैंतालीस')` runs a command, `vachakVoice.heard('वाचक धीरे पढ़ो')` simulates hands-free speech, `vachakVoice.parse('read slowly')` shows how a phrase is understood.

---
## Home

One screen, four boxes and a microphone button. Each box opens its own shelf with generated covers (no images are stored). A **Continue reading** card at the top always takes you back to where you stopped, and it follows playback live: it shows *Now playing*, and its button pauses or resumes without leaving Home.

<div align="center">
<img src="docs/img/home-desktop.png" width="720" alt="Home screen on a computer">
</div> 


| Box | What is inside |
|---|---|
| **Bhagavad Gita** | All 18 chapters, 701 verses in Sanskrit, with chapter-by-chapter progress |
| **Stories** | 28 original Hindi, English and Bengali stories: bedtime, break-time and long night reads |
| **Spiritual** | Hanuman Chalisa, common mantras and stutis, and an aarti collection |
| **Personal collection** | Your own PDFs, kept on this device so you can continue where you stopped |

<div align="center">
<img src="docs/img/gita-mobile.png" width="260" alt="Gita shelf with chapter progress">
&nbsp;&nbsp;
<img src="docs/img/stories-mobile.png" width="260" alt="Stories shelf grouped by language">
</div>

---

## Reading and listening

- **Natural voices.** Download a neural voice once (Piper, runs entirely in your browser) and it works offline afterwards. The voice on your device also works, with no download.
- **Tap a line to start there.** Press and hold a line to highlight it. The bookmark button saves the line being read.
- **Draggable progress bar** with a live percentage. For the Gita it follows verses across all 18 chapters, so you can scrub the whole book.
- **Keeps going for you.** The Gita moves from chapter to chapter by itself and ends with a "Gita complete" card. For stories, prayers and PDFs it asks *"Play next: …?"* (Settings: Ask me, Play next or Stop). Nothing continues after the sleep timer ends.
- **Sleep timer** from 15 minutes to 1 hour, or at the end of the page, with a gentle volume fade.
- **Pronunciation fixes.** Tell the app how a word should sound (Settings > Pronunciation fixes).
- **Compact or full player**, 11 flat three-colour themes in light and dark, and a UI shaped like the system it runs on (iPhone, Android, Windows, Mac).
- Optional setting to keep reading when the phone screen is locked.

---

## Search that forgives typos

Tap the search icon on Home or on any shelf (**Ctrl / Cmd + K** on a computer). It searches every Gita verse and every story and prayer, offline, and shows suggestions as you type. Tap one and you land on that exact verse or paragraph.

<div align="center">
<img src="docs/img/search-typo-mobile.png" width="260" alt="Typo-tolerant search: lantrn keper finds The Lantern Keeper">
</div>

- **Typos are fine.** "lantrn keper" finds *The Lantern Keeper of Moonvale*.
- **Roman letters work for Hindi.** "krishna", "dharma" and "karm yog" find the Devanagari text, and Devanagari finds English words the other way round.
- **Spelling variants are ignored.** Nukta, anusvara, long and short vowels, and invisible joiner characters do not get in the way.
- **Type a verse number** such as `2.47` to jump straight to it.
- **Chips** narrow the search to Gita, Stories, Spiritual or My PDFs (PDF titles only; to search inside a PDF, open it and use *Search in this book*).

---

## Share a verse as a picture

The share icon in the top bar turns the line being read into a 1080 × 1350 card. On a phone it opens the share sheet, so you can send it to WhatsApp and similar apps; elsewhere it saves the picture. The card is drawn on your device and nothing is uploaded.

<div align="center">
<img src="docs/img/share-styles.png" width="760" alt="Parchment, Night and Saffron share cards">
</div>

The emblem at the top changes with what you share: a chariot wheel for the Gita, a gada for the Hanuman Chalisa, a diya for aartis, ॐ for mantras, and a small emblem for each kind of story.

<div align="center">
<img src="docs/img/share-emblems.png" width="760" alt="A different emblem for every book">
</div>

---

## Learn by repeating

Good for memorising a verse or a prayer. Tap the **Repeat** button in the player (or open Settings) and choose how each line is read:

<div align="center">
<img src="docs/img/repeat-mobile.png" width="260" alt="The Learn by repeating menu">
</div>

- **Off, ×2, ×3, ×5 or Loop** until you move on.
- **Leave a pause for me to say it.** After each line the app waits as long as the line took to read, so you can repeat it aloud before the next one.

---

## Your own PDFs

- Open a Hindi, Sanskrit or English PDF (2,000+ pages are fine; pages are read lazily).
- It is saved in this browser's storage, so **Continue where I stopped** works after a restart. Nothing is uploaded.
- When you finish a PDF its saved copy is removed automatically, with a 10-second **Keep it** option (Settings can turn this off). Each PDF also has *Reset progress* and *Remove from this device*.
- Legacy-font Devanagari (for example Gita Press scans with embedded text) is repaired into proper Unicode.
- Scanned, image-only PDFs have no text, and OCR is not included.

## Bookmarks, stats and backup

- **Bookmarks and highlights** are collected in one list; tap an entry to jump back.
- **Reading stats** with a day streak, and a **Sloka of the day**.
- **Backup and restore** (Settings > Backup): save your bookmarks, highlights, progress, stats and pronunciation fixes to a small `.json` file, and merge it back in on another phone or after clearing the browser. PDFs are not included in the backup; add them again.

---

## Install

Open **https://vachak-voice.netlify.app/** in **Chrome or Edge** and choose **Install app** (on iPhone: Share > Add to Home Screen). After the first visit the app opens without internet.

## Run it yourself

    python3 -m http.server 8000     # then open http://localhost:8000

Voice files are only present after running `node scripts/fetch-voices.mjs`.

### Deploy

**Vercel or Netlify:** upload the whole folder. `vercel.json` and `_headers` add the security headers and make sure `sw.js`, `index.html` and the manifest are never cached stale.

**GitHub Pages:** create a repo, push this folder, Settings > Pages > Source: **GitHub Actions**. The workflow in `.github/workflows/pages.yml` downloads the voice files at deploy time and publishes the site.

After an update, the Home screen shows a **Build** code at the bottom. If it does not match the new build, clear the site data once and reinstall. See `HOW-TO-UPDATE.txt`.

### One command with Docker

    docker compose up --build      # then open http://localhost:8080 in Chrome or Edge

No keys, no `.env` file and no accounts are needed. Allow the microphone when asked.

### Rebuild after editing

Edit `src/app.src.html` (or `src/voice.js` for voice commands), then:

    python3 -I src/palettes.py && python3 -I src/stories.py && python3 -I src/build.py

This writes `index.html`, `sw.js` and the `data/` folder. Commit all of them: the site is served as plain files.

| Path | What it is |
|---|---|
| `index.html` | The app plus a small index of the Gita chapters and story list (about 250 KB) |
| `data/gita/<n>.json`, `data/story/<id>.json` | The texts, fetched the first time each is needed |
| `sw.js` | Generated from `src/sw.template.js`; caches every app file under a name built from a hash of those files. Do not edit by hand |
| `src/gita.json`, `src/stories*.py` | The sources the build reads. Do not edit `data/` by hand |
| `docs/img/` | Screenshots used in this README |

### Adding stories or another language

Stories live in `src/stories.py`, `src/stories_long.py`, `src/stories_night.py`, `src/stories_expanded.py`, `src/stories_spiritual.py` (use `cat='spiritual'`) and `src/stories_bn.py`, one `book(...)` call each with a `lang` code. Write paragraphs in order; they are split into pages automatically. Start a closing paragraph with `सीख:` or `Moral:` to style it as the moral. Then run `python3 -I src/stories.py && python3 -I src/build.py`. A new `lang` code gets its own shelf automatically; add its display name to `LNAME` in `src/app.src.html`.

---

## Privacy and security

- **Reading stays on your device.** The app sends no text, no files and no analytics anywhere. The network requests are the optional voice downloads from Hugging Face (no key, no personal data) and, for voice commands only, the browser's own speech recognition: in Chrome and Edge the audio goes to the browser vendor's online service while the mic is on. In hands-free mode the mic stays on, so turn it off when you do not need it.
- A strict **Content-Security-Policy** (script hashes, no `eval`, no third-party scripts) is built into `index.html` by `src/build.py`. `vercel.json` and `_headers` add real response headers (`frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`); an in-page frame check remains as a fallback for hosts that cannot set headers.
- PDFs are parsed with PDF.js 6.5 (loaded only when you open one) with `isEvalSupported: false`, XFA off and an image-size cap. Files must start with a PDF header and be under 400 MB. All PDF text is HTML-escaped before display.
- Voice downloads are verified against the checksums published with the voice list, both by the download script and inside the app itself: a voice file whose checksum does not match is rejected and never saved. Voices are pinned to one exact commit of the piper-voices repository (`670c4b326e8dfbdbbe6c14a9c5f56d4bb93dcd05`), both in the in-app download (`PIPER_REV` in `src/app.src.html`) and in `scripts/fetch-voices.mjs`. To update the pin: pick a new full commit hash from https://huggingface.co/rhasspy/piper-voices/commits/main, change that one constant in the three files (`src/app.src.html`, `src/vachak-artifact.html`, `scripts/fetch-voices.mjs`), rebuild, and retest a Hindi and an English voice. `PIPER_VOICES_REV` can still override the script for a single run. GitHub Actions in the deploy workflow are pinned to commit hashes.
- Backup files are validated on restore: only known keys are accepted, values are type-checked and size-limited.

## Notes and limits

- Voice commands need a browser with speech recognition (Chrome, Edge, Samsung Internet on Android; Chrome or Edge on a computer) and an internet connection. If the mic fails, the panel shows the browser's error code in brackets. Firefox has no speech recognition. Safari on iPhone and Mac is unreliable. Reading, the library and the backup buttons work in every browser, offline. With no internet, tapping the mic (or saying “Vachak”) shows a clear “No internet” message and speaks it, and the on-screen buttons keep working. Offline voice commands work only in a recent Chrome or Edge that supports on-device recognition: open Settings and press “Download offline voice” once while online. This depends on the browser and device (Hindi on Android is not guaranteed), so test it on your phone.
- Hands-free on Android Chrome restarts the mic often and may beep. It works best on a laptop, or on a phone that is charging.
- Hindi spoken replies need a Hindi voice on the device (Chrome on desktop and Android usually has one). Without one, choose English as the app language.
- Commands are rule-based, so unusual phrasings are not understood until they are added to the word lists in `src/voice.js`.
- With the app language set to Hindi, the main screens and the voice panel are in Hindi; the deeper settings screens are still in English.
- iOS Safari pauses audio when the screen locks unless the app is installed to the Home Screen.
- Bengali stories use your device's Bengali voice. Other languages can be added the same way.
- The Hindi, Sanskrit and prayer texts are traditional words kept simple. Please proofread them against your own printed copy.
- Verse numbering follows the 701-verse convention, where Arjuna's question that opens chapter 13 is verse 13.1. Some printed editions, such as Gita Press, leave it unnumbered and count 700.
- Check the licence of each Piper voice you ship (see `voices/README.md`).
- Libraries: PDF.js 6.5.438 legacy build (Apache-2.0; hashes in `vendor/pdfjs/VERSION.txt`), piper-tts-web and onnxruntime-web (MIT).

## What it depends on

- Speech recognition: the browser's built-in Web Speech API (`hi-IN`). Free and keyless, but in Chrome it is processed by the browser vendor's online service, so voice commands need internet. Reading itself works offline.
- Understanding commands: plain rule-based matching in `src/voice.js`. No AI model, no tokens, no per-user cost.
- Reading aloud: the device's text-to-speech, or the optional Piper neural voices running in the browser.

## What Vachak Voice adds to the main app

- `src/voice.js`: listening, command parsing, spoken replies, wake word, fallbacks. No AI model.
- `src/app.src.html`: the microphone buttons (player and Home), the "heard" panel, voice settings (app language, hands-free), phone layout touches.
- `src/build.py`, `Dockerfile`, `docker-compose.yml`, `docker/nginx.conf`: build hook and one-command start.
- `icons/` and `src/icons.js`: the Vachak Voice logo (a speech bubble with व and sound waves).

## Author

Created and maintained by **Jiten Kumar**, AI/ML Engineer and Data Scientist, Hyderabad, India.

GitHub: [Jiten28](https://github.com/Jiten28) · Live app: https://vachak-voice.netlify.app/ · Repository: https://github.com/Jiten28/Vachak-Voice · Original reader: https://github.com/Jiten28/Vachak

The stories on the shelf are original retellings written for this project. Please keep this credit if you fork or reuse the project.
