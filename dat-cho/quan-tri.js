"use strict";
/* Thống kê, xuất file, in danh sách, tài khoản, mật khẩu, nhập dữ liệu cũ */
const COT = ["Mã ô", "Trạng thái", "Hướng", "Họ tên hương linh", "Pháp danh", "Năm sinh", "Ngày mất", "Tháng mất", "Tháng nhuận", "Năm mất", "Hưởng thọ", "Thân nhân", "Địa chỉ", "Điện thoại", "Email", "Ngày nhập tháp", "Số biên lai", "Gói", "Ngày bắt đầu", "Ngày hết hạn"];

function hangXuat(tang, caTrong) {
  const ds = [];
  for (const t of [1, 2, 3, 4]) {
    if (tang && t !== tang) continue;
    for (const d of VN.cacDay(t)) for (let n = 1; n <= VN.soODay(t, d); n++) {
      const ma = VN.maO(t, d, n), r = VN.db.o[ma];
      if (!r && !caTrong) continue;
      const x = r || VN.hoSoTrong();
      ds.push([ma, TT[ttCua(r)][1], VN.tachMa(ma).huong, x.ten, x.pd, x.sinh, x.ngay, x.thang, x.nhuan ? "x" : "", x.nam, x.tho, x.than, x.dc, x.dt, x.email, vn(x.nhap), x.bl, GOI[x.goi]?.ten || "", vn(x.bd), vn(x.het)]);
    }
  }
  return ds;
}

const xuat = { tang: 0, ca: false };
let tkTang = 1;
TRANG["thong-ke"] = () => {
  const tong = demTatCa(), hang = VN.cacDay(tkTang).map((d) => ({ d, c: demDay(tkTang, d) }));
  return `<div class="dau-trang"><div><h1>Thống kê, xuất file</h1><p>Số ô theo từng tầng, từng dãy. Xuất danh sách ra file hoặc in.</p></div><button class="nut" data-viec="moxuat">Xuất, in danh sách</button></div>
<div class="the khung-lam"><nav class="tang" role="group" aria-label="Chọn tầng">${[1, 2, 3, 4].map((i) => `<button data-viec="tktang" data-v="${i}" ${i === tkTang ? 'aria-current="true"' : ""}>${VN.TEN_TANG[i]}</button>`).join("")}</nav>
<div class="cuon"><table><thead><tr><th>Dãy</th><th class="phai">Tổng</th><th class="phai">Trống</th><th class="phai">Đặt trước</th><th class="phai">Đã dùng</th></tr></thead><tbody>${hang.map(({ d, c }) => `<tr><td><a href="#day/${tkTang}/${d}">Dãy ${d}</a></td><td class="phai">${c.tong}</td><td class="phai">${c.trong}</td><td class="phai">${c.dat}</td><td class="phai">${c.dung}</td></tr>`).join("")}</tbody></table></div></div>`;
};
VIEC.tktang = (el) => { tkTang = +el.dataset.v; ve(); };
VIEC.moxuat = () => hoi({ tieuDe: "Xuất danh sách ô", nut: "Xuất", huy: "Đóng",
  than: `<p><label for="xt">Tầng</label><select id="xt" name="tang">${chon([[0, "Cả 4 tầng"], ...[1, 2, 3, 4].map((i) => [i, VN.TEN_TANG[i]])], xuat.tang)}</select></p>
<p><label for="xk">Gồm những ô nào</label><select id="xk" name="ca">${chon([["", "Chỉ ô có hồ sơ"], ["1", "Tất cả ô, kể cả ô trống"]], xuat.ca ? "1" : "")}</select></p>
<p><label for="xd">Lấy ra dạng nào</label><select id="xd" name="dang">${chon([["xlsx", "File Excel"], ["csv", "File CSV"], ["in", "Bản in, lưu PDF"]], "xlsx")}</select></p>`,
  lam(fd) {
    xuat.tang = +fd.get("tang"); xuat.ca = !!fd.get("ca");
    const dang = fd.get("dang");
    if (dang === "in") return void di("#in-danh-sach");
    const ds = hangXuat(xuat.tang, xuat.ca);
    if (!ds.length) return "Không có ô nào để xuất.";
    const hang = [COT, ...ds], ten = `danh-sach-o-${VN.homNay()}.${dang}`;
    TEP.taiVe(dang === "xlsx" ? TEP.xlsx(hang) : TEP.csv(hang), ten);
    bao(`Đã tải ${ds.length} ô: ${ten}`);
  } });
