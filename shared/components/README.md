# Shared components

Private pnpm workspace package: `@jotform/shared-components`.
No npm publication or separate WordPress installation is needed.

## Build

Run from the repository root, replacing `<plugin-package-name>` with the consuming
plugin's package name:

```sh
pnpm install --frozen-lockfile
pnpm --filter '<plugin-package-name>' build
```

Parcel bundles the shared components and SCSS into the plugin's `lib/app` output.
For WordPress.org distribution, run `pnpm package '<plugin-package-name>'` at the
repository root.
The ZIP in `dist/` includes the plugin, the readable shared sources and a
standalone build configuration.
`node_modules/` is excluded.

## Use in another plugin

Include the plugin in `pnpm-workspace.yaml` and add this dependency:

```json
"@jotform/shared-components": "workspace:*"
```

Then import components directly:

```jsx
import { Button, FormControl, InputText, Modal } from '@jotform/shared-components';

<Button onClick={handleSave}>Save</Button>
```

Each styled component imports its own SCSS. For plugin-specific SCSS using the
shared color tokens:

```scss
@import '@jotform/shared-components/styles/variables';
```

## Contents and boundaries

All former `src/components/UI` components now live here: buttons, inputs,
selects, checkbox/radio/toggle, color picker, form controls, tabs, menus,
modals/dialogs, loaders, indicators, links, icons and their contexts/styles.
The package entry point exports every component, including ChoiceLabel, Portal
and the context hooks.

The consuming plugin must supply React and ReactDOM and support JSX and SCSS.
The root `package.json` aliases use WordPress's React/ReactDOM globals;
`jsconfig.json` selects the classic JSX runtime for all workspace packages.

WidgetBuilder screens, fields, API/authentication and review-specific logic stay
in the plugin. The shared package does not import any plugin source or PHP code.
