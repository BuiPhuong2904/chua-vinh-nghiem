"use strict";
/* Ngăn chi tiết ô: lưu, đặt trước, nhập tháp, đổi chỗ, di dời, xóa, gia hạn */
let nhap = null;   // { ma, r, goc, sua, loi, che } — bản đang mở ở ngăn bên; che = "xem" | "sua"
let vuaLap = "";   // số phiếu vừa lập, hiện ngay trong ngăn
const NHAN = { dat: "Đặt trước", ten: "Họ tên hương linh", pd: "Pháp danh", sinh: "Năm sinh", ngay: "Ngày mất", thang: "Tháng mất", nhuan: "Tháng nhuận", nam: "Năm mất", tho: "Hưởng thọ", than: "Thân nhân", dc: "Địa chỉ", dt: "Điện thoại", email: "Email", dongy: "Đồng ý lưu thông tin", nhap: "Ngày nhập tháp", bl: "Số biên lai", goi: "Gói", bd: "Ngày bắt đầu gói", het: "Ngày hết hạn" };
const giaTri = (k, v) => k === "goi" ? (GOI[v]?.ten || "") : ["nhap", "bd", "het"].includes(k) ? vn(v) : typeof v === "boolean" ? (v ? "Có" : "Không") : v;

const dangSua = () => !!nhap && JSON.stringify(nhap.r) !== nhap.goc && duong().ten === "o" && !!VN.toi();
addEventListener("beforeunload", (e) => { if (dangSua()) e.preventDefault(); });
/* Rời form khi còn sửa dở thì hỏi lại */
function chanRoi() {
  if (!nhap) return false;
  const d = duong();
  if (d.ten === "o" && VN.tachMa(d.p[0])?.ma === nhap.ma) return false;
  if (JSON.stringify(nhap.r) === nhap.goc || !VN.toi()) { nhap = null; return false; }
  const moi = location.hash;
  history.replaceState(null, "", "#o/" + nhap.ma);
  ve();
  hoi({ tieuDe: "Chưa lưu thay đổi", than: `<p>Ô ${nhap.ma} còn thông tin chưa lưu. Rời đi thì phần vừa gõ sẽ mất.</p>`, nut: "Bỏ, rời đi", nguy: true, huy: "Ở lại", lam() { nhap = null; location.hash = moi; } });
  return true;
}

const phieuCua = (id) => VN.db.phieu.filter((p) => p.hs === id);
const phieuHieuLuc = (id) => phieuCua(id).filter((p) => !p.huy && p.goi);
const oCua = (id) => Object.keys(VN.db.o).find((m) => VN.db.o[m].id === id);

function ghiLS(db, ma, viec, cu, moi) {
  const thayDoi = [];
  if (cu && moi) {
    for (const k in NHAN) if (String(cu[k] ?? "") !== String(moi[k] ?? "")) thayDoi.push(`${NHAN[k]}: ${giaTri(k, cu[k]) || "(trống)"} → ${giaTri(k, moi[k]) || "(trống)"}`);
    if (JSON.stringify(cu.anh) !== JSON.stringify(moi.anh)) thayDoi.push("Đổi hình ảnh");
  }
  (db.ls[ma] = db.ls[ma] || []).unshift({ luc: VN.gioPhut(), ai: VN.toi().ten, viec, thayDoi });
}

/* ---------- Ngăn chi tiết ô: mở bên phải, màn đang xem vẫn còn phía sau ---------- */
const NEN_DS = ["tim", "het-han", "phieu", "da-go", "thong-ke"];
/* Màn nằm phía sau ngăn: danh sách đang xem, hoặc dãy chứa ô */
function nenCua(dd) {
  const n = duong(nenCu || "#so-do");
  return NEN_DS.includes(n.ten) && !n.p.length ? n : { ten: "so-do", p: [], la: VN.tachMa(dd.p[0]) };
}
function dongHref(m) {
  const n = duong(nenCu || "#so-do");
  return NEN_DS.includes(n.ten) && !n.p.length ? nenCu : duongDay(m.t, m.d, m.k);
}

