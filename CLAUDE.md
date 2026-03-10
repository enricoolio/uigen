# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup          # Install deps, generate Prisma client, run migrations
npm run dev            # Start dev server (Turbopack) at localhost:3000
npm run dev:daemon     # Start dev server in background, logs to logs.txt
npm run build          # Production build
npm run lint           # Run ESLint
npm run test           # Run tests with Vitest
npx vitest run <file>  # Run a single test file
npm run db:reset       # Reset database (destructive)
npx prisma studio      # Browse database in GUI
```

## Environment

Set `ANTHROPIC_API_KEY` in `.env` for Claude-powered generation. Without it, a `MockLanguageModel` returns static sample components for development/demo.

## Architecture

**AI-powered React component generator with live preview.** Users describe components in a chat interface, Claude generates them via tool calls, and they render in a sandboxed iframe preview.

### Core Flow

1. **Chat** (`src/app/api/chat/route.ts`) — Uses Vercel AI SDK's `streamText()` with Anthropic Claude Haiku 4.5. The AI has two tools: `str_replace_editor` (create/edit files) and `file_manager` (rename/delete). Responses stream back and tool calls are processed by the FileSystemContext.

2. **Virtual File System** (`src/lib/file-system.ts`) — All file operations are in-memory (Map-based tree). No files are written to disk. Serializable for database persistence.

3. **Preview** (`src/components/preview/PreviewFrame.tsx`) — Renders generated components in an iframe. Uses Babel standalone for JSX transformation and import maps for module resolution (local files → blob URLs, third-party packages → esm.sh CDN). Includes Tailwind CSS v4 via CDN.

4. **JSX Transform Pipeline** (`src/lib/transform/jsx-transformer.ts`) — Babel transforms JSX/TSX, creates import maps resolving `@/` aliases, local files, and npm packages via esm.sh.

### State Management

Two React contexts drive the app:
- **ChatContext** (`src/lib/contexts/chat-context.tsx`) — Wraps Vercel AI SDK's `useChat()`, sends file system state with each request
- **FileSystemContext** (`src/lib/contexts/file-system-context.tsx`) — Manages virtual file system, processes AI tool calls, tracks selected file

### Auth & Data

- JWT auth via `jose` with HTTP-only cookies (`src/lib/auth.ts`)
- Server actions in `src/actions/` for auth and project CRUD
- Anonymous users get sessionStorage-based work tracking (`src/lib/anon-work-tracker.ts`); signing up migrates their work
- SQLite via Prisma; always reference `prisma/schema.prisma` to understand the database structure
- Projects store serialized messages and file system state as JSON strings

### Layout

Three-panel resizable layout (`src/app/main-content.tsx`):
- Left panel: Chat interface (35%)
- Right panel: Preview or Code tab (65%) with Monaco editor and file tree

### Node.js Compatibility

`node-compat.cjs` deletes global `localStorage`/`sessionStorage` added in Node 25+ to prevent SSR breakage. Loaded via `NODE_OPTIONS='--require ./node-compat.cjs'` in all scripts.

### Key Conventions

- Path alias: `@/*` maps to `./src/*`
- AI-generated components use `/App.jsx` as entry point
- UI components in `src/components/ui/` are Radix UI primitives styled with `cn()` (clsx + tailwind-merge)
- Prisma client is generated to `src/generated/prisma` (singleton in `src/lib/prisma.ts`)
- AI provider config in `src/lib/provider.ts`; system prompt in `src/lib/prompts/generation.tsx`
