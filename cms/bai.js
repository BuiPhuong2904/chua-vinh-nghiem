"use strict";
/* CMS: khung riêng, bản đang soạn, danh sách bài, soạn bài, xem trước */
Object.assign(UD, {
  ten: "Bài viết, trang web", dau: "bai", tenDau: "danh sách bài", phu: "Quản lý bài viết và trang web",
  duoi: [["bai", "Bài viết"], ["trang", "Trang chủ"], ["thu-vien", "Thư viện"], ["phat-am", "Phật âm"]],
  timNhanh: () => "",   // tìm bài nằm ngay trên danh sách, không lặp ở thanh trên
});
MENU.splice(0, MENU.length, ["bai", "Bài viết"], ["trang", "Nội dung trang web"], ["thu-vien", "Thư viện ảnh"], ["tri-an", "Lễ tri ân"], ["phat-am", "Phật âm"], ["phat-tu", "Phật tử, lời nhắn"],
  ["tai-khoan", "Tài khoản", 1, "Quản trị"], ["dat-cho.html", "Quản lý đặt chỗ", 0, "Trang khác"], ["index.html", "Xem trang web"], ["toi", "Mật khẩu, đăng xuất", 0, "Của tôi"]);
Object.assign(MUC_CUA, { xem: "bai" });

