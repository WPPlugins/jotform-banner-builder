# Jotform Banner Builder

Use the Jotform Banner Builder menu in WordPress to design and publish a banner. See
[the user guide](readme.txt) for installation, insertion and data handling.

## Rebuild the browser assets

The installation archive includes readable JavaScript and styles in
`src/`, `blocks/` and `shared/components/`. The block editor and public embed
loader run directly from their JavaScript files. WordPress supplies React.

With Node.js 20 and pnpm 9.7.1, run these commands from the extracted plugin directory.

```sh
pnpm install --frozen-lockfile
pnpm run build
```

Parcel writes the admin assets to `lib/app/`. The prebuild step copies the
consent verifier to `lib/`. Node.js is only needed for development.
