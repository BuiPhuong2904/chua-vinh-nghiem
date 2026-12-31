"use strict";
/* CMS: sửa nội dung trang chủ, thông tin chùa và lễ tri ân bằng một bộ form chung */
const CAP = (ten, moTa) => [["ten", ten, "chu", 1], ["moTa", moTa, "doan", 1]];
/* [khóa, nhãn, kiểu, bắt buộc, các ô con] */
const PHAN = {
  "gioi-thieu": { ten: "Giới thiệu chùa", nguon: "gioiThieu", truong: [["khau", "Câu chào đầu trang", "doan", 1], ["tieuDe", "Tiêu đề", "chu", 1], ["noiDung", "Nội dung (cách một dòng trống để tách đoạn)", "dai", 1], ["muc", "Các điểm nổi bật", "ds", 0, CAP("Tên", "Mô tả")]] },
  "lich-su": { ten: "Lịch sử", nguon: "lichSu", truong: [["tieuDe", "Tiêu đề", "chu", 1], ["noiDung", "Nội dung", "dai", 1], ["muc", "Các mốc, con số", "ds", 0, CAP("Năm hoặc con số", "Ý nghĩa")]] },
  "kien-truc": { ten: "Kiến trúc", nguon: "kienTruc", truong: [["tieuDe", "Tiêu đề", "chu", 1], ["noiDung", "Lời mở đầu", "doan"], ["muc", "Các công trình", "ds", 0, [...CAP("Tên công trình", "Mô tả"), ["anh", "Ảnh", "anh"]]]] },
  "van-hoa": { ten: "Văn hóa", nguon: "vanHoa", truong: [["tieuDe", "Tiêu đề", "chu", 1], ["noiDung", "Nội dung", "dai", 1], ["anh", "Ảnh", "anh"]] },
  "tham-quan": { ten: "Thông tin tham quan", nguon: "thamQuan", truong: [["tieuDe", "Tiêu đề", "chu", 1], ["noiDung", "Lời mở đầu", "doan"], ["vaoCua", "Vào cửa", "doan", 1], ["guiXe", "Gửi xe", "doan", 1], ["muc", "Đường đến chùa", "ds", 0, CAP("Đi từ đâu", "Cách đi")]] },
  "quy-tac": { ten: "Quy tắc ứng xử", nguon: "quyTac", truong: [["tieuDe", "Tiêu đề", "chu", 1], ["noiDung", "Lời mở đầu", "doan"], ["muc", "Các điều cần giữ", "ds", 0, CAP("Điều", "Giải thích")]] },
  "hoi-dap": { ten: "Câu hỏi thường gặp", nguon: "hoiDap", truong: [["tieuDe", "Tiêu đề", "chu", 1], ["noiDung", "Lời mở đầu", "doan"], ["muc", "Câu hỏi", "ds", 0, CAP("Câu hỏi", "Trả lời")]] },
  "lien-he": { ten: "Logo, ảnh, liên hệ", nguon: "chua", truong: [["logo", "Logo (để trống dùng logo tháp hiện tại)", "anh"], ["anhBia", "Ảnh lớn đầu trang", "anh"], ["ten", "Tên chính", "chu", 1], ["tenPhu", "Tên thường gọi", "chu", 1], ["dc", "Địa chỉ", "chu", 1], ["moCua", "Giờ mở cửa", "gio", 1], ["dongCua", "Giờ đóng cửa", "gio", 1], ["dt", "Điện thoại", "chu", 1], ["email", "Email", "chu"], ["web", "Trang web", "chu"]] },
};
const nguonCua = (p) => (p.nguon === "chua" ? VN.db.chua : VN.db.web[p.nguon]);

