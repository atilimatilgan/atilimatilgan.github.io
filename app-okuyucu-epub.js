/* EPUB okuma: zip → bölümler, içindekiler, kapak */
const Epub = (() => {
  const dirOf = p => p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '';
  function resolve(base, href) {
    let p = href.split('#')[0].split('?')[0];
    try { p = decodeURIComponent(p); } catch {}
    const out = [];
    for (const s of ((p.startsWith('/') ? '' : dirOf(base)) + p).split('/')) { if (s === '..') out.pop(); else if (s && s !== '.') out.push(s); }
    return out.join('/');
  }
  function decode(bytes) {
    if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
    if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes);
    const m = new TextDecoder('latin1').decode(bytes.slice(0, 200)).match(/encoding=["']([\w-]+)["']/i);
    try { return new TextDecoder(m ? m[1] : 'utf-8').decode(bytes); } catch { return new TextDecoder().decode(bytes); }
  }
  const xml = s => new DOMParser().parseFromString(s, 'application/xml');
  const all = (d, n) => [...d.getElementsByTagNameNS('*', n)];
  function parseDoc(s) {
    let d = new DOMParser().parseFromString(s, 'application/xhtml+xml');
    if (d.getElementsByTagName('parsererror').length || !d.body)
      d = new DOMParser().parseFromString(s.replace(/<\?xml[^>]*\?>/, '').replace(/<(title|script|style|a|div|span|p|i|b|em|strong)(\s[^>]*)?\/>/gi, '<$1$2></$1>'), 'text/html');
    return d;
  }

  /* Apple Kitaplar EPUB'ı klasör olarak verir; Chrome bunu seçince kendisi zip'ler ve dosyalar bir üst klasörün altında kalır.
     Hepsini tek biçime getirir. Aynı kitap hep aynı baytları versin diye sıra ve tarih sabittir (notlar kitabın özetine bağlı). */
  const JUNK = /(^|\/)(\.DS_Store|__MACOSX\/.*|\._[^/]*|iTunes(Metadata|Artwork)[^/]*|com\.apple\.ibooks[^/]*)$/;
  async function pack(files) { /* [[yol, baytlar]] */
    const root = files.map(f => f[0]).filter(p => !JUNK.test(p) && /(^|\/)META-INF\/container\.xml$/i.test(p)).sort((a, b) => a.length - b.length)[0];
    if (!root) throw new Error('Bu dosyanın içinde bir EPUB kitabı bulunamadı.');
    const pre = root.slice(0, -'META-INF/container.xml'.length), z = new JSZip(), date = new Date(2026, 0, 1);
    for (const [p, d] of files.filter(f => f[0].startsWith(pre) && !JUNK.test(f[0])).sort((a, b) => a[0] < b[0] ? -1 : 1)) z.file(p.slice(pre.length), d, { date, createFolders: false });
    return z.generateAsync({ type: 'arraybuffer' });
  }
  async function normalize(buf) {
    let zip; try { zip = await JSZip.loadAsync(buf); } catch { throw new Error('Bu dosya geçerli bir EPUB değil.'); }
    if (zip.file(/^META-INF\/container\.xml$/i).length) return buf;
    const inner = zip.file(/^(?!__MACOSX)[^/]*\.epub$/i); /* zip'in içinde duran tek .epub */
    if (inner.length === 1) return normalize(await inner[0].async('arraybuffer'));
    return pack(await Promise.all(Object.values(zip.files).filter(f => !f.dir).map(async f => [f.name, await f.async('uint8array')])));
  }

  async function open(data) {
    let zip;
    try { zip = await JSZip.loadAsync(data); } catch { throw new Error('Bu dosya geçerli bir EPUB değil.'); }
    const lower = new Map(Object.keys(zip.files).map(k => [k.toLowerCase(), k]));
    const file = p => zip.file(p) || zip.file(lower.get(p.toLowerCase()) || '\0');
    const text = async p => { const f = file(p); return f ? decode(await f.async('uint8array')) : null; };

    const con = await text('META-INF/container.xml');
    if (!con) throw new Error('Bu dosya geçerli bir EPUB değil.');
    if (file('META-INF/sinf.xml')) throw new Error('Bu kitap Apple’dan alınmış ve kopya korumalı (DRM). Yalnızca Apple Kitaplar uygulamasında açılabilir.');
    const enc = await text('META-INF/encryption.xml');
    if (enc && all(xml(enc), 'CipherReference').some(r => /\.(x?html?|xml|opf|ncx)$/i.test(r.getAttribute('URI') || '')))
      throw new Error('Bu kitap kopya korumalı (DRM), açılamıyor.');
    const rf = all(xml(con), 'rootfile')[0];
    const opfPath = rf && decodeURIComponent(rf.getAttribute('full-path') || '');
    const opfText = opfPath && await text(opfPath);
    if (!opfText) throw new Error('Kitabın içerik listesi bulunamadı.');
    const opf = xml(opfText);
    const meta = n => { const e = all(opf, n).find(x => x.textContent.trim()); return e ? e.textContent.trim().replace(/\s+/g, ' ') : ''; };

    const items = new Map();
    for (const it of all(opf, 'item')) items.set(it.getAttribute('id'), {
      path: resolve(opfPath, it.getAttribute('href') || ''), type: it.getAttribute('media-type') || '', props: ' ' + (it.getAttribute('properties') || '') + ' ' });
    const typeOf = new Map([...items.values()].map(i => [i.path, i.type]));
    const refs = all(opf, 'itemref');
    const main = refs.filter(r => r.getAttribute('linear') !== 'no');
    const spine = (main.length ? main : refs).map(r => items.get(r.getAttribute('idref')))
      .filter(i => i && file(i.path) && (/html|xml/.test(i.type) || /\.x?html?$/i.test(i.path))).map(i => i.path);
    if (!spine.length) throw new Error('Kitapta okunacak bölüm bulunamadı.');

    /* içindekiler */
    let toc = [];
    const spineEl = all(opf, 'spine')[0];
    const nav = [...items.values()].find(i => i.props.includes(' nav '));
    const add = (base, href, label, depth) => {
      const c = spine.indexOf(resolve(base, href || '')); label = (label || '').trim().replace(/\s+/g, ' ');
      if (c >= 0 && label) toc.push({ c, id: (href.split('#')[1] || ''), label, depth });
    };
    if (nav && file(nav.path)) {
      const d = parseDoc(await text(nav.path)); const navs = all(d, 'nav');
      const n = navs.find(x => (x.getAttribute('epub:type') || x.getAttributeNS('http://www.idpf.org/2007/ops', 'type') || '').includes('toc')) || navs[0];
      if (n) for (const a of all(n, 'a')) { let dep = -1, p = a; while ((p = p.parentElement) && p !== n) if (p.localName === 'ol') dep++; add(nav.path, a.getAttribute('href'), a.textContent, Math.max(0, dep)); }
    }
    if (!toc.length) {
      const ncx = (spineEl && items.get(spineEl.getAttribute('toc'))) || [...items.values()].find(i => /ncx/.test(i.type));
      if (ncx && file(ncx.path)) for (const p of all(xml(await text(ncx.path)), 'navPoint')) {
        let dep = 0, q = p; while ((q = q.parentElement)) if (q.localName === 'navPoint') dep++;
        const kid = n => [...p.children].find(x => x.localName === n);
        const l = kid('navLabel'), s = kid('content'); if (l && s) add(ncx.path, s.getAttribute('src'), l.textContent, dep);
      }
    }
    if (!toc.length) toc = spine.map((_, c) => ({ c, id: '', label: 'Bölüm ' + (c + 1), depth: 0 }));

    /* kapak */
    const cm = all(opf, 'meta').find(m => m.getAttribute('name') === 'cover');
    const cov = [...items.values()].find(i => i.props.includes(' cover-image ')) || (cm && items.get(cm.getAttribute('content')));
    const image = async p => { const f = file(p); if (!f) return null;
      const ext = (p.split('.').pop() || '').toLowerCase();
      return new Blob([await f.async('uint8array')], { type: typeOf.get(p) || { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', svg: 'image/svg+xml', webp: 'image/webp' }[ext] || '' }); };
    const cover = cov && /image/.test(cov.type) ? await image(cov.path) : null;

    let urls = [];
    async function chapter(c) {
      urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
      const path = spine[c], d = parseDoc(await text(path)), html = document.implementation.createHTMLDocument('');
      const lang = d.documentElement.getAttribute('lang') || d.documentElement.getAttribute('xml:lang') || meta('language');
      for (const s of all(d.body, 'svg')) { const im = all(s, 'image')[0]; if (!im) { s.remove(); continue; }
        const n = d.createElementNS('http://www.w3.org/1999/xhtml', 'img'); n.setAttribute('src', im.getAttribute('href') || im.getAttributeNS('http://www.w3.org/1999/xlink', 'href') || im.getAttribute('xlink:href') || ''); s.replaceWith(n); }
      for (const im of all(d.body, 'img')) { im.setAttribute('data-src', im.getAttribute('src') || ''); im.removeAttribute('src'); im.removeAttribute('srcset'); }
      for (const a of all(d.body, 'a')) { const h = a.getAttribute('href'); if (h) a.setAttribute('data-href', h); a.removeAttribute('href'); if (a.getAttribute('name') && !a.id) a.id = a.getAttribute('name'); }
      const box = html.createElement('div');
      box.innerHTML = DOMPurify.sanitize(d.body.innerHTML, { USE_PROFILES: { html: true }, SANITIZE_NAMED_PROPS: true,
        FORBID_TAGS: ['style', 'form', 'input', 'button', 'select', 'textarea', 'audio', 'video', 'source', 'picture', 'dialog', 'marquee', 'font'], FORBID_ATTR: ['style', 'class', 'width', 'height', 'align', 'bgcolor', 'color', 'srcset', 'name', 'background', 'popover'], KEEP_CONTENT: true });
      for (const im of box.querySelectorAll('img')) {
        const src = im.dataset.src || ''; im.removeAttribute('data-src');
        const b = /^[a-z][\w+.-]*:/i.test(src) ? null : await image(resolve(path, src));
        if (b) { const u = URL.createObjectURL(b); urls.push(u); im.setAttribute('src', u); } else im.remove();
      }
      for (const a of box.querySelectorAll('[data-href]')) {
        const h = a.dataset.href; a.removeAttribute('data-href');
        if (/^https?:/i.test(h)) { a.setAttribute('href', h); a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer'); }
        else if (!/^[a-z][\w+.-]*:/i.test(h)) { const t = h.startsWith('#') ? c : spine.indexOf(resolve(path, h)); if (t >= 0) { a.dataset.c = t; a.dataset.id = h.split('#')[1] || ''; a.setAttribute('href', '#'); } }
      }
      return { box, lang };
    }
    async function sizes() { const o = []; for (const p of spine) { const t = await text(p); o.push(Math.max(1, t.replace(/<style[\s\S]*?<\/style>|<[^>]+>/gi, '').replace(/\s+/g, ' ').length)); } return o; }
    return { title: meta('title') || 'Adsız kitap', author: meta('creator'), lang: meta('language'), spine, toc, cover, chapter, sizes,
      close() { urls.forEach(u => URL.revokeObjectURL(u)); urls = []; } };
  }
  return { open, normalize, pack, resolve };
})();
