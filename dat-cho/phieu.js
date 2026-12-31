"use strict";
/* Phiếu thu: lập, gia hạn, tải ảnh, xem, in, hủy; danh sách hết hạn */
let timPhieu = "";

function bangPhieu(ds) {
  return `<div class="cuon"><table class="xep"><thead><tr><th>Số biên lai</th><th>Nội dung</th><th>Số tiền</th><th>Tình trạng</th><th></th></tr></thead><tbody>${ds.map((p) => `<tr><td><b>${esc(p.so)}</b><br><span class="ghi">${vn(p.ngay)}</span></td><td>${esc(p.nhan)} · ô ${p.ma}<br><span class="ghi">${p.loai}${p.goi ? ", gói " + GOI[p.goi].ten : ""}${p.anh ? " · ảnh phiếu tải lên" : ""}</span></td><td>${p.tien ? tien(p.tien) : "–"}</td><td>${p.huy ? `<span class="chip qua">✕ Đã hủy</span><br><span class="ghi">${esc(p.huy.lyDo)}</span>` : `<span class="chip ok">✓ Hiệu lực</span>`}</td><td class="phai"><a class="nut phu nho" href="#phieu/${encodeURIComponent(p.so)}">Xem, in</a></td></tr>`).join("")}</tbody></table></div>`;
}
function dsPhieu() {
  const k = VN.boDau(timPhieu);
  const ds = VN.db.phieu.filter((p) => !k || VN.boDau([p.so, p.nhan, p.hl, p.ma].join("|")).includes(k)).slice().reverse();
  if (!VN.db.phieu.length) return trongRong("Chưa có phiếu thu nào", "Mở một ô rồi bấm Tạo phiếu thu.", `<a class="nut" href="#so-do">Đến sơ đồ tháp</a>`);
  return ds.length ? bangPhieu(ds.slice(0, 100)) : trongRong("Không tìm thấy phiếu", "Thử gõ số biên lai hoặc tên người nộp.");
}
TRANG.phieu = (dd) => dd.p[0] ? xemPhieu(dd.p[0]) : `<div class="dau-trang"><div><h1>Phiếu thu</h1><p>Muốn lập phiếu mới: mở ô cần thu rồi bấm “Tạo phiếu thu”.</p></div></div>
<div class="the khung-lam"><p class="truong" style="margin-bottom:14px"><label for="qp">Tìm theo số biên lai, tên hoặc mã ô</label><input id="qp" value="${esc(timPhieu)}" autocomplete="off"></p><div id="kqp">${dsPhieu()}</div></div>`;
document.addEventListener("input", (e) => { if (e.target.id === "qp") { timPhieu = e.target.value; $("#kqp").innerHTML = dsPhieu(); } });

