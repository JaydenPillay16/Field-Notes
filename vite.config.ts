import { createServer, defineConfig, type Plugin } from "vite";

function prerenderDesk(): Plugin {
  return {
    name: "prerender-study-desk",
    enforce: "post",
    apply: "build",
    async generateBundle(_, bundle) {
      const html = bundle["index.html"];
      if (html?.type !== "asset") return;
      const source = String(html.source);

      const findImage = (pattern: RegExp) => {
        const name = Object.keys(bundle).find((file) => pattern.test(file));
        if (!name) throw new Error(`Could not resolve the study desk artwork: ${pattern}`);
        return `./${name}`;
      };
      const desktop = findImage(/\/herbarium-desk-(?!mobile-)[\w-]+\.webp$/);
      const mobile = findImage(/\/herbarium-desk-mobile-[\w-]+\.webp$/);
      const desktopAvif = findImage(/\/herbarium-desk-(?!mobile-)[\w-]+\.avif$/);
      const mobileAvif = findImage(/\/herbarium-desk-mobile-[\w-]+\.avif$/);
      const badge = findImage(/\/claude-certified-developer-foundations-[\w-]+\.png$/);

      // Load the same React tree used by the client, without starting an HTTP server.
      const server = await createServer({
        configFile: false,
        appType: "custom",
        server: { middlewareMode: true, hmr: false, watch: null },
      });
      try {
        const { renderDesk } = await server.ssrLoadModule("/render-desk.tsx");
        // SSR imports use development asset URLs. Match the built client on hydration.
        const desk = renderDesk({ desktop, mobile, desktopAvif, mobileAvif })
          .replace('src="/assets/claude-certified-developer-foundations.png"', 'src="' + badge + '"');
        html.source = source.replace(
          '<div id="root"></div>',
          () => `<div id="root" data-hero-desktop="${desktop}" data-hero-mobile="${mobile}" data-hero-desktop-avif="${desktopAvif}" data-hero-mobile-avif="${mobileAvif}">${desk}</div>`,
        );
      } finally {
        await server.close();
      }
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: "./",
  build: mode === "portable"
    ? {
      assetsInlineLimit: 1000000,
      modulePreload: false,
      outDir: "dist-portable",
      rollupOptions: { output: { inlineDynamicImports: true } },
    }
    : {},
  plugins: mode === "portable" ? [
    {
      name: "portable-field-guide",
      enforce: "post",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          // The portable entry and stylesheet already contain the image and font data.
          return html
            .replace(/^[ \t]*<link rel="preload" as="(?:image|font)"[^>]*\/>\r?\n/gm, "")
            .replace('src="/client.tsx"', 'src="/portable-client.tsx"');
        },
      },
      generateBundle: {
        // Let Vite resolve dynamic imports before embedding the single entry.
        order: "post",
        handler(_, bundle) {
          const html = bundle["index.html"];
          if (html?.type !== "asset") return;
          let source = String(html.source);
          for (const [file, asset] of Object.entries(bundle)) {
            if (asset.type === "chunk" && asset.isEntry) {
              source = source.replace(
                /<script type="module"[^>]*src="[^"]+"[^>]*><\/script>/,
                () =>
                  '<script type="module">' +
                  asset.code.replace(/<\/script/gi, "<\\/script") +
                  "</script>",
              );
              delete bundle[file];
            }
            if (asset.type === "asset" && file.endsWith(".css")) {
              source = source.replace(
                /<link rel="stylesheet"[^>]*href="[^"]+\.css"[^>]*>/,
                () => "<style>" + asset.source + "</style>",
              );
              delete bundle[file];
            }
          }
          html.source = source;
        },
      },
    },
  ] : [prerenderDesk()],
}));
