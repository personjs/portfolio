import { expect, test } from 'vitest'
import { contentSecurityPolicy, withPagePolicy } from './csp'

test('the policy allows scripts only from the site, the nonce and Cloudflare Web Analytics', () => {
  const policy = contentSecurityPolicy('abc123')
  expect(policy).toContain("script-src 'self' 'nonce-abc123' https://static.cloudflareinsights.com;")
  expect(policy).toContain("connect-src 'self' https://cloudflareinsights.com;")
  expect(policy).toContain("default-src 'self';")
  expect(policy).toContain("frame-ancestors 'none'")
  expect(policy).not.toContain('unsafe-inline')
})

test('a page gets the policy with its nonce and keeps its status, body and other headers', async () => {
  const page = new Response('<p>hi</p>', {
    status: 404,
    headers: { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': 'old', 'x-other': 'kept' },
  })
  const result = withPagePolicy(page, 'n0nce')
  expect(result.status).toBe(404)
  expect(result.headers.get('content-security-policy')).toBe(contentSecurityPolicy('n0nce'))
  expect(result.headers.get('x-other')).toBe('kept')
  expect(await result.text()).toBe('<p>hi</p>')
})

test('files that are not pages are passed through untouched', () => {
  const image = new Response('x', { headers: { 'content-type': 'image/webp', 'content-security-policy': 'old' } })
  expect(withPagePolicy(image, 'n0nce')).toBe(image)
})

test('a response with no content type is passed through untouched', () => {
  const notModified = new Response(null, { status: 304 })
  expect(withPagePolicy(notModified, 'n0nce')).toBe(notModified)
})
