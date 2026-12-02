/* Mengubah teks jadi token berwarna.
   - Baris yang sudah berupa kode  -> hanya diwarnai (tokenize)
   - Baris teks biasa              -> diubah jadi sintaks ala Rust (codify) */

const hue = (s) => {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 8
  return 'c' + h
}

const KW = new Set(
  'let fn if else return impl match loop while for in const struct enum pub use mut as true false self Some None Ok Err'.split(' '),
)

export const isCode = (x) => /[;{}]\s*$/.test(x) || /\(.*\)/.test(x) || /^\s*\/\//.test(x)

export function tokenize(s) {
  const T = []
  const re = /"(?:[^"\\]|\\.)*"|\/\/.*|[A-Za-z_][A-Za-z0-9_]*!?|\s+|::|->|=>|&&|\|\||./g
  let m
  while ((m = re.exec(s))) {
    const x = m[0]
    if (x[0] === '"') T.push({ s: x, c: 'st' })
    else if (x.startsWith('//')) T.push({ s: x, c: 'p' })
    else if (/^[A-Za-z_]/.test(x)) T.push({ s: x, c: KW.has(x) || x.endsWith('!') ? 'kw' : hue(x) })
    else T.push({ s: x, c: 'p' })
  }
  return T
}

export function codify(text, i, isLast) {
  const T = []
  const id = (x) => T.push({ s: x, c: hue(x) })
  const p = (x) => T.push({ s: x, c: 'p' })
  const kw = (x) => T.push({ s: x, c: 'kw' })
  const st = (x) => T.push({ s: x, c: 'st' })

  let s = text.trim().replace(/[\u201c\u201d]/g, '"')
  if (!s) return T
  if (isLast) kw('return ')
  if (/^".*"$/.test(s)) {
    id('say'); p('('); st('"' + s.slice(1, -1).toLowerCase() + '"'); p(')'); p(';')
    return T
  }
  const q = /\?$/.test(s)
  const lead = s.match(/^(and|but|so|oh)\b[\s,]*/i)
  if (lead) {
    kw({ and: '&& ', but: '|| ', so: '=> ', oh: '=> ' }[lead[1].toLowerCase()])
    s = s.slice(lead[0].length)
  }
  let cond = false
  if (/^what if\b/i.test(s)) {
    cond = true
    s = s.replace(/^what if\s*/i, '')
  }
  const w = s.toLowerCase().split(/\s+/).map((x) => x.replace(/[^a-z0-9_]/g, '')).filter(Boolean)
  if (!w.length) return T
  if (cond) kw('if ')
  id(w[0])
  if (w.length > 1) { p(i % 2 ? '::' : '.'); id(w[1]) }
  if (w.length > 2) {
    p('(')
    w.slice(2).forEach((x, k) => { if (k) p(', '); id(x) })
    p(')')
  } else if (w.length > 1) p('()')
  if (cond) p(' {}')
  else { if (q) p('?'); p(';') }
  return T
}

export const buildTokens = (text, i, isLast) => (isCode(text) ? tokenize(text) : codify(text, i, isLast))
export const countChars = (tk) => tk.reduce((a, b) => a + b.s.length, 0)

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/* Ambil n karakter pertama sebagai HTML berwarna (+ kursor kalau diminta) */
export function tokensToHtml(tokens, n, cursor) {
  let out = ''
  let left = n
  for (const k of tokens) {
    if (left <= 0) break
    const s = k.s.slice(0, left)
    left -= s.length
    out += `<span class="${k.c}">${esc(s)}</span>`
  }
  return out + (cursor ? '<span class="cur"></span>' : '')
}