function veTruong([k, nhan, kieu, bat, con], giaTri, duongKhoa) {
  const s = duongKhoa + k, l = soan.loi[s], sao = bat ? " <span class='bat'>*</span>" : "";
  const loi = l ? `<span class="sai-chu">${l}</span>` : "", lop = `truong ${l ? "sai" : ""}`;
  if (kieu === "ds") {
    return `<div class="ca-hang"><span class="nhan">${nhan} (${giaTri.length})</span>${giaTri.map((m, i) => `<fieldset class="muc-ds"><legend>${i + 1}</legend><div class="luoi2">${con.map((c) => veTruong(c, m[c[0]] ?? "", `${s}.${i}.`)).join("")}</div>
<div class="hang"><button type="button" class="nut phu nho" data-viec="chuyen" data-v="${s}" data-i="${i}" data-h="-1" ${i ? "" : "disabled"}>↑ Lên</button><button type="button" class="nut phu nho" data-viec="chuyen" data-v="${s}" data-i="${i}" data-h="1" ${i < giaTri.length - 1 ? "" : "disabled"}>↓ Xuống</button><button type="button" class="nut nguy nho" data-viec="bomuc" data-v="${s}" data-i="${i}">Bỏ mục này</button></div></fieldset>`).join("")}
<button type="button" class="nut phu" data-viec="themmuc" data-v="${s}">+ Thêm mục</button></div>`;
  }
  if (kieu === "anh") {
    return `<div class="ca-hang"><span class="nhan">${nhan}${sao}</span><div class="anh anh-nho"><label>${giaTri ? `<img src="${esc(giaTri)}" alt="">` : `<span><b>+ Chọn hình</b></span>`}<input type="file" accept="image/*" data-viec="anhtruong" data-v="${s}" aria-label="${nhan}"></label>${giaTri ? `<button type="button" class="nut nguy nho" data-viec="boanhtruong" data-v="${s}">Gỡ hình</button>` : ""}</div>${loi}</div>`;
  }
  if (kieu === "anhds") {
    return `<div class="ca-hang"><span class="nhan">${nhan} (${giaTri.length})</span><div class="luoi-anh">${giaTri.map((a, i) => `<figure><img src="${esc(a)}" alt=""><button type="button" class="nut nguy nho" data-viec="boanhds" data-v="${s}" data-i="${i}">Gỡ</button></figure>`).join("")}</div>
<p class="truong" style="margin-top:10px"><label for="them_${k}">Thêm ảnh (chọn được nhiều)</label><input id="them_${k}" type="file" accept="image/*" multiple data-viec="themanhds" data-v="${s}"></p></div>`;
  }
  const id = "s_" + s.replace(/\./g, "_");
  if (kieu === "doan" || kieu === "dai") return `<p class="${lop} ca-hang"><label for="${id}">${nhan}${sao}</label><textarea id="${id}" data-s="${s}" rows="${kieu === "dai" ? 7 : 2}">${esc(giaTri)}</textarea>${loi}</p>`;
  return `<p class="${lop}"><label for="${id}">${nhan}${sao}</label><input id="${id}" data-s="${s}" type="${kieu === "gio" ? "time" : kieu === "ngay" ? "date" : "text"}" value="${esc(giaTri)}" autocomplete="off">${loi}</p>`;
}

function kiemTraForm(truong, d, duongKhoa = "") {
  const loi = {};
  for (const [k, nhan, kieu, bat, con] of truong) {
    if (kieu === "ds") { d[k].forEach((m, i) => Object.assign(loi, kiemTraForm(con, m, `${duongKhoa}${k}.${i}.`))); continue; }
    if (bat && !String(d[k] ?? "").trim()) loi[duongKhoa + k] = "Xin không để trống.";
  }
  return loi;
}