function truong(k, nhan, them = "", rong = "") {
  const l = nhap.loi[k];
  return `<p class="truong ${l ? "sai" : ""} ${rong}"><label for="f_${k}">${nhan}</label><input id="f_${k}" data-f="${k}" value="${esc(nhap.r[k])}" ${them}>${l ? `<span class="sai-chu">${l}</span>` : ""}</p>`;
}
const ANH = [["hl", "Ảnh hương linh"], ["cot", "Ảnh hũ cốt"], ["vi", "Ảnh bài vị"]];
const dongTin = (nhan, v) => (v ? `<div><dt>${nhan}</dt><dd>${v}</dd></div>` : "");

/* Xem hồ sơ: chỉ đọc, việc chính nằm ở chân ngăn */
function xemHoSo(m, cu) {
  const ma = m.ma, hl = phieuHieuLuc(cu.id), khoa = hl.length > 0, ps = phieuCua(cu.id).slice().reverse(), h = hanCua(cu);
  const coGiaHan = cu.het && (khoa || cu.bl || h), goi = GOI[cu.goi];
  const anh = ANH.filter(([k]) => cu.anh[k]);
  const moi = vuaLap && VN.db.phieu.find((p) => p.so === vuaLap && p.ma === ma);
  const than = `${moi ? `<div class="bao-tai-cho"><span>✓ Đã lập phiếu số <b>${esc(moi.so)}</b></span><a class="nut nho" href="#phieu/${encodeURIComponent(moi.so)}">Xem, in phiếu</a></div>` : ""}
${h ? `<div class="canh-bao ${h === "qua" ? "do" : ""}"><span><b>${h === "qua" ? "Đã quá hạn" : "Sắp hết hạn"}</b> ngày ${vn(cu.het)}. Nhắc gia đình gia hạn.</span></div>` : ""}
<section><h3>Hương linh</h3>${cu.ten ? `<p class="ten-lon">${esc(cu.ten)}${cu.pd ? `<small>Pháp danh ${esc(cu.pd)}</small>` : ""}</p>` : `<p class="ghi">Chưa ghi (ô đang đặt trước).</p>`}
<dl>${dongTin("Năm sinh", esc(cu.sinh))}${dongTin("Mất (âm lịch)", esc(VN.ngayMat(cu)))}${dongTin("Hưởng thọ", esc(cu.tho))}${dongTin("Nhập tháp", vn(cu.nhap))}</dl>
${anh.length ? `<div class="anh-xem">${anh.map(([k, n]) => `<figure><img src="${cu.anh[k]}" alt="${n}"><figcaption>${n}</figcaption></figure>`).join("")}</div>` : ""}</section>
<section><h3>Thân nhân</h3><div class="lien-he"><p class="ten-lon">${esc(cu.than)}<small>${esc(cu.dt)}</small></p><a class="nut phu nho" href="tel:${esc(cu.dt.replace(/\s/g, ""))}">Gọi</a></div>
<dl>${dongTin("Địa chỉ", esc(cu.dc))}${dongTin("Email", esc(cu.email))}${dongTin("Đồng ý lưu tin", cu.dongy ? "✓ Đã đồng ý" : "Chưa ghi")}</dl></section>
<section><h3>Gói thời hạn</h3>${goi ? `<p class="ten-lon">${goi.ten} · ${tien(goi.tien)}<small>Từ ${vn(cu.bd)} đến ${vn(cu.het)}</small></p>` : `<p class="ghi">Chưa chọn gói. Bấm “Tạo phiếu thu” để chọn.</p>`}</section>
<section><h3>Phiếu thu</h3>${ps.length ? ps.map((p) => `<a class="dong-phieu ${p.huy ? "huy" : ""}" href="#phieu/${encodeURIComponent(p.so)}"><span><b>${esc(p.so)}</b><small>${p.loai} · ${vn(p.ngay)}${p.huy ? " · đã hủy" : ""}</small></span><span>${p.tien ? tien(p.tien) : "–"} ›</span></a>`).join("") : `<p class="ghi">Chưa có phiếu thu.</p>`}
<div class="hang">${!khoa ? `<button type="button" class="nut phu nho" data-viec="lapphieu">Tạo phiếu thu</button>` : ""}<button type="button" class="nut-chu" data-viec="taiphieu">Tải ảnh phiếu giấy</button></div></section>
<section><details><summary>Lịch sử của ô (${(VN.db.ls[ma] || []).length})</summary>${veLS(VN.db.ls[ma])}</details></section>
<section class="viec-khac"><button type="button" class="nut-chu" data-viec="doicho">Đổi chỗ</button>${cu.dat ? `<button type="button" class="nut-chu" data-viec="godat">Gỡ đặt trước</button>` : `<button type="button" class="nut-chu" data-viec="didoi">Di dời khỏi chùa</button>`}${laQT() ? `<button type="button" class="nut-chu do" data-viec="xoa">Xóa hồ sơ ghi nhầm</button>` : `<p class="ghi">Chỉ quản trị được xóa hồ sơ.</p>`}</section>`;
  const chinh = cu.dat ? `<button type="button" class="nut" data-viec="nhapthap">Nhập tháp</button>`
    : h && coGiaHan ? `<button type="button" class="nut" data-viec="giahan">Gia hạn gói</button>` : "";
  const phu = coGiaHan && !(h && !cu.dat) ? `<button type="button" class="nut phu" data-viec="giahan">Gia hạn gói</button>` : "";
  return `<div class="ngan-than">${than}</div><footer class="ngan-chan"><button type="button" class="nut ${chinh ? "phu" : ""}" data-viec="suahs">Sửa thông tin</button>${phu}${chinh}</footer>`;
}

