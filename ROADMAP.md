# Roadmap

Outstanding tweaks for cht_editor, rough order of effort-to-value.

## Quick wins

- **Unused shadcn primitives** — `app/components/ui/button.tsx` and `app/components/ui/textarea.tsx` aren't imported anywhere. Delete unless there's a plan to use them soon.
- **`code: "test"` placeholder for new cheats** — `handleNewCheat` in `app/routes/home.tsx` defaults new cheats to the literal string `"test"`. Replace with an empty string and open the description editor automatically so the new row lands focused.
- **Download / delete feedback** — `handleDownload` and `handleDeleteCheat` are silent. A `toast.success(...)` for each gives parity with copy-to-clipboard.

## Medium

- **"Close file" / replace file** — once a cht is loaded there's no way back to the upload screen without refreshing. A menu item that resets `chtFile` to `null` is a one-liner.
- **"Add new file" menu stub** — currently a no-op in `home.tsx`. Either wire it to spawn an empty `ChtFile` or remove the entry.
- **Auto-focus the new cheat** — today `handleNewCheat` appends a row and you still have to double-click to edit. Thread a "just-added" signal so `CheatItem` opens the description editor automatically on mount.

## Bigger UX calls (worth discussing before doing)

- **Quote-wrapping in edit fields** — `CheatItemCode` and the description editor in `app/components/cheat-item.tsx` wrap the underlying string in `"..."` inside the input, then strip the quotes on change. Typing at position 0 fights the user. Cleaner: render the quotes as static decoration around a plain input.
- **Multi-line code editing** — the code field is a single-line `<input>`, so multi-line Code Breaker / Game Shark codes can't really be edited. Two options that don't break the inline look: (a) edit the `+`-serialized form directly (single line, no newlines), (b) swap in a textarea only for codes that actually contain newlines. Pick one.
- **`parts[1].length === 4` heuristic** — the Code Breaker vs Action Replay discriminator in `parseCode` (`app/lib/cht.ts`) is fragile but covers the sample file. Low priority until a real-world cht trips it up.

## Nice-to-haves

- **Undo / redo history** — an editor without undo is an editor with regret.
- **Search / filter** — useful once files have dozens of cheats.
- **Persist last-opened file in `localStorage`** — survive an accidental refresh.
- **Tests for `app/lib/cht.ts`** — the parser and serializer are pure; a round-trip property test over `mocks/test.cht` would be cheap insurance.