TRANG.trang = (dd) => {
  const khoa = dd.p[0], p = PHAN[khoa];
  if (!p) return `<div class="dau-trang"><div><h1>Nội dung trang web</h1><p>Chọn phần muốn sửa. Lưu xong là trang web đổi theo.</p></div></div>
<div class="luoi-phan">${Object.entries(PHAN).map(([k, x]) => `<a class="the" href="#trang/${k}"><h2>${x.ten}</h2><p class="ghi">${esc(x.nguon === "chua" ? `${VN.db.chua.dt} · ${VN.db.chua.moCua}–${VN.db.chua.dongCua}` : nguonCua(x).tieuDe)}</p><span class="nut phu nho">Sửa</span></a>`).join("")}</div>`;
  const d = moSoan("trang/" + khoa, nguonCua(p), JSON.stringify(nguonCua(p)));
  return `<a class="ve" href="#trang">← Nội dung trang web</a><div class="dau-trang"><div><h1>${p.ten}</h1><p>Ô có dấu * là bắt buộc.</p></div></div>
<form data-gui="luutrang" novalidate><div class="the"><div class="luoi2">${p.truong.map((t) => veTruong(t, d[t[0]] ?? "", "")).join("")}</div></div>
<div class="thanh">${dongLoi()}<a class="nut phu" href="#trang">Đóng</a><button class="nut cuoi">Lưu</button></div></form>`;
};
GUI.luutrang = () => {
  const khoa = soan.duong.split("/")[1], p = PHAN[khoa], d = soan.d;
  soan.loi = kiemTraForm(p.truong, d);
  if (khoa === "lien-he") {
    const so = d.dt.replace(/[\s.()\-]/g, "");
    if (d.dt && !/^\d{8,11}$/.test(so)) soan.loi.dt = "Số điện thoại gồm 8 đến 11 chữ số.";
    if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) soan.loi.email = "Email chưa đúng, ví dụ ten@gmail.com.";
    if (d.moCua && d.dongCua && d.moCua >= d.dongCua) soan.loi.dongCua = "Giờ đóng cửa phải sau giờ mở cửa.";
  }
  soan.loiChung = Object.keys(soan.loi).length ? "Chưa lưu được. Xem các ô được tô đỏ." : "";
  if (soan.loiChung) { ve(); $(".truong.sai input, .truong.sai textarea")?.focus(); return; }
  try {
    VN.doi((db) => {
      const hienTai = p.nguon === "chua" ? db.chua : db.web[p.nguon];
      if (JSON.stringify(hienTai) !== soan.sua) throw new Error("Phần này vừa được người khác sửa. Bấm Đóng rồi mở lại để xem bản mới.");
      if (p.nguon === "chua") db.chua = d; else db.web[p.nguon] = d;
    });
  } catch (er) { soan.loiChung = er.message; return ve(); }
  soan = null;
  ve();
  bao("Đã lưu. Trang web đã đổi theo.");
};
const theoKhoa = (s) => s.split(".").reduce((o, k) => o[k], soan.d);
const datKhoa = (s, v) => { const p = s.split("."), k = p.pop(); p.reduce((o, x) => o[x], soan.d)[k] = v; };
VIEC.themmuc = (el) => { theoKhoa(el.dataset.v).push({ ten: "", moTa: "" }); ve(); };
VIEC.chuyen = (el) => { const a = theoKhoa(el.dataset.v), i = +el.dataset.i, j = i + +el.dataset.h; [a[i], a[j]] = [a[j], a[i]]; soan.loi = {}; ve(); };
VIEC.bomuc = (el) => hoi({ tieuDe: "Bỏ mục này?", than: "<p>Mục sẽ mất khi bạn bấm Lưu.</p>", nut: "Bỏ mục", nguy: true, lam() { theoKhoa(el.dataset.v).splice(+el.dataset.i, 1); soan.loi = {}; ve(); } });
VIEC.anhtruong = async (el) => {
  if (!el.files[0]) return;
  try { datKhoa(el.dataset.v, await TEP.thuAnh(el.files[0], el.dataset.v === "anhBia" ? 1400 : 900)); ve(); } catch (er) { bao(er.message, true); }
};
VIEC.boanhtruong = (el) => { datKhoa(el.dataset.v, ""); ve(); };
VIEC.themanhds = async (el) => {
  try { for (const f of el.files) theoKhoa(el.dataset.v).push(await TEP.thuAnh(f)); } catch (er) { bao(er.message, true); }
  ve();
};
VIEC.boanhds = (el) => { theoKhoa(el.dataset.v).splice(+el.dataset.i, 1); ve(); };

