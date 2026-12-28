# @bemedev/tan-react

A minimal [TanStack Start](https://tanstack.com/start) application with React and
[Tailwind CSS](https://tailwindcss.com) v4, including demos for:

- [`@tanstack/react-pacer`](https://tanstack.com/pacer) — debounced values.
- [`@bemedev/app`](https://github.com/chlbri/app) — a typed state machine driving a
  counter.

## Getting started

```sh
pnpm install
pnpm -C apps/tan-react dev
```

The dev server listens on [http://localhost:3000](http://localhost:3000).

## Scripts

| Script       | Description                                     |
| ------------ | ----------------------------------------------- |
| `dev`        | Start the Vite dev server.                      |
| `build`      | Build for production and type check.            |
| `preview`    | Preview the production build.                   |
| `start`      | Run the Nitro server output (`.output/server`). |
| `e2e`        | Run the Playwright E2E suite.                   |
| `e2e:ui`     | Open Playwright UI mode.                        |
| `e2e:report` | Open the Playwright HTML report.                |

## Playwright E2E

The `e2e/` folder contains end-to-end tests for the `/playground`
`PlaygroundWorkbench` component. They run against a dedicated dev server on port
`3100`, record traces for every test, and write numbered walkthrough screenshots to
`.files/videos/screenshots/`.

```sh
pnpm e2e
pnpm e2e:ui
pnpm e2e:report
```

See [`e2e/README.md`](./e2e/README.md) for the screenshot catalog and the list of
covered behaviors.

## Structure

```text
src/
├── components/     # MachineCounter and DebouncedSearch demos
├── e2e/            # Playwright tests and screenshot walkthrough
├── machines/       # @bemedev/app state machine
├── routes/         # TanStack Router file routes
├── router.tsx      # Router factory
├── routeTree.gen.ts
└── styles.css      # Tailwind entry and theme tokens
```

## Styling

Tailwind CSS v4 is enabled through the `@tailwindcss/vite` plugin. Global styles and
design tokens live in `src/styles.css`: custom colors are declared with `@theme` and
are available as utilities such as `bg-canvas` or `text-accent`.
