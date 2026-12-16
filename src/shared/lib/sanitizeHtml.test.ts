import { describe, expect, it } from 'vitest'
import { hasText, sanitizeHtml } from './sanitizeHtml'

describe('sanitizeHtml', () => {
  it('keeps the formatting of a document', () => {
    const html =
      '<h2 id="art-1">Article 1</h2><p>Le <strong>présent</strong> <em>texte</em> <u>lié</u></p>' +
      '<ol start="2"><li>Un</li></ol><blockquote>Citation</blockquote><hr>' +
      '<table><tbody><tr><th scope="col">A</th><td colspan="2">B</td></tr></tbody></table>'
    expect(sanitizeHtml(html)).toBe(html)
  })

  it('keeps links to web pages, e-mail addresses and the site, and no other', () => {
    expect(
      sanitizeHtml(
        '<a href="https://cmarkets.example">a</a><a href="mailto:dpo@cmarkets.example">b</a>' +
          '<a href="/privacy">c</a><a href="#art-2">d</a><a href="javascript:alert(1)">e</a>' +
          '<a href="data:text/html,x">f</a>',
      ),
    ).toBe(
      '<a href="https://cmarkets.example">a</a><a href="mailto:dpo@cmarkets.example">b</a>' +
        '<a href="/privacy">c</a><a href="#art-2">d</a><a>e</a><a>f</a>',
    )
  })

  it('takes out what runs or restyles, with its content', () => {
    expect(
      sanitizeHtml(
        '<p class="x" style="color:red" onclick="steal()">Texte</p><script>alert(1)</script>' +
          '<style>p{}</style><img src="x" onerror="alert(1)"><iframe src="https://e.example"></iframe>' +
          '<form><input name="password"></form>',
      ),
    ).toBe('<p>Texte</p>')
  })
})

describe('hasText', () => {
  it('says whether anything is left to read', () => {
    expect(hasText('<p>Conditions</p>')).toBe(true)
    expect(hasText('')).toBe(false)
    expect(hasText('<p>&nbsp;</p><p> </p>')).toBe(false)
    expect(hasText('<script>alert(1)</script>')).toBe(false)
  })
})
