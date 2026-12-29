// Game camera output is always a small 4:3 PNG. Never serve an arbitrary filename or MIME type.
export const photoLimit = 160 * 1024;
const places = ['main','gym','oval','petshop','ralph','bluebottle','coho','starbucks','coupa','alo','aritzia'];
const base = 'data:image/png;base64,';
function decodeImage(url) {
  if (typeof url !== 'string' || !url.startsWith(base) || url.length > photoLimit) return;
  let binary;
  try { binary = atob(url.slice(base.length)); } catch { return; }
  const bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
  if (bytes.length < 67 || binary.slice(0,8) !== '\x89PNG\r\n\x1a\n') return;
  const header = new DataView(bytes.buffer);
  if (header.getUint32(8) !== 13 || binary.slice(12,16) !== 'IHDR' ||
      header.getUint32(16) !== 192 || header.getUint32(20) !== 144 ||
      bytes[24] !== 8 || ![2,6].includes(bytes[25]) || binary.slice(-8,-4) !== 'IEND') return;
  return bytes;
}
export async function photosRoute(db, bucket, account, data, photoId, headers, reply, error) {
  if (!account) return error('먼저 로그인해 주세요.', 401);
  const me = account.id;
  const rows = async (sql,...args) => (await db.batch([db.prepare(sql).bind(...args)]))[0].results;
  if (photoId !== null) {
    const found = await rows(`SELECT id FROM album_photos WHERE id=? AND
      (owner_id=? OR EXISTS (SELECT 1 FROM direct_messages WHERE photo_id=album_photos.id AND recipient_id=?))`,
      photoId, me, me);
    if (!found.length) return error('사진을 찾을 수 없어요.',404);
    const file = await bucket.get(found[0].id + '.png');
    if (!file) return error('사진을 찾을 수 없어요.',404);
    return new Response(file.body, { headers: {...headers, 'Content-Type':'image/png','Cache-Control':'private, no-store'} });
  }
  if (data.owner !== me) return error('계정이 바뀌었어요. 앨범을 다시 열어 주세요.',409);
  if (data.op === 'list') {
    const before = data.before ?? Number.MAX_SAFE_INTEGER;
    if (!Number.isSafeInteger(before) || before < 1) return error('앨범 위치를 확인해 주세요.');
    const page = await rows('SELECT seq,id,place,taken_at FROM album_photos WHERE owner_id=? AND seq<? ORDER BY seq DESC LIMIT 19',me,before);
    return reply({ photos:page.slice(0,18), more:page.length>18 });
  }
  if (data.op !== 'save' || !places.includes(data.place)) return error('사진 정보를 확인해 주세요.');
  const bytes = decodeImage(data.image);
  if (!bytes) return error('사진을 저장할 수 없어요. 다시 촬영해 주세요.');
  const now = Date.now(), id = crypto.randomUUID();
  if ((await rows('SELECT count(*) AS n FROM album_photos WHERE owner_id=? AND taken_at>?',me,now-60000))[0].n >= 30)
    return error('사진을 너무 빨리 찍었어요. 잠시 후 다시 찍어 주세요.',429);
  const key = id + '.png';
  await bucket.put(key, bytes);
  try {
    const [photo] = await rows(`INSERT INTO album_photos(id,owner_id,place,taken_at) VALUES(?,?,?,?)
      RETURNING seq,id,place,taken_at`,id,me,data.place,now);
    return reply({ photo });
  } catch (cause) {
    await bucket.delete(key);
    throw cause;
  }
}
