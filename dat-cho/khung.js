"use strict";
/* Khung trang quản trị: điều hướng, đăng nhập, hộp hỏi, thông báo */
const $ = (s, g = document) => g.querySelector(s);
const esc = VN.esc, vn = VN.vn, tien = VN.tien, GOI = VN.GOI;
const TRANG = {};   // đường dẫn -> hàm trả về HTML
const VIEC = {};    // data-viec -> hàm
const GUI = {};     // data-gui -> hàm
const TT = { trong: ["○", "Còn trống", "Trống"], dat: ["◐", "Đặt trước", "Đặt"], dung: ["●", "Đã sử dụng", "Dùng"] };
const ttCua = (r) => (!r ? "trong" : r.dat ? "dat" : "dung");
const chip = (t) => `<span class="chip ${t}">${TT[t][0]} ${TT[t][1]}</span>`;
const laQT = () => VN.toi()?.quyen === "qt";
const TEN_QUYEN = { qt: "Quản trị", nv: "Nhân viên" };
/* "qua" = đã quá hạn, "sap" = hết hạn trong 6 tháng tới */
function hanCua(r) {
  if (!r || !r.het) return "";
  const nay = VN.homNay();
  return r.het < nay ? "qua" : r.het <= VN.congThang(nay, 6) ? "sap" : "";
}
const chipHan = (r) => { const h = hanCua(r); return h === "qua" ? `<span class="chip qua">! Quá hạn</span>` : h === "sap" ? `<span class="chip sap">⏳ Sắp hết hạn</span>` : ""; };
const trongRong = (tieuDe, loi, nut = "") => `<div class="trong-rong"><div class="hinh">☸</div><h2>${tieuDe}</h2><p>${loi}</p>${nut}</div>`;
const chon = (ds, v) => ds.map(([a, b]) => `<option value="${esc(a)}" ${String(a) === String(v) ? "selected" : ""}>${esc(b)}</option>`).join("");

const HINH = {
  "so-do": '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/>', tim: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  phieu: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>', "het-han": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  "thong-ke": '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', "tai-khoan": '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M17 4.5a4 4 0 0 1 0 7M19 15c2 1 3 3 3 6"/>',
  nhap: '<path d="M12 15V3m-5 5 5-5 5 5M4 15v6h16v-6"/>', bai: '<path d="M4 4h16v16H4zM8 9h8M8 13h8M8 17h5"/>', trang: '<path d="M3 5h18v14H3zM3 9h18M7 13h6"/>',
  "thu-vien": '<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6"/>', "tri-an": '<path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.500C20 15.4 12 20 12 20z"/>', "phat-am": '<path d="M9 18V6l11-2v12M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z"/>',
  "cms.html": '<path d="M4 4h16v16H4zM8 9h8M8 13h8M8 17h5"/>', "index.html": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', "dat-cho.html": '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/>', "da-go": '<path d="M3 7h18v4H3zM5 11v10h14V11M10 15h4"/>',
  "sao-luu": '<path d="M12 3v11m-4-4 4 4 4-4M4 17v4h16v-4"/>',
  "phat-tu": '<circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M16 5h5v7h-2l-2 2v-2h-1z"/>',
  toi: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', them: '<path d="M4 6h16M4 12h16M4 18h16"/>',
};
const ic = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${HINH[k]}</svg>`;
/* [đường dẫn, tên, chỉ quản trị, nhóm] */
const MENU = [["so-do", "Sơ đồ tháp"], ["tim", "Tìm kiếm"], ["phieu", "Phiếu thu"], ["het-han", "Sắp hết hạn"], ["thong-ke", "Thống kê, xuất file"], ["da-go", "Hồ sơ đã gỡ"], ["tai-khoan", "Tài khoản", 1, "Quản trị"], ["nhap", "Nhập dữ liệu cũ", 1], ["sao-luu", "Sao lưu, khôi phục", 1], ["cms.html", "Bài viết, trang web", 0, "Trang web"], ["toi", "Mật khẩu, đăng xuất", 0, "Của tôi"]];
const MUC_CUA = { day: "so-do", o: "so-do", doi: "so-do", them: "them" };

/* Cấu hình theo trang; trang CMS ghi đè các giá trị này */
const UD = {
  ten: "Quản lý đặt chỗ", dau: "so-do", tenDau: "sơ đồ tháp", phu: "Quản lý nhà An Lạc",
  duoi: [["so-do", "Sơ đồ"], ["tim", "Tìm"], ["phieu", "Phiếu thu"], ["het-han", "Hết hạn"]],
  timNhanh: () => `<form class="tim-nhanh" data-gui="timnhanh" role="search">${ic("tim")}<input name="q" aria-label="Tìm nhanh" placeholder="Tìm tên, mã ô, điện thoại…" autocomplete="off"><div id="goi-y" class="goi-y"></div></form>`,
};
const dich = (k) => (k.includes(".html") ? k : "#" + k);
const logo = () => VN.db.chua.logo || "images/logo-thap.png";

/* ---------- Thông báo, hộp hỏi ---------- */
function bao(s, loi) {
  const b = $("#bao");
  b.textContent = (loi ? "✕ " : "✓ ") + s;
  b.className = loi ? "loi" : "";
  clearTimeout(bao.h);
  bao.h = setTimeout(() => (b.textContent = ""), loi ? 6000 : 3500);
}
/* lam(fd) trả về chuỗi = lỗi, giữ hộp; không trả = đóng */
function hoi({ tieuDe, than = "", nut = "Đồng ý", nguy = false, huy = "Không, quay lại", lam }) {
  const h = $("#hoi");
  h.innerHTML = `<form novalidate><h2>${tieuDe}</h2>${than}<p class="sai-chu" id="loiHoi" hidden></p><div class="hang"><button type="button" class="nut phu" data-dong>${huy}</button><button class="nut ${nguy ? "nguy" : ""}">${nut}</button></div></form>`;
  h.querySelector("[data-dong]").onclick = () => h.close();
  h.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    let loi;
    try { loi = await lam(new FormData(e.target)); } catch (er) { loi = er.message; }
    if (typeof loi === "string" && loi) { const p = $("#loiHoi"); p.textContent = loi; p.hidden = false; }
    else h.close();
  };
  h.showModal();
}

/* ---------- Điều hướng ---------- */
let duongCu = null;
function duong(h = location.hash) {
  const [ten, ...p] = h.slice(1).split("?")[0].split("/");
  return { ten: ten || UD.dau, p: p.map(decodeURIComponent), q: new URLSearchParams(h.split("?")[1] || "") };
}
let nenCu = "";   // màn đang xem trước khi mở ngăn chi tiết, để đóng ngăn thì về đúng chỗ
const di = (h) => { if (location.hash === h) ve(); else location.hash = h; };

function khung(ten) {
  const u = VN.toi(), muc = MUC_CUA[ten] || ten;
  const han = Object.values(VN.db.o).filter(hanCua).length;
  const link = (k, n) => `<a href="${dich(k)}" ${k === muc ? 'aria-current="page"' : ""}>${ic(k)}<span>${n}</span>${k === "het-han" && han ? `<span class="so">${han}</span>` : ""}</a>`;
  const duoi = UD.duoi;
  return `<div class="ung-dung"><aside class="canh"><a class="hieu" href="#${UD.dau}"><img src="${logo()}" alt=""><span>Tổ Đình<br>Vĩnh Nghiêm<small>${UD.ten}</small></span></a>
