# TF ToDo

This is a code bundle for TF ToDo.

## Prerequisites

- Node.js 18 or later (LTS recommended)
- npm 9+ (comes with Node.js)

Verify your versions:

```bash
node -v
npm -v
```

## Running the app (development)

1. Install dependencies:

   ```bash
   npm i
   ```

2. Start the dev server:

   ```bash
   npm run dev
   ```

3. Open the URL printed in the terminal, usually http://localhost:5173

Hot reloading is enabled, so edits under `src/` will refresh the page automatically.

## Build for production

1. Create a production build:

   ```bash
   npm run build
   ```

2. Preview the built app locally:

   ```bash
   npm run preview
   ```

   Then open http://localhost:5173

The production output is generated in the `dist` folder.

## Troubleshooting

- If dev server port 5173 is already in use, Vite will choose another port and print it in the terminal. The preview script uses `--strictPort`, so preview always runs on a fixed port.
- If installation fails, delete `node_modules` and `package-lock.json`, then run `npm i` again.
- Clear the browser cache or do a hard reload if assets appear stale.

## Notes

- This project uses Vite + React. No database or backend is required; data is stored in localStorage in your browser.
