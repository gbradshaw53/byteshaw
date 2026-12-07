/** Microsoft 365 export (OneNote/Word) isn't on ByteShaw. */
export async function getMicrosoftGraphAccessToken(_scopes: string[]): Promise<string> {
  throw new Error('Sending to Microsoft 365 isn’t available on ByteShaw. Use the download buttons instead.');
}
