import type { CurriculumBlock } from '../../content/types';

const PICTURE = /\.(png|jpe?g|webp|gif)$/i;
const YOUTUBE_ID = /^[\w-]{11}$/;

/** The address of a 160px copy of an uploaded picture (made by the server's /thumbs route). */
export function thumbUrl(uploadUrl: string): string | null {
  return uploadUrl.startsWith('/uploads/') && PICTURE.test(uploadUrl.split('?')[0]) ? `/thumbs/u/${uploadUrl.slice('/uploads/'.length)}` : null;
}

/**
 * A small picture for a widget's icon or lesson card, if it has one:
 * a YouTube video's picture, an HTML lesson's main picture, or an image widget's picture.
 */
export function widgetPicture(block: CurriculumBlock): string | null {
  // An admin's choice comes first: their own picture, or an icon (so no automatic picture).
  if (block.tilePicture) return thumbUrl(block.tilePicture);
  if (block.tileIcon) return null;
  if (block.type === 'youtube' && block.youtubeId && YOUTUBE_ID.test(block.youtubeId)) return `/thumbs/yt/${block.youtubeId}`;
  // An HTML lesson's biggest picture is usually its main photo (small ones tend to be logos and icons).
  const assets = (block.htmlImages ?? []).filter((a) => PICTURE.test(a.filename) && a.url.startsWith('/uploads/'));
  const main = assets.sort((a, b) => (b.size ?? 0) - (a.size ?? 0))[0];
  if (main) return thumbUrl(main.url);
  // Otherwise the first picture the lesson's HTML shows from ByteShaw's storage.
  const html = [block.htmlAppData?.html ?? '', ...Object.values(block.codeFiles ?? {})].join('\n');
  const inHtml = html.match(/\/uploads\/[^"'`()\s<>$]+\.(?:png|jpe?g|webp|gif)/i)?.[0];
  if (inHtml) return thumbUrl(inHtml);
  if (block.type === 'image' && block.imageData?.url) return thumbUrl(block.imageData.url);
  return null;
}