/* Ghi mới hoặc sửa */
function suaHoSo(m, cu) {
  const ma = m.ma, r = nhap.r, khoa = !!cu && phieuHieuLuc(cu.id).length > 0;
  const het = khoa ? r.het : r.goi ? VN.congNam(r.bd || (r.dat ? VN.homNay() : r.nhap), GOI[r.goi].nam) : "";
  const gat = !cu || cu.dat ? `<section class="kieu">
<label class="gat"><input type="checkbox" data-viec="tichdat" ${r.dat || (cu && cu.dat) ? "checked" : ""} ${cu && cu.dat && !r.dat ? "disabled" : ""}><span>Đặt trước (giữ ô này)<small>${cu ? "Bỏ dấu tích để gỡ đặt trước, ô sẽ về Còn trống." : "Tích nếu gia đình chỉ giữ chỗ, chưa nhập tháp."}</small></span></label>
${cu && cu.dat && !r.dat ? `<div class="canh-bao"><span>Đang chuyển sang <b>Đã sử dụng</b>. Ghi họ tên hương linh, ngày nhập tháp rồi bấm Lưu. <button type="button" class="nut-chu" data-viec="thoinhap">Thôi, giữ đặt trước</button></span></div>` : ""}</section>` : "";
  const than = `${gat}
<section><h3>Thân nhân</h3><div class="luoi2">${truong("than", "Họ tên thân nhân", 'autocomplete="off"')}${truong("dt", "Điện thoại", 'type="tel" inputmode="tel" autocomplete="off"')}${truong("dc", "Địa chỉ", 'autocomplete="off"', "ca-hang")}${truong("email", "Email (nếu có)", 'type="email" autocomplete="off"', "ca-hang")}</div>
<label class="tich"><input type="checkbox" data-f="dongy" ${r.dongy ? "checked" : ""}> Gia đình đồng ý cho chùa lưu thông tin này</label></section>
<section><h3>Hương linh ${r.dat ? `<span class="ghi">(đặt trước thì để trống được)</span>` : ""}</h3><div class="luoi2">
${truong("ten", "Họ tên hương linh", 'autocomplete="off"')}${truong("pd", "Pháp danh", 'autocomplete="off"')}${truong("sinh", "Năm sinh", 'inputmode="numeric" maxlength="4"')}${truong("tho", "Hưởng thọ (tự tính)", 'inputmode="numeric" maxlength="3"')}
<div class="truong ca-hang ${nhap.loi.nam ? "sai" : ""}"><span class="nhan">Ngày mất (âm lịch)</span><div class="ba">
<select aria-label="Ngày mất" data-f="ngay">${chon([["", "Ngày"], ...Array.from({ length: 30 }, (_, i) => [i + 1, i + 1])], r.ngay)}</select>
<select aria-label="Tháng mất" data-f="thang">${chon([["", "Tháng"], ...Array.from({ length: 12 }, (_, i) => [i + 1, "Th. " + (i + 1)])], r.thang)}</select>
<input aria-label="Năm mất" data-f="nam" inputmode="numeric" maxlength="4" placeholder="Năm" value="${esc(r.nam)}"></div>
${nhap.loi.nam ? `<span class="sai-chu">${nhap.loi.nam}</span>` : ""}
<label class="tich"><input type="checkbox" data-f="nhuan" ${r.nhuan ? "checked" : ""}> Tháng nhuận <b id="canchi">${VN.canChi(r.nam) ? "· năm " + VN.canChi(r.nam) : ""}</b></label></div>
${r.dat ? "" : truong("nhap", "Ngày nhập tháp", 'type="date"')}
${truong("bl", "Số biên lai", khoa ? "readonly" : 'autocomplete="off" placeholder="Tự điền khi lập phiếu"')}</div></section>
<section><h3>Gói thời hạn</h3>
<div class="chon-goi" role="radiogroup" aria-label="Gói thời hạn">${[["", { ten: "Chưa chọn" }], ...Object.entries(GOI)].map(([k, g]) => `<label><input type="radio" name="goi" data-f="goi" value="${k}" ${r.goi === k ? "checked" : ""} ${khoa ? "disabled" : ""}><span>${g.ten}<small>${g.tien ? tien(g.tien) : "Ghi sau"}</small></span></label>`).join("")}</div>
<div class="luoi2">
<p class="truong"><label for="sotien">Số tiền (khóa theo gói)</label><input id="sotien" readonly value="${r.goi ? tien(GOI[r.goi].tien) : ""}" placeholder="Tự điền theo gói"></p>
<p class="truong"><label for="hethan">Ngày hết hạn (tự tính)</label><input id="hethan" readonly value="${vn(het)}"></p>
${truong("bd", "Ngày bắt đầu (để trống: ngày nhập tháp)", 'type="date" ' + (khoa ? "readonly" : ""), "ca-hang")}</div>
${khoa ? `<p class="ghi">Đã có phiếu thu nên gói bị khóa. Ghi sai thì hủy phiếu rồi lập lại.</p>` : ""}</section>
<section><h3>Hình ảnh <span class="ghi">(không bắt buộc)</span></h3><div class="anh-ds">${ANH.map(([k, n]) => `<div class="anh"><label>${r.anh[k] ? `<img src="${r.anh[k]}" alt="${n}">` : `<span>${n}<br><b>+ Chọn hình</b></span>`}<input type="file" accept="image/*" data-viec="chonanh" data-k="${k}" aria-label="${n}"></label>${r.anh[k] ? `<button type="button" class="nut nguy nho" data-viec="goanh" data-k="${k}">Gỡ</button>` : ""}</div>`).join("")}</div></section>`;
  return `<form data-gui="luuo" novalidate><div class="ngan-than">${than}</div>
<footer class="ngan-chan"><p class="sai-chu" id="loi" role="alert" ${nhap.loiChung ? "" : "hidden"}>${esc(nhap.loiChung || "")}</p>
${cu ? `<button type="button" class="nut phu" data-viec="thoisua">Thôi</button>` : `<a class="nut phu" href="${dongHref(m)}">Thôi</a>`}${!khoa ? `<button class="nut phu" name="kem" value="phieu">Lưu và lập phiếu thu</button>` : ""}<button class="nut cuoi">Lưu</button></footer></form>`;
}

