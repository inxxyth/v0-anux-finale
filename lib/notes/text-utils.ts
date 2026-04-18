export function stripHtml(html: string): string {
  if (!html) return ""
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim()
}

export function wordCountFromHtml(html: string): number {
  const t = stripHtml(html)
  if (!t) return 0
  return t.split(/\s+/).filter(Boolean).length
}

export function readingMinutesFromWords(words: number): number {
  if (words <= 0) return 0
  return Math.max(1, Math.ceil(words / 200))
}

export function previewLines(html: string, maxLen = 140): string {
  const t = stripHtml(html)
  if (t.length <= maxLen) return t
  return `${t.slice(0, maxLen).trim()}…`
}
