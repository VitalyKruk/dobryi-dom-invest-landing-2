import "@fontsource-variable/nunito-sans"
import "./style.css"
import { INVEST_EMAIL, LEAD_SUBJECT, leadLetter, leadMailto, validateLead, type Lead } from "./lead"

const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true

/** Столбики мини-дашборда в hero — из data-bars */
export function renderBars(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>("[data-bars]").forEach((el) => {
    const values = (el.dataset.bars ?? "").split(",").map(Number).filter((n) => !Number.isNaN(n))
    const max = Math.max(...values, 1)
    el.replaceChildren(
      ...values.map((v, i) => {
        const bar = document.createElement("span")
        bar.className = "bar"
        bar.style.setProperty("--h", `${Math.round((v / max) * 100)}%`)
        bar.style.setProperty("--i", String(i))
        return bar
      }),
    )
  })
}

/** Счётчики в блоке доказательств: докручиваются, когда появляются на экране */
function animateCounters() {
  const els = document.querySelectorAll<HTMLElement>("[data-count]")
  if (reduceMotion || !("IntersectionObserver" in window)) return
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        io.unobserve(e.target)
        const el = e.target as HTMLElement
        const to = Number(el.dataset.count)
        const { prefix = "", suffix = "" } = el.dataset
        const start = performance.now()
        const tick = (t: number) => {
          const p = Math.min((t - start) / 1200, 1)
          el.textContent = `${prefix}${Math.round(to * (1 - (1 - p) ** 3))}${suffix}`
          if (p < 1) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      }
    },
    { threshold: 0.6 },
  )
  els.forEach((el) => io.observe(el))
}

export function initForm(form: HTMLFormElement | null, open: (url: string) => void = (u) => (window.location.href = u)) {
  if (!form) return
  const field = (n: string) => form.elements.namedItem(n) as HTMLInputElement | HTMLSelectElement
  const setError = (name: "name" | "email", msg?: string) => {
    const input = field(name)
    input.setAttribute("aria-invalid", msg ? "true" : "false")
    const err = form.querySelector(`#lead-${name}-err`)
    if (err) err.textContent = msg ?? ""
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault()
    const lead: Lead = { name: field("name").value, email: field("email").value, ticket: field("ticket").value }
    const errors = validateLead(lead)
    setError("name", errors.name)
    setError("email", errors.email)
    const first = (["name", "email"] as const).find((k) => errors[k])
    if (first) {
      field(first).focus()
      return
    }
    const letter = form.querySelector<HTMLElement>("#lead-letter")
    if (letter) letter.textContent = `Кому: ${INVEST_EMAIL}
Тема: ${LEAD_SUBJECT}

${leadLetter(lead)}`
    form.querySelector<HTMLElement>("#lead-done")!.hidden = false
    try {
      open(leadMailto(lead))
    } catch {
      // Почтовая ссылка может быть заблокирована (например, в песочнице) — письмо уже показано на странице
    }
  })

  const copy = form.querySelector<HTMLButtonElement>("#lead-copy")
  copy?.addEventListener("click", () => {
    const letter = form.querySelector<HTMLElement>("#lead-letter")
    if (!letter) return
    const selectText = () => {
      const range = document.createRange()
      range.selectNodeContents(letter)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(range)
      copy.textContent = "Текст выделен — нажмите Ctrl+C"
    }
    if (!navigator.clipboard?.writeText) return selectText()
    navigator.clipboard.writeText(letter.textContent ?? "").then(() => (copy.textContent = "Скопировано"), selectText)
  })
  ;(["name", "email"] as const).forEach((k) =>
    field(k).addEventListener("input", () => {
      if (field(k).getAttribute("aria-invalid") === "true") setError(k, validateLead({ name: field("name").value, email: field("email").value, ticket: "" })[k])
    }),
  )
}

export function init() {
  document.querySelectorAll<HTMLAnchorElement>("[data-mail]").forEach((a) => {
    a.href = `mailto:${INVEST_EMAIL}`
    a.textContent = INVEST_EMAIL
  })
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = String(new Date().getFullYear())))
  renderBars()
  animateCounters()
  initForm(document.querySelector<HTMLFormElement>("#lead-form"))
}

init()
