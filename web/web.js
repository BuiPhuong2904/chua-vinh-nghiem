"use strict";
/* Trang web cho khách: đọc bài viết, ảnh, lễ tri ân, Phật âm và nội dung từ CMS */
const $ = (s) => document.querySelector(s);
const { esc, vn } = VN;
const MUC = { tin: "Tin tức", gt: "Giới thiệu" };
const LOAI = { thoai: "Pháp thoại", tung: "Tụng kinh" };
const MENU = [["", "Trang chủ"], ["gioi-thieu", "Giới thiệu"], ["bai-viet", "Bài viết"], ["phat-am", "Phật âm"], ["thu-vien", "Thư viện ảnh"], ["tri-an", "Lễ tri ân"], ["tham-quan", "Tham quan, liên hệ"]];
/* Địa chỉ là một đoạn nằm trong trang khác */
const DOAN = { "lich-su": "gioi-thieu", "kien-truc": "gioi-thieu", "van-hoa": "gioi-thieu", "lien-he": "tham-quan", "quy-tac": "tham-quan", "hoi-dap": "tham-quan" };
const trangCua = (ten) => DOAN[ten] || ten;

const icon = (id) => `<svg class="ic" aria-hidden="true"><use href="#${id}"/></svg>`;
const logo = () => VN.db.chua.logo || "images/logo-thap.png";
const doan = (s) => String(s || "").split(/\n\s*\n/).filter((x) => x.trim()).map((x) => `<p>${esc(x.trim()).replace(/\n/g, "<br>")}</p>`).join("");
const anh = (src, chu = "", lop = "") => (src ? `<img class="${lop}" src="${esc(src)}" alt="${esc(chu)}" loading="lazy">` : `<span class="khong-anh ${lop}">${esc(chu) || "Tổ Đình Vĩnh Nghiêm"}</span>`);
const chiDuong = () => "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(VN.db.chua.tenPhu + ", " + VN.db.chua.dc);
const trong = (chu, them = "") => `<div class="trong"><p>${chu}</p>${them}</div>`;
const gioMo = () => `${VN.db.chua.moCua} – ${VN.db.chua.dongCua}`;

const baiDang = () => VN.db.bai.filter((b) => b.trangThai === "dang").sort((a, b) => b.ngay.localeCompare(a.ngay) || b.id - a.id);
const ngheHien = () => VN.db.phatAm.filter((x) => !x.an);
const anhHien = () => VN.db.thuVien.filter((a) => !a.an);
const leHien = () => VN.db.triAn.filter((x) => !x.an).sort((a, b) => b.ngay.localeCompare(a.ngay));
const dsAlbum = () => [...new Set(anhHien().map((a) => a.album))].sort((a, b) => a.localeCompare(b, "vi"));

/* ---------- Mảnh dùng lại ---------- */
const theBai = (b) => `<article><a href="#bai/${b.id}" tabindex="-1" aria-hidden="true">${anh(b.anh)}</a><p class="nho">${MUC[b.muc]} · ${vn(b.ngay)}</p><h3><a href="#bai/${b.id}">${esc(b.tieuDe)}</a></h3><p>${esc(b.tomTat)}</p></article>`;
const dongNghe = (x) => `<li><button class="nut tron" data-nghe="${x.id}" aria-label="Nghe: ${esc(x.ten)}">▶ Nghe</button><div><b>${esc(x.ten)}</b><span>${LOAI[x.loai]}${x.nguoi ? " · " + esc(x.nguoi) : ""}</span></div></li>`;
let dangXem = [];   // ảnh đang hiện trên màn hình, để lật khi phóng to
const luoiAnh = (ds) => {
  const bd = dangXem.length;
  dangXem.push(...ds);
  return `<ul class="luoi-anh">${ds.map((a, i) => `<li><button data-phong="${bd + i}" aria-label="Phóng to${a.chu ? ": " + esc(a.chu) : ""}">${anh(a.anh, a.chu)}</button>${a.chu ? `<span>${esc(a.chu)}</span>` : ""}</li>`).join("")}</ul>`;
};
const sen = `<svg class="sen" viewBox="0 0 120 24" aria-hidden="true"><path d="M2 12h36M82 12h36"/><path d="M60 3c5 5 5 11 0 17-5-6-5-12 0-17zM60 20c-9 1-15-3-16-11 8 0 14 4 16 11zm0 0c9 1 15-3 16-11-8 0-14 4-16 11z"/></svg>`;
const dauGiua = (nhan, tieuDe, moTa = "") => `<header class="dau-giua"><p class="nhan">${nhan}</p><h2>${tieuDe}</h2>${sen}${moTa ? `<p class="mo-ta">${moTa}</p>` : ""}</header>`;
const nen = (src) => (src ? ` style="background-image:url('${esc(src)}')"` : "");
const dauKhoi = (tieuDe, moTa, link, chu) => `<div class="dau-khoi"><div><h2>${tieuDe}</h2>${moTa ? `<p>${moTa}</p>` : ""}</div>${link ? `<a class="nut vien" href="${link}">${chu}</a>` : ""}</div>`;
const dauTrang = (tieuDe, moTa, hinh, nhan) => `<div class="dau-rieng"${nen(hinh || VN.db.chua.anhBia)}><div>${nhan ? `<p class="nhan">${nhan}</p>` : ""}<h1>${tieuDe}</h1>${sen}${moTa ? `<p>${moTa}</p>` : ""}</div></div>`;