function xemPhieu(so) {
  const p = VN.db.phieu.find((x) => x.so === so);
  if (!p) return `<div class="the">${trongRong("Không có phiếu này", "Kiểm tra lại số biên lai.", `<a class="nut" href="#phieu">Danh sách phiếu</a>`)}</div>`;
  const noi = oCua(p.hs), c = VN.db.chua, [y, m, d] = p.ngay.split("-");
  const dong = (a, b) => `<div class="dong"><span>${a}</span>${b ? `<span>${b}</span>` : ""}</div>`;
  const than = p.anh
    ? `<div class="phieu ${p.huy ? "huy" : ""}"><p>Phiếu số <b class="so-bl">${esc(p.so)}</b> · ảnh phiếu giấy đã tải lên</p><img class="ban" src="${p.anh}" alt="Ảnh phiếu thu số ${esc(p.so)}"></div>`
    : `<div class="phieu ${p.huy ? "huy" : ""}"><div class="phieu-dau"><div>GIÁO HỘI PHẬT GIÁO VIỆT NAM<br><b>${esc(c.tenPhu.toUpperCase())}</b><br>${esc(c.dc)}<br>ĐT: ${esc(c.dt)}<br>Website: ${esc(c.web)}</div><div>Số: <span class="so-bl">${esc(p.so)}</span><h2>BIÊN NHẬN</h2>Văn Phòng ${esc(c.tenPhu)}</div></div>
${dong(`Nhận của: <b>${esc(p.nhan)}</b>`)}${dong(`Địa chỉ: ${esc(p.dc)}`)}${dong(`Điện thoại: ${esc(p.dt)}`, `Email: ${esc(p.email)}`)}
${dong(`Số tiền: <b>${tien(p.tien)}</b>`, `(viết bằng chữ: ${VN.tienChu(p.tien)})`)}
${dong(`Về việc ${p.loai === "Gia hạn" ? "gia hạn gửi" : "đặt"} hũ cốt hương linh: <b>${esc(p.hl) || "(đặt trước)"}</b>`, `(mất ngày: ${esc(p.mat)})`)}
${dong(`Tại tháp Xá lợi cộng đồng II chùa Vĩnh Nghiêm, vị trí hũ cốt: <b>${p.ma}</b>`)}${dong(`Ngày nhập hũ cốt: ${vn(p.nhap)}`, p.goi ? `Gói thời hạn: ${GOI[p.goi].ten}` : "")}
<p style="text-align:right;margin-top:14px">TP. Hồ Chí Minh, ngày ${d} tháng ${m} năm ${y}</p><div class="ky"><b>Thủ quỹ</b><b>Người đăng ký</b><b>Người nhận</b></div></div>`;
  return `<div class="khong-in"><button class="ve" data-viec="quaylai">← Quay lại</button>
<div class="dau-trang"><div><h1>Phiếu số ${esc(p.so)}</h1><p>${p.loai} · ô ${p.ma}${noi && noi !== p.ma ? ` (nay ở ô ${noi})` : ""}</p></div>
<div class="hang">${noi ? `<a class="nut phu" href="#o/${noi}">Mở ô ${noi}</a>` : ""}<button class="nut" data-viec="in">In hoặc lưu PDF</button>${!p.huy && laQT() ? `<button class="nut nguy" data-viec="huyphieu" data-v="${esc(p.so)}">Hủy phiếu</button>` : ""}</div></div>
${p.huy ? `<div class="canh-bao do"><span><b>Phiếu đã hủy</b> lúc ${esc(p.huy.luc)} bởi ${esc(p.huy.ai)}. Lý do: ${esc(p.huy.lyDo)}</span></div>` : !laQT() ? `<p class="ghi">Chỉ quản trị được hủy phiếu.</p>` : ""}</div>${than}`;
}
VIEC.in = () => print();
VIEC.quaylai = () => (history.length > 1 ? history.back() : di("#phieu"));

/* Lập phiếu: "Lập mới" hoặc "Gia hạn". anh/so dùng cho phiếu giấy tải lên. */
function taoPhieu(ma, loai, goi, { anh = "", so = "", ngay = "" } = {}) {
  return VN.doi((db) => {
    const r = db.o[ma];
    if (!r) throw new Error("Ô này không còn hồ sơ.");
    if (so && db.phieu.some((p) => p.so === so)) throw new Error(`Số biên lai ${so} đã có rồi.`);
    if (!so) { do so = String(db.soTiep++).padStart(7, "0"); while (db.phieu.some((p) => p.so === so)); }
    const truoc = { goi: r.goi, bd: r.bd, het: r.het, bl: r.bl }, nay = VN.homNay();
    if (goi) {
      if (loai === "Gia hạn") { const goc = r.het > nay ? r.het : nay; r.bd = r.bd || nay; r.het = VN.congNam(goc, GOI[goi].nam); }
      else { r.bd = r.bd || r.nhap || nay; r.het = VN.congNam(r.bd, GOI[goi].nam); }
      r.goi = goi;
      r.bl = so;
    } else if (!r.bl) r.bl = so;
    r.sua++;
    db.phieu.push({ so, hs: r.id, ma, loai, goi, tien: goi ? GOI[goi].tien : 0, ngay: ngay || nay, nhan: r.than, dc: r.dc, dt: r.dt, email: r.email, hl: r.ten, mat: VN.ngayMat(r), nhap: r.dat ? "" : r.nhap, anh, huy: null, truoc });
    ghiLS(db, ma, `${loai}: phiếu thu ${so}${goi ? `, gói ${GOI[goi].ten}, hết hạn ${vn(r.het)}` : ""}`);
    return so;
  });
}
const theGoi = (v) => `<p><label for="hgoi">Chọn gói</label><select id="hgoi" name="goi" data-goihoi>${chon([["", "— Chọn gói —"], ...Object.entries(GOI).map(([k, g]) => [k, g.ten + " – " + tien(g.tien)])], v)}</select></p>`;
document.addEventListener("change", (e) => {
  if (!e.target.matches("[data-goihoi]")) return;
  const r = VN.db.o[e.target.dataset.ma || nhap?.ma], g = GOI[e.target.value], o = $("#hanmoi");
  if (o && r) o.textContent = g ? vn(VN.congNam(r.het > VN.homNay() ? r.het : VN.homNay(), g.nam)) : "–";
});
/* Lập xong thì ở lại chỗ đang làm; muốn in mới sang tờ phiếu */
const sauPhieu = (so) => { vuaLap = so; nhap = null; ve(); bao("Đã lập phiếu số " + so); };