TRANG.o = (dd) => {
  const m = VN.tachMa(dd.p[0]);
  if (!m) return `<div class="the">${trongRong("Không có ô này", "Mã ô có dạng I.A64.", `<a class="nut" href="#so-do">Về sơ đồ tháp</a>`)}</div>`;
  const ma = m.ma, cu = VN.db.o[ma];
  /* Nạp lại nếu mở ô khác, hoặc chưa gõ gì mà dữ liệu đã đổi */
  if (!nhap || nhap.ma !== ma || (JSON.stringify(nhap.r) === nhap.goc && nhap.sua !== (cu ? cu.id + ":" + cu.sua : ""))) {
    const r = cu ? JSON.parse(JSON.stringify(cu)) : Object.assign(VN.hoSoTrong(), { nhap: VN.homNay() });
    nhap = { ma, r, goc: JSON.stringify(r), sua: cu ? cu.id + ":" + cu.sua : "", loi: {}, che: cu ? "xem" : "sua" };
  }
  const n = nenCua(dd);
  const sau = n.la ? manDay(m.t, m.d, m.k, ma) : TRANG[n.ten](n);
  return `${sau}<a class="man-che" href="${dongHref(m)}" tabindex="-1" aria-hidden="true"></a>
<aside class="ngan" data-khoa="${ma}:${nhap.che}" aria-label="Ô ${ma}">
<header class="ngan-dau"><div><h2>Ô ${ma}</h2><p>${VN.TEN_TANG[m.t]} · Dãy ${m.d} · Hướng ${m.huong}</p><p>${chip(ttCua(cu))} ${chipHan(cu)}</p></div><a class="nut phu nho" data-dong-ngan href="${dongHref(m)}">Đóng ✕</a></header>
${cu && nhap.che === "xem" ? xemHoSo(m, cu) : suaHoSo(m, cu)}</aside>`;
};
addEventListener("hashchange", () => { if (duong().ten !== "o") vuaLap = ""; });
VIEC.suahs = () => { nhap.che = "sua"; ve(); };
VIEC.thoisua = () => {
  const bo = () => { nhap = null; ve(); };
  if (!dangSua()) return bo();
  hoi({ tieuDe: "Bỏ phần vừa sửa?", nut: "Bỏ", nguy: true, huy: "Sửa tiếp", lam: bo });
};
VIEC.godat = () => {
  const cu = VN.db.o[nhap.ma], co = phieuHieuLuc(cu.id).length, ma = nhap.ma;
  hoi({
    tieuDe: `Gỡ đặt trước ô ${ma}?`, nut: "Gỡ đặt trước", nguy: true,
    than: `<p>Ô sẽ về <b>Còn trống</b>. Thông tin của ${esc(cu.than)} vẫn được giữ trong "Hồ sơ đã gỡ".</p>${co ? `<p class="canh-bao">Ô này có phiếu thu còn hiệu lực. Nếu cần trả lại tiền, hãy hủy phiếu ở mục Phiếu thu.</p>` : ""}`,
    lam() { goHoSo(ma, "Gỡ đặt trước"); },
  });
};