/* ---------- Trang chủ: gọn, mỗi phần một đoạn ngắn rồi dẫn sang trang riêng ---------- */
function trangChu() {
  const c = VN.db.chua, w = VN.db.web;
  const bai = baiDang().slice(0, 3), nghe = ngheHien().slice(0, 4), hinh = anhHien().slice(-7).reverse();
  const canh = [c.anhBia, ANH_THEM.leCong, ...w.kienTruc.muc.slice(0, 2).map((m) => m.anh)].filter(Boolean);
  const loi = [["bai-viet", "Bài viết", "Tin tức, giáo lý", bai[0]?.anh], ["phat-am", "Phật âm", "Nghe pháp, tụng kinh", ANH_THEM.phat], ["thu-vien", "Thư viện ảnh", "Hình ảnh theo sự kiện", ANH_THEM.leSan], ["tri-an", "Lễ tri ân", "Tưởng nhớ công ơn", ANH_THEM.nhang]];
  return `<section class="bia" aria-roledescription="trình chiếu ảnh">
  ${canh.map((a, i) => `<div class="canh${i ? "" : " hien"}"${nen(a)}></div>`).join("")}
  <div class="bia-chu"><p class="nhan">${esc(c.tenPhu)} · Sài Gòn</p><h1>${esc(c.ten)}</h1>${sen}<p class="khau">${esc(w.gioiThieu.khau)}</p>
  <div class="nhom-nut"><a class="nut vang" href="#tham-quan">Thông tin tham quan</a><a class="nut kinh" href="#phat-am">▶ Nghe pháp</a></div></div>
  ${canh.length > 1 ? `<div class="cham">${canh.map((_, i) => `<button data-canh="${i}" aria-label="Ảnh ${i + 1}" ${i ? "" : 'aria-current="true"'}></button>`).join("")}</div>` : ""}</section>

<div class="nhanh"><div>${icon("gio")}<p><b>Giờ mở cửa</b>Hằng ngày, ${gioMo()}</p></div><div>${icon("i4")}<p><b>Địa chỉ</b>${esc(c.dc)}</p></div><div>${icon("ve")}<p><b>Vào cửa</b>Miễn phí cho mọi người</p></div><a class="nut" target="_blank" rel="noopener" href="${chiDuong()}">Chỉ đường</a></div>

<section class="khoi"><div class="chao"><div class="chao-anh">${anh(w.kienTruc.muc[1]?.anh, "Tòa nhà trung tâm")}${anh(ANH_THEM.sung, "Hoa trong hồ")}</div>
  <div><p class="nhan">Giới thiệu</p><h2>${esc(w.gioiThieu.tieuDe)}</h2><div class="lon">${doan(w.gioiThieu.noiDung)}</div><p class="nhom-nut"><a class="nut vang" href="#gioi-thieu">Xem giới thiệu chùa</a></p></div></div></section>

<nav class="loi-vao" aria-label="Khám phá">${loi.map(([k, ten, phu, a]) => `<a href="#${k}">${a ? anh(a) : ""}<span><b>${ten}</b>${phu}</span></a>`).join("")}</nav>

<section class="khoi">${dauGiua("Tin tức", "Bài viết mới")}
  ${bai.length ? `<div class="tin-moi">${bai.map(theBai).join("")}</div><p class="giua"><a class="nut vien" href="#bai-viet">Xem tất cả bài</a></p>` : trong("Chùa chưa đăng bài nào.")}</section>

<section class="vhoa"${nen(w.vanHoa.anh)}><div><p class="nhan">Văn hóa</p><h2>${esc(w.vanHoa.tieuDe)}</h2>${sen}${doan(String(w.vanHoa.noiDung).split(/\n\s*\n/)[0])}<p class="nhom-nut"><a class="nut vien" href="#van-hoa">Đọc thêm</a></p></div></section>

<section class="khoi sau">${dauGiua("Phật âm", "Lắng nghe lời pháp", "Bấm Nghe để phát. Chuyển trang khác tiếng vẫn phát.")}
  ${nghe.length ? `<ul class="ds-nghe">${nghe.map(dongNghe).join("")}</ul><p class="giua"><a class="nut vien" href="#phat-am">Xem tất cả bài nghe</a></p>` : trong("Chưa có bài nghe.")}</section>

<section class="khoi">${dauGiua("Thư viện", "Hình ảnh chùa")}
  ${hinh.length ? `<div class="kham">${luoiAnh(hinh)}</div><p class="giua"><a class="nut vien" href="#thu-vien">Xem thư viện ảnh</a></p>` : trong("Chưa có ảnh.")}</section>

<section class="moi"${nen(ANH_THEM.hoSen)}><div><h2>Mời quý vị về chùa</h2><p>Chùa mở cửa hằng ngày, ${gioMo()}. Quý vị có thể để lại lời nhắn để chùa gọi lại.</p>
  <p class="nhom-nut"><a class="nut vang" href="#lien-he">Gửi lời nhắn</a><a class="nut kinh" href="#tham-quan">Đường đến chùa</a></p></div></section>`;
}

/* ---------- Ô nhập của các biểu mẫu ---------- */
const o = (ten, nhan, { loai = "text", gt = "", goiY = "", them = "" } = {}) => `<p class="o"><label for="o-${ten}">${nhan}</label>${loai === "doan"
  ? `<textarea id="o-${ten}" name="${ten}" rows="4" maxlength="1000" ${them}>${esc(gt)}</textarea>`
  : `<input id="o-${ten}" name="${ten}" type="${loai}" value="${esc(gt)}" ${them}>`}${goiY ? `<small>${goiY}</small>` : ""}<span class="loi" data-loi="${ten}"></span></p>`;
const oDongY = (chu) => `<p class="o dong-y"><label><input type="checkbox" name="dongy"> ${chu}</label><span class="loi" data-loi="dongy"></span></p>`;
const loiChung = `<p class="loi chung" data-loi="chung" role="alert"></p>`;
const haiCot = (hinh, tieuDe, moTa, than) => `<section class="tk"><div class="tk-anh"${nen(hinh)}><div><img src="${esc(logo())}" alt=""><b>${esc(VN.db.chua.ten)}</b><p>${esc(VN.db.web.gioiThieu.khau)}</p></div></div><div class="tk-form"><h1>${tieuDe}</h1><p>${moTa}</p>${than}</div></section>`;
let daGui = false;
const cuaToi = () => { const k = VN.khach(); return k ? (VN.db.loiNhan || []).filter((x) => x.khachId === k.id).reverse() : []; };
function bieuMauLienHe() {
  const k = VN.khach();
  if (daGui) return `<div class="xong" role="status"><h3>Chùa đã nhận lời nhắn</h3><p>Quý thầy cô sẽ gọi lại trong giờ mở cửa.</p><p><button class="nut vien do" data-gui-lai>Gửi lời nhắn khác</button></p></div>`;
  return `<form data-form="lien-he" novalidate>${o("ten", "Họ và tên", { gt: k?.ten, them: 'autocomplete="name"' })}${o("sdt", "Số điện thoại", { loai: "tel", gt: k?.sdt, them: 'autocomplete="tel"' })}${o("noiDung", "Quý vị cần hỏi gì?", { loai: "doan" })}${oDongY("Tôi đồng ý để chùa lưu thông tin này và gọi lại cho tôi.")}${loiChung}<button class="nut">Gửi cho chùa</button></form>`;
}

