import { describe, expect, it } from 'vitest'
import {
  AFTER_LOGIN,
  isAfterLogin,
  loginPath,
  newsPath,
  safeNextPath,
  shareableUrl,
  signUpPath,
} from './paths'

describe('the way in and out of the login pages', () => {
  it('brings the user back to the page asked for, and to the home screen otherwise', () => {
    expect(loginPath('/port/portfolio-cemac/risk')).toBe(
      '/login?next=%2Fport%2Fportfolio-cemac%2Frisk',
    )
    // The home page and /app lead to the home screen anyway.
    expect(loginPath('/')).toBe('/login')
    expect(loginPath('/app')).toBe('/login')
    expect(loginPath()).toBe('/login')
  })

  it('goes back to a page of this site only', () => {
    expect(safeNextPath('/eqs')).toBe('/eqs')
    expect(safeNextPath(null)).toBe('/app')
    expect(safeNextPath('https://example.com')).toBe('/app')
    expect(safeNextPath('//example.com')).toBe('/app')
    expect(safeNextPath('/\\example.com')).toBe('/app')
    // The URL parser drops tabs and line breaks: these are "//example.com" too.
    expect(safeNextPath('/\t/example.com')).toBe('/app')
    expect(safeNextPath('/\n/example.com')).toBe('/app')
    expect(safeNextPath('/\r/example.com')).toBe('/app')
    expect(safeNextPath('/port/portfolio-cemac/risk?view=1#limits')).toBe(
      '/port/portfolio-cemac/risk?view=1#limits',
    )
  })

  it('tells the page a login opened from a page opened otherwise', () => {
    expect(isAfterLogin(AFTER_LOGIN)).toBe(true)
    expect(isAfterLogin(null)).toBe(false)
    expect(isAfterLogin(undefined)).toBe(false)
    expect(isAfterLogin({ afterLogin: 'true' })).toBe(false)
    expect(isAfterLogin({ from: '/eqs' })).toBe(false)
  })

  it('opens the sign-up with the account type the home page offers', () => {
    expect(signUpPath('analyst')).toBe('/signup?type=analyst')
    expect(signUpPath()).toBe('/signup')
  })
})

describe('the address of a news item', () => {
  const id = '0f8fad5b-d9cb-469f-a165-70867728950e'

  it('opens the article, through the login when the member has no session', () => {
    expect(newsPath(id)).toBe(`/n?article=${id}`)
    const next = new URL(loginPath(newsPath(id)), 'https://cmarket.invalid').searchParams.get(
      'next',
    )
    expect(safeNextPath(next)).toBe(newsPath(id))
  })

  it('is shared in full, on this site', () => {
    expect(shareableUrl(newsPath(id))).toBe(`${window.location.origin}/n?article=${id}`)
  })
})