function veLS(ds) {
  if (!ds || !ds.length) return `<p class="ghi">Chưa có thay đổi nào.</p>`;
  const dong = (e) => `<div class="dong-ls"><b>${esc(e.viec)}</b><br><span class="ghi">${esc(e.luc)} · ${esc(e.ai)}</span>${e.thayDoi?.length ? `<details><summary>Sửa gì (${e.thayDoi.length})</summary><ul>${e.thayDoi.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></details>` : ""}</div>`;
  return ds.slice(0, 5).map(dong).join("") + (ds.length > 5 ? `<details><summary>Xem thêm ${ds.length - 5} lần trước</summary>${ds.slice(5).map(dong).join("")}</details>` : "");
}

/* ---------- Gõ vào form ---------- */
document.addEventListener("input", (e) => {
  const el = e.target.closest("[data-f]");
  if (!el || !nhap) return;
  const k = el.dataset.f;
  nhap.r[k] = el.type === "checkbox" ? el.checked : el.value;
  if (k === "sinh" || k === "nam") {
    const { sinh, nam } = nhap.r;
    if (sinh.length === 4 && String(nam).length === 4 && +nam >= +sinh) { nhap.r.tho = String(nam - sinh + 1); $("#f_tho").value = nhap.r.tho; }
    $("#canchi").textContent = VN.canChi(nhap.r.nam) ? "· năm " + VN.canChi(nhap.r.nam) : "";
  }
  if (["goi", "bd", "nhap"].includes(k)) {
    const r = nhap.r;
    $("#sotien").value = r.goi ? tien(GOI[r.goi].tien) : "";
    $("#hethan").value = r.goi ? vn(VN.congNam(r.bd || (r.dat ? VN.homNay() : r.nhap), GOI[r.goi].nam)) : "";
  }
});

VIEC.tichdat = (el) => {
  const cu = VN.db.o[nhap.ma];
  if (cu && cu.dat && !el.checked) {
    el.checked = true;
    VIEC.godat();
    return;
  }
  nhap.r.dat = el.checked;
  if (!el.checked && !nhap.r.nhap) nhap.r.nhap = VN.homNay();
  nhap.loi = {}; nhap.loiChung = "";
  ve();
};
VIEC.nhapthap = () => { nhap.che = "sua"; nhap.r.dat = false; nhap.r.nhap = VN.homNay(); ve(); $("#f_ten").focus(); };
VIEC.thoinhap = () => { nhap.r.dat = true; nhap.r.nhap = ""; nhap.loi = {}; nhap.loiChung = ""; ve(); };
VIEC.chonanh = async (el) => {
  const f = el.files[0];
  if (!f) return;
  try { nhap.r.anh = { ...nhap.r.anh, [el.dataset.k]: await TEP.thuAnh(f) }; ve(); bao("Đã chọn hình. Nhớ bấm Lưu."); }
  catch (er) { bao(er.message, true); }
};
VIEC.goanh = (el) => { const a = { ...nhap.r.anh }; delete a[el.dataset.k]; nhap.r.anh = a; ve(); };

/* ---------- Lưu ---------- */
function kiemTra(r) {
  const l = {}, nay = VN.homNay(), namNay = +nay.slice(0, 4);
  const so = r.dt.replace(/[\s.\-]/g, "");
  if (!r.than.trim()) l.than = "Xin ghi họ tên thân nhân.";
  if (!so) l.dt = "Xin ghi số điện thoại.";
  else if (!/^\d{8,11}$/.test(so)) l.dt = "Số điện thoại gồm 8 đến 11 chữ số.";
  if (r.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)) l.email = "Email chưa đúng, ví dụ ten@gmail.com.";
  if (!r.dat && !r.ten.trim()) l.ten = "Xin ghi họ tên hương linh (hoặc tích Đặt trước).";
  if (!r.dat && !r.nhap) l.nhap = "Xin chọn ngày nhập tháp.";
  else if (!r.dat && r.nhap > nay) l.nhap = "Ngày nhập tháp không được sau hôm nay.";
  if (r.sinh && !(/^\d{4}$/.test(r.sinh) && +r.sinh >= 1850 && +r.sinh <= namNay)) l.sinh = `Năm sinh từ 1850 đến ${namNay}.`;
  if (r.nam && !(/^\d{4}$/.test(r.nam) && +r.nam >= 1900 && +r.nam <= namNay)) l.nam = `Năm mất từ 1900 đến ${namNay}.`;
  else if (r.nam && r.sinh && +r.nam < +r.sinh) l.nam = "Năm mất không thể trước năm sinh.";
  if (r.tho && !/^\d{1,3}$/.test(r.tho)) l.tho = "Hưởng thọ là một con số.";
  return l;
}

