import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  return {
    base: env.VITE_STATIC_MODE === "true" ? "./" : "/",
    resolve: {
      alias: {
        "react-dom/client": "preact/compat/client",
        "react-dom": "preact/compat",
        "react/jsx-runtime": "preact/jsx-runtime",
        react: "preact/compat",
      },
    },
    plugins: [
      {
        name: "inline-shell-css",
        apply: "build",
        transformIndexHtml(html, { bundle }) {
          // The entire stylesheet fits in the first response. Keep JS route chunks cacheable.
          for (const file of Object.values(bundle ?? {})) {
            if (file.type !== "asset" || !file.fileName.endsWith(".css"))
              continue;
            html = html.replace(/<link rel="stylesheet"[^>]*>/g, (tag) =>
              tag.includes('href="/' + file.fileName + '"') ||
              tag.includes('href="./' + file.fileName + '"')
                ? `<style>${file.source}</style>`
                : tag,
            );
          }
          return html;
        },
      },
    ],
    build: { emptyOutDir: true },
    server: {
      host: "127.0.0.1",
      port: 5173,
      strictPort: true,
      proxy: { "/api": "http://127.0.0.1:8000" },
    },
  };
});
