// Carte de bilan à partager : image générée sur l'appareil, rien n'est envoyé nulle part.

function wrap(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = w; y += lineH; } else line = test;
  }
  if (line) ctx.fillText(line, x, y);
  return y + lineH;
}

// card : { period, stats: [{ value, label }], line?: string }
export function drawShareCard(card) {
  const W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const accent = css.getPropertyValue('--accent').trim() || '#E3171B';
  ctx.fillStyle = '#0F1012';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, W, 16);
  const sans = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = accent;
  ctx.font = `800 64px ${sans}`;
  ctx.fillText('PUSHPULL', 80, 150);
  ctx.fillStyle = '#9AA0A6';
  ctx.font = `500 40px ${sans}`;
  ctx.fillText(card.period, 80, 215);
  const cols = 2, cw = (W - 160 - 40) / cols, ch = 250;
  card.stats.slice(0, 6).forEach((s, i) => {
    const x = 80 + (i % cols) * (cw + 40), y = 300 + Math.floor(i / cols) * (ch + 36);
    ctx.fillStyle = '#1A1C20';
    ctx.beginPath();
    ctx.roundRect(x, y, cw, ch, 32);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 ${s.value.length > 7 ? 72 : 96}px ${sans}`;
    ctx.fillText(s.value, x + 36, y + 132);
    ctx.fillStyle = '#9AA0A6';
    ctx.font = `500 36px ${sans}`;
    wrap(ctx, s.label, x + 36, y + 190, cw - 72, 42);
  });
  if (card.line) {
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `600 46px ${sans}`;
    wrap(ctx, card.line, 80, 1212, W - 160, 58);
  }
  ctx.fillStyle = '#5F6368';
  ctx.font = `500 32px ${sans}`;
  ctx.fillText('zecrouton.github.io/PushPull', 80, H - 70);
  return c;
}

export async function shareCardImage(card) {
  const canvas = drawShareCard(card);
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  if (!blob) throw new Error('image');
  const file = new File([blob], 'pushpull-bilan.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Mon bilan PushPull' }); return 'shared'; } catch (e) { if (e?.name === 'AbortError') return 'cancel'; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'pushpull-bilan.png';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
