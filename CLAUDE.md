# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Vite dev server (proxies `/api` → `http://localhost:3000`, the NestJS backend in `../legumexapps_biometricos_backend`)
- `npm run build` — `tsc -b && vite build` (type-check is part of build; use it to verify changes)
- `npm run lint` — ESLint
- `npm run preview` — preview production build

No test suite exists.

## Stack

React 19 + TypeScript + Vite 8 with React Compiler (babel preset in `vite.config.ts`). Tailwind v4 (no `tailwind.config.js`; custom classes and `dark` variant in `src/index.css`, e.g. `main_title`, `title`, `form`, `text_form_field`, `table-wrapper`). TanStack Query for server state, Redux Toolkit only for auth (`auth` slice in `src/features/auth/slices`). react-hook-form for forms, zod v4 for response validation, sonner for toasts, lucide-react icons, Headless UI. Deployed on Vercel (SPA rewrite in `vercel.json`).

Path alias `@` → `src`. Backend URL from `VITE_BASE_URL` (`.env`, see `.env.example`).

UI copy, routes (`/empleados`, `/descuentos`…) and code comments are in Spanish.

## Product & design docs

- `PRODUCT.md` — users, roles, purpose, capabilities.
- `DESIGN.md` — design system (color tokens, typography, components). Follow it for any UI work; `.claude/skills/impeccable` + `.claude/agents/impeccable-*` support design tasks.
- `references/` — handoff notes from backend (e.g. new fields/filters).

## Architecture

Feature-based clean architecture under `src/features/<feature>/` (employees, employee-discounts, employee-permissions, employee-transactions, departments, positions, finca-*, access-levels, tasks, planifications, photos, users, dashboard, auth, inactive-employees, shared). Each has three layers:

- `domain/` — `datasources/` and `repositories/` as **abstract classes**, `schemas/` (zod), `types/` (`z.infer` of schemas), `interfaces/` (payloads, filters).
- `infrastructure/` — `XDatasourceImpl` (takes `AxiosInstance`, does HTTP calls, `safeParse`s responses, throws `DomainError`s), `XRepositoryImpl` (thin pass-through), `utils/` (e.g. mapping to select options).
- `presentation/` — `providers/XProvider.ts` (wraps repository) + wiring file `xRepositoryProvider.ts` that instantiates `datasource → repository → provider` singleton with shared `api` axios instance; `screens/` consume it via `useQuery`/`useMutation`; `components/`.

Every folder has a barrel file (`domain/domain.ts`, `presentation/components/components.ts`, …) and each feature exposes a top-level barrel (`src/features/employees/employees.ts`). Import from the feature barrel; when adding a file, export it from its folder barrel. Adding an endpoint method touches all layers: abstract datasource, abstract repository, datasource impl, repository impl, provider.

`features/shared` holds cross-feature UI (`components/`: form fields, `Table`/`Thead`/`Tr`/`Td`, `Modal`, `Pagination`, `FilterDrawer`, `ExportButton`, `ActionsMenu`…), `core/` (`AppInitializer`, `NotificationContext`, `ThemeContext` for dark mode), `domain/` (`DomainError`, shared schemas/types), `hooks/` (`useDebounce`, `useNotification`, `usePagination`, `useRoles`, `useTheme`), `infrastructure/utils` (e.g. `setQueryParams`), and `presentation/layouts` (`PublicLayout`, `ProtectedLayout`, `RoleGuard`).

### Auth, roles & routing

- `src/config/http/axios.ts` attaches `Bearer` token from `localStorage.AUTH_TOKEN`.
- `AppInitializer` restores session on load and dispatches to Redux before rendering the router.
- Roles mirror backend `ValidRoles` enum: `admin`, `rrhh`, `fincas`, `user`, `merlot`. `FeatureRoles` in `src/features/auth/domain/interfaces/interfaces.ts` is the single source for route access and sidebar menu; `getHomePath` picks landing page per role.
- `src/router.tsx`: routes under `ProtectedLayout`, gated with `<RoleGuard allowed={FeatureRoles.x} />`.

### Conventions

- Query keys named after provider methods (`['getEmployees', page, rowsPerPage, ...filters]`); after mutations invalidate relevant keys.
- Paginated endpoints take `(page, limit, filters)` → `setQueryParams({ limit, offset: page * limit, ...filters })`.
- Excel exports: backend returns Buffer serialized as JSON (`BufferResponse`) or a Blob; screens trigger download via `ExportButton`.
- Primary action (Create) uses solid green; secondary actions are neutral (see `DESIGN.md`).
