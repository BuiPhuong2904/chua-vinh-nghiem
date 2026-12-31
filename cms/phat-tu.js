"use strict";
/* CMS: tài khoản Phật tử đăng ký từ trang web và lời nhắn khách gửi.
   Nhân viên xử lý lời nhắn; chỉ quản trị duyệt, khóa, cấp lại mật khẩu, xóa. */
const dsKhach = () => [...(VN.db.khach || [])].sort((a, b) => a.duyet - b.duyet || b.id - a.id);
const dsNhan = () => [...(VN.db.loiNhan || [])].sort((a, b) => a.xong - b.xong || b.id - a.id);

TRANG["phat-tu"] = () => {
  const nhan = dsNhan(), khach = dsKhach();
  return `<div class="dau-trang"><div><h1>Phật tử, lời nhắn</h1><p>Lời nhắn khách gửi từ trang web và tài khoản Phật tử đăng ký.</p></div></div>
<div class="the"><h2>Lời nhắn (${nhan.filter((x) => !x.xong).length} chưa gọi lại)</h2>${nhan.length ? `<div class="ds-nhan">${nhan.map((x) => `<article><div><h3>${esc(x.ten)} · <a href="tel:${esc(x.sdt)}">${esc(x.sdt)}</a></h3><p>${esc(x.noiDung)}</p><p class="ghi">Gửi lúc ${esc(x.luc)}</p>${x.xong ? `<span class="chip ok">✓ Đã liên hệ</span>` : `<span class="chip sap">● Chưa gọi lại</span>`}</div>
<div class="hang"><button class="nut ${x.xong ? "phu" : ""} nho" data-viec="goilai" data-v="${x.id}">${x.xong ? "Đánh dấu chưa gọi" : "Đã gọi lại"}</button>${laQT() ? `<button class="nut nguy nho" data-viec="xoanhan" data-v="${x.id}">Xóa</button>` : ""}</div></article>`).join("")}</div>` : trongRong("Chưa có lời nhắn", "Khách gửi ở trang “Tham quan, liên hệ”.")}</div>
<div class="the"><h2>Tài khoản Phật tử (${khach.filter((x) => !x.duyet).length} chờ duyệt)</h2>${khach.length ? `<div class="ds-nhan">${khach.map((u) => `<article><div><h3>${esc(u.ten)} · ${esc(u.sdt)}</h3><p class="ghi">Đăng ký lúc ${esc(u.luc)}</p>${u.khoa ? `<span class="chip">⊘ Đã khóa</span>` : u.duyet ? `<span class="chip ok">✓ Đã duyệt</span>` : `<span class="chip sap">● Chờ duyệt</span>`}</div>
${laQT() ? `<div class="hang">${u.duyet ? "" : `<button class="nut nho" data-viec="duyetkhach" data-v="${u.id}">Duyệt</button>`}<button class="nut phu nho" data-viec="khoakhach" data-v="${u.id}">${u.khoa ? "Mở khóa" : "Khóa"}</button><button class="nut phu nho" data-viec="mkkhach" data-v="${u.id}">Cấp lại mật khẩu</button><button class="nut nguy nho" data-viec="xoakhach" data-v="${u.id}">Xóa</button></div>` : `<p class="ghi">Quản trị mới duyệt được.</p>`}</article>`).join("")}</div>` : trongRong("Chưa có Phật tử đăng ký", "Khách đăng ký từ trang web.")}</div>`;
};

/* Sửa một mục rồi vẽ lại; lỗi mạng thì báo và giữ nguyên */
function suaMucPT(khoa, id, fn, xong) {
  try {
    VN.doi((db) => {
      const i = (db[khoa] || []).findIndex((y) => y.id === id);
      if (i < 0) throw new Error("Mục này không còn nữa.");
      fn(db[khoa][i], db[khoa], i);
    });
    ve();
    bao(xong);
  } catch (er) { bao(er.message, true); }
}
const chiQuanTriPT = (fn) => (el) => (laQT() ? fn(+el.dataset.v) : bao("Chỉ quản trị làm được việc này.", true));
const tenKhachPT = (id) => esc((VN.db.khach || []).find((x) => x.id === id)?.ten || "");

VIEC.goilai = (el) => suaMucPT("loiNhan", +el.dataset.v, (x) => (x.xong = !x.xong), "Đã cập nhật lời nhắn");
VIEC.xoanhan = chiQuanTriPT((id) => hoi({ tieuDe: "Xóa lời nhắn này?", than: "<p>Xóa rồi không lấy lại được.</p>", nut: "Xóa", nguy: true, lam: () => suaMucPT("loiNhan", id, (x, ds, i) => ds.splice(i, 1), "Đã xóa lời nhắn") }));
VIEC.duyetkhach = chiQuanTriPT((id) => suaMucPT("khach", id, (u) => (u.duyet = true), "Đã duyệt tài khoản"));
VIEC.khoakhach = chiQuanTriPT((id) => {
  const dangKhoa = VN.db.khach.find((x) => x.id === id).khoa;
  hoi({ tieuDe: dangKhoa ? "Mở khóa tài khoản?" : "Khóa tài khoản?", than: `<p>${tenKhachPT(id)} ${dangKhoa ? "sẽ đăng nhập lại được." : "sẽ không đăng nhập được."}</p>`, nut: dangKhoa ? "Mở khóa" : "Khóa", nguy: !dangKhoa, lam: () => suaMucPT("khach", id, (u) => (u.khoa = !dangKhoa), dangKhoa ? "Đã mở khóa" : "Đã khóa") });
});
VIEC.mkkhach = chiQuanTriPT((id) => hoi({ tieuDe: "Cấp lại mật khẩu?", than: `<p>Mật khẩu của ${tenKhachPT(id)} đổi thành <b>123456</b>. Nhắc Phật tử đổi lại sau khi đăng nhập.</p>`, nut: "Cấp lại", lam: () => suaMucPT("khach", id, (u) => (u.mk = "123456"), "Đã cấp mật khẩu 123456") }));
VIEC.xoakhach = chiQuanTriPT((id) => hoi({ tieuDe: "Xóa hẳn tài khoản?", than: `<p>Tài khoản của ${tenKhachPT(id)} sẽ mất, không lấy lại được.</p>`, nut: "Xóa hẳn", nguy: true, lam: () => suaMucPT("khach", id, (u, ds, i) => ds.splice(i, 1), "Đã xóa tài khoản") }));