TRANG["in-danh-sach"] = () => {
  const ds = hangXuat(xuat.tang, xuat.ca);
  const cot = [0, 1, 3, 4, 11, 13, 15, 16, 17, 19];
  return `<div class="khong-in"><a class="ve" href="#thong-ke">← Thống kê</a><div class="dau-trang"><div><h1>Danh sách ô</h1><p>${xuat.tang ? VN.TEN_TANG[xuat.tang] : "Cả 4 tầng"} · ${ds.length} ô · ngày ${vn(VN.homNay())}</p></div><button class="nut" data-viec="in">In hoặc lưu PDF</button></div>${ds.length > 500 ? `<p class="ghi">Màn hình chỉ hiện 500 dòng đầu. Muốn đủ thì tải file Excel.</p>` : ""}</div>
<div class="chi-in"><h2>${esc(VN.db.chua.ten)} – Danh sách ô ngày ${vn(VN.homNay())}</h2></div>
<div class="the">${ds.length ? `<div class="cuon"><table><thead><tr>${cot.map((i) => `<th>${COT[i]}</th>`).join("")}</tr></thead><tbody>${ds.slice(0, 500).map((h) => `<tr>${cot.map((i) => `<td>${esc(h[i])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : trongRong("Danh sách trống", "Chưa có hồ sơ nào.")}</div>`;
};

/* ---------- Tài khoản ---------- */
TRANG["tai-khoan"] = () => `<div class="dau-trang"><div><h1>Tài khoản</h1><p>Chỉ chùa tạo tài khoản. Người ngoài không tự đăng ký được.</p></div><button class="nut" data-viec="themtk">+ Thêm tài khoản</button></div>
<div class="the"><div class="cuon"><table class="xep"><thead><tr><th>Họ tên</th><th>Đăng nhập bằng</th><th>Quyền</th><th>Trạng thái</th><th></th></tr></thead><tbody>${VN.db.tk.map((u) => `<tr><td><b>${esc(u.ten)}</b>${u.id === VN.toi().id ? ` <span class="ghi">(bạn)</span>` : ""}</td><td>${esc(u.dn)}<br><span class="ghi">${esc(u.sdt)}</span></td><td>${TEN_QUYEN[u.quyen]}</td><td>${u.khoa ? `<span class="chip qua">Đã khóa</span>` : `<span class="chip ok">Đang dùng</span>`}</td><td class="phai">${u.id === VN.toi().id ? `<a class="nut phu nho" href="#toi">Đổi mật khẩu</a>` : `<span class="hang" style="justify-content:flex-end"><button class="nut phu nho" data-viec="caplai" data-v="${u.id}">Cấp lại mật khẩu</button><button class="nut ${u.khoa ? "phu" : "nguy"} nho" data-viec="khoatk" data-v="${u.id}">${u.khoa ? "Mở khóa" : "Khóa"}</button></span>`}</td></tr>`).join("")}</tbody></table></div></div>`;
const chiQT = () => laQT() || (bao("Chỉ quản trị làm được việc này.", true), false);
VIEC.themtk = () => chiQT() && hoi({ tieuDe: "Thêm tài khoản", nut: "Tạo tài khoản",
  than: `<p><label for="t1">Họ tên</label><input id="t1" name="ten" autocomplete="off"></p><p><label for="t2">Tên đăng nhập</label><input id="t2" name="dn" autocomplete="off" placeholder="viết liền, không dấu"></p><p><label for="t3">Số điện thoại</label><input id="t3" name="sdt" type="tel" autocomplete="off"></p><p><label for="t4">Mật khẩu tạm</label><input id="t4" name="mk" autocomplete="off" placeholder="ít nhất 6 ký tự"></p><p><label for="t5">Quyền</label><select id="t5" name="quyen">${chon([["nv", "Nhân viên"], ["qt", "Quản trị"]], "nv")}</select></p>`,
  lam(fd) {
    const ten = fd.get("ten").trim(), dn = fd.get("dn").trim().toLowerCase(), sdt = fd.get("sdt").replace(/[\s.]/g, ""), mk = fd.get("mk");
    if (!ten) return "Xin ghi họ tên.";
    if (!/^[a-z0-9._]{3,30}$/.test(dn)) return "Tên đăng nhập từ 3 ký tự, chữ không dấu hoặc số, viết liền.";
    if (sdt && !/^0\d{9}$/.test(sdt)) return "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0.";
    if (mk.length < 6) return "Mật khẩu cần ít nhất 6 ký tự.";
    if (VN.db.tk.some((u) => u.dn.toLowerCase() === dn)) return "Tên đăng nhập này đã có người dùng.";
    if (sdt && VN.db.tk.some((u) => u.sdt === sdt)) return "Số điện thoại này đã có tài khoản.";
    VN.doi((db) => db.tk.push({ id: Math.max(...db.tk.map((u) => u.id)) + 1, ten, dn, sdt, mk, quyen: fd.get("quyen"), khoa: false, v: 1 }));
    ve(); bao("Đã tạo tài khoản " + dn);
  } });
VIEC.caplai = (el) => {
  if (!chiQT()) return;
  const u = VN.db.tk.find((x) => x.id === +el.dataset.v), moi = String(100000 + Math.floor(Math.random() * 900000));
  hoi({ tieuDe: `Cấp lại mật khẩu cho ${esc(u.ten)}?`, nut: "Cấp mật khẩu mới",
    than: `<p>Mật khẩu mới: <b style="font-size:1.6rem;letter-spacing:.15em">${moi}</b></p><p class="ghi">Ghi lại số này để đưa cho người dùng. Họ sẽ bị đăng xuất và dùng mật khẩu mới.</p>`,
    lam() { VN.doi((db) => { const x = db.tk.find((y) => y.id === u.id); x.mk = moi; x.v++; }); ve(); bao("Đã cấp lại mật khẩu"); } });
};
VIEC.khoatk = (el) => {
  if (!chiQT()) return;
  const u = VN.db.tk.find((x) => x.id === +el.dataset.v);
  hoi({ tieuDe: `${u.khoa ? "Mở khóa" : "Khóa"} tài khoản ${esc(u.ten)}?`, nut: u.khoa ? "Mở khóa" : "Khóa tài khoản", nguy: !u.khoa,
    than: `<p>${u.khoa ? "Người này sẽ đăng nhập lại được." : "Người này bị đăng xuất và không đăng nhập được cho đến khi mở khóa."}</p>`,
    lam() { VN.doi((db) => { const x = db.tk.find((y) => y.id === u.id); x.khoa = !x.khoa; }); ve(); bao(u.khoa ? "Đã mở khóa" : "Đã khóa tài khoản"); } });
};
TRANG.toi = () => {
  const u = VN.toi();
  return `<div class="dau-trang"><div><h1>Tài khoản của tôi</h1><p>${esc(u.ten)} · ${TEN_QUYEN[u.quyen]} · đăng nhập: ${esc(u.dn)}</p></div><button class="nut nguy" data-viec="dangxuat">Đăng xuất</button></div>
<div class="the" style="max-width:520px"><h2>Đổi mật khẩu</h2><form data-gui="doimk" novalidate style="display:grid;gap:14px">
${[["cu", "Mật khẩu hiện tại", "current-password"], ["moi", "Mật khẩu mới (ít nhất 6 ký tự)", "new-password"], ["lai", "Gõ lại mật khẩu mới", "new-password"]].map(([k, n, a]) => `<p class="truong" style="margin:0"><label for="m_${k}">${n}</label><input id="m_${k}" name="${k}" type="password" autocomplete="${a}"></p>`).join("")}
<p class="sai-chu" id="loi" role="alert" hidden></p><button class="nut">Lưu mật khẩu mới</button></form></div>`;
};
GUI.doimk = (fd) => {
  const u = VN.toi(), moi = fd.get("moi");
  if (fd.get("cu") !== u.mk) return loiForm("Mật khẩu hiện tại chưa đúng.");
  if (moi.length < 6) return loiForm("Mật khẩu mới cần ít nhất 6 ký tự.");
  if (moi === u.mk) return loiForm("Mật khẩu mới phải khác mật khẩu cũ.");
  if (moi !== fd.get("lai")) return loiForm("Hai lần gõ mật khẩu mới chưa giống nhau.");
  VN.doi((db) => (db.tk.find((x) => x.id === u.id).mk = moi));
  ve(); bao("Đã đổi mật khẩu");
};

/* ---------- Nhập dữ liệu cũ ---------- */
let banNhap = null;   // { ten, dong: [{so, ma, r, loi:[]}] }

const ngayIso = (s) => {
  s = String(s).trim();
  if (!s) return "";
  if (/^\d{5}$/.test(s)) return VN.isoNgay(new Date(1899, 11, 30 + Number(s)));   // số ngày của Excel
  let m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/), y, t, d;
  if (m) [, d, t, y] = m; else if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) [, y, t, d] = m; else return null;
  const x = new Date(+y, t - 1, +d);
  return x.getMonth() === t - 1 ? VN.isoNgay(x) : null;
};

function doiHang(hang) {
  const khoa = (s) => VN.boDau(s).replace(/[^a-z0-9]/g, "");
  const vt = hang.findIndex((h) => h.some((c) => khoa(c) === "mao"));
  if (vt < 0) throw new Error("Không thấy cột “Mã ô”. Hãy tải file mẫu và chép dữ liệu vào đúng cột.");
  const chiSo = Object.fromEntries(COT.map((c) => [c, hang[vt].findIndex((x) => khoa(x) === khoa(c))]));
  const daCo = new Set(), dong = [];
  for (let i = vt + 1; i < hang.length; i++) {
    const h = hang[i];
    if (!h.some((c) => String(c).trim())) continue;
    const lay = (c) => String(chiSo[c] < 0 ? "" : h[chiSo[c]] ?? "").trim().replace(/^'/, "");
    const r = VN.hoSoTrong(), loi = [], m = VN.tachMa(lay("Mã ô"));
    r.ten = lay("Họ tên hương linh"); r.pd = lay("Pháp danh"); r.sinh = lay("Năm sinh"); r.ngay = lay("Ngày mất"); r.thang = lay("Tháng mất");
    r.nhuan = !!lay("Tháng nhuận"); r.nam = lay("Năm mất"); r.tho = lay("Hưởng thọ"); r.than = lay("Thân nhân"); r.dc = lay("Địa chỉ");
    r.dt = lay("Điện thoại"); if (/^[1-9]\d{8}$/.test(r.dt)) r.dt = "0" + r.dt;
    r.email = lay("Email"); r.bl = lay("Số biên lai");
    r.dat = VN.boDau(lay("Trạng thái")).startsWith("dat");
    const nhapThap = ngayIso(lay("Ngày nhập tháp")), bd = ngayIso(lay("Ngày bắt đầu"));
    r.nhap = nhapThap || ""; r.bd = bd || "";
    const goi = lay("Gói");
    if (goi) {
      r.goi = Object.keys(GOI).find((k) => GOI[k].nam === parseInt(goi, 10)) || "";
      if (!r.goi) loi.push(`Không có gói “${goi}” (chỉ có 5, 10, 30 năm)`);
    }
    if (!lay("Mã ô")) loi.push("Thiếu mã ô");
    else if (!m) loi.push(`Mã ô “${lay("Mã ô")}” không có trong tháp`);
    else if (VN.db.o[m.ma]) loi.push(`Ô ${m.ma} đã có người`);
    else if (daCo.has(m.ma)) loi.push(`Ô ${m.ma} bị ghi hai lần trong file`);
    if (nhapThap === null) loi.push("Ngày nhập tháp sai (ghi dạng ngày/tháng/năm)");
    if (bd === null) loi.push("Ngày bắt đầu sai");
    const l = kiemTra(r);
    if (nhapThap === null) delete l.nhap;
    loi.push(...Object.values(l));
    if (r.ngay && !(+r.ngay >= 1 && +r.ngay <= 30)) loi.push("Ngày mất âm lịch từ 1 đến 30");
    if (r.thang && !(+r.thang >= 1 && +r.thang <= 12)) loi.push("Tháng mất từ 1 đến 12");
    if (r.goi) { r.bd = r.bd || r.nhap || VN.homNay(); r.het = VN.congNam(r.bd, GOI[r.goi].nam); }
    else r.bd = "";
    if (m && !loi.length) daCo.add(m.ma);
    dong.push({ so: i + 1, ma: m?.ma || lay("Mã ô"), r, loi });
  }
  if (!dong.length) throw new Error("File không có dòng dữ liệu nào.");
  return dong;
}

TRANG.nhap = () => {
  const d = banNhap?.dong || [], dung = d.filter((x) => !x.loi.length);
  return `<div class="dau-trang"><div><h1>Nhập dữ liệu cũ</h1><p>Đưa danh sách từ phần mềm cũ hoặc Excel vào tháp. Dòng nào sai sẽ được chỉ rõ.</p></div></div>
<div class="the khung-lam"><div class="muc"><h2>1. Lấy file mẫu</h2><p class="ghi">Chép dữ liệu cũ vào đúng các cột của file này.</p><button class="nut phu nho" data-viec="filemau">Tải file mẫu (Excel)</button></div>
<div class="muc"><h2>2. Chọn file đã điền</h2><p class="truong"><label for="fn">File Excel (.xlsx) hoặc CSV</label><input id="fn" type="file" accept=".xlsx,.csv" data-viec="chonfile"></p></div>
${banNhap ? `<div class="muc"><div class="the-dau"><h2>3. Kiểm tra: ${esc(banNhap.ten)}</h2><div class="hang"><span class="chip ok">✓ ${dung.length} dòng đúng</span><span class="chip ${d.length - dung.length ? "qua" : ""}">✕ ${d.length - dung.length} dòng lỗi</span></div></div>
<div class="cuon"><table class="xep"><thead><tr><th>Dòng</th><th>Ô</th><th>Người</th><th>Kết quả</th></tr></thead><tbody>${d.map((x) => `<tr><td>Dòng ${x.so}</td><td><b>${esc(x.ma) || "–"}</b></td><td>${esc(x.r.ten) || `<span class="ghi">(${x.r.dat ? "đặt trước" : "chưa ghi tên"})</span>`}<br><span class="ghi">${esc(x.r.than)}</span></td><td>${x.loi.length ? x.loi.map((s) => `<span class="sai-chu" style="margin:0">✕ ${esc(s)}</span>`).join("") : `<span class="chip ok">✓ Sẽ nhập</span>`}</td></tr>`).join("")}</tbody></table></div>
<div class="hang" style="margin-top:16px"><button class="nut" data-viec="nhapfile" ${dung.length ? "" : "disabled"}>Nhập ${dung.length} dòng đúng</button><button class="nut phu" data-viec="bofile">Bỏ file này</button></div></div>` : ""}</div>`;
};
VIEC.filemau = () => {
  const mau = ["I.A07", "Đã sử dụng", "", "Nguyễn Văn Mẫu", "Minh Đức", "1940", "15", "7", "", "2020", "81", "Nguyễn Thị Ví Dụ", "1 Đường Hoa Mẫu, TP. Hồ Chí Minh", "0900 200 001", "", "20/08/2020", "0001234", "10 năm", "20/08/2020", ""];
  TEP.taiVe(TEP.xlsx([COT, mau], "Nhập dữ liệu"), "mau-nhap-du-lieu.xlsx");
  bao("Đã tải file mẫu");
};
VIEC.chonfile = async (el) => {
  const f = el.files[0];
  if (!f) return;
  try { banNhap = { ten: f.name, dong: doiHang(await TEP.docFile(f)) }; ve(); }
  catch (er) { banNhap = null; ve(); bao(er.message, true); }
};
VIEC.bofile = () => { banNhap = null; ve(); };
VIEC.nhapfile = () => {
  if (!chiQT()) return;
  const dung = banNhap.dong.filter((x) => !x.loi.length);
  hoi({ tieuDe: `Nhập ${dung.length} hồ sơ vào tháp?`, nut: "Nhập", than: `<p>Các dòng lỗi được bỏ qua.</p>`,
    lam() {
      let xong = 0;
      VN.doi((db) => {
        for (const x of dung) {
          if (db.o[x.ma]) continue;
          db.o[x.ma] = { ...x.r, id: db.idTiep++, sua: 1 };
          ghiLS(db, x.ma, `Nhập từ file ${banNhap.ten}`);
          xong++;
        }
      });
      banNhap = null; ve(); bao(`Đã nhập ${xong} hồ sơ`);
    } });
};
