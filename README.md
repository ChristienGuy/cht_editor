# cht_editor

A web-based editor for `.cht` cheat files used by emulator frontends (RetroArch-style format). Load a file, edit descriptions and codes inline, reorder cheats via drag-and-drop, and export the result.

## The `.cht` format

A header line declares the count, followed by groups of three properties per cheat, separated by blank lines:

```
cheats = 4

cheat0_desc = "Game Shark single line"
cheat0_code = "11111111"
cheat0_enable = false

cheat1_desc = "Game Shark multi line"
cheat1_code = "22222222+00000000"
cheat1_enable = false
```

Codes use `+` as a separator. Two variants are recognised:

- **Action Replay / Game Shark** — pairs of 8-char segments: `XXXXXXXX+YYYYYYYY`. Rendered as one segment per line.
- **Code Breaker** — alternating 8-char / 4-char segments: `XXXXXXXX+XXXX+YYYYYYYY+YYYY`. Rendered as `XXXXXXXX XXXX` per line.

Discrimination is by the length of the second segment (4 chars → Code Breaker, else Action Replay). Single-segment codes pass through unchanged. A sample file lives at `mocks/test.cht`.

## Features

Implemented:
- Upload a `.cht` file (client-side, via `FileReader`)
- Inline-edit description and code (double-click to edit, Enter or blur to commit)
- Drag-and-drop reorder (via `motion/react` `Reorder`)
- Add a new cheat (appended with placeholder values)
- Export: download as file, or copy to clipboard

Not yet implemented (stubs or missing):
- Delete a cheat
- Toggle `enable` from the UI
- "Add new file" menu entry (no handler wired)
- Multi-file workflow, search, undo/redo, persistence

## Tech stack

- **React Router 7** (SSR enabled; single index route → `app/routes/home.tsx`)
- **React 19** + **TypeScript** (strict)
- **Vite 6** with the React Router plugin
- **Tailwind 4** + shadcn/ui primitives (Radix UI under the hood)
- **motion** (Framer Motion successor) for drag-to-reorder
- **sonner** for toasts
- **pnpm** for package management

There are no tests and no linter configured.

## Project layout

```
app/
├── root.tsx                 # HTML document, error boundary, <Toaster/>
├── routes.ts                # Route table: single index route
├── app.css                  # Tailwind + OKLCH theme tokens (light/dark)
├── routes/
│   └── home.tsx             # Everything: parser, serializer, state, UI
├── components/ui/           # shadcn/ui primitives (button, dialog, menubar, ...)
└── lib/utils.ts             # cn() helper
mocks/test.cht               # Sample input covering all four code shapes
```

`home.tsx` currently owns the entire app — parser, serializer, state, and UI components are all in one file.

## Domain model

```ts
type Cheat = {
  id: string;         // crypto.randomUUID()
  description: string;
  code: string;       // parsed form: spaces + newlines, no '+'
  enabled: boolean;
};

type ChtFile = {
  name: string;
  cheatsCount: number;
  cheats: Cheat[];
};
```

Codes are stored in their parsed (human-readable) form in memory and re-serialised on export. `cheatsCount` is carried alongside `cheats` rather than derived — keep them in sync when mutating.

## Development

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm typecheck    # react-router typegen + tsc
pnpm build
pnpm start        # run the built server
```

A `Dockerfile` is included for container builds.
