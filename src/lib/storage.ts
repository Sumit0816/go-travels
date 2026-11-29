import type { S3StorageOptions } from '@payloadcms/storage-s3'

type S3ClientConfig = S3StorageOptions['config']

/**
 * S3 client settings for the media bucket. Works with Backblaze B2, Cloudflare R2 and AWS S3.
 *
 * - Region: R2 takes `auto`, but B2 signs requests with the real region (`us-west-004`). When
 *   S3_REGION is empty or `auto` and the endpoint is a B2 one, the region is read from it.
 * - Checksums: recent AWS SDKs add CRC32 checksums to every upload, which not every
 *   S3-compatible service accepts. Only send them when the operation requires one.
 */
export function s3ClientConfig(
  env: Record<string, string | undefined> = process.env,
): S3ClientConfig {
  const endpoint = env.S3_ENDPOINT?.trim() || undefined
  return {
    region: s3Region(env.S3_REGION, endpoint),
    endpoint,
    forcePathStyle: Boolean(endpoint),
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY_ID?.trim() || '',
      secretAccessKey: env.S3_SECRET_ACCESS_KEY?.trim() || '',
    },
  }
}

export function s3Region(region: string | undefined, endpoint: string | undefined): string {
  const r = region?.trim()
  if (r && r !== 'auto') return r
  const b2 = endpoint?.match(/s3\.([a-z0-9-]+)\.backblazeb2\.com/i)
  return b2 ? b2[1].toLowerCase() : 'auto'
}
