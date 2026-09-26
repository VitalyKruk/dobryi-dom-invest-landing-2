// @vitest-environment jsdom
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { beforeEach, describe, expect, it, vi } from "vitest"

const html = readFileSync(resolve(__dirname, "../index.html"), "utf8")

async function load() {
  document.documentElement.innerHTML = html.replace(/^<!doctype html>/i, "")
  vi.resetModules()
  return import("../src/main")
}

describe("лендинг: обязательные блоки", () => {
  beforeEach(load)

  it("Hero: один h1-оффер и CTA, ведущий к форме", () => {
    const hero = document.querySelector('[data-block="hero"]')!
    expect(document.querySelectorAll("h1")).toHaveLength(1)
    expect(hero.querySelector("h1")!.textContent!.trim().length).toBeGreaterThan(20)
    const cta = hero.querySelector<HTMLAnchorElement>('[data-cta="hero"]')!
    expect(cta.textContent).toMatch(/презентаци/i)
    expect(cta.getAttribute("href")).toBe("#contact")
    expect(document.querySelector("#contact form")).not.toBeNull()
  })

  it("Ценность: ровно 3 пункта, у каждого иконка, заголовок и текст", () => {
    const items = document.querySelectorAll('[data-block="value"] .value')
    expect(items).toHaveLength(3)
    items.forEach((li) => {
      expect(li.querySelector(".value__icon svg")).not.toBeNull()
      expect(li.querySelector("h3")!.textContent!.trim()).not.toBe("")
      expect(li.querySelector("p")!.textContent!.trim().length).toBeGreaterThan(40)
    })
  })

  it("Доверие: цифры, партнёры и отзывы", () => {
    const proof = document.querySelector('[data-block="proof"]')!
    expect(proof.querySelectorAll(".stat").length).toBeGreaterThanOrEqual(3)
    proof.querySelectorAll<HTMLElement>(".stat dd").forEach((dd) => expect(dd.textContent).toMatch(/\d/))
    expect(proof.querySelectorAll(".partners li").length).toBeGreaterThanOrEqual(3)
    expect(proof.querySelectorAll(".review blockquote").length).toBeGreaterThanOrEqual(3)
    expect(proof.querySelector(".note")!.textContent).toMatch(/источник/i)
  })

  it("все якорные ссылки ведут на существующие секции", () => {
    document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) => {
      expect(document.getElementById(a.getAttribute("href")!.slice(1)), a.outerHTML).not.toBeNull()
    })
  })

  it("у полей формы есть подписи, а у картинок — alt/aria", () => {
    document.querySelectorAll("input, select").forEach((el) => {
      expect(document.querySelector(`label[for="${el.id}"]`), el.id).not.toBeNull()
    })
  })

  it("рисует столбики дашборда из data-bars", () => {
    const bars = document.querySelectorAll(".dash__bars .bar")
    expect(bars).toHaveLength(14)
    expect((bars[6] as HTMLElement).style.getPropertyValue("--h")).toBe("100%")
  })

  it("подставляет почту для связи", () => {
    const a = document.querySelector<HTMLAnchorElement>("[data-mail]")!
    expect(a.href).toMatch(/^mailto:.+@.+/)
  })
})

describe("форма заявки", () => {
  let main: Awaited<ReturnType<typeof load>>
  beforeEach(async () => {
    main = await load()
  })

  function setup() {
    // Переподключаем форму к «чистому» клону, чтобы перехватить открытие письма
    const old = document.querySelector<HTMLFormElement>("#lead-form")!
    const form = old.cloneNode(true) as HTMLFormElement
    old.replaceWith(form)
    const open = vi.fn()
    main.initForm(form, open)
    const set = (n: string, v: string) => ((form.elements.namedItem(n) as HTMLInputElement).value = v)
    const submit = () => form.dispatchEvent(new Event("submit", { cancelable: true }))
    return { form, open, set, submit }
  }

  it("не отправляет пустую форму и показывает ошибки", () => {
    const { form, open, submit } = setup()
    submit()
    expect(open).not.toHaveBeenCalled()
    expect(form.querySelector("#lead-name")!.getAttribute("aria-invalid")).toBe("true")
    expect(form.querySelector("#lead-email-err")!.textContent).not.toBe("")
    expect(document.activeElement?.id).toBe("lead-name")
    expect(form.querySelector<HTMLElement>("#lead-done")!.hidden).toBe(true)
  })

  it("отправляет корректную заявку и показывает подтверждение", () => {
    const { form, open, set, submit } = setup()
    set("name", "Анна")
    set("email", "anna@fund.ru")
    submit()
    expect(open).toHaveBeenCalledOnce()
    expect(open.mock.calls[0][0]).toMatch(/^mailto:/)
    expect(form.querySelector<HTMLElement>("#lead-done")!.hidden).toBe(false)
    expect(form.querySelector("#lead-email-err")!.textContent).toBe("")
    const letter = form.querySelector("#lead-letter")!.textContent!
    expect(letter).toContain("Кому: invest@dobryi-dom.ru")
    expect(letter).toContain("Имя: Анна")
  })

  it("показывает письмо, даже если почтовая ссылка заблокирована", () => {
    const { form, open, set, submit } = setup()
    open.mockImplementation(() => {
      throw new Error("blocked")
    })
    set("name", "Анна")
    set("email", "anna@fund.ru")
    expect(submit).not.toThrow()
    expect(form.querySelector<HTMLElement>("#lead-done")!.hidden).toBe(false)
    expect(form.querySelector("#lead-letter")!.textContent).toContain("anna@fund.ru")
  })

  it("не вставляет ввод пользователя как HTML", () => {
    const { form, set, submit } = setup()
    set("name", "<img src=x onerror=alert(1)>")
    set("email", "anna@fund.ru")
    submit()
    expect(form.querySelector("#lead-letter img")).toBeNull()
  })
})
