/** V7 scoped keys per school portal; ByteShaw is one site, so keys start "byteshaw:". */
export function portalScopedKey(baseKey: string): string {
  return `byteshaw:${baseKey}`;
}
export function currentPortalId(): string {
  return 'byteshaw';
}
