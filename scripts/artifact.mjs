/*
 * Готовит dist/artifact.html для публикации как Artifact на claude.ai: берёт landing.html
 * (всё уже встроено) и оставляет только содержимое страницы — обёртку doctype/head/body
 * платформа добавляет сама. Запускать после standalone.mjs.
 */
import { readFileSync, writeFileSync } from "node:fs"

const html = readFileSync("landing.html", "utf8")
const pick = (re, name) => {
  const m = html.match(re)
  if (!m) throw new Error(`artifact: не найден ${name}`)
  return m
}
const styles = [...html.matchAll(/<style>[\s\S]*?<\/style>/g)].map((m) => m[0]).join("\n")
const scripts = [...html.matchAll(/<script type="module">[\s\S]*?<\/script>/g)].map((m) => m[0])
const body = pick(/<body>([\s\S]*)<\/body>/, "body")[1].replace(/<script type="module">[\s\S]*?<\/script>/g, "")
const description = pick(/<meta\s+name="description"\s+content="([^"]*)"/, "description")[1]

const out = [
  "<title>Добрый дом для инвесторов</title>",
  `<meta name="description" content="${description}" />`,
  styles,
  body.trim(),
  ...scripts,
].join("\n")

if (/<(script|link)[^>]+(src|href)="https?:/.test(out)) throw new Error("artifact: внешние ресурсы запрещены")
writeFileSync("dist/artifact.html", out)
console.log(`dist/artifact.html: ${(Buffer.byteLength(out) / 1024).toFixed(0)} КБ`)
