"use strict";
/* CMS: thư viện ảnh và Phật âm */
const locAnh = { album: "", an: "" };
const albums = () => [...new Set(VN.db.thuVien.map((a) => a.album))].sort((a, b) => a.localeCompare(b, "vi"));
const idMoi = (ds) => Math.max(0, ...ds.map((x) => x.id)) + 1;

/* Ẩn/hiện, xóa dùng chung cho thuVien, triAn, phatAm */
const TEN_MUC = { thuVien: "ảnh", triAn: "buổi lễ", phatAm: "bản nghe" };
VIEC.anhien = (el) => {
  const k = el.dataset.k;
  try {
    let an;
    VN.doi((db) => { const x = db[k].find((y) => y.id === +el.dataset.v); if (!x) throw new Error("Mục này không còn nữa."); an = x.an = !x.an; });
    ve();
    bao(an ? `Đã ẩn ${TEN_MUC[k]} khỏi trang web` : `Đã hiện ${TEN_MUC[k]} trên trang web`);
  } catch (er) { bao(er.message, true); }
};
VIEC.xoamuc = (el) => {
  if (!laQT()) return bao("Chỉ quản trị được xóa.", true);
  const k = el.dataset.k, x = VN.db[k].find((y) => y.id === +el.dataset.v);
  hoi({ tieuDe: `Xóa hẳn ${TEN_MUC[k]} này?`, than: `<p>“${esc(x.ten || x.chu || x.album)}” sẽ mất, không lấy lại được. Nếu chỉ muốn giấu đi thì dùng “Ẩn”.</p>`, nut: "Xóa hẳn", nguy: true,
    async lam() {
      VN.doi((db) => (db[k] = db[k].filter((y) => y.id !== x.id)));
      if (k === "phatAm" && x.tep && x.tep !== "mau") await TEP.bo(x.tep);
      ve(); bao("Đã xóa");
    } });
};

/* ---------- Thư viện ảnh ---------- */
TRANG["thu-vien"] = () => {
  if (locAnh.album && !albums().includes(locAnh.album)) locAnh.album = "";
  const ds = VN.db.thuVien.filter((a) => (!locAnh.album || a.album === locAnh.album) && (!locAnh.an || String(a.an) === locAnh.an));
  return `<div class="dau-trang"><div><h1>Thư viện ảnh</h1><p>Ảnh chia theo album. Ảnh bị ẩn không hiện trên trang web.</p></div><button class="nut" data-viec="taianh">+ Tải ảnh lên</button></div>
<div class="the"><div class="loc">
<p class="truong"><label for="la">Album</label><select id="la" data-viec="localbum">${chon([["", "Tất cả album"], ...albums().map((a) => [a, a])], locAnh.album)}</select></p>
<p class="truong"><label for="lan">Tình trạng</label><select id="lan" data-viec="locan">${chon([["", "Tất cả"], ["false", "Đang hiện"], ["true", "Đang ẩn"]], locAnh.an)}</select></p></div>
${ds.length ? `<div class="luoi-anh lon">${ds.map((a) => `<figure class="${a.an ? "an-di" : ""}"><button type="button" class="xem-anh" data-viec="phong" data-v="${a.id}" aria-label="Phóng to: ${esc(a.chu)}"><img src="${esc(a.anh)}" alt="${esc(a.chu)}" loading="lazy"></button>
<figcaption><b>${esc(a.chu) || "(chưa có chú thích)"}</b><span class="ghi">${esc(a.album)}${a.an ? " · ⊘ Đang ẩn" : ""}</span></figcaption>
<div class="hang"><button class="nut phu nho" data-viec="suaanh" data-v="${a.id}">Sửa</button><button class="nut phu nho" data-viec="anhien" data-k="thuVien" data-v="${a.id}">${a.an ? "Hiện" : "Ẩn"}</button>${laQT() ? `<button class="nut nguy nho" data-viec="xoamuc" data-k="thuVien" data-v="${a.id}">Xóa</button>` : ""}</div></figure>`).join("")}</div>` : trongRong("Chưa có ảnh nào", "Bấm “Tải ảnh lên” để thêm.")}</div>`;
};
VIEC.localbum = (el) => { locAnh.album = el.value; ve(); };
VIEC.locan = (el) => { locAnh.an = el.value; ve(); };
const oAlbum = (v) => `<p><label for="al">Album theo sự kiện (chọn hoặc gõ tên mới)</label><input id="al" name="album" list="ds-al" value="${esc(v)}" autocomplete="off"><datalist id="ds-al">${albums().map((a) => `<option value="${esc(a)}">`).join("")}</datalist></p>`;
VIEC.taianh = () => hoi({ tieuDe: "Tải ảnh lên", nut: "Tải lên",
  than: `<p><label for="fa">Chọn ảnh (chọn được nhiều)</label><input id="fa" type="file" name="anh" accept="image/*" multiple></p>${oAlbum(locAnh.album)}<p><label for="ct">Chú thích (không bắt buộc)</label><input id="ct" name="chu" autocomplete="off"></p>`,
  async lam(fd) {
    const tep = fd.getAll("anh").filter((f) => f.size), album = fd.get("album").trim(), chu = fd.get("chu").trim();
    if (!tep.length) return "Xin chọn ảnh.";
    if (!album) return "Xin chọn hoặc gõ tên album.";
    const anh = [];
    for (const f of tep) anh.push(await TEP.thuAnh(f));
    VN.doi((db) => anh.forEach((a) => db.thuVien.push({ id: idMoi(db.thuVien), anh: a, chu, album, an: false })));
    locAnh.album = album; locAnh.an = "";
    ve(); bao(`Đã tải lên ${anh.length} ảnh`);
  } });
