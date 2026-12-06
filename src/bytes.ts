export function formatBytes(bytes: number): string {
  const megabytes = bytes / 1_000_000
  return megabytes >= 1 ? `${Number(megabytes.toFixed(1))} MB` : `${Math.ceil(bytes / 1000)} KB`
}
