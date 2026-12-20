# chill

# Status

This repository is no longer the primary active music runtime.

Current Music Stack role:
- Quiet piano / trio listening surface and regrowth candidate.
- Browser-only synthetic felt piano with optional local bass and optional drum-floor soft pocket.
- Owner of Touch / Phrase / Room, START / PANIC, Flow Director, and local listening-score metadata.
- Not the central Music rig, not the namima ambient water surface, and not the drum-floor rhythm engine.

Current direction:
- Experimental / edge generative rig: QuietBriony/Music
- Public-friendly ambient player: QuietBriony/namima
- Band groove generator: QuietBriony/drum-floor

This repository is kept as a quiet piano / trio regrowth and reference/archive candidate until a human chooses harvest, intentional reactivation, or archive.

- Do not add audio files or samples
- Do not add dependencies
- Do not add GitHub Actions
- Do not use this repo as the main runtime unless reactivated intentionally
- Do not let PULSE, BASS, or DRUMS turn `chill` into the main rhythm runtime
- Do not fold `chill` into `Music` without a separate integration decision

# Regrowth candidate

This repo now contains a lightweight browser-only re-growth candidate for harvesting useful ideas back into the Music stack.

Primary direction:
- Listening-first quiet piano radio
- Safe long-form background listening
- Warm piano-like tone, real-feeling jazz voicing, optional loose hip-hop pulse, small mutation
- Piano is synthetic / felt-like, not sampled.
- Artist references must be translated into production parameters, never copied as songs, phrases, samples, or grooves
- The default sound should be piano chord + rest, not a continuous pad bed.

Implemented direction:
- Reference-driven recipes from Music-style generative research
- Public-friendly interaction shape from namima
- Guarded degradation / quiet recovery rules from drum-floor
- 3-fader identity retuned as Touch / Phrase / Room
- PULSE preserved as low-density rhythm injection
- AUTO upgraded into a deterministic Flow Director for settle / breathe / lift / decrescendo / recover

3-fader meaning:
- `Touch`: hammer contour / brightness / chord attack
- `Phrase`: short answers / voicing variation
- `Room`: looseness / room / rest

Current recipes:
- `piano-jazz-chill` (`Quiet Piano`): quiet room chords, long rests, felt-like synthetic piano
- `rainy-lofi-room` (`Glass Piano`): transparent add/sus voicing, cool room, reduced air
- `soft-solo-drift` (`Memory Piano`): distant memory piano, rare strange repeats, no aggressive rhythm
- `soft-melody-piano` (`Soft Melody`): soft piano answers and memory dots, still low-density and behind the main runtime
- `midnight-whisper` (`Midnight Whisper`): slow midnight memory chords, very low density with a soft low anchor
- `morning-light` (`Morning Light`): bright glass chords with a dorian response, a gentle morning-glow feel

All six IDs above are runtime recipes in `engine.js`, selectable on both
the radio (`index.html`) and the trio session (`session.html`).
`exports/chill-piano-recipe.json` carries the same set as a portable
harvest/review artifact.

Button meaning:
- `PULSE`: optional soft kick / hat / bass floor under the piano. It is off by default and should not become the main feature.
- `AUTO`: Flow Director. It shapes pressure, rest, decrescendo, and room without suddenly turning the radio into a different track.
- `BASS` on the session page is an elastic quiet synthetic bass layer hosted by `chill`, not `Music` or `drum-floor`.
- Quiet Trio depth pass keeps the piano synthetic/no-sample while adding a small felt bloom path and a clamped bass bus for safer low-end depth.

Stack separation:
- `Music`: experimental / edge reference-driven rig
- `namima`: visual / touch / water ambient player
- `drum-floor`: groove grammar and stage safety reference
- `chill`: listening-first piano jazz chill radio candidate

Live preview:
- GitHub Pages: https://quietbriony.github.io/chill/
- Quiet Piano Trio session: https://quietbriony.github.io/chill/session.html
- Pages source: `main` branch, repository root.

PWA shell:
- `index.html` and `session.html` are installable as a standalone app through `manifest.webmanifest`.
- `sw.js` caches only the local app shell, recipe/review metadata, and icons under the `chill-pwa` cache prefix.
- The first online install also tries to save the pinned Tone.js piano runtime. DRUMS loads its optional Drum Floor adapter and patterns on demand and requires a connection.
- START plays piano. BASS and DRUMS can join independently. Trio holds 72 BPM during AUTO while Radio keeps its tempo changes.
- Leaving the page releases the voices. Returning can resume a previously started performance. STOP and PANIC cancel pending starts, bar events and automatic resume.
- Static PWA contract check: `node scripts/check-pwa-static.mjs`.