VIEC.suaanh = (el) => {
  const a = VN.db.thuVien.find((x) => x.id === +el.dataset.v);
  hoi({ tieuDe: "Sửa ảnh", nut: "Lưu", than: `<p><label for="ct">Chú thích</label><input id="ct" name="chu" value="${esc(a.chu)}" autocomplete="off"></p>${oAlbum(a.album)}`,
    lam(fd) {
      const album = fd.get("album").trim();
      if (!album) return "Xin chọn hoặc gõ tên album.";
      VN.doi((db) => Object.assign(db.thuVien.find((x) => x.id === a.id), { chu: fd.get("chu").trim(), album }));
      ve(); bao("Đã lưu");
    } });
};
VIEC.phong = (el) => {
  const a = VN.db.thuVien.find((x) => x.id === +el.dataset.v);
  hoi({ tieuDe: esc(a.chu || a.album), than: `<img src="${esc(a.anh)}" alt="" style="width:100%;border-radius:12px">`, nut: "Đóng", huy: "Quay lại", lam() {} });
};

/* ---------- Phật âm ---------- */
const LOAI = { thoai: "Pháp thoại", tung: "Tụng kinh" };
let locLoai = "";
TRANG["phat-am"] = () => {
  const ds = VN.db.phatAm.filter((x) => !locLoai || x.loai === locLoai);
  return `<div class="dau-trang"><div><h1>Phật âm</h1><p>Pháp thoại và tụng kinh cho khách nghe trên trang web.</p></div><button class="nut" data-viec="themnghe">+ Thêm bản nghe</button></div>
<div class="tang" role="group">${[["", "Tất cả"], ...Object.entries(LOAI)].map(([v, n]) => `<button data-viec="localoai" data-v="${v}" ${locLoai === v ? 'aria-current="true"' : ""}>${n}</button>`).join("")}</div>
<div class="the">${ds.length ? ds.map((x) => `<div class="ban-nghe ${x.an ? "an-di" : ""}"><div><b>${esc(x.ten)}</b><br><span class="ghi">${LOAI[x.loai]}${x.nguoi ? " · " + esc(x.nguoi) : ""}${x.an ? " · ⊘ Đang ẩn" : ""}</span></div>
<div class="nghe" id="nghe_${x.id}"><button class="nut phu nho" data-viec="nghe" data-v="${x.id}">▶ Nghe</button></div>
<div class="hang"><button class="nut phu nho" data-viec="themnghe" data-v="${x.id}">Sửa</button><button class="nut phu nho" data-viec="anhien" data-k="phatAm" data-v="${x.id}">${x.an ? "Hiện" : "Ẩn"}</button>${laQT() ? `<button class="nut nguy nho" data-viec="xoamuc" data-k="phatAm" data-v="${x.id}">Xóa</button>` : ""}</div></div>`).join("") : trongRong("Chưa có bản nghe nào", "Bấm “Thêm bản nghe” để tải file lên.")}</div>`;
};
VIEC.localoai = (el) => { locLoai = el.dataset.v; ve(); };
VIEC.nghe = async (el) => {
  const x = VN.db.phatAm.find((y) => y.id === +el.dataset.v), o = $("#nghe_" + x.id);
  o.innerHTML = `<span class="ghi">Đang mở…</span>`;
  try {
    const blob = x.tep === "mau" ? TEP.chuong() : x.tep ? await TEP.lay(x.tep) : null;
    if (x.tep && !blob) throw new Error("Không tìm thấy file trên máy này. Bấm Sửa để tải lại.");
    const a = new Audio(blob ? URL.createObjectURL(blob) : x.link);
    a.controls = true;
    a.onerror = () => bao("Không phát được. Kiểm tra lại file hoặc đường dẫn.", true);
    o.replaceChildren(a);
    a.play().catch(() => {});
  } catch (er) { o.innerHTML = `<span class="sai-chu">${esc(er.message)}</span>`; }
};
VIEC.themnghe = (el) => {
  const cu = VN.db.phatAm.find((y) => y.id === +el.dataset.v);
  hoi({ tieuDe: cu ? "Sửa bản nghe" : "Thêm bản nghe", nut: "Lưu",
    than: `<p><label for="nt">Tên bài</label><input id="nt" name="ten" value="${esc(cu?.ten || "")}" autocomplete="off"></p>
<p><label for="nn">Người giảng / tụng</label><input id="nn" name="nguoi" value="${esc(cu?.nguoi || "")}" autocomplete="off"></p>
<p><label for="nl">Loại</label><select id="nl" name="loai">${chon(Object.entries(LOAI), cu?.loai || "thoai")}</select></p>
<p><label for="nf">File nghe (mp3, m4a, wav; tối đa 20 MB)${cu?.tep ? " — để trống thì giữ file cũ" : ""}</label><input id="nf" type="file" name="tep" accept="audio/*"></p>
<p><label for="nk">Hoặc dán đường dẫn file nghe</label><input id="nk" name="link" value="${esc(cu?.link || "")}" placeholder="https://…mp3" autocomplete="off"></p>`,
    async lam(fd) {
      const ten = fd.get("ten").trim(), link = fd.get("link").trim(), f = fd.get("tep");
      if (!ten) return "Xin ghi tên bài.";
      if (f?.size) {
        if (!/^audio\//.test(f.type) && !/\.(mp3|m4a|wav|ogg)$/i.test(f.name)) return "Đây không phải file nghe.";
        if (f.size > 20 * 1024 * 1024) return "File lớn hơn 20 MB. Xin chọn file nhỏ hơn.";
      }
      if (link && !/^https:\/\/\S+$/.test(link)) return "Đường dẫn phải bắt đầu bằng https://";
      if (!f?.size && !link && !cu?.tep) return "Xin chọn file hoặc dán đường dẫn.";
      if (VN.loiMang()) return "Không lưu được vì mất kết nối.";
      let tep = cu?.tep || "";
      if (f?.size) { tep = "am_" + Date.now(); await TEP.cat(tep, f); }
      else if (link && link !== cu?.link) tep = "";
      const moi = { ten, nguoi: fd.get("nguoi").trim(), loai: fd.get("loai"), tep, link: tep ? "" : link };
      VN.doi((db) => {
        if (cu) Object.assign(db.phatAm.find((y) => y.id === cu.id), moi);
        else db.phatAm.unshift({ id: idMoi(db.phatAm), an: false, ...moi });
      });
      if (cu?.tep && cu.tep !== "mau" && cu.tep !== tep) await TEP.bo(cu.tep);
      ve(); bao("Đã lưu bản nghe");
    } });
};
