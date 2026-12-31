"use strict";
/* Thanh mô phỏng: công cụ thử, không thuộc web thật */
const MP = (() => {
  const AN = "vnn_mp_an";
  let veLai = () => {};
  const NGAY = 86400000;

  const KICH_BAN = [
    ["Đặt chỗ", "dat-cho.html#o/I.A07", ["Vai Nhân viên, mở ô I.A07 đang trống.", "Bật “Đặt trước”, bấm Lưu khi còn bỏ trống để xem báo lỗi.", "Ghi họ tên, điện thoại thân nhân, chọn gói, bấm “Lưu và lập phiếu thu”."]],
    ["Nhập tháp và thu tiền", "dat-cho.html#o/I.A09", ["Ô I.A09 đang đặt trước và đã có phiếu thu.", "Bấm “Nhập tháp”, ghi họ tên hương linh và ngày nhập, bấm Lưu.", "Ô I.A14: ghi hồ sơ mới, chọn gói, “Lưu và lập phiếu thu”, rồi In."]],
    ["Đổi chỗ", "dat-cho.html#o/I.A05", ["Bấm “Đổi chỗ”, thử bấm một ô đã có người để xem báo lỗi.", "Bấm ô trống rồi xác nhận. Xem lịch sử của cả hai ô."]],
    ["Hủy phiếu", "dat-cho.html#phieu", ["Vai Nhân viên: mở một phiếu, không có nút Hủy.", "Đổi sang vai Quản trị, bấm “Hủy phiếu”, ghi lý do.", "Mở lại ô, lập phiếu mới với gói đúng."]],
    ["Gia hạn", "dat-cho.html#het-han", ["Trang “Sắp hết hạn” có I.A04, I.A08, I.A12.", "Mở I.A08, bấm “Gia hạn gói”, chọn gói và xác nhận.", "Bấm “+1 năm” trên thanh mô phỏng để thấy thêm ô đến hạn."]],
    ["Di dời", "dat-cho.html#o/I.A11", ["Bấm “Di dời khỏi chùa”, ghi người nhận và lý do.", "Ô về Còn trống. Xem lại ở mục “Hồ sơ đã gỡ”."]],
    ["Khai hàng, ô, hướng của khối", "dat-cho.html#day/1/A", ["Vai Quản trị, bấm “Khai hàng, ô, hướng”.", "Bớt một ô ở hàng trên cùng: báo lỗi vì ô đang có người sẽ bị dời.", "Thêm hàng ở cuối, ví dụ thêm “, 8”, rồi Lưu."]],
    ["Sao lưu và khôi phục", "dat-cho.html#sao-luu", ["Vai Quản trị, bấm “Tải bản sao lưu”.", "Sửa hoặc xóa một hồ sơ.", "Chọn lại file vừa tải, bấm Khôi phục: hồ sơ trở lại."]],
    ["Phật tử đăng ký, gửi lời nhắn", "index.html#dang-ky", ["Bấm Đăng ký khi còn trống để xem báo lỗi, rồi đăng ký bằng số giả.", "Mở “Gửi lời nhắn” ở trang Tài khoản, gửi một câu hỏi.", "Sang CMS, mục “Phật tử, lời nhắn”: vai Quản trị duyệt tài khoản và đánh dấu đã gọi lại."]],
    ["Nhập dữ liệu từ file", "dat-cho.html#nhap", ["Vai Quản trị. Chọn file du-lieu-mau/nhap-thu.csv.", "Xem lỗi từng dòng rồi bấm nhập các dòng đúng."]],
    ["CMS: viết và đăng bài", "cms.html#bai/moi", ["Bấm “Đăng bài” khi còn trống để xem báo lỗi.", "Ghi tiêu đề, soạn nội dung, chèn ảnh, chọn ảnh đại diện.", "Bấm “Xem trước”, quay lại rồi “Lưu nháp” hoặc “Đăng bài”."]],
    ["CMS: sửa trang chủ và liên hệ", "cms.html#trang", ["Mở “Logo, ảnh, liên hệ”, đổi số điện thoại rồi Lưu.", "Mở trang web: số mới hiện ở cuối trang.", "Mở một phiếu thu ở trang đặt chỗ: số mới hiện trên biên nhận."]],
    ["CMS: ảnh, lễ tri ân, Phật âm", "cms.html#thu-vien", ["Tải vài ảnh lên, đặt album, ẩn rồi hiện lại.", "Sang Phật âm, tải một file mp3 hoặc dán đường dẫn, bấm nghe."]],
    ["Trang web: đăng bài là hiện ngay", "index.html", ["Bấm “Xem 2 vai trò”: bên trái là CMS, bên phải là trang web của khách.", "Ở CMS đăng một bài hoặc ẩn một tấm ảnh.", "Nhìn bên phải: trang web đổi theo ngay."]],
    ["Trang web: khách xem", "index.html#phat-am", ["Bấm Nghe một bài, chuyển trang khác, tiếng vẫn phát.", "Mở Thư viện ảnh, bấm một ảnh để phóng to, lật ảnh trước sau.", "Bấm “Giả lập lỗi tải” để xem báo lỗi."]],
  ];

  function veThanh() {
    let el = document.getElementById("mp");
    if (!el) { el = document.createElement("div"); el.id = "mp"; document.body.prepend(el); }
    /* Điện thoại: thu gọn sẵn cho đỡ che web */
    const an = (localStorage.getItem(AN) ?? (innerWidth < 760 ? "1" : "0")) === "1";
    const u = VN.toi(), q = u ? u.quyen : "khach";
    el.className = an ? "an" : "";
    el.innerHTML = an
      ? `<button data-mp="hien" title="Hiện thanh mô phỏng">⚙ Mô phỏng</button>`
      : `<b class="mp-ten">MÔ PHỎNG</b>
<label>Vai trò <select data-mp="vai">${[["qt", "Quản trị"], ["nv", "Nhân viên"], ["khach", "Khách"]].map(([v, n]) => `<option value="${v}" ${v === q ? "selected" : ""}>${n}</option>`).join("")}</select></label>
<span class="mp-nhom"><span class="mp-gio">${VN.gioPhut()}${VN.lech() ? " (giả)" : ""}</span>
<button data-mp="cong" data-v="1">+1 ngày</button><button data-mp="cong" data-v="30">+30 ngày</button><button data-mp="cong" data-v="365">+1 năm</button><button data-mp="datgio">Đặt giờ</button><button data-mp="hientai" ${VN.lech() ? "" : "disabled"}>Về hiện tại</button></span>
<label class="mp-loi"><input type="checkbox" data-mp="loi" ${VN.loiMang() ? "checked" : ""}> Giả lập lỗi tải</label>
<span class="mp-nhom"><button data-mp="haivai">Xem 2 vai trò</button><button data-mp="mau">Nạp dữ liệu mẫu</button><button data-mp="xoahet">Xóa hết</button><button data-mp="huongdan">Hướng dẫn</button></span>
<button data-mp="an" class="mp-an">Ẩn ✕</button>`;
    document.documentElement.style.setProperty("--mp-cao", an ? "0px" : el.offsetHeight + "px");
  }

  function hop(html) {
    let d = document.getElementById("mp-hop");
    if (!d) { d = document.createElement("dialog"); d.id = "mp-hop"; document.body.append(d); }
    d.innerHTML = html;
    if (!d.open) d.showModal();
    return d;
  }
  const dong = () => document.getElementById("mp-hop")?.close();
  const xong = () => { veThanh(); veLai(); };

  function haiVai() {
    ["1", "2"].forEach((k, i) => {
      const u = VN.db.tk.find((x) => x.quyen === (i ? "nv" : "qt") && !x.khoa);
      if (u) localStorage.setItem(VN.K.phien + "_" + k, JSON.stringify({ id: u.id, v: u.v }));
    });
    const d = document.createElement("div");
    d.id = "mp-doi";
    const trang = location.pathname.split("/").pop() || "index.html";
    /* Ở trang web của khách: một bên CMS, một bên trang web */
    const web = trang === "index.html";
    const src = (k, i) => (web ? (i ? `index.html?khung=${k}${location.hash}` : `cms.html?khung=${k}`) : `${trang}?khung=${k}${location.hash}`);
    const ten = web ? ["Quản trị (CMS)", "Khách (trang web)"] : ["Người thứ nhất (Quản trị)", "Người thứ hai (Nhân viên)"];
    if (web) localStorage.removeItem(VN.K.phien + "_2");
    d.innerHTML = `<div class="mp-dau"><b class="mp-ten">MÔ PHỎNG</b><span>Hai người dùng cùng lúc, chung dữ liệu</span><button data-mp="dongdoi">Đóng xem song song ✕</button></div>
<div class="mp-hai">${["1", "2"].map((k, i) => `<section><h4>${ten[i]}</h4><iframe src="${src(k, i)}" title="Màn hình ${k}"></iframe></section>`).join("")}</div>`;
    document.body.append(d);
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-mp], a[data-mp]");
    if (!b) return;
    const v = b.dataset.mp;
    if (v === "an" || v === "hien") { localStorage.setItem(AN, v === "an" ? "1" : "0"); veThanh(); }
    else if (v === "cong") { VN.datLech(VN.lech() + Number(b.dataset.v) * NGAY); xong(); }
    else if (v === "hientai") { VN.datLech(0); xong(); }
    else if (v === "datgio") {
      const l = VN.luc(), gt = `${VN.isoNgay(l)}T${VN.hai(l.getHours())}:${VN.hai(l.getMinutes())}`;
      hop(`<h3>Đặt ngày giờ giả lập</h3><input type="datetime-local" id="mp-gio-moi" value="${gt}"><p><button data-mp="apgio">Đặt</button> <button data-mp="donghop">Đóng</button></p>`);
    } else if (v === "apgio") {
      const t = new Date(document.getElementById("mp-gio-moi").value).getTime();
      if (t) { VN.datLech(t - Date.now()); dong(); xong(); }
    } else if (v === "donghop") dong();
    else if (v === "haivai") haiVai();
    else if (v === "dongdoi") { document.getElementById("mp-doi").remove(); VN.napLai(); xong(); }
    else if (v === "mau") hop(`<h3>Nạp lại dữ liệu mẫu?</h3><p>Mọi thứ bạn đã thêm, sửa sẽ mất.</p><p><button data-mp="apmau">Nạp lại</button> <button data-mp="donghop">Không</button></p>`);
    else if (v === "apmau") { VN.datLaiMau(); VN.vaiTro(VN.toi()?.quyen || "qt"); dong(); xong(); }
    else if (v === "xoahet") hop(`<h3>Xóa hết dữ liệu?</h3><p>Xóa toàn bộ hồ sơ, phiếu thu, lịch sử để xem màn hình trống. Giữ lại tài khoản.</p><p><button data-mp="apxoa">Xóa hết</button> <button data-mp="donghop">Không</button></p>`);
    else if (v === "apxoa") { VN.xoaHet(); dong(); xong(); }
    else if (v === "huongdan") hop(`<h3>Kịch bản bấm thử</h3><p>Đăng nhập thử bằng tay: <code>quantri</code> hoặc <code>nhanvien</code>, mật khẩu <code>123456</code>. Tài khoản <code>congqua</code> đang bị khóa. Phật tử: <code>0900000111</code>.</p>
${KICH_BAN.map(([ten, link, buoc]) => `<details><summary>${ten}</summary><ol>${buoc.map((s) => `<li>${s}</li>`).join("")}</ol><a data-mp="mo" href="${link}">Mở màn hình này →</a></details>`).join("")}
<p><button data-mp="donghop">Đóng</button></p>`);
    else if (v === "mo") { dong(); if (!VN.toi()) VN.vaiTro("qt"); setTimeout(xong, 50); }
  });
  document.addEventListener("change", (e) => {
    const el = e.target.closest("[data-mp]");
    if (!el) return;
    if (el.dataset.mp === "vai") {
      VN.vaiTro(el.value);
      /* Khách chỉ xem trang web, không ở lại trang quản trị */
      if (el.value === "khach" && /(cms|dat-cho)\.html$/.test(location.pathname)) location.href = "index.html";
      else xong();
    }
    if (el.dataset.mp === "loi") { VN.datLoiMang(el.checked); xong(); }
  });

  return {
    khoiTao(fn) {
      veLai = fn;
      if (!VN.khung) { veThanh(); addEventListener("resize", veThanh); setInterval(() => { const g = document.querySelector(".mp-gio"); if (g) g.textContent = VN.gioPhut() + (VN.lech() ? " (giả)" : ""); }, 20000); }
    },
    veThanh: () => { if (!VN.khung) veThanh(); },
  };
})();
