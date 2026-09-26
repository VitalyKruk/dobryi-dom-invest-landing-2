import { describe, expect, it } from "vitest"
import { INVEST_EMAIL, leadMailto, validateLead } from "../src/lead"

describe("validateLead", () => {
  it("принимает корректную заявку", () => {
    expect(validateLead({ name: "Анна", email: "anna@fund.ru", ticket: "" })).toEqual({})
  })
  it("требует имя и email", () => {
    const e = validateLead({ name: " ", email: "", ticket: "" })
    expect(e.name).toBeTruthy()
    expect(e.email).toBeTruthy()
  })
  it.each(["anna", "anna@", "anna@fund", "an na@fund.ru"])("отклоняет email %s", (email) => {
    expect(validateLead({ name: "Анна", email, ticket: "" }).email).toBeTruthy()
  })
  it("ограничивает длину имени", () => {
    expect(validateLead({ name: "я".repeat(81), email: "a@b.ru", ticket: "" }).name).toBeTruthy()
  })
})

describe("leadMailto", () => {
  it("собирает письмо с данными инвестора", () => {
    const url = leadMailto({ name: " Анна ", email: "anna@fund.ru", ticket: "1–5 млн ₽" })
    expect(url.startsWith(`mailto:${INVEST_EMAIL}?subject=`)).toBe(true)
    const body = decodeURIComponent(url.split("&body=")[1])
    expect(body).toContain("Имя: Анна")
    expect(body).toContain("Email: anna@fund.ru")
    expect(body).toContain("Планируемый чек: 1–5 млн ₽")
  })
  it("не ломается на спецсимволах", () => {
    const url = leadMailto({ name: "A&B=C?", email: "a@b.ru", ticket: "" })
    expect(url.match(/&/g)).toHaveLength(1)
    expect(decodeURIComponent(url.split("&body=")[1])).toContain("пока не знаю")
  })
})