<nav class="menu" aria-label="Chính">${MENU.filter((m) => !m[2] || laQT()).map((m) => (m[3] ? `<div class="nhom">${m[3]}</div>` : "") + link(m[0], m[1])).join("")}</nav>
<a class="nguoi" href="#toi"><span class="avt">${esc(u.ten.split(" ").pop()[0])}</span><span><b>${esc(u.ten)}</b><br>${TEN_QUYEN[u.quyen]}</span></a></aside>
<div class="cot-chinh"><header class="thanh-tren"><a class="dinh" href="#${UD.dau}" aria-label="Về ${UD.tenDau}"><img src="${logo()}" alt=""></a>
${UD.timNhanh()}
<div class="ngay-nay">Hôm nay ${vn(VN.homNay())}<br><span class="nhan-mau">dữ liệu mẫu</span></div></header>
<main id="than"></main></div></div>
<nav class="duoi" aria-label="Chính">${duoi.map((d) => link(d[0], d[1]).replace(/<span class="so">.*?<\/span>/, "")).join("")}<a href="#them" ${duoi.some((d) => d[0] === muc) ? "" : 'aria-current="page"'}>${ic("them")}<span>Mục khác</span></a></nav>`;
}
TRANG.them = () => `<div class="dau-trang"><h1>Mục khác</h1></div><div class="the"><div class="luoi2">${MENU.slice(4).filter((m) => !m[2] || laQT()).map((m) => `<a class="nut phu" href="${dich(m[0])}">${ic(m[0])} ${m[1]}</a>`).join("")}</div></div>`;

let henTai = 0, dangLoi = false, manCu = "";
/* tai = true: vừa chuyển màn hình, hiện khung đang tải */
function ve(tai) {
  clearTimeout(henTai);
  VN.napLai();
  const g = $("#goc"), d = duong();
  MP.veThanh();
  if (d.ten !== "o") nenCu = location.hash;
  manCu = d.ten;
  /* Giữ chỗ cuộn của ngăn chi tiết khi vẽ lại */
  const ngan = $(".ngan", g), cuon = ngan && { ma: ngan.dataset.khoa, y: $(".ngan-than", ngan).scrollTop };
  /* Chỉ có một trang đăng nhập, ở web chùa. Nhớ màn đang mở để quay lại đúng chỗ. */
  if (!VN.toi()) { sessionStorage.setItem("vnn_sau", location.pathname.split("/").pop() + location.hash); sangDangNhap(); return; }
  if (!$("#than", g)) tai = true;
  g.innerHTML = khung(d.ten === "o" && TRANG.o ? nenCua(d).ten : d.ten);
  const than = $("#than");
  const hien = () => {
    const hong = VN.loiMang() && (tai || dangLoi);
    dangLoi = hong;
    if (hong) { than.innerHTML = `<div class="the">${trongRong("Không tải được dữ liệu", "Kiểm tra lại mạng rồi bấm Thử lại.", `<button class="nut" data-viec="thulai">Thử lại</button>`)}</div>`; return; }
    const cam = MENU.find((m) => m[0] === d.ten && m[2]) && !laQT();
    than.innerHTML = cam ? `<div class="the">${trongRong("Bạn không có quyền vào mục này", "Chỉ tài khoản quản trị mới vào được.", `<a class="nut" href="#${UD.dau}">Về ${UD.tenDau}</a>`)}</div>`
      : TRANG[d.ten] ? TRANG[d.ten](d) : `<div class="the">${trongRong("Không có màn hình này", "Đường dẫn đã sai hoặc đã đổi.", `<a class="nut" href="#${UD.dau}">Về ${UD.tenDau}</a>`)}</div>`;
    if (!cam) themKPI(than, d);
    const moi = $(".ngan", than);
    if (moi && cuon && moi.dataset.khoa === cuon.ma) $(".ngan-than", moi).scrollTop = cuon.y;
    document.title = ($(".ngan h2", than)?.firstChild?.textContent.trim() || $("h1", than)?.firstChild?.textContent.trim() || UD.ten) + " · Tổ Đình Vĩnh Nghiêm";
  };
  if (tai) { than.innerHTML = `<div class="xuong" style="height:60px;width:50%"></div><div class="xuong" style="height:110px"></div><div class="xuong" style="height:380px"></div>`; henTai = setTimeout(hien, 160); }
  else hien();
}
VIEC.thulai = () => { ve(true); if (VN.loiMang()) bao("Vẫn chưa kết nối được.", true); };

/* ---------- Đăng nhập ---------- */
const sangDangNhap = () => location.replace("index.html" + location.search + "#dang-nhap");
const loiForm = (s) => { const p = $("#loi"); if (p) { p.textContent = s; p.hidden = !s; } };
VIEC.dangxuat = () => hoi({ tieuDe: "Đăng xuất?", nut: "Đăng xuất", lam() { VN.dangXuat(); sessionStorage.removeItem("vnn_sau"); location.href = "index.html" + location.search + "#dang-nhap"; } });
GUI.timnhanh = (fd) => {
  const q = fd.get("q").trim(), m = VN.tachMa(q);
  di(m ? "#o/" + m.ma : "#tim?q=" + encodeURIComponent(q));
};

/* ---------- Khởi động ---------- */
function khoiDong() {
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-viec]");
    if (!b || b.tagName === "SELECT") return;
    if (VIEC[b.dataset.viec]) VIEC[b.dataset.viec](b, e);
  });
  document.addEventListener("change", (e) => {
    const b = e.target.closest("select[data-viec], input[type=file][data-viec]");
    if (b && VIEC[b.dataset.viec]) VIEC[b.dataset.viec](b, e);
  });
  document.addEventListener("submit", async (e) => {
    const f = e.target.closest("form[data-gui]");
    if (!f) return;
    e.preventDefault();
    try { await GUI[f.dataset.gui](new FormData(f, e.submitter), f); } catch (er) { bao(er.message, true); }
  });
  addEventListener("hashchange", () => {
    if (chanRoi()) return;
    $("#hoi").close();
    /* Mở, đóng ngăn chi tiết thì giữ nguyên chỗ đang xem */
    const ten = duong().ten, ngan = ten === "o" || manCu === "o";
    if (!ngan) scrollTo(0, 0);
    ve(!ngan && ten !== manCu);
  });
  /* Người khác (khung bên cạnh, thẻ khác) vừa đổi dữ liệu */
  /* Gợi ý dưới ô tìm ở đầu trang */
  document.addEventListener("input", (e) => {
    const o = e.target.closest(".tim-nhanh input");
    if (o && UD.goiY) $("#goi-y").innerHTML = UD.goiY(o.value);
  });
  document.addEventListener("click", (e) => { const o = $("#goi-y"); if (o && (!e.target.closest(".tim-nhanh") || e.target.closest("#goi-y a"))) o.innerHTML = ""; });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || $("#hoi").open) return;
    if ($("#goi-y")?.innerHTML) $("#goi-y").innerHTML = "";
    else $(".ngan [data-dong-ngan]")?.click();
  });
  addEventListener("storage", (e) => {
    if (e.key && e.key.startsWith("vnn_mp")) return;
    VN.napLai();
    if (dangSua()) { MP.veThanh(); if (e.key === VN.K.db) bao("Dữ liệu vừa được người khác thay đổi."); return; }
    if (!$("#hoi").open) ve();
  });
  MP.khoiTao(() => { $("#hoi").close(); ve(!dangSua()); });
  ve(true);
}
