"use strict";
/* Lõi dùng chung cho cả 3 trang: dữ liệu (localStorage), giờ, đăng nhập, sơ đồ tháp */
const VN = (() => {
  const K = { db: "vnn_db", gio: "vnn_gio", loi: "vnn_loi", phien: "vnn_phien" };
  const khung = new URLSearchParams(location.search).get("khung") || "";
  const khoaPhien = K.phien + (khung ? "_" + khung : "");
  const doc = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const ghi = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  /* ---------- Giờ (có thể giả lập) ---------- */
  const lech = () => Number(localStorage.getItem(K.gio)) || 0;
  const luc = () => new Date(Date.now() + lech());
  const hai = (n) => String(n).padStart(2, "0");
  const isoNgay = (d) => `${d.getFullYear()}-${hai(d.getMonth() + 1)}-${hai(d.getDate())}`;
  const homNay = () => isoNgay(luc());
  function congThang(iso, n) {
    if (!iso) return "";
    const [y, m, d] = iso.split("-").map(Number);
    const cuoi = new Date(y, m - 1 + n + 1, 0).getDate();
    return isoNgay(new Date(y, m - 1 + n, Math.min(d, cuoi)));
  }
  const congNam = (iso, n) => congThang(iso, n * 12);
  const congNgay = (iso, n) => { const [y, m, d] = iso.split("-").map(Number); return isoNgay(new Date(y, m - 1, d + n)); };
  const vn = (iso) => (iso ? iso.split("-").reverse().join("/") : "");
  const gioPhut = (d = luc()) => `${vn(isoNgay(d))} ${hai(d.getHours())}:${hai(d.getMinutes())}`;

  /* ---------- Chữ, số ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const boDau = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().trim();
  const tien = (n) => Number(n || 0).toLocaleString("vi-VN") + " đ";
  function tienChu(n) {
    const so = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
    function baSo(x, day) {
      const tr = Math.floor(x / 100), ch = Math.floor(x / 10) % 10, dv = x % 10, r = [];
      if (tr || day) r.push(so[tr], "trăm");
      if (ch > 1) r.push(so[ch], "mươi"); else if (ch === 1) r.push("mười"); else if (dv && (tr || day)) r.push("lẻ");
      if (dv) r.push(dv === 1 && ch > 1 ? "mốt" : dv === 5 && ch >= 1 ? "lăm" : so[dv]);
      return r.join(" ");
    }
    if (!n) return "Không đồng";
    const nhom = [], ten = ["", "nghìn", "triệu", "tỷ"];
    while (n > 0) { nhom.push(n % 1000); n = Math.floor(n / 1000); }
    const r = [];
    for (let i = nhom.length - 1; i >= 0; i--) if (nhom[i]) r.push(baSo(nhom[i], i < nhom.length - 1), ten[i]);
    const s = r.join(" ").replace(/\s+/g, " ").trim() + " đồng";
    return s[0].toUpperCase() + s.slice(1);
  }
  const canChi = (y) => {
    y = Number(y);
    return y > 1800 ? ["Canh", "Tân", "Nhâm", "Quý", "Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ"][y % 10] + " " +
      ["Thân", "Dậu", "Tuất", "Hợi", "Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi"][y % 12] : "";
  };
  /* Chỉ giữ thẻ định dạng an toàn */
  function locHtml(html) {
    const ok = { P: 1, BR: 1, B: 1, STRONG: 1, I: 1, EM: 1, H3: 1, UL: 1, OL: 1, LI: 1, IMG: 1 };
    const doc = new DOMParser().parseFromString(html, "text/html");
    (function duyet(n) {
      [...n.children].forEach((c) => {
        duyet(c);
        if (["SCRIPT", "STYLE", "IFRAME", "OBJECT"].includes(c.tagName)) return c.remove();
        if (!ok[c.tagName]) {
          const moi = c.tagName === "DIV" || c.tagName === "H2" ? doc.createElement(c.tagName === "H2" ? "h3" : "p") : null;
          if (moi) { moi.append(...c.childNodes); c.replaceWith(moi); } else c.replaceWith(...c.childNodes);
          return;
        }
        const src = c.getAttribute("src");
        [...c.attributes].forEach((a) => c.removeAttribute(a.name));
        if (c.tagName === "IMG") { if (/^(data:image\/|https:\/\/)/.test(src || "")) { c.setAttribute("src", src); c.setAttribute("alt", ""); } else c.remove(); }
      });
    })(doc.body);
    return doc.body.innerHTML.trim();
  }
  const ngayMat = (r) => (r.nam ? `${r.ngay || "?"}/${r.thang || "?"}${r.nhuan ? " nhuận" : ""} ${canChi(r.nam)} (${r.nam})` : "");

  /* ---------- Gói thời hạn: cố định, không có màn cài đặt ---------- */
  const GOI = { g5: { ten: "5 năm", nam: 5, tien: 5000000 }, g10: { ten: "10 năm", nam: 10, tien: 9000000 }, g30: { ten: "30 năm", nam: 30, tien: 24000000 } };

  /* ---------- Sơ đồ tháp: [dãy, x, y, rộng, cao], chép theo vị trí trên phần mềm cũ ---------- */
  const SO_DO = {
    1: [["J",80,1170,368,24],["I",80,1196,368,24],["L",470,1180,220,24],["K",470,1205,220,24],["M",712,1186,327,24],["N",712,1211,327,24],["H",82,1234,304,24],["G",82,1260,304,24],["F",186,1298,200,24],["E",186,1323,200,24],["D",227,1361,158,24],["C",227,1386,158,24],["B",397,1260,24,152],["A",423,1260,24,152],["V",684,1265,24,152],["U",709,1265,24,152],["O",749,1247,284,24],["P",749,1273,284,24],["Q",748,1309,200,24],["R",748,1334,200,24],["S",746,1371,159,24],["T",746,1396,159,24]],
    2: [["E",148,1102,27,240],["E",178,1102,27,240],["F",234,1104,27,240],["F",264,1104,27,240],["G",317,1108,27,240],["G",344,1108,27,240],["H",406,1138,26,214],["A",434,1138,26,214],["A",465,1115,285,25],["A",746,1147,26,212],["I",774,1147,26,212],["J",838,1121,26,240],["J",866,1121,26,240],["K",924,1122,26,242],["K",953,1122,26,242],["L",1014,1124,26,244],["L",1043,1124,26,244],["D",228,1383,27,163],["D",257,1383,27,163],["C",311,1385,27,163],["C",339,1385,27,163],["B",400,1388,26,163],["A",429,1388,26,163],["A",738,1395,26,163],["O",766,1395,26,163],["N",827,1398,26,164],["N",854,1398,26,164],["M",913,1401,26,164],["M",941,1401,26,164]],
    3: [["L",143,1160,309,26],["A",481,1170,280,26],["M",790,1178,240,26],["G",115,1185,26,226],["H",168,1226,26,233],["H",197,1226,26,233],["I",251,1228,26,233],["I",280,1228,26,233],["J",334,1232,26,233],["J",361,1232,26,233],["K",422,1236,26,233],["A",450,1236,26,233],["A",755,1245,26,230],["F",783,1245,26,230],["D",842,1245,26,234],["D",870,1245,26,234],["E",927,1247,26,234],["E",956,1247,26,234],["C",167,1498,304,26],["B",750,1515,226,26]],
    4: [["C",143,1259,279,26],["B",452,1262,281,26],["A",762,1264,269,26],["D",117,1285,26,148],["E",119,1444,26,113],["G",200,1325,26,161],["G",229,1325,26,161],["H",317,1326,26,232],["H",345,1326,26,232],["I",429,1327,26,232],["I",456,1327,26,232],["J",541,1328,26,233],["J",568,1328,26,233],["K",653,1329,26,234],["K",680,1329,26,234],["L",767,1330,26,235],["L",794,1330,26,235],["M",880,1331,26,236],["M",908,1331,26,236],["F",147,1561,167,25],["T",372,1562,56,25],["S",482,1564,56,25],["R",595,1565,56,25],["Q",707,1567,56,25],["P",821,1569,56,25],["N",934,1572,90,26]],
  };
  const LA_MA = ["", "I", "II", "III", "IV"];
  const TEN_TANG = ["", "Tầng 1 (Trệt)", "Tầng 2 (Lầu 1)", "Tầng 3 (Lầu 2)", "Tầng 4 (Lầu 3)"];
  /* Số ô từng hàng của một khối. Tủ không đều chỉ cần đổi mảng này. */
  const HANG = [8, 8, 8, 8, 8, 8, 8, 8];
  /* Mỗi khối khai được số hàng, số ô từng hàng và hướng (db.khoi); chưa khai thì dùng mẫu */
  const tong = (a) => a.reduce((x, y) => x + y, 0);
  const khaiCua = (t, d, i) => (db && db.khoi && db.khoi[`${t}-${d}-${i}`]) || {};
  const hangCua = (t, d, i) => khaiCua(t, d, i).hang || HANG;
  const soOKhoi = (t, d, i) => tong(hangCua(t, d, i));
  const dauKhoi = (t, d, i) => khoiCua(t, d).slice(0, i).reduce((s, _, j) => s + soOKhoi(t, d, j), 0);
  const soODay = (t, d) => dauKhoi(t, d, khoiCua(t, d).length);
  /* Ô số n nằm ở khối, hàng, cột nào theo một cách khai */
  function viTri(cacKhoi, n) {
    for (let k = 0; k < cacKhoi.length; k++) for (let h = 0; h < cacKhoi[k].length; h++) {
      if (n <= cacKhoi[k][h]) return `${k}.${h}.${n}`;
      n -= cacKhoi[k][h];
    }
    return "";
  }
  const cacDay = (t) => [...new Set(SO_DO[t].map((k) => k[0]))].sort();
  const khoiCua = (t, d) => SO_DO[t].filter((k) => k[0] === d);
  /* Hướng mẫu theo khối, coi cạnh trên sơ đồ là hướng Bắc */
  function huongKhoi(t, k) {
    const da = khaiCua(t, k[0], khoiCua(t, k[0]).indexOf(k)).huong;
    if (da) return da;
    const [, x, y, w, h] = k, dung = h > w;
    const doi = SO_DO[t].find((o) => o !== k && (o[4] > o[3]) === dung && (dung ? Math.abs(o[2] - y) < 10 && Math.abs(o[1] - x) < 40 : Math.abs(o[1] - x) < 10 && Math.abs(o[2] - y) < 40));
    if (dung) return doi ? (x < doi[1] ? "Tây" : "Đông") : x < 590 ? "Đông" : "Tây";
    return doi ? (y < doi[2] ? "Bắc" : "Nam") : y < 1350 ? "Nam" : "Bắc";
  }
  const maO = (t, d, n) => `${LA_MA[t]}.${d}${hai(n)}`;
  function tachMa(ma) {
    const m = String(ma || "").toUpperCase().replace(/\s/g, "").match(/^(IV|I{1,3})\.?([A-V])0*(\d+)$/);
    if (!m) return null;
    const t = LA_MA.indexOf(m[1]), d = m[2], n = +m[3], ks = khoiCua(t, d);
    if (!ks.length || n < 1 || n > soODay(t, d)) return null;
    let k = 0;
    while (n > dauKhoi(t, d, k) + soOKhoi(t, d, k)) k++;
    return { t, d, n, k, ma: maO(t, d, n), huong: huongKhoi(t, ks[k]) };
  }

  /* ---------- Dữ liệu ---------- */
  const hoSoTrong = () => ({ id: 0, dat: false, ten: "", pd: "", sinh: "", ngay: "", thang: "", nhuan: false, nam: "", tho: "", than: "", dc: "", dt: "", email: "", dongy: false, nhap: "", bl: "", goi: "", bd: "", het: "", anh: {}, sua: 0 });
  const CHUA = { ten: "Tổ Đình Vĩnh Nghiêm", tenPhu: "Chùa Vĩnh Nghiêm", dc: "339 Nam Kỳ Khởi Nghĩa, Quận 3, TP. Hồ Chí Minh", dt: "028 3848 3153", web: "vinhnghiemvn.com" };
  const taiKhoanMau = () => [
    { id: 1, ten: "Thầy Minh Tâm", dn: "quantri", sdt: "0900000001", mk: "123456", quyen: "qt", khoa: false, v: 1 },
    { id: 2, ten: "Cô Diệu Hiền", dn: "nhanvien", sdt: "0900000002", mk: "123456", quyen: "nv", khoa: false, v: 1 },
    { id: 3, ten: "Chú Quảng Phúc", dn: "congqua", sdt: "0900000003", mk: "123456", quyen: "nv", khoa: true, v: 1 },
  ];
  const dbTrong = () => ({ ver: 1, chua: { ...CHUA }, tk: taiKhoanMau(), o: {}, phieu: [], ls: {}, go: [], soTiep: 3701, idTiep: 1 });

  /* Thêm phần trang web (CMS) vào dữ liệu nếu chưa có, không đụng tới hồ sơ ô */
  function boSungWeb(d) {
    if (typeof NOI_DUNG_MAU !== "function" || (d.bai && d.anhMoi === 2)) return false;
    const { chuaThem, ...nd } = NOI_DUNG_MAU();
    if (!d.bai) {
      Object.assign(d, nd);
      d.chua = { ...chuaThem, ...d.chua };
    } else if (d.anhMoi !== 1) {
      /* Dữ liệu cũ trong trình duyệt: thêm ảnh mới, thay ảnh bàn thờ ở mục Văn hóa nếu chùa chưa tự đổi */
      if (d.web.vanHoa.anh.includes("The-ancient-Vinh-Nghiem-Pagoda")) d.web.vanHoa.anh = nd.web.vanHoa.anh;
      let id = Math.max(0, ...d.thuVien.map((x) => x.id));
      d.thuVien.push(...nd.thuVien.filter((x) => x.album === "Ngày lễ ở chùa").map((x) => ({ ...x, id: ++id })));
      d.khach = d.khach || nd.khach;
      d.loiNhan = d.loiNhan || nd.loiNhan;
    }
    /* Đổi ảnh mẫu của lễ tri ân, chỉ khi chùa chưa tự sửa */
    for (const x of d.triAn) {
      const moi = nd.triAn.find((y) => y.id === x.id && y.ten === x.ten);
      if (moi && x.anhds.every((a) => /vinhnghiemvn\.com|Chua_Vinh_nghiem/.test(a))) x.anhds = moi.anhds;
    }
    d.anhMoi = 2;
    return true;
  }

  function duLieuMau() {
    const db = dbTrong(), nay = homNay();
    boSungWeb(db);
    const ho = ["Trần", "Lê", "Phạm", "Võ", "Đặng", "Bùi", "Đỗ", "Ngô", "Hồ", "Dương"];
    const lot = ["Văn", "Thị", "Minh", "Ngọc", "Thanh"];
    const ten = ["An", "Bình", "Sen", "Hòa", "Phúc", "Lành", "Tâm", "Đức", "Mai", "Thảo", "Nhàn", "Thiện"];
    const trong = [7, 14, 15, 22, 29, 36, 44, 51, 60, 63];
    const dat = [2, 3, 9, 10, 17, 18, 25, 26, 31, 37, 38, 56];
    const phieuCho = (ma, r, goi, bd) => {
      const so = String(db.soTiep++).padStart(7, "0");
      const p = { so, hs: r.id, ma, loai: "Lập mới", goi, tien: GOI[goi].tien, ngay: bd, nhan: r.than, dc: r.dc, dt: r.dt, email: r.email, hl: r.ten, mat: ngayMat(r), nhap: r.dat ? "" : r.nhap, anh: "", huy: null, truoc: { goi, bd, het: congNam(bd, GOI[goi].nam), bl: "" } };
      db.phieu.push(p); r.goi = goi; r.bd = bd; r.het = congNam(bd, GOI[goi].nam); r.bl = so;
    };
    let dem = 0;
    const them = (ma, datTruoc, goiChiDinh, bdChiDinh) => {
      const i = dem++, r = hoSoTrong();
      r.id = db.idTiep++;
      r.than = `${ho[(i + 3) % 10]} ${lot[i % 5]} ${ten[(i + 4) % 12]}`;
      r.dc = `${(i % 90) + 1} Đường Hoa Mẫu, Phường Mẫu, TP. Hồ Chí Minh`;
      r.dt = "0900 100 " + String(i + 1).padStart(3, "0");
      if (datTruoc) r.dat = true;
      else {
        r.ten = `${ho[i % 10]} ${lot[(i + 1) % 5]} ${ten[i % 12]}`;
        r.pd = i % 3 ? "Diệu " + ten[(i + 2) % 12] : "";
        r.sinh = String(1925 + (i % 40));
        r.ngay = String(1 + (i % 28)); r.thang = String(1 + (i % 12)); r.nam = String(2006 + (i % 18));
        r.tho = String(r.nam - r.sinh + 1);
        r.nhap = `${r.nam}-${hai(1 + (i % 12))}-${hai(5 + (i % 20))}`;
      }
      let goi = goiChiDinh ?? ["g5", "g10", "g30", ""][i % 4], bd = bdChiDinh;
      if (goi && !bd) { bd = congThang(nay, -(8 + (i % 40))); if (datTruoc) bd = congThang(nay, -(1 + (i % 10))); if (!datTruoc) r.nhap = bd; }
      if (goi) { if (!datTruoc) r.nhap = bd; phieuCho(ma, r, goi, bd); }
      db.o[ma] = r;
      db.ls[ma] = [{ luc: vn(goi ? bd : nay) + " 09:00", ai: "Thầy Minh Tâm", viec: datTruoc ? "Đặt trước ô" : "Ghi hồ sơ vào ô" }];
    };
    for (let n = 1; n <= 64; n++) {
      if (trong.includes(n)) continue;
      const d = dat.includes(n);
      if (n === 4) them(maO(1, "A", n), d, "g5", congNgay(congNam(nay, -5), 20));      // sắp hết hạn (20 ngày)
      else if (n === 8) them(maO(1, "A", n), d, "g10", congThang(congNam(nay, -10), -3)); // quá hạn 3 tháng
      else if (n === 12) them(maO(1, "A", n), d, "g5", congThang(congNam(nay, -5), 4));   // còn 4 tháng
      else if (n === 5 || n === 9) them(maO(1, "A", n), d, "g10");
      else them(maO(1, "A", n), d);
    }
    [["I.B03", 0], ["I.B11", 1], ["I.K05", 0], ["II.A02", 0], ["II.A70", 1], ["II.E10", 0], ["III.A01", 1], ["III.K20", 0], ["IV.C15", 0], ["IV.M66", 1]].forEach(([ma, d]) => them(ma, !!d));
    return db;
  }

  let db = doc(K.db);
  if (!db) { db = duLieuMau(); try { ghi(K.db, db); } catch (e) {} }
  else if (boSungWeb(db)) { try { ghi(K.db, db); } catch (e) {} }

  const loiMang = () => localStorage.getItem(K.loi) === "1";
  /* Mọi thay đổi đi qua đây: lỗi thì không đổi gì */
  function doi(fn) {
    if (loiMang()) throw new Error("Không lưu được vì mất kết nối. Thông tin vẫn còn trên màn hình, xin thử lại.");
    const ban = JSON.parse(JSON.stringify(doc(K.db) || db));
    const kq = fn(ban);
    try { ghi(K.db, ban); } catch (e) { throw new Error("Bộ nhớ trình duyệt đã đầy, không lưu được. Hãy gỡ bớt ảnh."); }
    db = ban;
    return kq;
  }

  /* ---------- Đăng nhập ---------- */
  function toi() {
    const p = doc(khoaPhien);
    if (!p) return null;
    const u = db.tk.find((x) => x.id === p.id);
    return u && !u.khoa && u.v === p.v ? u : null;
  }
  const vaoBang = (u) => ghi(khoaPhien, { id: u.id, v: u.v });
  function dangNhap(ten, mk) {
    const t = String(ten).trim().toLowerCase(), so = t.replace(/[\s.]/g, "");
    const u = db.tk.find((x) => x.dn.toLowerCase() === t || (x.sdt && x.sdt === so));
    if (!u || u.mk !== mk) return "Sai tên đăng nhập hoặc mật khẩu.";
    if (u.khoa) return "Tài khoản này đang bị khóa. Xin liên hệ quản trị của chùa.";
    vaoBang(u);
    return "";
  }
  const dangXuat = () => localStorage.removeItem(khoaPhien);

  /* ---------- Tài khoản Phật tử (trang web), tách hẳn khỏi tài khoản quản trị ---------- */
  const khoaKhach = "vnn_khach";
  const soDt = (s) => String(s).replace(/[\s.()\-]/g, "");
  function khach() {
    const p = doc(khoaKhach);
    return (p && (db.khach || []).find((x) => x.id === p.id && !x.khoa)) || null;
  }
  const khachRa = () => localStorage.removeItem(khoaKhach);
  const khachVao = (u) => ghi(khoaKhach, { id: u.id });
  function dangKy(ten, sdt, mk) {
    const so = soDt(sdt);
    const u = doi((ban) => {
      ban.khach = ban.khach || [];
      if (ban.khach.some((x) => x.sdt === so) || ban.tk.some((x) => x.sdt === so)) throw new Error("Số điện thoại này đã có tài khoản. Xin đăng nhập.");
      const u = { id: Math.max(0, ...ban.khach.map((x) => x.id)) + 1, ten: ten.trim(), sdt: so, mk, duyet: false, khoa: false, luc: gioPhut() };
      ban.khach.push(u);
      return u;
    });
    khachVao(u);
  }
  /* Trả về { loi } hoặc { loai: "khach" | "nha-chua" } */
  function vaoWeb(ten, mk) {
    const u = (db.khach || []).find((x) => x.sdt === soDt(ten));
    if (u) {
      if (u.mk !== mk) return { loi: "Sai số điện thoại hoặc mật khẩu." };
      if (u.khoa) return { loi: "Tài khoản này đang bị khóa. Xin liên hệ chùa." };
      khachVao(u);
      return { loai: "khach" };
    }
    const loi = dangNhap(ten, mk);
    return loi ? { loi } : { loai: "nha-chua" };
  }
  function vaiTro(q) {
    if (q === "khach") { khachRa(); return dangXuat(); }
    const u = db.tk.find((x) => x.quyen === q && !x.khoa);
    if (u) vaoBang(u);
  }

  return {
    K, khung, GOI, SO_DO, LA_MA, TEN_TANG,
    get db() { return db; }, napLai() { db = doc(K.db) || db; }, doi,
    datLaiMau() { db = duLieuMau(); ghi(K.db, db); },
    xoaHet() { const s = dbTrong(); s.tk = db.tk; s.chua = db.chua; s.anhMoi = db.anhMoi; s.khach = db.khach || []; if (db.khoi) s.khoi = db.khoi; if (db.web) Object.assign(s, { web: db.web, bai: [], thuVien: [], triAn: [], phatAm: [], loiNhan: [] }); db = s; ghi(K.db, db); },
    lech, datLech(ms) { localStorage.setItem(K.gio, String(ms)); }, luc, homNay, gioPhut, isoNgay, congNam, congThang, congNgay, vn, hai,
    loiMang, datLoiMang(b) { localStorage.setItem(K.loi, b ? "1" : "0"); },
    esc, locHtml, boDau, tien, tienChu, canChi, ngayMat, hoSoTrong,
    cacDay, khoiCua, huongKhoi, maO, tachMa, hangCua, soOKhoi, dauKhoi, soODay,
    /* Đổi số hàng, số ô không được làm ô đang có hồ sơ dời sang chỗ khác */
    khaiKhoi(t, d, i, hang, huong) {
      const cu = khoiCua(t, d).map((_, j) => hangCua(t, d, j)), moi = cu.map((h, j) => (j === i ? hang : h));
      doi((ban) => {
        const vuong = Object.keys(ban.o).filter((ma) => { const m = tachMa(ma); return m && m.t === t && m.d === d && viTri(cu, m.n) !== viTri(moi, m.n); });
        if (vuong.length) throw new Error(`Không đổi được vì ${vuong.length} ô đang có hồ sơ sẽ bị dời chỗ (${vuong.slice(0, 5).join(", ")}${vuong.length > 5 ? "…" : ""}). Chỉ thêm, bớt được ô ở phần chưa có ai.`);
        (ban.khoi = ban.khoi || {})[`${t}-${d}-${i}`] = { hang, huong };
      });
    },
    toi, dangNhap, dangXuat, vaiTro,
    khach, khachRa, dangKy, vaoWeb, soDt,
  };
})();