/* ---------- Các trang riêng ---------- */
const TRANG = {
  "gioi-thieu"() {
    const w = VN.db.web;
    return `${dauTrang("Giới thiệu chùa", esc(w.gioiThieu.khau), ANH_THEM.leToan, esc(VN.db.chua.ten))}
<nav class="muc-trang" aria-label="Trong trang này"><a href="#lich-su">Lịch sử</a><a href="#kien-truc">Kiến trúc</a><a href="#van-hoa">Văn hóa</a></nav>
<section class="khoi"><div class="chao"><div class="chao-anh">${anh(w.kienTruc.muc[0]?.anh, "Cổng Tam Quan")}${anh(ANH_THEM.sung, "Hoa trong hồ")}</div>
  <div><p class="nhan">Chào mừng quý vị</p><h2>${esc(w.gioiThieu.tieuDe)}</h2><div class="lon">${doan(w.gioiThieu.noiDung)}</div></div></div>
  <ul class="diem">${w.gioiThieu.muc.map((m, i) => `<li>${icon("i" + (i % 5))}<h3>${esc(m.ten)}</h3><p>${esc(m.moTa)}</p></li>`).join("")}</ul></section>

<section class="khoi sau" id="s-lich-su">${dauGiua("Lịch sử", esc(w.lichSu.tieuDe))}<div class="ke">${doan(w.lichSu.noiDung)}</div>
  <ul class="moc">${w.lichSu.muc.map((m) => `<li><strong>${esc(m.ten)}</strong><span>${esc(m.moTa)}</span></li>`).join("")}</ul></section>

<section class="khoi dam" id="s-kien-truc">${dauGiua("Kiến trúc", esc(w.kienTruc.tieuDe), esc(w.kienTruc.noiDung))}
  <ul class="ktruc">${w.kienTruc.muc.map((m) => `<li>${m.anh ? anh(m.anh) : ""}<div><h3>${esc(m.ten)}</h3><p>${esc(m.moTa)}</p></div></li>`).join("")}</ul></section>

<section class="vhoa" id="s-van-hoa"${nen(w.vanHoa.anh)}><div><p class="nhan">Văn hóa</p><h2>${esc(w.vanHoa.tieuDe)}</h2>${sen}${doan(w.vanHoa.noiDung)}</div></section>

<section class="khoi giua-trang"><h2>Hẹn gặp quý vị tại chùa</h2><p class="nhom-nut"><a class="nut vang" href="#tham-quan">Thông tin tham quan</a><a class="nut vien" href="#thu-vien">Xem hình ảnh</a></p></section>`;
  },
  "tham-quan"() {
    const c = VN.db.chua, w = VN.db.web, t = w.thamQuan;
    const map = "https://www.google.com/maps?q=" + encodeURIComponent(c.tenPhu + ", " + c.dc) + "&output=embed";
    const the = [["i4", "Địa chỉ", esc(c.dc)], ["gio", "Giờ mở cửa", "Hằng ngày, " + gioMo()], ["dt", "Điện thoại", `<a href="tel:${esc(c.dt.replace(/[^\d+]/g, ""))}">${esc(c.dt)}</a>${c.email ? `<br><a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ""}`], ["xe", "Gửi xe", esc(t.guiXe)]];
    const nhom = (id, ten, than) => `<details name="tq" id="s-${id}"><summary>${ten}</summary><div>${than}</div></details>`;
    const dong = (ds) => `<ul>${ds.map((m) => `<li><strong>${esc(m.ten)}</strong>${esc(m.moTa)}</li>`).join("")}</ul>`;
    return `${dauTrang("Tham quan, liên hệ", esc(t.noiDung), ANH_THEM.leCong, "Vào cửa miễn phí")}
<ul class="the-tin">${the.map(([i, n, d]) => `<li>${icon(i)}<h2>${n}</h2><p>${d}</p></li>`).join("")}</ul>
<section class="khoi lh" id="s-lien-he"><div class="hop-kem"><h2>Gửi lời nhắn cho chùa</h2><p>Để lại số điện thoại, chùa sẽ gọi lại.</p>${bieuMauLienHe()}</div>
  <div class="ban-do-cot"><div class="ban-do"><iframe src="${map}" loading="lazy" title="Bản đồ vị trí chùa"></iframe></div><p class="nhom-nut"><a class="nut vang" target="_blank" rel="noopener" href="${chiDuong()}">Chỉ đường đến chùa</a></p></div></section>
<section class="khoi sau"><div class="gap">${dauGiua("Trước khi đến", "Quý vị cần biết")}
  ${nhom("duong", "Đường đến chùa", dong(w.thamQuan.muc) + `<p>${esc(t.vaoCua)}</p>`)}
  ${nhom("quy-tac", esc(w.quyTac.tieuDe), `<p>${esc(w.quyTac.noiDung)}</p>` + dong(w.quyTac.muc))}
  ${nhom("hoi-dap", "Câu hỏi thường gặp", dong(w.hoiDap.muc))}</div></section>`;
  },
  "bai-viet"(p) {
    const muc = MUC[p[0]] ? p[0] : "", ds = baiDang().filter((b) => !muc || b.muc === muc), [dau, ...con] = ds;
    return `${dauTrang("Bài viết", "Tin tức và bài giới thiệu của chùa.", ANH_THEM.hoSen, "Tin tức, giáo lý")}<section class="khoi sat">
<nav class="loc" aria-label="Chuyên mục">${[["", "Tất cả"], ...Object.entries(MUC)].map(([k, n]) => `<a href="#bai-viet${k ? "/" + k : ""}" ${k === muc ? 'aria-current="true"' : ""}>${n}</a>`).join("")}</nav>
${dau ? `<div class="noi-bat">${theBai(dau)}</div>${con.length ? `<div class="ds-bai">${con.map(theBai).join("")}</div>` : ""}` : trong("Chuyên mục này chưa có bài nào.", `<a class="nut" href="#bai-viet">Xem tất cả bài</a>`)}</section>`;
  },
  bai(p) {
    const b = VN.db.bai.find((x) => x.id === +p[0]);
    if (!b || b.trangThai !== "dang") return khongCo("Bài này không còn trên trang web.", "#bai-viet", "Xem các bài khác");
    const khac = baiDang().filter((x) => x.id !== b.id).slice(0, 3);
    return `${dauTrang(esc(b.tieuDe), "", b.anh || ANH_THEM.hoSen, `${MUC[b.muc]} · ${vn(b.ngay)}`)}
<article class="doc giay"><a class="ve" href="#bai-viet">← Tất cả bài viết</a><p class="tom">${esc(b.tomTat)}</p><div class="than">${VN.locHtml(b.noiDung)}</div>
${VN.toi() ? `<p><a class="nut" href="cms.html#bai/${b.id}">Sửa bài này</a></p>` : ""}</article>
${khac.length ? `<section class="khoi dam">${dauGiua("Đọc thêm", "Bài khác của chùa")}<div class="ds-bai">${khac.map(theBai).join("")}</div></section>` : ""}`;
  },
  "phat-am"(p) {
    const loai = LOAI[p[0]] ? p[0] : "", ds = ngheHien().filter((x) => !loai || x.loai === loai);
    return `${dauTrang("Phật âm", "Bấm Nghe để phát. Quý vị chuyển sang trang khác tiếng vẫn phát.", ANH_THEM.phat, "Pháp thoại, tụng kinh")}<section class="khoi sat">
<nav class="loc" aria-label="Loại">${[["", "Tất cả"], ...Object.entries(LOAI)].map(([k, n]) => `<a href="#phat-am${k ? "/" + k : ""}" ${k === loai ? 'aria-current="true"' : ""}>${n}</a>`).join("")}</nav>
<div class="nghe-trang"><figure>${anh(ANH_THEM.tuong, "Tượng Phật")}<figcaption>Ngồi yên, thở nhẹ và lắng nghe.</figcaption></figure>
${ds.length ? `<ul class="ds-nghe">${ds.map(dongNghe).join("")}</ul>` : trong("Chưa có bài nghe nào ở mục này.")}</div></section>`;
  },
  "thu-vien"(p) {
    const albums = dsAlbum(), chon = p[0] ? decodeURIComponent(p[0]) : "";
    if (chon && !albums.includes(chon)) return khongCo("Album này không còn trên trang web.", "#thu-vien", "Xem tất cả ảnh");
    return `${dauTrang("Thư viện ảnh", "Bấm vào ảnh để phóng to.", ANH_THEM.leSan, "Hình ảnh chùa")}<section class="khoi sat">
${albums.length ? `<nav class="loc" aria-label="Album">${["", ...albums].map((a) => `<a href="#thu-vien${a ? "/" + encodeURIComponent(a) : ""}" ${a === chon ? 'aria-current="true"' : ""}>${a ? esc(a) : "Tất cả"}</a>`).join("")}</nav>` : ""}
${albums.length ? (chon ? [chon] : albums).map((a) => { const ds = anhHien().filter((x) => x.album === a); return `<h2 class="ten-album">${esc(a)} <small>${ds.length} ảnh</small></h2><div class="${ds.length > 3 ? "kham" : "it"}">${luoiAnh(ds)}</div>`; }).join("") : trong("Chưa có ảnh nào.")}</section>`;
  },
  "tri-an"(p) {
    if (p[0]) {
      const x = leHien().find((y) => y.id === +p[0]);
      if (!x) return khongCo("Buổi lễ này không còn trên trang web.", "#tri-an", "Xem các buổi lễ");
      return `${dauTrang(esc(x.ten), "", x.anhds[0] || ANH_THEM.nhang, "Ngày " + vn(x.ngay))}
<article class="doc giay"><a class="ve" href="#tri-an">← Lễ tri ân</a><div class="than">${doan(x.noiDung)}</div></article>
${x.anhds.length ? `<section class="khoi">${dauGiua("Hình ảnh", "Khoảnh khắc buổi lễ")}${luoiAnh(x.anhds.map((a) => ({ anh: a, chu: "" })))}</section>` : ""}`;
    }
    const ds = leHien();
    return `${dauTrang("Lễ tri ân", "Hình ảnh và nội dung các buổi lễ tri ân.", ANH_THEM.nhang, "Tưởng nhớ công ơn")}<section class="khoi sat">
${ds.length ? `<div class="le">${ds.map((x) => `<article><a href="#tri-an/${x.id}" tabindex="-1" aria-hidden="true">${anh(x.anhds[0])}</a><div><p class="nhan">Ngày ${vn(x.ngay)}</p><h2><a href="#tri-an/${x.id}">${esc(x.ten)}</a></h2><p>${esc(String(x.noiDung).split("\n")[0])}</p><p class="nhom-nut"><a class="nut vang" href="#tri-an/${x.id}">Xem ${x.anhds.length} ảnh</a></p></div></article>`).join("")}</div>` : trong("Chưa có buổi lễ nào được đăng.")}</section>`;
  },
  "dang-nhap"() {
    if (VN.khach() && !sessionStorage.getItem("vnn_sau")) return TRANG["tai-khoan"]();
    const u = VN.toi();
    return haiCot(ANH_THEM.hoSen, "Đăng nhập", u ? `Quý vị đang dùng tài khoản nhà chùa: <b>${esc(u.ten)}</b>.` : "Dùng số điện thoại đã đăng ký. Người của chùa dùng tài khoản được cấp.",
      u ? `<p class="nhom-nut"><a class="nut" href="dat-cho.html">Quản lý đặt chỗ</a><a class="nut vien do" href="cms.html">Bài viết, trang web</a><button class="nut vien do" data-ra-chua>Đăng xuất</button></p>`
        : `<form data-form="dang-nhap" novalidate>${o("ten", "Số điện thoại hoặc tên đăng nhập", { them: 'autocomplete="username"' })}${o("mk", "Mật khẩu", { loai: "password", them: 'autocomplete="current-password"' })}<label class="hien-mk"><input type="checkbox" data-hien-mk> Hiện mật khẩu</label>${loiChung}<button class="nut">Đăng nhập</button></form>
<p class="phu">Chưa có tài khoản? <a href="#dang-ky">Đăng ký tài khoản</a></p><p class="phu">Quên mật khẩu? Xin gọi chùa: <a href="tel:${esc(VN.db.chua.dt.replace(/[^\d+]/g, ""))}">${esc(VN.db.chua.dt)}</a></p>`);
  },
  "dang-ky"() {
    if (VN.khach()) return TRANG["tai-khoan"]();
    return haiCot(ANH_THEM.leCong, "Đăng ký tài khoản", "Dành cho Phật tử. Đăng ký xong, chùa sẽ xem và duyệt.",
      `<form data-form="dang-ky" novalidate>${o("ten", "Họ và tên", { them: 'autocomplete="name"' })}${o("sdt", "Số điện thoại", { loai: "tel", goiY: "10 chữ số, bắt đầu bằng 0", them: 'autocomplete="tel"' })}${o("mk", "Mật khẩu", { loai: "password", goiY: "Ít nhất 6 ký tự", them: 'autocomplete="new-password"' })}${o("mk2", "Nhập lại mật khẩu", { loai: "password", them: 'autocomplete="new-password"' })}${oDongY("Tôi đồng ý để chùa lưu họ tên và số điện thoại của tôi.")}${loiChung}<button class="nut">Đăng ký</button></form>
<p class="phu">Đã có tài khoản? <a href="#dang-nhap">Đăng nhập</a></p>`);
  },
  "tai-khoan"(p = []) {
    const k = VN.khach();
    if (!k) return TRANG["dang-nhap"]();
    const ds = cuaToi(), tab = ["loi-nhan", "mat-khau"].includes(p[0]) ? p[0] : "";
    const muc = (ma, ten) => `<a href="#tai-khoan${ma ? "/" + ma : ""}" ${ma === tab ? 'aria-current="page"' : ""}>${ten}</a>`;
    const noiDung = tab === "loi-nhan"
      ? `<form class="hs-form hs-viet" data-form="gui-nhan" novalidate>${o("noiDung", "Lời nhắn cho chùa", { loai: "doan" })}${loiChung}<p class="hs-goi">Chùa sẽ gọi lại số ${esc(k.sdt)}.</p><button class="nut">Gửi lời nhắn</button></form>${ds.length ? `<h2 class="hs-da">Đã gửi</h2><ul class="hs-nhan">${ds.map((x) => `<li><div><p>${esc(x.noiDung)}</p><small>${esc(x.luc)}</small></div><span class="hs-tt ${x.xong ? "ok" : ""}">${x.xong ? "Chùa đã liên hệ" : "Đang chờ chùa gọi"}</span></li>`).join("")}</ul>` : `<p class="hs-trong">Quý vị chưa gửi lời nhắn nào.</p>`}`
      : tab === "mat-khau"
        ? `<form class="hs-form" data-form="sua-toi" novalidate>${o("mk", "Mật khẩu mới", { loai: "password", goiY: "Ít nhất 6 ký tự", them: 'autocomplete="new-password"' })}${o("mk2", "Gõ lại mật khẩu mới", { loai: "password", them: 'autocomplete="new-password"' })}${loiChung}<button class="nut">Đổi mật khẩu</button></form>`
        : `<dl class="hs-dong">
<div><dt>Họ và tên</dt><dd>${esc(k.ten)}<details class="hs-sua"><summary>Sửa tên</summary><form class="hs-form" data-form="sua-toi" novalidate>${o("ten", "Tên mới", { gt: k.ten })}${loiChung}<button class="nut">Lưu</button></form></details></dd></div>
<div><dt>Số điện thoại</dt><dd>${esc(k.sdt)}<small>Muốn đổi số, xin liên hệ chùa.</small></dd></div>
<div><dt>Trạng thái</dt><dd>${k.duyet ? "Chùa đã duyệt tài khoản" : "Đang chờ chùa duyệt"}${k.duyet ? "" : "<small>Trong lúc chờ, quý vị vẫn gửi lời nhắn được.</small>"}</dd></div></dl>`;
    return `<section class="hs"><div class="hs-bia"${nen(ANH_THEM.hoSen)}></div>
<div class="hs-than"><div class="hs-dau"><span class="chu-dau">${chuDau(k.ten)}</span><h1>${esc(k.ten)}</h1><p>Phật tử · ${esc(k.sdt)}</p></div>
<nav class="hs-tab" aria-label="Tài khoản">${muc("", "Thông tin")}${muc("loi-nhan", "Lời nhắn" + (ds.length ? ` <i>${ds.length}</i>` : ""))}${muc("mat-khau", "Mật khẩu")}</nav>
${noiDung}
<p class="hs-ra"><button data-ra>Đăng xuất</button></p></div></section>`;
  },
  "nguon-anh"() {
    return `${dauTrang("Nguồn ảnh", "Ảnh giấy phép dùng tự do từ Wikimedia Commons, có cắt và phủ màu.", ANH_THEM.sung)}<article class="doc giay"><ul class="nguon">${NGUON_ANH.map((x) => `<li><a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.ten)}</a><br>${esc(x.ai)} · ${esc(x.gp)}</li>`).join("")}</ul><p>Các ảnh còn lại là ảnh mẫu lấy từ vinhnghiemvn.com, chùa cần thay bằng ảnh của chùa.</p></article>`;
  },
};
const khongCo = (chu, link, nut) => `<section class="khoi doc"><h1>Không tìm thấy</h1><p>${chu}</p><p><a class="nut" href="${link}">${nut}</a></p></section>`;

const tenGoi = (ten) => ten.trim().split(/\s+/).pop();
const chuDau = (ten) => esc(tenGoi(ten)[0].toUpperCase());
/* Đăng nhập xong quay về trang đang xem, kèm một dòng báo ngắn */
const veCho = () => { const h = sessionStorage.getItem("vnn_truoc") || ""; if (location.hash === h) veLai(); else location.hash = h; };
function baoNgan(chu) {
  $(".bao-ngan")?.remove();
  const p = document.createElement("p");
  p.className = "bao-ngan";
  p.setAttribute("role", "status");
  p.textContent = chu;
  document.body.append(p);
  setTimeout(() => p.remove(), 5000);
}

/* ---------- Khung trang ---------- */
function khung(muc, than) {
  const c = VN.db.chua, u = VN.toi(), k = VN.khach();
  const tk = k ? ["#tai-khoan", "Tài khoản"] : u ? ["cms.html", "Trang quản trị"] : ["#dang-nhap", "Đăng nhập"];
  return `<a class="bo-qua" href="#noi-dung" data-bo-qua>Đến nội dung</a>
<header class="dau-web"><a class="hieu" href="#"><img src="${esc(logo())}" alt=""><span><b>${esc(c.ten)}</b><small>${esc(c.tenPhu)}</small></span></a>
<nav id="menu" aria-label="Menu chính">${MENU.map(([k, n]) => `<a href="#${k}" ${k === muc ? 'aria-current="page"' : ""}>${n}</a>`).join("")}<a class="trong-menu" href="${tk[0]}">${tk[1]}</a>${k || u ? "" : `<a class="trong-menu" href="#dang-ky">Đăng ký</a>`}</nav>
<div class="dau-phai">${k ? `<details class="toi"><summary aria-label="Tài khoản của ${esc(k.ten)}"><span class="chu-dau">${chuDau(k.ten)}</span><span class="ten">${esc(tenGoi(k.ten))}</span> ▾</summary><div><p>${esc(k.ten)}</p><a href="#tai-khoan">Tài khoản của tôi</a><button data-ra>Đăng xuất</button></div></details>` : `<a class="nut-tk" href="${tk[0]}">${tk[1]}</a>`}<button class="nut-menu" aria-expanded="false" aria-controls="menu">☰ Menu</button></div></header>
<main id="noi-dung" tabindex="-1">${than}</main>
<footer><div class="chan"><div class="chan-hieu"><img src="${esc(c.logo || "images/logo-thap.png")}" alt="Logo ${esc(c.ten)}"><p><b>${esc(c.ten)}</b>${esc(c.tenPhu)}</p></div>
<div><h3>Liên hệ</h3><p>${esc(c.dc)}<br>Điện thoại: ${esc(c.dt)}${c.email ? "<br>Email: " + esc(c.email) : ""}<br>Mở cửa ${gioMo()}</p></div>
<div><h3>Mục lục</h3><ul>${MENU.map(([k, n]) => `<li><a href="#${k}">${n}</a></li>`).join("")}${k ? `<li><a href="#tai-khoan">Tài khoản của tôi</a></li>` : `<li><a href="#dang-nhap">Đăng nhập</a></li><li><a href="#dang-ky">Đăng ký</a></li>`}<li><a href="cms.html">Dành cho nhà chùa</a></li></ul></div></div>
<p class="nho-chu"><span class="mau">dữ liệu mẫu</span> · <a href="#nguon-anh">Nguồn ảnh</a></p></footer>
<button class="len" data-len hidden>↑ Lên đầu</button>`;
}

/* ---------- Ảnh đầu trang tự đổi ---------- */
let canh = 0;
function doiCanh(i) {
  const ds = document.querySelectorAll(".bia .canh");
  if (!ds.length) return;
  canh = (i + ds.length) % ds.length;
  ds.forEach((d, j) => d.classList.toggle("hien", j === canh));
  document.querySelectorAll("[data-canh]").forEach((b, j) => b.toggleAttribute("aria-current", j === canh));
}
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => doiCanh(canh + 1), 6000);

const duong = () => { const [ten = "", ...p] = location.hash.slice(1).split("/"); return { ten, p }; };
const cuon = {};      // nhớ chỗ đang đọc để Back về đúng nơi
let khoaTrang = "", hen = 0;
const khoaCua = (d) => (!d.ten ? "chu" : [trangCua(d.ten), ...d.p].join("/"));
const MOT_TRANG = ["chu", "gioi-thieu", "tham-quan"];

function ve() {
  const d = duong(), laChu = khoaCua(d) === "chu", fn = TRANG[trangCua(d.ten)];
  const muc = d.ten === "bai" ? "bai-viet" : trangCua(d.ten);
  dangXem = [];
  const than = laChu ? trangChu() : fn ? fn(d.p) : khongCo("Đường dẫn này không có trên trang web.", "#", "Về trang chủ");
  $("#goc").innerHTML = khung(muc, than);
  if (!["dang-nhap", "dang-ky", "tai-khoan"].includes(d.ten)) sessionStorage.setItem("vnn_truoc", location.hash);
  khoaTrang = khoaCua(d);
  const h = $("main h1");
  if (d.ten !== "tham-quan" && d.ten !== "lien-he") daGui = false;
  document.title = (laChu || !h ? "" : h.textContent + " · ") + VN.db.chua.ten;
  canh = 0;
  danhDauNghe();
  nutLen();
}
const toiDoan = (ten) => {
  const el = ten && $("#s-" + ten);
  if (el?.tagName === "DETAILS") el.open = true;
  if (el && DOAN[ten]) el.scrollIntoView(); else scrollTo({ top: 0, behavior: "instant" });
};
function loiTai() {
  $("#goc").innerHTML = khung(duong().ten, `<section class="khoi doc" role="alert"><h1>Không tải được trang</h1><p>Mạng đang có vấn đề. Quý vị kiểm tra kết nối rồi thử lại.</p><p><button class="nut" data-thu>Thử lại</button></p></section>`);
  khoaTrang = "";
}
/* Mở một địa chỉ: hiện đang tải, rồi hiện trang */
function mo(cu) {
  clearTimeout(hen);
  history.replaceState({ xem: 1 }, "");
  if (VN.loiMang()) return loiTai();
  const d = duong();
  if (cu === undefined && khoaCua(d) === khoaTrang && MOT_TRANG.includes(khoaTrang)) {
    $("#menu")?.querySelectorAll("a").forEach((a) => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + trangCua(d.ten)));
    return toiDoan(d.ten);
  }
  $("#goc").innerHTML = khung(d.ten, `<div class="khoi xuong" aria-busy="true"><span></span><span></span><span></span><p>Đang tải…</p></div>`);
  hen = setTimeout(() => {
    ve();
    if (cu) scrollTo({ top: cu, behavior: "instant" }); else toiDoan(d.ten);
  }, 180);
}

/* ---------- Máy nghe: nằm ngoài trang nên chuyển trang vẫn phát ---------- */
let dangNghe = 0;
function danhDauNghe() {
  document.querySelectorAll("[data-nghe]").forEach((b) => {
    const la = +b.dataset.nghe === dangNghe;
    b.textContent = la ? "■ Dừng" : "▶ Nghe";
    b.closest("li").classList.toggle("dang", la);
  });
}
function tatNghe() {
  $("#may audio")?.pause();
  $("#may").hidden = true;
  $("#may").innerHTML = "";
  document.body.classList.remove("co-may");
  dangNghe = 0;
  danhDauNghe();
}
async function nghe(id) {
  if (id === dangNghe) return tatNghe();
  tatNghe();
  const x = ngheHien().find((y) => y.id === id);
  if (!x) return;
  dangNghe = id;
  danhDauNghe();
  const may = $("#may");
  may.hidden = false;
  document.body.classList.add("co-may");
  may.innerHTML = `<div><b>${esc(x.ten)}</b><span class="tt">Đang mở…</span></div><button class="nut vien" data-tat>Đóng</button>`;
  try {
    if (VN.loiMang()) throw new Error("Mạng đang có vấn đề, chưa nghe được.");
    const blob = x.tep === "mau" ? TEP.chuong() : x.tep ? await TEP.lay(x.tep) : null;
    if (x.tep && !blob) throw new Error("Bài này chưa nghe được, xin quý vị quay lại sau.");
    if (dangNghe !== id) return;
    const a = new Audio(blob ? URL.createObjectURL(blob) : x.link);
    a.controls = true;
    a.onerror = () => { const t = may.querySelector(".tt"); if (t) t.textContent = "Không phát được bài này."; };
    may.querySelector(".tt")?.remove();
    may.firstElementChild.append(a);
    a.play().catch(() => {});
  } catch (er) {
    const t = may.querySelector(".tt");
    if (dangNghe === id && t) t.textContent = er.message;
  }
}

/* ---------- Phóng to ảnh ---------- */
let viTri = 0;
function phong(i) {
  const d = $("#anh-to"), n = dangXem.length;
  viTri = (i + n) % n;
  const a = dangXem[viTri];
  d.innerHTML = `<div class="thanh-anh"><span>${viTri + 1} / ${n}</span><button class="nut vien" data-dong>Đóng ✕</button></div>
<div class="khung-anh"><img src="${esc(a.anh)}" alt="${esc(a.chu)}" data-zoom title="Bấm để phóng to thêm"></div>
<div class="thanh-anh"><button class="nut" data-lat="-1" ${n > 1 ? "" : "disabled"}>← Trước</button><span>${esc(a.chu)}</span><button class="nut" data-lat="1" ${n > 1 ? "" : "disabled"}>Sau →</button></div>`;
  if (!d.open) d.showModal();
}

/* ---------- Sự kiện ---------- */
const nutLen = () => {
  const b = $("[data-len]");
  if (b) b.hidden = scrollY < 600;
  $(".dau-web")?.classList.toggle("trong-suot", !!$(".bia, .dau-rieng") && scrollY < 40);
};
document.addEventListener("click", (e) => {
  const t = (s) => e.target.closest(s);
  const toi = $("details.toi[open]");
  if (toi && !toi.contains(e.target)) toi.open = false;
  let el;
  if ((el = t(".nut-menu"))) { const m = $("#menu").classList.toggle("mo"); el.setAttribute("aria-expanded", m); }
  else if (t("#menu a")) { $("#menu").classList.remove("mo"); $(".nut-menu").setAttribute("aria-expanded", "false"); if (t("#menu a").getAttribute("href") === location.hash) toiDoan(duong().ten); }
  else if ((el = t("[data-canh]"))) doiCanh(+el.dataset.canh);
  else if (t("[data-ra]")) { VN.khachRa(); baoNgan("Đã đăng xuất."); if (duong().ten === "tai-khoan") location.hash = ""; else veLai(); }
  else if (t("[data-ra-chua]")) { VN.dangXuat(); veLai(); }
  else if (t("[data-gui-lai]")) { daGui = false; veLai(); }
  else if ((el = t("[data-nghe]"))) nghe(+el.dataset.nghe);
  else if (t("[data-tat]")) tatNghe();
  else if ((el = t("[data-phong]"))) phong(+el.dataset.phong);
  else if ((el = t("[data-lat]"))) phong(viTri + +el.dataset.lat);
  else if (t("[data-dong]") || e.target.id === "anh-to") $("#anh-to").close();
  else if ((el = t("[data-zoom]"))) el.classList.toggle("to");
  else if ((el = t("[data-hien-mk]"))) el.closest("form").querySelector("[name=mk]").type = el.checked ? "text" : "password";
  else if (t("[data-len]")) scrollTo({ top: 0, behavior: "smooth" });
  else if (t("[data-thu]")) mo(0);
  else if (t("[data-bo-qua]")) { e.preventDefault(); $("#noi-dung").focus(); $("#noi-dung").scrollIntoView(); }
});
/* Vẽ lại mà giữ nguyên chỗ đang đọc */
function veLai() { const y = scrollY; ve(); scrollTo({ top: y, behavior: "instant" }); }
const dtDung = (s) => /^0\d{9}$/.test(VN.soDt(s));
function baoLoi(f, loi) {
  f.querySelectorAll("[data-loi]").forEach((x) => { x.textContent = loi[x.dataset.loi] || ""; x.closest(".o")?.classList.toggle("sai", !!loi[x.dataset.loi]); });
  f.querySelector(".o.sai input, .o.sai textarea")?.focus();
  return !Object.keys(loi).length;
}
const GUI = {
  "lien-he"(v, f) {
    const loi = {};
    if (!v.ten) loi.ten = "Xin ghi họ tên.";
    if (!dtDung(v.sdt)) loi.sdt = "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0.";
    if (v.noiDung.length < 5) loi.noiDung = "Xin ghi nội dung cần hỏi.";
    if (!v.dongy) loi.dongy = "Xin đánh dấu đồng ý để chùa gọi lại được.";
    if (!baoLoi(f, loi)) return;
    VN.doi((db) => {
      db.loiNhan = db.loiNhan || [];
      db.loiNhan.push({ id: Math.max(0, ...db.loiNhan.map((x) => x.id)) + 1, ten: v.ten, sdt: VN.soDt(v.sdt), noiDung: v.noiDung, luc: VN.gioPhut(), xong: false, khachId: VN.khach()?.id || 0 });
    });
    daGui = true;
    veLai();
  },
  "dang-nhap"(v, f) {
    const loi = {};
    if (!v.ten) loi.ten = "Xin ghi số điện thoại.";
    if (!v.mk) loi.mk = "Xin ghi mật khẩu.";
    if (!baoLoi(f, loi)) return;
    if (VN.loiMang()) throw new Error("Mạng đang có vấn đề, xin thử lại.");
    const kq = VN.vaoWeb(v.ten, v.mk);
    if (kq.loi) return baoLoi(f, { chung: kq.loi });
    const sau = sessionStorage.getItem("vnn_sau");
    sessionStorage.removeItem("vnn_sau");
    if (kq.loai === "khach") { baoNgan("Đã đăng nhập. Xin chào " + VN.khach().ten + "."); return veCho(); }
    /* Người của chùa vào thẳng trang quản trị, đúng màn đang mở dở nếu có */
    VN.khachRa();
    const [trang, muc] = (sau || "dat-cho.html").split("#");
    location.replace(trang + location.search + (muc ? "#" + muc : ""));
  },
  "dang-ky"(v, f) {
    const loi = {};
    if (v.ten.length < 2) loi.ten = "Xin ghi họ tên.";
    if (!dtDung(v.sdt)) loi.sdt = "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0.";
    if (v.mk.length < 6) loi.mk = "Mật khẩu cần ít nhất 6 ký tự.";
    if (v.mk2 !== v.mk) loi.mk2 = "Hai mật khẩu chưa giống nhau.";
    if (!v.dongy) loi.dongy = "Xin đánh dấu đồng ý để đăng ký.";
    if (!baoLoi(f, loi)) return;
    VN.dangKy(v.ten, v.sdt, v.mk);
    baoNgan("Đã đăng ký. Chùa sẽ duyệt tài khoản của quý vị.");
    veCho();
  },
  "gui-nhan"(v, f) {
    const loi = {};
    if (v.noiDung.length < 5) loi.noiDung = "Xin ghi nội dung cần hỏi.";
    if (!baoLoi(f, loi)) return;
    if (VN.loiMang()) throw new Error("Mạng đang có vấn đề, xin thử lại.");
    const k = VN.khach();
    VN.doi((db) => {
      db.loiNhan = db.loiNhan || [];
      db.loiNhan.push({ id: Math.max(0, ...db.loiNhan.map((x) => x.id)) + 1, ten: k.ten, sdt: k.sdt, noiDung: v.noiDung, luc: VN.gioPhut(), xong: false, khachId: k.id });
    });
    veLai();
    baoNgan("Đã gửi lời nhắn cho chùa.");
  },
  "sua-toi"(v, f) {
    const loi = {};
    if ("ten" in v && v.ten.length < 2) loi.ten = "Xin ghi họ tên.";
    if ("mk" in v && v.mk.length < 6) loi.mk = "Mật khẩu cần ít nhất 6 ký tự.";
    if ("mk" in v && v.mk2 !== v.mk) loi.mk2 = "Hai mật khẩu chưa giống nhau.";
    if (!baoLoi(f, loi)) return;
    if (VN.loiMang()) throw new Error("Mạng đang có vấn đề, xin thử lại.");
    const id = VN.khach().id;
    VN.doi((db) => { const u = db.khach.find((x) => x.id === id); if ("ten" in v) u.ten = v.ten; if ("mk" in v) u.mk = v.mk; });
    veLai();
    baoNgan("mk" in v ? "Đã đổi mật khẩu." : "Đã lưu tên mới.");
  },
};
document.addEventListener("submit", (e) => {
  const f = e.target.closest("[data-form]");
  if (!f) return;
  e.preventDefault();
  const v = {};
  for (const x of f.elements) if (x.name) v[x.name] = x.type === "checkbox" ? x.checked : x.type === "password" ? x.value : x.value.trim();
  try { GUI[f.dataset.form](v, f); } catch (er) { baoLoi(f, { chung: er.message }); }
});
document.addEventListener("keydown", (e) => {
  if (!$("#anh-to").open) return;
  if (e.key === "ArrowLeft") phong(viTri - 1);
  if (e.key === "ArrowRight") phong(viTri + 1);
});
/* Ảnh tải không được thì hiện ô thay thế */
document.addEventListener("error", (e) => {
  if (e.target.tagName !== "IMG" || !e.target.closest("main")) return;
  const s = document.createElement("span");
  s.className = "khong-anh " + e.target.className;
  s.textContent = "Chưa tải được ảnh";
  e.target.replaceWith(s);
}, true);
addEventListener("scroll", () => { nutLen(); if (khoaTrang) cuon[khoaTrang] = scrollY; }, { passive: true });

history.scrollRestoration = "manual";
let quayLai = false;
/* Trang đã xem mang dấu trong history.state: có dấu nghĩa là Back hoặc Forward */
addEventListener("popstate", (e) => (quayLai = !!e.state));
addEventListener("hashchange", () => {
  const k = khoaCua(duong()), lui = quayLai;
  quayLai = false;
  $("#anh-to").close();
  /* Ghi chỗ đang đọc trước khi đổi trang (về "#" thì trình duyệt đã tự cuộn lên, giữ số cũ) */
  if (khoaTrang && location.hash.length > 1) cuon[khoaTrang] = scrollY;
  if (k === khoaTrang && MOT_TRANG.includes(k)) return mo();
  khoaTrang = "";
  mo(lui ? cuon[k] || 0 : 0);
});
/* CMS vừa đổi (tab khác hoặc khung bên cạnh): hiện ngay, giữ nguyên chỗ đang đọc */
function capNhat() {
  VN.napLai();
  if (dangNghe && !ngheHien().some((x) => x.id === dangNghe)) tatNghe();
  if (VN.loiMang()) return loiTai();
  const go = [...document.querySelectorAll("main form [name]")].map((x) => [x.name, x.type === "checkbox" ? x.checked : x.value, x.defaultValue]);
  veLai();
  go.forEach(([n, v, md]) => { const x = $(`main form [name="${n}"]`); if (!x) return; if (x.type === "checkbox") x.checked = v; else if (v !== md) x.value = v; });
}
addEventListener("storage", (e) => { if (e.key === null || e.key.startsWith("vnn_")) capNhat(); });

MP.khoiTao(capNhat);
mo(0);