GUI.luuo = (fd, form) => {
  const kem = fd.get("kem") === "phieu";
  const { ma, r } = nhap;
  nhap.loi = kiemTra(r);
  if (kem && !r.goi) nhap.loiChung = "Muốn lập phiếu thu thì chọn gói thời hạn trước.";
  else nhap.loiChung = Object.keys(nhap.loi).length ? "Chưa lưu được. Xem các ô được tô đỏ." : "";
  if (nhap.loiChung) { ve(); ($(".truong.sai input") || $("[data-f=goi]"))?.focus(); return; }
  try {
    VN.doi((db) => {
      const cu = db.o[ma];
      const dang = cu ? cu.id + ":" + cu.sua : "";
      if (dang !== nhap.sua) throw new Error(cu && !nhap.sua ? `Ô ${ma} đã có người: ${cu.ten || cu.than} vừa được ghi vào. Xin chọn ô khác.` : `Ô ${ma} vừa được người khác thay đổi. Bấm Đóng rồi mở lại ô để xem bản mới.`);
      const moi = JSON.parse(JSON.stringify(r));
      ["ten", "pd", "than", "dc", "email", "bl"].forEach((k) => (moi[k] = String(moi[k]).trim()));
      if (moi.dat) moi.nhap = "";
      const khoa = cu && db.phieu.some((p) => p.hs === cu.id && !p.huy && p.goi);
      if (!khoa) {
        if (moi.goi) { moi.bd = moi.bd || (moi.dat ? VN.homNay() : moi.nhap); moi.het = VN.congNam(moi.bd, GOI[moi.goi].nam); }
        else moi.bd = moi.het = "";
      }
      if (!cu) moi.id = db.idTiep++;
      moi.sua = (cu?.sua || 0) + 1;
      db.o[ma] = moi;
      ghiLS(db, ma, !cu ? (moi.dat ? "Đặt trước ô" : "Ghi hồ sơ vào ô") : cu.dat && !moi.dat ? "Nhập tháp (đặt trước → đã sử dụng)" : "Sửa thông tin", cu, cu ? moi : null);
    });
  } catch (er) { nhap.loiChung = er.message; ve(); return; }
  nhap = null;
  ve();
  bao(`Đã lưu ô ${ma}`);
  if (kem) VIEC.lapphieu(null, null, ma);
};