/* ---------- Bản đang soạn (dùng chung cho bài viết, nội dung trang, lễ tri ân) ---------- */
let soan = null;   // { duong, d, goc, loi, loiChung, sua }
const duongNay = () => { const d = duong(); return [d.ten, ...d.p].join("/"); };
const daSua = () => !!soan && JSON.stringify(soan.d) !== soan.goc;
const thuocBanSoan = (s) => s === soan.duong || s === soan.duong.replace(/^bai\//, "xem/");
const dangSua = () => daSua() && !!VN.toi() && thuocBanSoan(duongNay());
addEventListener("beforeunload", (e) => { if (daSua()) e.preventDefault(); });
function moSoan(duongDan, goc, sua = "") {
  if (!soan || soan.duong !== duongDan || (!daSua() && soan.sua !== sua)) {
    const d = JSON.parse(JSON.stringify(goc));
    soan = { duong: duongDan, d, goc: JSON.stringify(d), loi: {}, loiChung: "", sua };
  }
  return soan.d;
}
function chanRoi() {
  if (!soan) return false;
  if (thuocBanSoan(duongNay())) return false;
  if (!daSua() || !VN.toi()) { soan = null; return false; }
  const moi = location.hash;
  history.replaceState(null, "", "#" + soan.duong);
  ve();
  hoi({ tieuDe: "Chưa lưu thay đổi", than: "<p>Phần vừa soạn chưa được lưu. Rời đi thì sẽ mất.</p>", nut: "Bỏ, rời đi", nguy: true, huy: "Ở lại", lam() { soan = null; location.hash = moi; } });
  return true;
}
const loiCua = (k) => (soan.loi[k] ? `<span class="sai-chu">${soan.loi[k]}</span>` : "");
const dongLoi = () => `<p class="sai-chu" role="alert" ${soan.loiChung ? "" : "hidden"}>${esc(soan.loiChung)}</p>`;
/* Ô nhập gắn vào bản đang soạn: data-s="khóa" hoặc "danh.0.khóa" */
document.addEventListener("input", (e) => {
  const el = e.target.closest("[data-s]");
  if (!el || !soan) return;
  const p = el.dataset.s.split("."), k = p.pop();
  p.reduce((o, x) => o[x], soan.d)[k] = el.value;
});

/* ---------- Danh sách bài ---------- */
const MUC = { tin: "Tin tức", gt: "Giới thiệu" };
const TTB = { dang: ["ok", "✓ Đã đăng"], nhap: ["sap", "✎ Bản nháp"], go: ["", "⊘ Đã gỡ"] };
const chipBai = (t) => `<span class="chip ${TTB[t][0]}">${TTB[t][1]}</span>`;
const hinh = (src, lop = "") => (src ? `<img class="${lop}" src="${esc(src)}" alt="">` : `<span class="${lop} khong-hinh">Chưa có ảnh</span>`);
const locBai = { q: "", muc: "", tt: "" };

function dsBai() {
  const k = VN.boDau(locBai.q);
  const ds = VN.db.bai.filter((b) => (!locBai.muc || b.muc === locBai.muc) && (!locBai.tt || b.trangThai === locBai.tt) && (!k || VN.boDau(b.tieuDe).includes(k)))
    .sort((a, b) => (b.ngay || "9").localeCompare(a.ngay || "9") || b.id - a.id);
  if (!VN.db.bai.length) return trongRong("Chưa có bài viết nào", "Bấm “Viết bài mới” để bắt đầu.", `<a class="nut" href="#bai/moi">+ Viết bài mới</a>`);
  if (!ds.length) return trongRong("Không tìm thấy bài nào", "Thử đổi từ khóa hoặc bộ lọc.", `<button class="nut phu" data-viec="bolocbai">Bỏ lọc</button>`);
  return `<div class="ds-bai">${ds.map((b) => `<article>${hinh(b.anh, "thu")}<div><h2><a href="#bai/${b.id}">${esc(b.tieuDe)}</a></h2><p class="ghi">${MUC[b.muc]} · ${b.ngay ? "ngày " + vn(b.ngay) : "chưa đăng"} · ${esc(b.ai)}</p>${chipBai(b.trangThai)}</div>
<div class="hang"><a class="nut phu nho" href="#bai/${b.id}">Sửa</a>${b.trangThai === "dang" ? `<button class="nut phu nho" data-viec="gobai" data-v="${b.id}">Gỡ xuống</button>` : `<button class="nut nho" data-viec="dangnhanh" data-v="${b.id}">Đăng</button>`}${laQT() ? `<button class="nut nguy nho" data-viec="xoabai" data-v="${b.id}">Xóa</button>` : ""}</div></article>`).join("")}</div>`;
}
TRANG.bai = (dd) => {
  if (dd.p[0]) return soanBai(dd.p[0]);
  if (dd.q.has("q")) locBai.q = dd.q.get("q");
  const dem = (t) => VN.db.bai.filter((b) => !t || b.trangThai === t).length;
  return `<div class="dau-trang"><div><h1>Bài viết</h1><p>Tin tức và bài giới thiệu hiện trên trang web của chùa.</p></div><a class="nut" href="#bai/moi">+ Viết bài mới</a></div>
<div class="the"><div class="thanh-loc"><div class="tang" role="group">${[["", "Tất cả"], ["dang", "Đã đăng"], ["nhap", "Bản nháp"], ["go", "Đã gỡ"]].map(([v, n]) => `<button data-viec="locttbai" data-v="${v}" ${locBai.tt === v ? 'aria-current="true"' : ""}>${n} (${dem(v)})</button>`).join("")}</div>
<input id="qb" value="${esc(locBai.q)}" autocomplete="off" aria-label="Tìm theo tiêu đề" placeholder="Tìm theo tiêu đề…">
<select id="lm" data-viec="locmuc" aria-label="Chuyên mục">${chon([["", "Mọi chuyên mục"], ...Object.entries(MUC)], locBai.muc)}</select></div><div id="kqb">${dsBai()}</div></div>`;
};
document.addEventListener("input", (e) => { if (e.target.id === "qb") { locBai.q = e.target.value; history.replaceState(null, "", "#bai"); $("#kqb").innerHTML = dsBai(); } });
VIEC.locttbai = (el) => { locBai.tt = el.dataset.v; ve(); };
VIEC.locmuc = (el) => { locBai.muc = el.value; ve(); };
VIEC.bolocbai = () => { locBai.q = locBai.muc = locBai.tt = ""; history.replaceState(null, "", "#bai"); ve(); };
GUI.timbai = (fd) => di("#bai?q=" + encodeURIComponent(fd.get("q").trim()));

const baiTheoId = (id) => VN.db.bai.find((b) => b.id === +id);
function doiBai(id, fn) {
  VN.doi((db) => {
    const b = db.bai.find((x) => x.id === +id);
    if (!b) throw new Error("Bài này không còn nữa.");
    fn(b, db);
    b.sua++; b.suaLuc = VN.gioPhut();
  });
}
/* Thiếu gì thì không cho đăng */
function thieuDeDang(b) {
  const l = {};
  if (!b.tieuDe.trim()) l.tieuDe = "Xin ghi tiêu đề.";
  if (!chuThuan(b.noiDung) && !/<img/i.test(b.noiDung)) l.noiDung = "Xin soạn nội dung bài.";
  return l;
}
const chuThuan = (html) => new DOMParser().parseFromString(String(html).replace(/<\/(p|h\d|li)>|<br>/g, "$& "), "text/html").body.textContent.replace(/\s+/g, " ").trim();
VIEC.dangnhanh = (el) => {
  const b = baiTheoId(el.dataset.v), l = thieuDeDang(b);
  if (Object.keys(l).length) return bao("Chưa đăng được: " + Object.values(l)[0] + " Bấm Sửa để bổ sung.", true);
  try { doiBai(b.id, (x) => { x.trangThai = "dang"; x.ngay = x.ngay || VN.homNay(); }); ve(); bao("Đã đăng bài lên trang web"); }
  catch (er) { bao(er.message, true); }
};
VIEC.gobai = (el) => {
  const b = baiTheoId(el.dataset.v);
  hoi({ tieuDe: "Gỡ bài xuống?", than: `<p>“${esc(b.tieuDe)}” sẽ không còn hiện trên trang web. Bài vẫn được giữ, đăng lại được.</p>`, nut: "Gỡ xuống", nguy: true,
    lam() { doiBai(b.id, (x) => (x.trangThai = "go")); soan = null; ve(); bao("Đã gỡ bài xuống"); } });
};
VIEC.xoabai = (el) => {
  if (!laQT()) return bao("Chỉ quản trị được xóa bài.", true);
  const b = baiTheoId(el.dataset.v);
  hoi({ tieuDe: "Xóa hẳn bài này?", than: `<p>“${esc(b.tieuDe)}” sẽ mất, không lấy lại được. Nếu chỉ muốn ẩn thì dùng “Gỡ xuống”.</p>`, nut: "Xóa hẳn", nguy: true,
    lam() { VN.doi((db) => (db.bai = db.bai.filter((x) => x.id !== b.id))); soan = null; di("#bai"); bao("Đã xóa bài"); } });
};

/* ---------- Soạn bài ---------- */
const BAI_MOI = () => ({ tieuDe: "", muc: "tin", tomTat: "", noiDung: "", anh: "", ngay: "", trangThai: "nhap" });
const CONG_CU = [["bold", "<b>Đậm</b>"], ["italic", "<i>Nghiêng</i>"], ["formatBlock:h3", "Tiêu đề nhỏ"], ["formatBlock:p", "Chữ thường"], ["insertUnorderedList", "• Danh sách"], ["anh", "🖼 Chèn ảnh"], ["undo", "↶ Hoàn tác"]];

function soanBai(id) {
  const cu = id === "moi" ? null : baiTheoId(id);
  if (id !== "moi" && !cu) return `<div class="the">${trongRong("Không có bài này", "Bài có thể đã bị xóa.", `<a class="nut" href="#bai">Về danh sách bài</a>`)}</div>`;
  const d = moSoan("bai/" + id, cu || BAI_MOI(), cu ? String(cu.sua) : "");
  const daDang = cu?.trangThai === "dang";
  return `<a class="ve" href="#bai">← Danh sách bài</a>
<div class="dau-trang"><div><h1>${cu ? "Sửa bài" : "Viết bài mới"} ${cu ? chipBai(cu.trangThai) : ""}</h1>${cu?.suaLuc ? `<p>Sửa lần cuối ${esc(cu.suaLuc)}</p>` : ""}</div>${daDang ? `<a class="nut phu" href="index.html#bai/${cu.id}">Xem trên trang web</a>` : ""}</div>
<form data-gui="luubai" novalidate><div class="hai-cot"><div>
<div class="the">
<p class="truong ${soan.loi.tieuDe ? "sai" : ""}"><label for="bt">Tiêu đề</label><input id="bt" data-s="tieuDe" value="${esc(d.tieuDe)}" maxlength="150" autocomplete="off">${loiCua("tieuDe")}</p>
<span class="nhan" style="margin-top:14px">Nội dung</span>
<div class="bo-soan ${soan.loi.noiDung ? "sai" : ""}"><div class="cong-cu" role="toolbar" aria-label="Công cụ soạn">${CONG_CU.map(([k, n]) => `<button type="button" data-viec="dinhdang" data-v="${k}">${n}</button>`).join("")}</div>
<div class="giay" id="giay" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Nội dung bài">${d.noiDung}</div></div>
<input type="file" accept="image/*" data-viec="anhtrongbai" id="anhbai" hidden>${loiCua("noiDung")}
<p class="truong" style="margin-top:14px"><label for="btt">Tóm tắt (để trống thì tự lấy đầu bài)</label><textarea id="btt" data-s="tomTat" rows="2" maxlength="300">${esc(d.tomTat)}</textarea></p></div></div>
<aside class="ben"><div class="the"><h2>Chuyên mục</h2><div class="chon-goi">${Object.entries(MUC).map(([k, n]) => `<label><input type="radio" name="muc" data-s="muc" value="${k}" ${d.muc === k ? "checked" : ""}><span>${n}</span></label>`).join("")}</div></div>
<div class="the"><h2>Ảnh đại diện</h2><div class="anh"><label>${d.anh ? `<img src="${esc(d.anh)}" alt="Ảnh đại diện">` : `<span>Hiện ở đầu bài<br><b>+ Chọn hình</b></span>`}<input type="file" accept="image/*" data-viec="anhdaidien" aria-label="Ảnh đại diện"></label>${d.anh ? `<button type="button" class="nut nguy nho" data-viec="goanhbai">Gỡ hình</button>` : ""}</div></div>
<div class="the"><p class="truong ${soan.loi.ngay ? "sai" : ""}"><label for="bn">Ngày đăng (để trống là hôm đăng)</label><input id="bn" type="date" data-s="ngay" value="${esc(d.ngay)}" max="${VN.homNay()}">${loiCua("ngay")}</p></div></aside></div>
<div class="thanh">${dongLoi()}
${cu && laQT() ? `<button type="button" class="nut nguy" data-viec="xoabai" data-v="${cu.id}" style="margin-right:auto">Xóa bài</button>` : ""}
<button type="button" class="nut phu" data-viec="xemtruoc">Xem trước</button>
${daDang ? `<button type="button" class="nut phu" data-viec="gobai" data-v="${cu.id}">Gỡ xuống</button><button class="nut cuoi" name="kieu" value="dang">Lưu thay đổi</button>`
    : `<button class="nut phu" name="kieu" value="nhap">Lưu nháp</button><button class="nut cuoi" name="kieu" value="dang">Đăng bài</button>`}</div></form>`;
}
const locHtml = VN.locHtml;
const dongBoGiay = () => { if (soan && $("#giay")) soan.d.noiDung = locHtml($("#giay").innerHTML); };
document.addEventListener("input", (e) => { if (e.target.id === "giay") dongBoGiay(); });
document.addEventListener("paste", (e) => {
  if (!e.target.closest("#giay")) return;
  e.preventDefault();
  document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
});
/* Nhớ chỗ con trỏ để chèn ảnh đúng nơi */
let choTro = null;
document.addEventListener("selectionchange", () => {
  const s = getSelection();
  if (s.rangeCount && $("#giay")?.contains(s.anchorNode)) choTro = s.getRangeAt(0).cloneRange();
});
document.addEventListener("mousedown", (e) => { if (e.target.closest(".cong-cu button")) e.preventDefault(); });
function veConTro() {
  const g = $("#giay"), s = getSelection();
  g.focus();
  if (choTro && g.contains(choTro.startContainer)) { s.removeAllRanges(); s.addRange(choTro); }
  else { s.selectAllChildren(g); s.collapseToEnd(); }
}
VIEC.dinhdang = (el) => {
  const [lenh, gt] = el.dataset.v.split(":");
  if (lenh === "anh") return $("#anhbai").click();
  veConTro();
  document.execCommand(lenh, false, gt);
  dongBoGiay();
};
VIEC.anhtrongbai = async (el) => {
  const f = el.files[0];
  if (!f) return;
  try {
    const url = await TEP.thuAnh(f);
    veConTro();
    document.execCommand("insertHTML", false, `<p><img src="${url}" alt=""></p><p><br></p>`);
    dongBoGiay();
    el.value = "";
    bao("Đã chèn ảnh");
  } catch (er) { bao(er.message, true); }
};
VIEC.anhdaidien = async (el) => {
  if (!el.files[0]) return;
  try { soan.d.anh = await TEP.thuAnh(el.files[0]); ve(); } catch (er) { bao(er.message, true); }
};
VIEC.goanhbai = () => { soan.d.anh = ""; ve(); };
VIEC.xemtruoc = () => { dongBoGiay(); di("#" + soan.duong.replace(/^bai\//, "xem/")); };

GUI.luubai = (fd) => {
  dongBoGiay();
  const kieu = fd.get("kieu") || "nhap", d = soan.d, id = soan.duong.split("/")[1];
  const loi = kieu === "dang" ? thieuDeDang(d) : d.tieuDe.trim() ? {} : { tieuDe: "Xin ghi tiêu đề." };
  if (d.ngay > VN.homNay()) loi.ngay = "Ngày đăng không được sau hôm nay.";
  soan.loi = loi;
  soan.loiChung = Object.keys(loi).length ? (kieu === "dang" ? "Chưa đăng được. " : "Chưa lưu được. ") + Object.values(loi).join(" ") : "";
  if (soan.loiChung) return ve();
  let moiId = +id;
  try {
    VN.doi((db) => {
      let b = db.bai.find((x) => x.id === +id);
      if (id !== "moi" && (!b || String(b.sua) !== soan.sua)) throw new Error("Bài này vừa được người khác thay đổi. Chép lại phần vừa soạn rồi mở bài lại.");
      if (!b) { moiId = Math.max(0, ...db.bai.map((x) => x.id)) + 1; b = { id: moiId, ai: VN.toi().ten, sua: 0 }; db.bai.push(b); }
      const tomTat = d.tomTat.trim() || chuThuan(d.noiDung).slice(0, 160);
      Object.assign(b, { tieuDe: d.tieuDe.trim(), muc: d.muc, tomTat, noiDung: d.noiDung, anh: d.anh, trangThai: kieu === "dang" ? "dang" : b.trangThai === "go" ? "go" : "nhap", ngay: kieu === "dang" ? d.ngay || VN.homNay() : d.ngay, suaLuc: VN.gioPhut(), sua: b.sua + 1 });
    });
  } catch (er) { soan.loiChung = er.message; return ve(); }
  soan = null;
  di("#bai/" + moiId);
  bao(kieu === "dang" ? "Đã đăng bài lên trang web" : "Đã lưu nháp");
};

/* ---------- Xem trước (màu như trang web) ---------- */
TRANG.xem = (dd) => {
  const id = dd.p[0], b = soan && soan.duong === "bai/" + id ? soan.d : baiTheoId(id);
  if (!b) return `<div class="the">${trongRong("Không có gì để xem", "Hãy mở bài rồi bấm Xem trước.", `<a class="nut" href="#bai">Về danh sách bài</a>`)}</div>`;
  return `<a class="ve" href="#bai/${esc(id)}">← Quay lại soạn bài</a>
<div class="dau-trang"><div><h1>Xem trước</h1><p>Khách sẽ thấy bài như dưới đây.${daSua() ? " <b>Chưa lưu.</b>" : ""}</p></div></div>
<article class="xem-web"><small>${MUC[b.muc]} · ${vn(b.ngay || VN.homNay())}</small><h2>${esc(b.tieuDe) || "(chưa có tiêu đề)"}</h2>${b.anh ? `<img class="bia" src="${esc(b.anh)}" alt="">` : ""}${locHtml(b.noiDung) || "<p>(chưa có nội dung)</p>"}</article>`;
};
