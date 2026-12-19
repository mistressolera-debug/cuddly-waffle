(() => {
  const ENDPOINTS = [
    'https://api.monarchofthemoon.shop/products',
    'https://api.monarchofthemoon.shop/api/products',
    'https://api.monarchofthemoon.shop/catalog',
    'https://api.monarchofthemoon.shop/items'
  ];

  const css = `
    #motm-c{max-width:1120px;margin:1.5rem auto 2.5rem;padding:0 1rem;font-family:'Inter',system-ui,sans-serif}
    .mc-card{background:linear-gradient(160deg,rgba(29,19,50,.92),rgba(12,7,20,.97));border:1px solid rgba(212,175,55,.3);border-radius:16px;padding:1.1rem;box-shadow:0 18px 50px rgba(0,0,0,.55)}
    .mc-top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem;margin-bottom:.8rem}
    .mc-title{font-family:'Playfair Display',Georgia,serif;color:#d4af37;font-size:clamp(1.15rem,2.2vw,1.5rem);margin:0}
    .mc-cta{padding:.52rem 1.1rem;border-radius:8px;background:linear-gradient(135deg,#d4af37,#a87e2a);color:#0c0714!important;font-weight:700;font-size:.82rem;text-decoration:none;text-transform:uppercase;letter-spacing:.05em}
    .mc-stage{position:relative;width:100%;height:clamp(300px,48vh,460px);overflow:hidden;border-radius:12px;background:radial-gradient(circle at center,#22133b 0%,#090510 100%);border:1px solid rgba(212,175,55,.2);display:flex;align-items:center;justify-content:center;perspective:1100px;cursor:grab;touch-action:none;user-select:none}
    .mc-stage:active{cursor:grabbing}
    .mc-3d{max-width:86%;max-height:86%;transform-style:preserve-3d;transition:transform .08s ease-out}
    .mc-3d img{display:block;max-width:100%;max-height:clamp(250px,42vh,400px);object-fit:contain;border-radius:10px;box-shadow:0 16px 40px rgba(0,0,0,.75);pointer-events:none}
    .mc-arr{position:absolute;top:50%;transform:translateY(-50%);z-index:10;width:42px;height:42px;border-radius:50%;border:1px solid rgba(212,175,55,.35);background:rgba(12,7,20,.82);color:#d4af37;font-size:1.4rem;cursor:pointer;display:grid;place-items:center}
    .mc-arr:hover{background:#52287a;border-color:#d4af37}
    .mc-prev{left:10px}.mc-next{right:10px}
    .mc-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.7rem;margin-top:.85rem;padding-top:.8rem;border-top:1px solid rgba(212,175,55,.16)}
    .mc-row{display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;color:#b5a8c9;font-size:.78rem}
    .mc-btn{background:#1d1332;color:#f4efe6;border:1px solid rgba(212,175,55,.28);border-radius:8px;padding:.38rem .68rem;font-size:.78rem;cursor:pointer}
    .mc-btn.active,.mc-btn:hover{background:#52287a;border-color:#d4af37;color:#d4af37}
    .mc-angles,.mc-strip{display:flex;gap:.55rem;margin-top:.75rem;overflow-x:auto;padding-bottom:4px}
    .mc-angles img{width:52px;height:52px;object-fit:cover;border-radius:6px;border:2px solid transparent;cursor:pointer;opacity:.7;flex-shrink:0}
    .mc-strip img{width:80px;height:80px;object-fit:cover;border-radius:8px;border:2px solid rgba(212,175,55,.2);cursor:pointer;opacity:.72;flex-shrink:0;background:#090510}
    .mc-angles img.active,.mc-angles img:hover,.mc-strip img.active,.mc-strip img:hover{border-color:#d4af37;opacity:1}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  const wrap = document.createElement('section');
  wrap.id = 'motm-c';
  wrap.innerHTML = `<div class="mc-card">
    <div class="mc-top"><h2 class="mc-title" id="mcTitle">Loading products...</h2><a class="mc-cta" id="mcLink" href="./">View Product &#8594;</a></div>
    <div class="mc-stage" id="mcStage"><button class="mc-arr mc-prev" id="mcPrev">&#8249;</button><div class="mc-3d" id="mc3d"><img id="mcImg" alt="Product" /></div><button class="mc-arr mc-next" id="mcNext">&#8250;</button></div>
    <div class="mc-angles" id="mcAngles"></div>
    <div class="mc-bar">
      <div class="mc-row"><button class="mc-btn active" id="mcTilt">3D Tilt</button><button class="mc-btn" id="mcPan">Move / Pan</button><button class="mc-btn" id="mcReset">Reset</button></div>
      <div class="mc-row"><span>Zoom</span><input type="range" id="mcZoom" min="1" max="3.5" step="0.05" value="1" style="accent-color:#d4af37;width:95px" /><span id="mcZVal">1.0x</span></div>
    </div>
    <div class="mc-strip" id="mcStrip"></div>
  </div>`;

  const anchor = document.querySelector('header');
  if (anchor && anchor.parentNode) anchor.insertAdjacentElement('afterend', wrap);
  else document.body.prepend(wrap);

  let items = [], idx = 0, mode = 'tilt', rx = 0, ry = 0, px = 0, py = 0, z = 1, drag = false, sx = 0, sy = 0;
  const $ = id => document.getElementById(id);
  const apply = () => { $('mc3d').style.transform = `translate3d(${px}px,${py}px,0) scale(${z}) rotateX(${rx}deg) rotateY(${ry}deg)`; $('mcZoom').value = z; $('mcZVal').textContent = z.toFixed(1)+'x'; };
  const reset = () => { rx = ry = px = py = 0; z = 1; apply(); };

  const getImgs = p => {
    const out = [], add = v => {
      if (!v) return;
      if (typeof v === 'string' && /^https?:|^\/|^\.\//.test(v) && !out.includes(v)) out.push(v);
      else if (typeof v === 'object') { const u = v.url || v.src || v.preview_url || v.thumbnail_url || v.image; if (typeof u === 'string' && !out.includes(u)) out.push(u); }
    };
    ['image','thumbnail','thumbnail_url','img','photo','preview_url'].forEach(k => add(p[k]));
    ['images','mockups','gallery','photos','media','files'].forEach(k => Array.isArray(p[k]) && p[k].forEach(add));
    ['variants','sync_variants'].forEach(k => Array.isArray(p[k]) && p[k].forEach(v => { add(v.image||v.preview_url||v.thumbnail_url); if (Array.isArray(v.images)) v.images.forEach(add); if (Array.isArray(v.files)) v.files.forEach(add); }));
    return out;
  };

  const show = i => {
    if (!items.length) return;
    idx = (i + items.length) % items.length;
    const p = items[idx];
    $('mcTitle').textContent = p.title; $('mcLink').href = p.url;
    $('mcImg').src = p.images[0] || ''; $('mcImg').alt = p.title;
    $('mcAngles').innerHTML = '';
    if (p.images.length > 1) p.images.forEach((src, j) => {
      const t = document.createElement('img'); t.src = src; if (!j) t.className = 'active';
      t.onclick = () => { $('mcImg').src = src; $('mcAngles').querySelectorAll('img').forEach((e, k) => e.classList.toggle('active', k === j)); };
      $('mcAngles').appendChild(t);
    });
    $('mcStrip').querySelectorAll('img').forEach((e, k) => e.classList.toggle('active', k === idx));
    reset();
  };

  $('mcStage').addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = true; sx = e.clientX; sy = e.clientY; $('mcStage').setPointerCapture(e.pointerId); });
  $('mcStage').addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = e.clientX; sy = e.clientY;
    if (mode === 'pan' || z > 1.35) { px += dx; py += dy; } else { ry = Math.max(-35, Math.min(35, ry + dx * .35)); rx = Math.max(-35, Math.min(35, rx - dy * .35)); }
    apply();
  });
  $('mcStage').addEventListener('pointerup', () => drag = false);
  $('mcStage').addEventListener('pointercancel', () => drag = false);
  $('mcStage').addEventListener('wheel', e => { e.preventDefault(); z = Math.max(1, Math.min(3.5, z - e.deltaY * .0015)); if (z === 1) px = py = 0; apply(); }, { passive: false });
  $('mcZoom').oninput = e => { z = parseFloat(e.target.value); if (z === 1) px = py = 0; apply(); };
  $('mcTilt').onclick = () => { mode = 'tilt'; $('mcTilt').classList.add('active'); $('mcPan').classList.remove('active'); };
  $('mcPan').onclick = () => { mode = 'pan'; $('mcPan').classList.add('active'); $('mcTilt').classList.remove('active'); };
  $('mcReset').onclick = reset; $('mcPrev').onclick = () => show(idx - 1); $('mcNext').onclick = () => show(idx + 1);

  (async () => {
    for (const url of ENDPOINTS) {
      try {
        const res = await fetch(url); if (!res.ok) continue;
        const d = await res.json();
        const arr = Array.isArray(d) ? d : (d.products || d.items || d.catalog || d.data || []);
        if (Array.isArray(arr) && arr.length) {
          items = arr.map((p, i) => ({ title: p.title || p.name || 'Monarch Piece', url: p.url || `product.html?p=${encodeURIComponent(p.id || p.slug || i)}`, images: getImgs(p) })).filter(p => p.images.length);
          if (items.length) break;
        }
      } catch {}
    }
    if (!items.length) { $('mcTitle').textContent = 'Products unavailable right now'; return; }
    items.forEach((p, i) => { const t = document.createElement('img'); t.src = p.images[0]; t.alt = p.title; t.loading = 'lazy'; if (!i) t.className = 'active'; t.onclick = () => show(i); $('mcStrip').appendChild(t); });
    show(0);
    let auto = setInterval(() => show(idx + 1), 4500);
    const stopAuto = () => { if (auto) { clearInterval(auto); auto = null; } };
    ["pointerdown", "wheel", "click", "input"].forEach(e => wrap.addEventListener(e, stopAuto, { once: true }));
  })();
})();