/* ---------- Gỡ, xóa, di dời ---------- */
function goHoSo(ma, loai, them = {}) {
  VN.doi((db) => {
    const r = db.o[ma];
    if (!r) throw new Error("Ô này không còn hồ sơ.");
    db.go.unshift({ ma, loai, r, luc: VN.gioPhut(), ai: VN.toi().ten, ...them });
    ghiLS(db, ma, `${loai}: ${r.ten || r.than}${them.lyDo ? " · " + them.lyDo : ""}`);
    delete db.o[ma];
  });
  nhap = null;
  const m = VN.tachMa(ma);
  di(dongHref(m));
  bao(`${loai}: ô ${ma} đã về Còn trống`);
}
const sachTruocViec = () => { if (dangSua()) { bao("Hãy bấm Lưu hoặc Đóng trước, rồi làm việc này.", true); return false; } return true; };

VIEC.xoa = () => {
  if (!laQT()) return bao("Chỉ quản trị được xóa hồ sơ.", true);
  const ma = nhap.ma, r = VN.db.o[ma];
  hoi({ tieuDe: `Xóa hồ sơ ô ${ma}?`, nut: "Xóa hồ sơ", nguy: true,
    than: `<p>Dùng khi ghi nhầm. Hồ sơ của <b>${esc(r.ten || r.than)}</b> rời khỏi ô, ô về Còn trống. Bản cũ vẫn nằm trong "Hồ sơ đã gỡ".</p><p><label for="ly">Lý do xóa</label><input id="ly" name="lyDo" placeholder="Ví dụ: ghi nhầm ô"></p>`,
    lam(fd) { const lyDo = fd.get("lyDo").trim(); if (!lyDo) return "Xin ghi lý do xóa."; goHoSo(ma, "Xóa hồ sơ", { lyDo }); } });
};
VIEC.didoi = () => {
  if (!sachTruocViec()) return;
  const ma = nhap.ma, r = VN.db.o[ma];
  hoi({ tieuDe: `Di dời cốt ở ô ${ma} ra khỏi chùa`, nut: "Xác nhận di dời",
    than: `<p>Hương linh <b>${esc(r.ten)}</b>. Ô sẽ về Còn trống, lịch sử được giữ lại.</p>
<p><label for="nn">Người nhận cốt</label><input id="nn" name="nguoi" value="${esc(r.than)}"></p>
<p><label for="nd">Ngày rước đi</label><input id="nd" type="date" name="ngay" value="${VN.homNay()}"></p>
<p><label for="ly">Lý do</label><input id="ly" name="lyDo" placeholder="Ví dụ: gia đình đưa về quê"></p>`,
    lam(fd) {
      const nguoi = fd.get("nguoi").trim(), ngay = fd.get("ngay"), lyDo = fd.get("lyDo").trim();
      if (!nguoi || !ngay || !lyDo) return "Xin ghi đủ người nhận, ngày và lý do.";
      if (ngay > VN.homNay()) return "Ngày rước đi không được sau hôm nay.";
      goHoSo(ma, "Di dời", { nguoi, ngay, lyDo });
    } });
};