VIEC.lapphieu = (_a, _b, maCho) => {
  if (!maCho && !sachTruocViec()) return;
  const ma = maCho || nhap.ma, r = VN.db.o[ma];
  hoi({ tieuDe: `Lập phiếu thu ô ${ma}`, nut: "Lập phiếu", huy: "Để sau",
    than: `<p>Người nộp: <b>${esc(r.than)}</b> · ${esc(r.dt)}</p>${theGoi(r.goi)}<p class="ghi">Số tiền lấy theo gói, không sửa được. Số biên lai tự cấp.</p>`,
    lam(fd) { if (!fd.get("goi")) return "Xin chọn gói."; sauPhieu(taoPhieu(ma, "Lập mới", fd.get("goi"))); } });
};
VIEC.giahan = (_a) => {
  if (!sachTruocViec()) return;
  const ma = _a?.dataset?.v || nhap.ma, r = VN.db.o[ma];
  hoi({ tieuDe: `Gia hạn gói ô ${ma}`, nut: "Gia hạn và lập phiếu",
    than: `<p>Hạn hiện tại: <b>${vn(r.het)}</b>${r.het < VN.homNay() ? " (đã quá hạn, gói mới tính từ hôm nay)" : ""}.</p>${theGoi("").replace("data-goihoi", `data-goihoi data-ma="${ma}"`)}<p>Hạn mới: <b id="hanmoi">–</b></p>`,
    lam(fd) { if (!fd.get("goi")) return "Xin chọn gói."; sauPhieu(taoPhieu(ma, "Gia hạn", fd.get("goi"))); } });
};
VIEC.taiphieu = () => {
  if (!sachTruocViec()) return;
  const ma = nhap.ma, r = VN.db.o[ma], co = phieuHieuLuc(r.id).length > 0;
  const chu = co ? "Phiếu gia hạn" : "Phiếu đặt chỗ";
  hoi({ tieuDe: `Tải ảnh phiếu thu cho ô ${ma}`, nut: "Lưu phiếu",
    than: `<p><label for="ta">Ảnh chụp phiếu giấy</label><input id="ta" type="file" name="anh" accept="image/*"></p>
<p><label for="ts">Số biên lai ghi trên phiếu</label><input id="ts" name="so" inputmode="numeric" autocomplete="off"></p>
<p><label for="tn">Ngày ghi trên phiếu</label><input id="tn" type="date" name="ngay" value="${VN.homNay()}"></p>
<p><label for="tg">Phiếu này dùng cho</label><select id="tg" name="goi">${chon([["", "Chỉ lưu ảnh, không tính gói"], ...Object.entries(GOI).map(([k, g]) => [k, `${chu} gói ${g.ten} – ${tien(g.tien)}`])], "")}</select></p>`,
    async lam(fd) {
      const f = fd.get("anh"), so = fd.get("so").trim(), ngay = fd.get("ngay"), goi = fd.get("goi");
      if (!f || !f.size) return "Xin chọn ảnh phiếu.";
      if (!/^[0-9A-Za-z\/.\-]{1,20}$/.test(so)) return "Xin ghi số biên lai (chữ số, không có khoảng trắng).";
      if (!ngay || ngay > VN.homNay()) return "Ngày trên phiếu không được để trống hoặc sau hôm nay.";
      const anh = await TEP.thuAnh(f, 1200);
      sauPhieu(taoPhieu(ma, goi ? (co ? "Gia hạn" : "Lập mới") : "Lưu ảnh", goi, { anh, so, ngay }));
    } });
};
VIEC.huyphieu = (el) => {
  if (!laQT()) return bao("Chỉ quản trị được hủy phiếu.", true);
  const p = VN.db.phieu.find((x) => x.so === el.dataset.v);
  hoi({ tieuDe: `Hủy phiếu số ${p.so}?`, nut: "Hủy phiếu", nguy: true,
    than: `<p>Phiếu vẫn được giữ, đóng dấu “ĐÃ HỦY”. Gói thời hạn của ô trở lại như trước khi lập phiếu này.</p><p><label for="ly">Lý do hủy</label><input id="ly" name="lyDo" placeholder="Ví dụ: chọn nhầm gói"></p>`,
    lam(fd) {
      const lyDo = fd.get("lyDo").trim();
      if (!lyDo) return "Xin ghi lý do hủy.";
      const moiHon = p.goi && VN.db.phieu.slice(VN.db.phieu.findIndex((x) => x.so === p.so) + 1).find((x) => x.hs === p.hs && !x.huy && x.goi);
      if (moiHon) return `Ô này còn phiếu mới hơn (số ${moiHon.so}). Hãy hủy phiếu đó trước.`;
      VN.doi((db) => {
        const q = db.phieu.find((x) => x.so === p.so), ma = Object.keys(db.o).find((m) => db.o[m].id === q.hs);
        q.huy = { lyDo, luc: VN.gioPhut(), ai: VN.toi().ten };
        if (ma) {
          const r = db.o[ma];
          if (q.goi) Object.assign(r, q.truoc);
          else if (r.bl === q.so) r.bl = q.truoc.bl;
          r.sua++;
          ghiLS(db, ma, `Hủy phiếu thu ${q.so}: ${lyDo}`);
        }
      });
      ve();
      bao("Đã hủy phiếu số " + p.so);
    } });
};

