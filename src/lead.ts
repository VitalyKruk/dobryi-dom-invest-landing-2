/** Заявка инвестора: проверка полей и письмо, которое открывается в почтовом клиенте. */

export const INVEST_EMAIL = "invest@dobryi-dom.ru"
export const LEAD_SUBJECT = "Запрос инвест-презентации «Добрый дом»"

export type Lead = { name: string; email: string; ticket: string }
export type LeadErrors = Partial<Record<"name" | "email", string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateLead(lead: Lead): LeadErrors {
  const errors: LeadErrors = {}
  const name = lead.name.trim()
  const email = lead.email.trim()
  if (name.length < 2) errors.name = "Как к вам обращаться? Нужно хотя бы 2 буквы."
  else if (name.length > 80) errors.name = "Слишком длинное имя — до 80 символов."
  if (!email) errors.email = "Укажите email — на него придёт презентация."
  else if (!EMAIL_RE.test(email)) errors.email = "Проверьте email: похоже, в нём опечатка."
  return errors
}

export function leadLetter(lead: Lead): string {
  return [
    "Здравствуйте!",
    "",
    "Пришлите, пожалуйста, инвест-презентацию «Добрый дом».",
    "",
    `Имя: ${lead.name.trim()}`,
    `Email: ${lead.email.trim()}`,
    `Планируемый чек: ${lead.ticket || "пока не знаю"}`,
  ].join("\n")
}

export function leadMailto(lead: Lead, to = INVEST_EMAIL): string {
  return `mailto:${to}?subject=${encodeURIComponent(LEAD_SUBJECT)}&body=${encodeURIComponent(leadLetter(lead))}`
}
