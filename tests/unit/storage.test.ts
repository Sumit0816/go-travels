import { describe, expect, it } from 'vitest'

import { s3ClientConfig, s3Region } from '@/lib/storage'

describe('media bucket settings', () => {
  it('reads the region from a Backblaze B2 endpoint', () => {
    expect(s3Region('', 'https://s3.us-west-004.backblazeb2.com')).toBe('us-west-004')
    expect(s3Region('auto', 'https://s3.eu-central-003.backblazeb2.com')).toBe('eu-central-003')
  })

  it('keeps an explicit region, and auto for R2', () => {
    expect(s3Region('ap-south-1', 'https://s3.us-west-004.backblazeb2.com')).toBe('ap-south-1')
    expect(s3Region('auto', 'https://abc.r2.cloudflarestorage.com')).toBe('auto')
    expect(s3Region(undefined, undefined)).toBe('auto')
  })

  it('uses path-style URLs and only sends checksums when required', () => {
    const c = s3ClientConfig({
      S3_ENDPOINT: ' https://s3.us-west-004.backblazeb2.com ',
      S3_ACCESS_KEY_ID: 'id ',
      S3_SECRET_ACCESS_KEY: ' key',
    })
    expect(c).toMatchObject({
      region: 'us-west-004',
      endpoint: 'https://s3.us-west-004.backblazeb2.com',
      forcePathStyle: true,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
      credentials: { accessKeyId: 'id', secretAccessKey: 'key' },
    })
  })
})