/* ---------- Sắp hết hạn, quá hạn ---------- */
let locHan = "";
TRANG["het-han"] = () => {
  const tat = Object.entries(VN.db.o).filter(([, r]) => hanCua(r)).sort((a, b) => a[1].het.localeCompare(b[1].het));
  const ds = tat.filter(([, r]) => !locHan || hanCua(r) === locHan);
  const dem = (h) => tat.filter(([, r]) => hanCua(r) === h).length;
  return `<div class="dau-trang"><div><h1>Sắp hết hạn, quá hạn</h1><p>Ô đã quá hạn và ô hết hạn trong 6 tháng tới. Gọi gia đình rồi gia hạn ngay tại đây.</p></div></div>
<div class="the khung-lam"><div class="thanh-loc"><div class="nhom-loc" role="group">${[["", "Tất cả", tat.length], ["qua", "Quá hạn", dem("qua")], ["sap", "Sắp hết hạn", dem("sap")]].map(([v, n, so]) => `<button class="loc-nut" data-viec="lochan" data-v="${v}" aria-pressed="${locHan === v}">${v ? `<i class="dau ${v}"></i>` : ""}${n}<b>${so}</b></button>`).join("")}</div></div>
${ds.length ? `<div class="ds-o">${ds.map(([ma, r]) => `<div class="hang-o han"><a class="ma" href="#o/${ma}">${ma}</a><a class="gi" href="#o/${ma}"><b>${esc(r.ten) || "Chưa ghi tên (đặt trước)"}</b><small>Thân nhân ${esc(r.than)} · gói ${GOI[r.goi]?.ten || ""} đến <b>${vn(r.het)}</b></small></a><span class="nhan-o">${chipHan(r)}</span><span class="hang"><a class="nut phu nho" href="tel:${esc(r.dt.replace(/\s/g, ""))}">Gọi ${esc(r.dt)}</a><button class="nut nho" data-viec="giahan" data-v="${ma}">Gia hạn</button></span></div>`).join("")}</div>` : trongRong("Không có ô nào", "Chưa có ô nào đến hạn trong mục này.")}</div>`;
};
VIEC.lochan = (el) => { locHan = el.dataset.v; ve(); };
