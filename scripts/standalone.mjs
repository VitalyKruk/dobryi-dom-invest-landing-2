/*
 * Собирает landing.html — один файл, который открывается двойным кликом (file://):
 * CSS, шрифты, скрипт и иконка встроены внутрь. Запускать после `vite build`.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const dist = "dist"
const read = (p) => readFileSync(join(dist, p.replace(/^\//, "")))
let html = read("index.html").toString()

const dataUri = (p, type) => `data:${type};base64,${read(p).toString("base64")}`

html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, href) => {
  const css = read(href).toString().replace(/url\((\/assets\/[^)]+\.woff2)\)/g, (_, f) => `url(${dataUri(f, "font/woff2")})`)
  return `<style>${css}</style>`
})
html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, src) => {
  const js = read(src).toString().replace(/<\/script/gi, "<\/script")
  return `<script type="module">${js}</script>`
})
html = html.replace(/href="\/favicon\.svg"/, `href="${dataUri("/favicon.svg", "image/svg+xml")}"`)

if (/(src|href)="\/(assets|src)\//.test(html)) throw new Error("landing.html: остались внешние ссылки на файлы")
writeFileSync("landing.html", html)
console.log(`landing.html: ${(Buffer.byteLength(html) / 1024).toFixed(0)} КБ`)
