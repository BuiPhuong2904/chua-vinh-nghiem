"use strict";
/* Thẻ số liệu đầu mỗi tab quản lý. Mỗi thẻ: [nhãn, số, chú thích, đường dẫn?, "gap" nếu cần xử lý] */
const soKPI = (n) => n.toLocaleString("vi-VN");
const tienKPI = (n) => soKPI(n) + " đ";
const demKPI = (ds, fn) => ds.filter(fn).length;
const thangNay = (ngay) => !!ngay && ngay.slice(0, 7) === VN.homNay().slice(0, 7);
const tongTien = (ds) => ds.reduce((s, p) => s + (p.tien || 0), 0);

const KPI = {
  "so-do"() {
    const c = demTatCa(), han = Object.values(VN.db.o).filter(hanCua), thu = VN.db.phieu.filter((p) => !p.huy && thangNay(p.ngay));
    return [["Còn trống", soKPI(c.trong), `cả tháp, trên ${soKPI(c.tong)} ô`],
      ["Đã ghi, cả tháp", soKPI(c.dat + c.dung), `${soKPI(c.dung)} đã dùng · ${soKPI(c.dat)} đặt trước`, "#thong-ke"],
      ["Cần gia hạn", soKPI(han.length), `${soKPI(demKPI(han, (r) => hanCua(r) === "qua"))} ô đã quá hạn`, "#het-han", han.length ? "gap" : ""],
      ["Thu trong tháng", tienKPI(tongTien(thu)), `${soKPI(thu.length)} phiếu`, "#phieu"]];
  },
  phieu() {
    const con = VN.db.phieu.filter((p) => !p.huy), thang = con.filter((p) => thangNay(p.ngay)), nam = con.filter((p) => p.ngay.slice(0, 4) === VN.homNay().slice(0, 4));
    return [["Thu trong tháng", tienKPI(tongTien(thang)), `${soKPI(thang.length)} phiếu`], ["Thu trong năm", tienKPI(tongTien(nam)), `${soKPI(nam.length)} phiếu`],
      ["Phiếu còn hiệu lực", soKPI(con.length), "tất cả các năm"], ["Phiếu đã hủy", soKPI(VN.db.phieu.length - con.length), "vẫn giữ để đối chiếu"]];
  },
  "het-han"() {
    const ds = Object.values(VN.db.o).filter(hanCua), qua = demKPI(ds, (r) => hanCua(r) === "qua"), gan = VN.congThang(VN.homNay(), 1);
    return [["Đã quá hạn", soKPI(qua), "gọi gia đình trước", "", qua ? "gap" : ""], ["Hết hạn trong 1 tháng", soKPI(demKPI(ds, (r) => hanCua(r) === "sap" && r.het <= gan)), "nên nhắc ngay"],
      ["Hết hạn trong 6 tháng", soKPI(ds.length - qua), "chưa quá hạn"]];
  },
  "thong-ke"() {
    const c = demTatCa(), pt = (n) => `${((n / c.tong) * 100).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}% cả tháp`;
    return [["Tổng số ô", soKPI(c.tong), "4 tầng"], ["Còn trống", soKPI(c.trong), pt(c.trong)], ["Đặt trước", soKPI(c.dat), pt(c.dat)], ["Đã sử dụng", soKPI(c.dung), pt(c.dung)]];
  },
  "da-go"() {
    const loai = {};
    for (const g of VN.db.go) loai[g.loai] = (loai[g.loai] || 0) + 1;
    return [["Hồ sơ đã gỡ", soKPI(VN.db.go.length), "vẫn được lưu"], ...Object.entries(loai).slice(0, 3).map(([k, n]) => [esc(k), soKPI(n), "hồ sơ"])];
  },
  "tai-khoan"() {
    const tk = VN.db.tk, khoa = demKPI(tk, (u) => u.khoa);
    return [["Tài khoản", soKPI(tk.length), "của người trong chùa"], ["Quản trị", soKPI(demKPI(tk, (u) => u.quyen === "qt")), "toàn quyền"],
      ["Nhân viên", soKPI(demKPI(tk, (u) => u.quyen === "nv")), "không được xóa hồ sơ"], ["Đang khóa", soKPI(khoa), "không đăng nhập được"]];
  },
  bai() {
    const b = VN.db.bai, dang = b.filter((x) => x.trangThai === "dang"), moi = dang.map((x) => x.ngay).sort().pop();
    return [["Đang trên trang web", soKPI(dang.length), "bài đã đăng"], ["Chờ đăng", soKPI(demKPI(b, (x) => x.trangThai === "nhap")), "bản nháp"],
      ["Đăng trong tháng", soKPI(demKPI(dang, (x) => thangNay(x.ngay))), "bài"], ["Bài mới nhất", moi ? vn(moi) : "Chưa có", "ngày đăng"]];
  },
  "thu-vien"() {
    const a = VN.db.thuVien, an = demKPI(a, (x) => x.an);
    return [["Tổng số ảnh", soKPI(a.length), "trong thư viện"], ["Album", soKPI(albums().length), "theo sự kiện"], ["Đang hiện", soKPI(a.length - an), "khách xem được"], ["Đang ẩn", soKPI(an), "khách không thấy"]];
  },
  "tri-an"() {
    const l = VN.db.triAn, moi = l.map((x) => x.ngay).sort().pop();
    return [["Buổi lễ", soKPI(l.length), "trên trang web"], ["Ảnh buổi lễ", soKPI(l.reduce((s, x) => s + (x.anhds?.length || 0), 0)), "tất cả các buổi"], ["Buổi gần nhất", moi ? vn(moi) : "Chưa có", "ngày tổ chức"]];
  },
  "phat-am"() {
    const x = VN.db.phatAm;
    return [["Bản nghe", soKPI(x.length), "tất cả"], ...Object.entries(LOAI).map(([k, n]) => [n, soKPI(demKPI(x, (y) => y.loai === k)), "bản"]), ["Đang ẩn", soKPI(demKPI(x, (y) => y.an)), "khách không nghe được"]];
  },
  "phat-tu"() {
    const nhan = dsNhan(), khach = dsKhach(), goi = demKPI(nhan, (x) => !x.xong), cho = demKPI(khach, (x) => !x.duyet);
    return [["Chưa gọi lại", soKPI(goi), "lời nhắn", "", goi ? "gap" : ""], ["Lời nhắn đã nhận", soKPI(nhan.length), "tất cả"],
      ["Chờ duyệt", soKPI(cho), "tài khoản Phật tử", "", cho ? "gap" : ""], ["Tài khoản Phật tử", soKPI(khach.length), "đã đăng ký"]];
  },
};

function themKPI(than, d) {
  const dd = d.ten === "o" ? nenCua(d) : d;
  if (!KPI[dd.ten] || (dd.p.length && dd.ten !== "so-do")) return;
  const the = ([nhan, so, ghi, di, gap]) => {
    const trong = `<span>${nhan}</span><b>${so}</b><small>${ghi}</small>`;
    return di ? `<a class="${gap || ""}" href="${di}">${trong}</a>` : `<div class="${gap || ""}">${trong}</div>`;
  };
  $(".dau-trang", than)?.insertAdjacentHTML("afterend", `<div class="kpi khong-in">${KPI[dd.ten]().map(the).join("")}</div>`);
}
