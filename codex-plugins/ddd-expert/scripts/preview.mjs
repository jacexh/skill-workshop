#!/usr/bin/env node
// Serves one Markdown file with its Mermaid diagrams drawn, on this machine only.
// Usage: node preview.mjs <file.md> [port]
// The file is read at each request, so a reload shows the latest version. The page
// loads marked and Mermaid from cdn.jsdelivr.net; the file itself is sent nowhere.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";

const [file, port = "0"] = process.argv.slice(2);
if (!file) { console.error("usage: node preview.mjs <file.md> [port]"); process.exit(2); }
readFileSync(file);

// Mermaid ends a message at ";" and reads "#" as the start of an entity.
const safe = text => text.replace(/^```mermaid\s*\nsequenceDiagram[\s\S]*?^```/gm, block =>
  block.replace(/^([^:\n]*:)(.*)$/gm, (_, head, words) => head + words.replace(/[#;]/g, c => (c === "#" ? "#35;" : "#59;"))));

const page = text => `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Preview</title>
<style>
:root{color-scheme:light dark}
body{max-width:1700px;margin:0 auto;padding:24px;font:16px/1.6 system-ui,sans-serif}
table{border-collapse:collapse}th,td{border:1px solid #8888;padding:6px 10px;text-align:start;vertical-align:top}
.mermaid{overflow-x:auto;margin:16px 0}
</style></head><body><main></main>
<script type="application/json" id="text">${JSON.stringify(safe(text)).replace(/</g, "\\u003c")}</script>
<script src="https://cdn.jsdelivr.net/npm/marked@15.0.12/marked.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/mermaid@11.12.0/dist/mermaid.min.js"></script>
<script>
document.querySelector("main").innerHTML = marked.parse(JSON.parse(document.getElementById("text").textContent));
for (const code of document.querySelectorAll("code.language-mermaid")) {
  const div = document.createElement("div");
  div.className = "mermaid";
  div.textContent = code.textContent;
  code.parentElement.replaceWith(div);
}
mermaid.initialize({ startOnLoad: false, sequence: { useMaxWidth: false }, theme: matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "default" });
mermaid.run();
</script></body></html>`;

const server = createServer((request, response) => {
  if (request.url !== "/") { response.writeHead(404).end(); return; }
  response.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(page(readFileSync(file, "utf8")));
});
server.listen(Number(port), "127.0.0.1", () => console.log(`http://127.0.0.1:${server.address().port}/`));