/* ---------- Đổi chỗ ---------- */
VIEC.doicho = () => {
  if (!sachTruocViec()) return;
  const m = VN.tachMa(nhap.ma);
  chuyen = m.ma; locO = ""; nhap = null;
  di(duongDay(m.t, m.d, m.k));
};
VIEC.chondich = (el) => {
  const tu = chuyen, den = el.dataset.v, ng = VN.db.o[den];
  if (ng) return bao(den === tu ? "Đây là ô hiện tại." : `Ô ${den} đã có người (${ng.ten || ng.than}). Xin chọn ô trống.`, true);
  const r = VN.db.o[tu];
  hoi({ tieuDe: `Chuyển sang ô ${den}?`, nut: "Đổi chỗ", than: `<p>Hồ sơ của <b>${esc(r.ten || r.than)}</b> chuyển từ <b>${tu}</b> sang <b>${den}</b> (hướng ${VN.tachMa(den).huong}). Ô ${tu} sẽ về Còn trống.</p>`,
    lam() {
      VN.doi((db) => {
        if (db.o[den]) throw new Error(`Ô ${den} vừa có người. Xin chọn ô khác.`);
        if (!db.o[tu]) throw new Error("Hồ sơ cũ không còn ở ô này.");
        db.o[den] = { ...db.o[tu], sua: db.o[tu].sua + 1 };
        delete db.o[tu];
        ghiLS(db, tu, `Đổi chỗ: hồ sơ chuyển sang ô ${den}`);
        ghiLS(db, den, `Đổi chỗ: nhận hồ sơ từ ô ${tu}`);
      });
      nhap = null; chuyen = null;
      di("#o/" + den);
      bao(`Đã đổi sang ô ${den}`);
    } });
};

/* ---------- Hồ sơ đã gỡ ---------- */
TRANG["da-go"] = () => `<div class="dau-trang"><div><h1>Hồ sơ đã gỡ</h1><p>Hồ sơ đã xóa, di dời hoặc gỡ đặt trước. Thông tin được giữ lại, không mất.</p></div></div>
<div class="the khung-lam">${VN.db.go.length ? VN.db.go.map((g) => `<div class="dong-ls"><b>${g.ma}</b> · ${esc(g.r.ten || g.r.than)} <span class="chip">${esc(g.loai)}</span><br><span class="ghi">${esc(g.luc)} · ${esc(g.ai)}${g.lyDo ? " · Lý do: " + esc(g.lyDo) : ""}</span>
<div class="hang" style="justify-content:space-between"><details><summary>Xem thông tin đã giữ</summary><ul>${Object.keys(NHAN).filter((k) => g.r[k]).map((k) => `<li>${NHAN[k]}: ${esc(giaTri(k, g.r[k]))}</li>`).join("")}${g.nguoi ? `<li>Người nhận cốt: ${esc(g.nguoi)}, ngày ${vn(g.ngay)}</li>` : ""}</ul></details><a class="nut-chu" href="#o/${g.ma}">Mở ô ${g.ma}</a></div></div>`).join("") : trongRong("Chưa có hồ sơ nào bị gỡ", "Khi xóa, di dời hoặc gỡ đặt trước, hồ sơ cũ sẽ nằm ở đây.")}</div>`;
