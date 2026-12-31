"use strict";
/* Đọc và ghi file Excel (.xlsx) và CSV, không cần thư viện ngoài */
const TEP = (() => {
  const enc = new TextEncoder();
  const bangCrc = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = bangCrc[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const so = (n, byte) => Array.from({ length: byte }, (_, i) => (n >>> (8 * i)) & 255);

  function zip(tep) {
    const dau = [], muc = [];
    let vt = 0;
    for (const [ten, noi] of tep) {
      const t = enc.encode(ten), d = enc.encode(noi), c = crc(d);
      const chung = [...so(20, 2), ...so(0x800, 2), ...so(0, 2), ...so(0, 4), ...so(c, 4), ...so(d.length, 4), ...so(d.length, 4), ...so(t.length, 2), ...so(0, 2)];
      const h = new Uint8Array([...so(0x04034b50, 4), ...chung]);
      muc.push(new Uint8Array([...so(0x02014b50, 4), ...so(20, 2), ...chung, ...so(0, 2), ...so(0, 2), ...so(0, 2), ...so(0, 4), ...so(vt, 4)]), t);
      dau.push(h, t, d);
      vt += h.length + t.length + d.length;
    }
    const dai = muc.reduce((a, b) => a + b.length, 0);
    const cuoi = new Uint8Array([...so(0x06054b50, 4), ...so(0, 4), ...so(tep.length, 2), ...so(tep.length, 2), ...so(dai, 4), ...so(vt, 4), ...so(0, 2)]);
    return new Blob([...dau, ...muc, cuoi], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
  }

  const x = (s) => String(s ?? "").replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const cot = (i) => (i >= 26 ? cot(Math.floor(i / 26) - 1) : "") + String.fromCharCode(65 + (i % 26));

  /* hang: mảng các mảng chữ; hàng đầu là tiêu đề. Mọi ô ghi dạng chữ để không mất số 0 đầu. */
  function xlsx(hang, tenTrang = "Danh sách") {
    const dong = hang.map((h, r) => `<row r="${r + 1}">${h.map((v, c) => `<c r="${cot(c)}${r + 1}" t="inlineStr"${r ? "" : ' s="1"'}><is><t xml:space="preserve">${x(v)}</t></is></c>`).join("")}</row>`).join("");
    const ns = "http://schemas.openxmlformats.org";
    return zip([
      ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="${ns}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
      ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="${ns}/spreadsheetml/2006/main" xmlns:r="${ns}/officeDocument/2006/relationships"><sheets><sheet name="${x(tenTrang)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
      ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="${ns}/package/2006/relationships"><Relationship Id="rId1" Type="${ns}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${ns}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml", `<?xml version="1.0" encoding="UTF-8"?><styleSheet xmlns="${ns}/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`],
      ["xl/worksheets/sheet1.xml", `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="${ns}/spreadsheetml/2006/main"><cols><col min="1" max="${hang[0].length}" width="18" customWidth="1"/></cols><sheetData>${dong}</sheetData></worksheet>`],
    ]);
  }

  const csv = (hang) => new Blob(["\ufeff" + hang.map((h) => h.map((v) => { let s = String(v ?? ""); if (/^[=+@-]/.test(s)) s = "'" + s; return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });

  function docCsv(chu) {
    chu = chu.replace(/^\ufeff/, "");
    const dau = chu.split("\n")[0], ngan = [";", "\t", ","].sort((a, b) => dau.split(b).length - dau.split(a).length)[0];
    const hang = [];
    let h = [], v = "", trong = false;
    for (let i = 0; i < chu.length; i++) {
      const c = chu[i];
      if (trong) { if (c === '"') { if (chu[i + 1] === '"') { v += '"'; i++; } else trong = false; } else v += c; }
      else if (c === '"') trong = true;
      else if (c === ngan) { h.push(v); v = ""; }
      else if (c === "\n") { h.push(v); hang.push(h); h = []; v = ""; }
      else if (c !== "\r") v += c;
    }
    if (v || h.length) { h.push(v); hang.push(h); }
    return hang;
  }

  async function giaiZip(buf) {
    const b = new Uint8Array(buf), v = new DataView(buf);
    let e = b.length - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error("Không phải file Excel.");
    const n = v.getUint16(e + 10, true), ra = {};
    let p = v.getUint32(e + 16, true);
    for (let i = 0; i < n; i++) {
      const kieu = v.getUint16(p + 10, true), nen = v.getUint32(p + 20, true), lt = v.getUint16(p + 28, true), le = v.getUint16(p + 30, true), lc = v.getUint16(p + 32, true), o = v.getUint32(p + 42, true);
      const ten = new TextDecoder().decode(b.subarray(p + 46, p + 46 + lt));
      const bd = o + 30 + v.getUint16(o + 26, true) + v.getUint16(o + 28, true);
      let d = b.subarray(bd, bd + nen);
      if (kieu === 8) d = new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
      ra[ten] = new TextDecoder().decode(d);
      p += 46 + lt + le + lc;
    }
    return ra;
  }

  async function docXlsx(buf) {
    const z = await giaiZip(buf);
    const xml = (s) => new DOMParser().parseFromString(s, "application/xml");
    const chung = z["xl/sharedStrings.xml"] ? [...xml(z["xl/sharedStrings.xml"]).getElementsByTagName("si")].map((si) => [...si.getElementsByTagName("t")].map((t) => t.textContent).join("")) : [];
    const tenTrang = Object.keys(z).filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort()[0];
    if (!tenTrang) throw new Error("File Excel không có trang tính nào.");
    const hang = [];
    for (const row of xml(z[tenTrang]).getElementsByTagName("row")) {
      const h = [];
      for (const c of row.getElementsByTagName("c")) {
        const chu = (c.getAttribute("r") || "").replace(/\d/g, "");
        const i = chu ? [...chu].reduce((a, k) => a * 26 + k.charCodeAt(0) - 64, 0) - 1 : h.length;
        const t = c.getAttribute("t"), vv = c.getElementsByTagName("v")[0];
        h[i] = t === "s" ? chung[+vv.textContent] : t === "inlineStr" ? [...c.getElementsByTagName("t")].map((x) => x.textContent).join("") : vv ? vv.textContent : "";
      }
      hang[(+row.getAttribute("r") || hang.length + 1) - 1] = Array.from(h, (q) => q ?? "");
    }
    return Array.from(hang, (q) => q || []);
  }

  const docFile = async (f) => {
    if (/\.xlsx$/i.test(f.name)) return docXlsx(await f.arrayBuffer());
    if (/\.csv$/i.test(f.name)) return docCsv(await f.text());
    throw new Error("Chỉ đọc được file Excel (.xlsx) hoặc .csv.");
  };

  function taiVe(blob, ten) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = ten;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* Thu nhỏ ảnh trước khi lưu để không đầy bộ nhớ trình duyệt */
  const thuAnh = (f, canh = 900) => new Promise((ok, hong) => {
    if (!f || !/^image\//.test(f.type)) return hong(new Error("Xin chọn một file ảnh (JPG, PNG)."));
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => {
      const tl = Math.min(1, canh / Math.max(img.width, img.height)), cv = document.createElement("canvas");
      cv.width = Math.round(img.width * tl); cv.height = Math.round(img.height * tl);
      const g = cv.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(url);
      ok(cv.toDataURL("image/jpeg", 0.78));
    };
    img.onerror = () => hong(new Error("Ảnh bị lỗi, không mở được."));
    img.src = url;
  });

  /* File nghe (lớn) cất trong IndexedDB vì localStorage quá nhỏ */
  const kho = () => new Promise((ok, hong) => {
    const q = indexedDB.open("vnn_tep", 1);
    q.onupgradeneeded = () => q.result.createObjectStore("tep");
    q.onsuccess = () => ok(q.result);
    q.onerror = () => hong(new Error("Trình duyệt không cho lưu file."));
  });
  const lam = async (kieu, fn) => {
    const db = await kho();
    return new Promise((ok, hong) => {
      const g = db.transaction("tep", kieu), q = fn(g.objectStore("tep"));
      g.oncomplete = () => { db.close(); ok(q.result); };
      g.onerror = () => { db.close(); hong(new Error("Không lưu được file, có thể bộ nhớ đã đầy.")); };
    });
  };
  const cat = (khoa, blob) => lam("readwrite", (s) => s.put(blob, khoa));
  const lay = (khoa) => lam("readonly", (s) => s.get(khoa));
  const bo = (khoa) => lam("readwrite", (s) => s.delete(khoa));

  /* Tiếng chuông tổng hợp, dùng cho bản thu mẫu */
  function chuong() {
    const tan = 8000, n = tan * 6, b = new DataView(new ArrayBuffer(44 + n * 2));
    const chu = (vt, s) => [...s].forEach((c, i) => b.setUint8(vt + i, c.charCodeAt(0)));
    chu(0, "RIFF"); b.setUint32(4, 36 + n * 2, true); chu(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
    b.setUint32(24, tan, true); b.setUint32(28, tan * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); chu(36, "data"); b.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      const t = i / tan, v = Math.exp(-t * 0.7) * (Math.sin(2 * Math.PI * 220 * t) + 0.5 * Math.sin(2 * Math.PI * 553 * t) + 0.25 * Math.sin(2 * Math.PI * 902 * t));
      b.setInt16(44 + i * 2, v * 15000, true);
    }
    return new Blob([b], { type: "audio/wav" });
  }

  const khoaTep = () => lam("readonly", (s) => s.getAllKeys());

  return { cat, lay, bo, khoaTep, chuong, xlsx, csv, docCsv, docXlsx, docFile, taiVe, thuAnh };
})();