/* ---------- Lễ tri ân ---------- */
const TRI_AN = [["ten", "Tên buổi lễ", "chu", 1], ["ngay", "Ngày tổ chức", "ngay", 1], ["noiDung", "Nội dung", "dai", 1], ["anhds", "Hình ảnh", "anhds"]];
TRANG["tri-an"] = (dd) => {
  const id = dd.p[0];
  if (!id) {
    const ds = [...VN.db.triAn].sort((a, b) => b.ngay.localeCompare(a.ngay));
    return `<div class="dau-trang"><div><h1>Lễ tri ân</h1><p>Hình ảnh và nội dung các buổi lễ.</p></div><a class="nut" href="#tri-an/moi">+ Thêm buổi lễ</a></div>
<div class="the">${ds.length ? `<div class="ds-bai">${ds.map((x) => `<article>${hinh(x.anhds[0], "thu")}<div><h2><a href="#tri-an/${x.id}">${esc(x.ten)}</a></h2><p class="ghi">Ngày ${vn(x.ngay)} · ${x.anhds.length} ảnh</p>${x.an ? `<span class="chip">⊘ Đang ẩn</span>` : `<span class="chip ok">✓ Đang hiện</span>`}</div>
<div class="hang"><a class="nut phu nho" href="#tri-an/${x.id}">Sửa</a><button class="nut phu nho" data-viec="anhien" data-k="triAn" data-v="${x.id}">${x.an ? "Hiện" : "Ẩn"}</button>${laQT() ? `<button class="nut nguy nho" data-viec="xoamuc" data-k="triAn" data-v="${x.id}">Xóa</button>` : ""}</div></article>`).join("")}</div>` : trongRong("Chưa có buổi lễ nào", "Bấm “Thêm buổi lễ” để đăng hình và nội dung.")}</div>`;
  }
  const cu = id === "moi" ? null : VN.db.triAn.find((x) => x.id === +id);
  if (id !== "moi" && !cu) return `<div class="the">${trongRong("Không có buổi lễ này", "Có thể đã bị xóa.", `<a class="nut" href="#tri-an">Về danh sách</a>`)}</div>`;
  const d = moSoan("tri-an/" + id, cu || { ten: "", ngay: VN.homNay(), noiDung: "", anhds: [], an: false }, cu ? JSON.stringify(cu) : "");
  return `<a class="ve" href="#tri-an">← Lễ tri ân</a><div class="dau-trang"><h1>${cu ? "Sửa buổi lễ" : "Thêm buổi lễ"}</h1></div>
<form data-gui="luutrian" novalidate><div class="the"><div class="luoi2">${TRI_AN.map((t) => veTruong(t, d[t[0]], "")).join("")}</div></div>
<div class="thanh">${dongLoi()}<a class="nut phu" href="#tri-an">Đóng</a><button class="nut cuoi">Lưu</button></div></form>`;
};
GUI.luutrian = () => {
  const id = soan.duong.split("/")[1], d = soan.d;
  soan.loi = kiemTraForm(TRI_AN, d);
  soan.loiChung = Object.keys(soan.loi).length ? "Chưa lưu được. Xem các ô được tô đỏ." : "";
  if (soan.loiChung) return ve();
  try {
    VN.doi((db) => {
      if (id === "moi") return db.triAn.push({ ...d, id: Math.max(0, ...db.triAn.map((x) => x.id)) + 1 });
      const i = db.triAn.findIndex((x) => x.id === +id);
      if (i < 0 || JSON.stringify(db.triAn[i]) !== soan.sua) throw new Error("Buổi lễ này vừa được người khác sửa. Mở lại để xem bản mới.");
      db.triAn[i] = d;
    });
  } catch (er) { soan.loiChung = er.message; return ve(); }
  soan = null;
  di("#tri-an");
  bao("Đã lưu buổi lễ");
};
