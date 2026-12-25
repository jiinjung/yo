// Only player state travels through /sync. The presence token never leaves the server.
export function validScreen(cmd) {
  if (!cmd || typeof cmd.session !== 'string' || !/^[a-f0-9-]{36}$/.test(cmd.session)) return false;
  if (cmd.op === 'stop') return true;
  if (cmd.op === 'start') {
    if (typeof cmd.video !== 'string' || !/^[\w-]{11}$/.test(cmd.video) || typeof cmd.live !== 'boolean') return false;
  } else if (cmd.op !== 'update') return false;
  return typeof cmd.playing === 'boolean' && Number.isFinite(cmd.position) && cmd.position >= 0 &&
    cmd.position <= 31536000 && Number.isFinite(cmd.rate) && cmd.rate >= .25 && cmd.rate <= 4;
}

// Run within the guest transaction, before recording this presence sequence.
// INSERT OR IGNORE resolves simultaneous starts. Session matching guards against
// delayed player events from a previous screening on the same tab.
export function syncScreen(batch, q, id, seq, t, cmd) {
  if (cmd) {
    const fresh = "NOT EXISTS (SELECT 1 FROM presence_receipts WHERE id=? AND seq>=?)";
    if (cmd.op === 'start') {
      batch.push(q(`INSERT OR IGNORE INTO coho_screen(room,host,session,video,live,playing,position,rate,changed)
        SELECT 1,?,?,?,?,?,?,?,? WHERE ${fresh}`,
        id,cmd.session,cmd.video,+cmd.live,+cmd.playing,cmd.position,cmd.rate,t,id,seq));
    } else if (cmd.op === 'stop') {
      batch.push(q(`DELETE FROM coho_screen WHERE host=? AND session=? AND ${fresh}`,id,cmd.session,id,seq));
    } else {
      batch.push(q(`UPDATE coho_screen SET playing=?,position=?,rate=?,changed=?
        WHERE host=? AND session=? AND ${fresh}`,+cmd.playing,cmd.position,cmd.rate,t,id,cmd.session,id,seq));
    }
  }
  return batch.push(q(`SELECT s.session,s.video,s.live,s.playing,s.position,s.rate,s.changed,
    g.name,s.host=? AS mine FROM coho_screen s JOIN guests g ON g.id=s.host WHERE g.location='coho'`,id)) - 1;
}