Related Stack links:
- Music Core Rig: https://quietbriony.github.io/Music/
- Hazama FM: https://quietbriony.github.io/Music/fm.html
- namima: https://quietbriony.github.io/namima/
- drum-floor: https://quietbriony.github.io/drum-floor/

Repo entry points:
- `index.html`: Quiet Piano Radio surface.
- `session.html`: Quiet Piano Trio surface.
- `engine.js`: synthetic piano, bass, Flow Director, public runtime contracts, and diagnostics.
- `session.js`: Music SYNC bridge, trio snapshot, local listening score, and optional drum-floor adapter.
- `exports/chill-piano-recipe.json`: portable recipe export for later harvest or reference.
- `docs/listening-score-review.md`: read-only review flow for listening scores and recipe-export confidence.

Quiet Piano Trio session:
- `BASS`: elastic quiet roots, fifths, approaches, glides, and ghost notes hosted by `chill`.
- `DRUMS`: optional drum-floor soft pocket bars.
- `AUTO`: Flow Director for natural breath, decrescendo, pressure control, and drum/bass space.
- `Soft Melody` is available in the trio session and can be selected by Music SYNC when memory and creation are high but VOID is not dominant.
- Listening score is local metadata only: human flow/dynamics/bass/fatigue scores plus the trio snapshot. It stores no audio.

Public runtime contracts:
- `ChillRuntimeConfig`
- `ChillRecipe`
- `ChillGenerator`
- `window.chillAdapter`
- `window.chillTrioSession.snapshot()`
- `window.chillAdapter.diagnostics.previewEventStream()`
- `window.chillAdapter.diagnostics.runDeterminismCheck()`

Trio snapshot:
- `window.chillTrioSession.snapshot()` is read-only and returns `bassOn`, `drumsOn`, `auto`, `flow`, `mixMeter`, `pressureStatus`, `bassPersona`, `barIndex`, `seed`, `sessionShape`, `bassPreview`, and the drum-floor adapter snapshot when loaded.
- It does not start audio, schedule notes, click controls, arm drum-floor candidates, or mutate Tone transport.

Music SYNC:
- Musicの `SYNC` はmetadata-onlyの現在状態共有です。
- `chill/session.html` は `routing.chill` を読み、Touch / Phrase / Room、BASS、AUTO、必要ならDRUMSの構えだけを合わせます。
- `performance_state.mic_follow` があれば、HUM/PHRASEはSoft Melody、BREATH/AIRはRoom、CLAP/PULSEはDRUMS任意の構えへ少しだけ寄せます。マイク音声は録音/保存/送信しません。
- 音は `START` まで始まりません。`BASS`、`DRUMS`、`AUTO`、`PANIC` は人間が押します。
- chill内の `DRUMS` は drum-floor のsoft pocket adapterです。chillがピアノ/ベース/trioの流れを所有します。
- drum-floor単独ページやOpenClaw raw candidate生成とは別導線です。

Fixed storage keys:
- `chill:session:v1`
- `chill:recipe:v1`
- `chill:listening-score:v1`
- `chill:lastSeed`

Acceptance gates before intentional reactivation:
- Same `seed` + same `referenceId` should produce the same event stream for the same fader state.
- `window.chillAdapter.diagnostics.runDeterminismCheck()` should pass for the default 16-bar preview.
- Default `piano-jazz-chill` preview should prioritize piano chord events and normally produce no kick/hat/pad/air unless PULSE is enabled.
- Fader changes should affect touch / voicing / room drift within the next scheduler ticks.
- Audio errors, late ticks, or memory pressure should enter quiet recovery rather than hard failing.
- iOS Safari start must stay tied to a user gesture.
- Ten-minute playback should not require adding new assets, samples, dependencies, or workflows.
- `Touch` must not act as a direct loudness boost.
- `Phrase` must not make melody the foreground for too long.
- `Room` should increase rest, looseness, and room feel.
- `AUTO` should produce a decrescendo or soften phase within a 16-bar flow preview.
- `BASS` should have personality without becoming a lead instrument.
