import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: { assetsInlineLimit: 1000000, modulePreload: false },
  plugins: [
    {
      name: "portable-field-guide",
      enforce: "post",
      generateBundle(_, bundle) {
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
              /<link rel="stylesheet"[^>]*>/,
              () => "<style>" + asset.source + "</style>",
            );
            delete bundle[file];
          }
        }
        html.source = source;
      },
    },
  ],
});
