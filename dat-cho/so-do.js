"use strict";
/* Sơ đồ tầng, lưới ô của dãy, tìm kiếm */
const loc = { day: "", huong: "", tt: "" };
let locO = "";
let chuyen = null;   // mã ô đang được đổi chỗ (chọn ô đến ngay trên sơ đồ)

const demDay = (t, d) => {
  const tong = VN.soODay(t, d), c = { tong, trong: tong, dat: 0, dung: 0 };
  for (const [ma, r] of Object.entries(VN.db.o)) {
    const m = VN.tachMa(ma);
    if (m && m.t === t && m.d === d) { c[ttCua(r)]++; c.trong--; }
  }
  return c;
};
const demTatCa = () => {
  const c = { tong: 0, trong: 0, dat: 0, dung: 0 };
  for (const t of [1, 2, 3, 4]) for (const d of VN.cacDay(t)) c.tong += VN.soODay(t, d);
  for (const r of Object.values(VN.db.o)) c[ttCua(r)]++;
  c.trong = c.tong - c.dat - c.dung;
  return c;
};
const soVN = (n) => n.toLocaleString("vi-VN");
const duongDay = (t, d, k = 0) => `#day/${t}/${d}${VN.khoiCua(t, d).length > 1 ? "/" + (k + 1) : ""}`;

/* Một nút lọc kiêm chú thích màu */
const nutLoc = (viec, v, dang, tt, ten, so) => `<button class="loc-nut" data-viec="${viec}" data-v="${v}" aria-pressed="${dang === v}">${tt ? `<i class="dau ${tt}"></i>` : ""}${ten}<b>${soVN(so)}</b></button>`;

function bangChuyen() {
  if (!chuyen) return "";
  const r = VN.db.o[chuyen];
  if (!r) { chuyen = null; return ""; }
  return `<div class="dang-chuyen" role="status"><span><b>Đang đổi chỗ ô ${chuyen}</b> (${esc(r.ten || r.than)}). Chọn dãy rồi bấm vào một <b>ô trống</b>.</span><button class="nut phu nho" data-viec="thoichuyen">Thôi, không đổi</button></div>`;
}
VIEC.thoichuyen = () => { const ma = chuyen; chuyen = null; di("#o/" + ma); };
addEventListener("hashchange", () => { if (!["so-do", "day"].includes(duong().ten)) chuyen = null; });

TRANG["so-do"] = (dd) => {
  const t = [1, 2, 3, 4].includes(+dd.p[0]) ? +dd.p[0] : 1, ks = VN.SO_DO[t], days = VN.cacDay(t);
  if (loc.day && !days.includes(loc.day)) loc.day = "";
  const dem = Object.fromEntries(days.map((d) => [d, demDay(t, d)]));
  const khop = (k) => (!loc.day || k[0] === loc.day) && (!loc.huong || VN.huongKhoi(t, k) === loc.huong) && (!loc.tt || dem[k[0]][loc.tt] > 0);
  const dangLoc = loc.day || loc.huong || loc.tt;
  const x0 = Math.min(...ks.map((k) => k[1])) - 12, y0 = Math.min(...ks.map((k) => k[2])) - 12;
  const x1 = Math.max(...ks.map((k) => k[1] + k[3])) + 12, y1 = Math.max(...ks.map((k) => k[2] + k[4])) + 12;
  const tang = Object.values(dem).reduce((a, c) => ({ tong: a.tong + c.tong, trong: a.trong + c.trong, dat: a.dat + c.dat, dung: a.dung + c.dung }), { tong: 0, trong: 0, dat: 0, dung: 0 });
  const han = Object.values(VN.db.o).filter(hanCua).length;
  const daysKhop = days.filter((d) => ks.some((k) => k[0] === d && khop(k)));
  /* Vạch đầy dần trên mỗi khối: phần đã có người */
  const vach = (k) => {
    const c = dem[k[0]], p = (c.dat + c.dung) / c.tong;
    if (!p) return "";
    const [, x, y, w, h] = k;
    return h > w ? `<rect class="day-do" x="${x + w - 6}" y="${y + 3 + (h - 6) * (1 - p)}" width="3.5" height="${(h - 6) * p}" rx="1.5"/>` : `<rect class="day-do" x="${x + 4}" y="${y + h - 6}" width="${Math.max(6, (w - 8) * p)}" height="3.5" rx="1.5"/>`;
  };
  return `<div class="dau-trang"><div><h1>Sơ đồ tháp</h1><p>Chọn tầng, bấm vào dãy, rồi bấm vào ô.</p></div>
<nav class="tang" aria-label="Chọn tầng">${[1, 2, 3, 4].map((i) => `<a href="#so-do/${i}" ${i === t ? 'aria-current="true"' : ""}>${VN.TEN_TANG[i]}</a>`).join("")}</nav></div>
${bangChuyen()}
<div class="the khung-lam">
<div class="thanh-loc">
<div class="nhom-loc" role="group" aria-label="Lọc theo trạng thái">${nutLoc("loctt", "trong", loc.tt, "trong", "Còn trống", tang.trong)}${nutLoc("loctt", "dat", loc.tt, "dat", "Đặt trước", tang.dat)}${nutLoc("loctt", "dung", loc.tt, "dung", "Đã sử dụng", tang.dung)}<a class="loc-nut" href="#het-han"><i class="dau qua"></i>Đến hạn<b>${han}</b></a></div>
<div class="nhom-loc"><select aria-label="Dãy" data-viec="loc" data-k="day">${chon([["", "Mọi dãy"], ...days.map((d) => [d, "Dãy " + d])], loc.day)}</select>
<select aria-label="Hướng" data-viec="loc" data-k="huong">${chon([["", "Mọi hướng"], ...["Đông", "Tây", "Nam", "Bắc"].map((h) => [h, "Hướng " + h])], loc.huong)}</select>
${dangLoc ? `<button class="nut-chu" data-viec="boloc">Bỏ lọc</button>` : ""}</div></div>
<div class="nen-sodo"><svg class="sodo" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" role="group" aria-label="Sơ đồ ${VN.TEN_TANG[t]}">${ks.map((k) => `<a class="khoi ${dangLoc ? (khop(k) ? "khop" : "mo-di") : ""}" href="${duongDay(t, k[0], VN.khoiCua(t, k[0]).indexOf(k))}" aria-label="Dãy ${k[0]}, hướng ${VN.huongKhoi(t, k)}, còn ${dem[k[0]].trong} ô trống"><title>Dãy ${k[0]} · hướng ${VN.huongKhoi(t, k)} · còn ${dem[k[0]].trong} ô trống</title><rect x="${k[1]}" y="${k[2]}" width="${k[3]}" height="${k[4]}" rx="7"/>${vach(k)}<text x="${k[1] + k[3] / 2}" y="${k[2] + k[4] / 2}">${k[0]}</text></a>`).join("")}</svg></div>
${daysKhop.length ? `<div class="ds-day">${daysKhop.map((d) => `<a href="${duongDay(t, d)}"><b>Dãy ${d}</b><span>còn ${dem[d].trong}/${dem[d].tong}</span><i><u style="width:${(100 * (dem[d].dat + dem[d].dung)) / dem[d].tong}%"></u></i></a>`).join("")}</div>` : trongRong("Không có dãy nào phù hợp", "Thử bỏ bớt điều kiện lọc.")}</div>`;
};
VIEC.loc = (el) => { loc[el.dataset.k] = el.value; ve(); };
VIEC.loctt = (el) => { loc.tt = loc.tt === el.dataset.v ? "" : el.dataset.v; ve(); };
VIEC.boloc = () => { loc.day = loc.huong = loc.tt = locO = ""; ve(); };

/* Lưới ô của một khối. Đang đổi chỗ thì bấm ô là chọn nơi đến. */
function luoiO(t, d, k, dangMo) {
  let n = VN.dauKhoi(t, d, k);
  return `<div class="tu">${VN.hangCua(t, d, k).map((so) => `<div class="o-luoi" style="grid-template-columns:repeat(${so},minmax(${so > 8 ? "62px" : "0"},1fr))">${Array.from({ length: so }, () => {
    n++;
    const ma = VN.maO(t, d, n), r = VN.db.o[ma], tt = ttCua(r), h = hanCua(r);
    const mo = chuyen ? tt !== "trong" : locO && (locO === "han" ? !h : locO !== tt);
    const ten = r ? (r.ten || r.than).split(" ").slice(-2).join(" ") : "";
    const hanChu = h === "qua" ? ", quá hạn" : h === "sap" ? ", sắp hết hạn" : "";
    return `<button class="o ${tt} ${mo ? "mo-di" : ""} ${ma === dangMo || ma === chuyen ? "dang-mo" : ""}" data-viec="${chuyen ? "chondich" : "moo"}" data-v="${ma}" aria-label="Ô ${ma}, ${TT[tt][1]}${hanChu}" title="${esc(ma + " · " + TT[tt][1] + (ten ? " · " + ten : "") + hanChu)}">${d}${VN.hai(n)}<span>${TT[tt][0]}<u> ${TT[tt][2]}</u></span>${ten ? `<em>${esc(ten)}</em>` : ""}${h ? `<i class="${h}">${h === "qua" ? "!" : "⏳"}</i>` : ""}</button>`;
  }).join("")}</div>`).join("")}</div>`;
}

/* Màn hình một dãy; dangMo = mã ô đang mở ở ngăn bên */
function manDay(t, d, k, dangMo) {
  const ks = VN.khoiCua(t, d), c = demDay(t, d), days = VN.cacDay(t), i = days.indexOf(d);
  const han = Object.entries(VN.db.o).filter(([ma, r]) => { const m = VN.tachMa(ma); return m && m.t === t && m.d === d && hanCua(r); }).length;
  const ben = (x, chu) => (x ? `<a class="nut phu nho" href="${duongDay(t, x)}">${chu(x)}</a>` : "");
  return `<a class="ve" href="#so-do/${t}">← Sơ đồ ${VN.TEN_TANG[t]}</a>
<div class="dau-trang"><div><h1>Dãy ${d}</h1><p>${VN.TEN_TANG[t]} · Hướng <b>${VN.huongKhoi(t, ks[k])}</b> · còn <b>${c.trong}</b> / ${c.tong} ô trống</p></div>
<div class="hang">${ben(days[i - 1], (x) => "‹ Dãy " + x)}${ben(days[i + 1], (x) => "Dãy " + x + " ›")}<button class="nut nho" data-viec="trongtiep" data-t="${t}" data-d="${d}">+ Ghi vào ô trống</button></div></div>
${bangChuyen()}
<div class="the khung-lam">
<div class="thanh-loc"><div class="nhom-loc" role="group" aria-label="Làm nổi theo trạng thái">${nutLoc("loco", "", locO, "", "Tất cả", c.tong)}${nutLoc("loco", "trong", locO, "trong", "Còn trống", c.trong)}${nutLoc("loco", "dat", locO, "dat", "Đặt trước", c.dat)}${nutLoc("loco", "dung", locO, "dung", "Đã sử dụng", c.dung)}${nutLoc("loco", "han", locO, "qua", "Đến hạn", han)}</div>
${laQT() ? `<button class="nut-chu" data-viec="khaikhoi" data-t="${t}" data-d="${d}" data-k="${k}">Khai hàng, ô, hướng</button>` : ""}</div>
${ks.length > 1 ? `<nav class="tang" aria-label="Chọn khối">${ks.map((x, j) => `<a href="#day/${t}/${d}/${j + 1}" ${j === k ? 'aria-current="true"' : ""}>${d}${VN.hai(VN.dauKhoi(t, d, j) + 1)}–${d}${VN.hai(VN.dauKhoi(t, d, j) + VN.soOKhoi(t, d, j))}</a>`).join("")}</nav>` : ""}
${luoiO(t, d, k, dangMo)}
<p class="ghi chu-duoi">Bấm vào một ô để xem hoặc ghi hồ sơ. Dấu <b>!</b> là quá hạn, <b>⏳</b> là sắp hết hạn.</p></div>`;
}
TRANG.day = (dd) => {
  const t = +dd.p[0], d = dd.p[1], ks = VN.SO_DO[t] && d ? VN.khoiCua(t, d) : [];
  if (!ks.length) return `<div class="the">${trongRong("Không có dãy này", "Hãy chọn lại trên sơ đồ.", `<a class="nut" href="#so-do">Về sơ đồ tháp</a>`)}</div>`;
  return manDay(t, d, Math.min(Math.max((+dd.p[2] || 1) - 1, 0), ks.length - 1));
};
VIEC.loco = (el) => { locO = el.dataset.v; ve(); };
VIEC.moo = (el) => di("#o/" + el.dataset.v);
VIEC.trongtiep = (el) => {
  const t = +el.dataset.t, d = el.dataset.d;
  for (let n = 1; n <= VN.soODay(t, d); n++) if (!VN.db.o[VN.maO(t, d, n)]) return chuyen ? VIEC.chondich({ dataset: { v: VN.maO(t, d, n) } }) : di("#o/" + VN.maO(t, d, n));
  bao("Dãy này không còn ô trống.", true);
};

/* ---------- Khai khối: số hàng, số ô từng hàng, hướng (chỉ quản trị) ---------- */
const docHang = (s) => {
  const a = String(s).split(/[,;\s]+/).filter(Boolean).map(Number);
  return a.length >= 1 && a.length <= 20 && a.every((x) => Number.isInteger(x) && x >= 1 && x <= 30) ? a : null;
};
const tomTatHang = (s) => { const a = docHang(s); return a ? `${a.length} hàng, ${a.reduce((x, y) => x + y, 0)} ô` : "Chưa đúng"; };
document.addEventListener("input", (e) => { if (e.target.id === "kh") $("#kh-dem").textContent = tomTatHang(e.target.value); });
VIEC.khaikhoi = (el) => {
  if (!laQT()) return bao("Chỉ quản trị được khai khối.", true);
  const t = +el.dataset.t, d = el.dataset.d, i = +el.dataset.k, ks = VN.khoiCua(t, d), hang = VN.hangCua(t, d, i).join(", ");
  hoi({ tieuDe: `Dãy ${d}${ks.length > 1 ? `, khối ${i + 1}` : ""}: hàng, ô, hướng`, nut: "Lưu",
    than: `<p><label for="kh">Số ô từng hàng, từ trên xuống (mỗi số là một hàng)</label><input id="kh" name="hang" value="${hang}" autocomplete="off"></p>
<p class="ghi">Đang khai: <b id="kh-dem">${tomTatHang(hang)}</b></p>
<p><label for="kg">Hướng của khối</label><select id="kg" name="huong">${chon(["Đông", "Tây", "Nam", "Bắc"].map((h) => [h, h]), VN.huongKhoi(t, ks[i]))}</select></p>`,
    lam(fd) {
      const a = docHang(fd.get("hang"));
      if (!a) return "Ghi các số cách nhau bằng dấu phẩy: tối đa 20 hàng, mỗi hàng 1 đến 30 ô.";
      VN.khaiKhoi(t, d, i, a, fd.get("huong"));
      ve(); bao("Đã lưu khối");
    } });
};

/* ---------- Tìm kiếm ---------- */
let timLoc = "";
function timO(q, tt) {
  const k = VN.boDau(q);
  const so = k.replace(/\D/g, ""), laSo = so.length >= 3 && !/[a-z]/.test(k);
  return Object.entries(VN.db.o)
    .filter(([ma, r]) => (!tt || ttCua(r) === tt) && (!k || VN.boDau([r.ten, r.pd, r.than, ma].join("|")).includes(k) || (laSo && r.dt.replace(/\D/g, "").includes(so))))
    .sort((a, b) => a[0].localeCompare(b[0], "vi", { numeric: true }));
}
/* Một dòng hồ sơ, bấm là mở ô ngay tại chỗ */
const dongO = (ma, r) => `<a class="hang-o" href="#o/${ma}"><b class="ma">${ma}</b><span class="gi"><b>${esc(r.ten) || "Chưa ghi tên (đặt trước)"}</b><small>${r.pd ? "PD " + esc(r.pd) + " · " : ""}Thân nhân ${esc(r.than)} · ${esc(r.dt)}</small></span><span class="nhan-o">${chip(ttCua(r))} ${chipHan(r)}</span></a>`;

function ketQua(q) {
  if (!VN.boDau(q) && !timLoc) return trongRong("Gõ để tìm", "Tên hương linh, pháp danh, tên thân nhân, số điện thoại hoặc mã ô. Không cần gõ dấu.");
  const ds = timO(q, timLoc), m = VN.tachMa(q);
  const moO = m && !VN.db.o[m.ma] ? `<p><a class="nut" href="#o/${m.ma}">Mở ô ${m.ma} (đang trống)</a></p>` : "";
  if (!ds.length) return moO || trongRong("Không tìm thấy", "Thử gõ ít chữ hơn, hoặc chỉ gõ tên.");
  return `${moO}<p class="ghi">Tìm thấy ${ds.length} ô.${ds.length > 100 ? " Đang hiện 100 ô đầu, hãy gõ rõ hơn." : ""}</p><div class="ds-o">${ds.slice(0, 100).map(([ma, r]) => dongO(ma, r)).join("")}</div>`;
}
TRANG.tim = () => {
  const q = new URLSearchParams(((duong().ten === "o" ? nenCu : location.hash).split("?")[1]) || "").get("q") || "";
  return `<div class="dau-trang"><h1>Tìm kiếm</h1></div><div class="the khung-lam">
<input id="q" class="o-tim" aria-label="Tên, số điện thoại hoặc mã ô" value="${esc(q)}" placeholder="Gõ tên, số điện thoại hoặc mã ô…" autocomplete="off">
<div class="thanh-loc"><div class="nhom-loc" role="group" aria-label="Trạng thái">${[["", "Tất cả"], ["dat", "Đặt trước"], ["dung", "Đã sử dụng"]].map(([v, n]) => `<button class="loc-nut" data-viec="timloc" data-v="${v}" aria-pressed="${timLoc === v}">${v ? `<i class="dau ${v}"></i>` : ""}${n}</button>`).join("")}</div></div>
<div id="kq">${ketQua(q)}</div></div>`;
};
VIEC.timloc = (el) => { timLoc = el.dataset.v; ve(); };
document.addEventListener("input", (e) => {
  if (e.target.id !== "q") return;
  const moi = "#tim?q=" + encodeURIComponent(e.target.value);
  nenCu = moi;
  if (duong().ten !== "o") history.replaceState(null, "", moi);
  $("#kq").innerHTML = ketQua(e.target.value);
});

/* Gợi ý ngay dưới ô tìm ở đầu trang */
UD.goiY = (q) => {
  if (VN.boDau(q).length < 2) return "";
  const m = VN.tachMa(q), ds = timO(q, "").slice(0, 6);
  const moO = m && !VN.db.o[m.ma] ? `<a class="hang-o" href="#o/${m.ma}"><b class="ma">${m.ma}</b><span class="gi"><b>Ô đang trống</b><small>Bấm để ghi hồ sơ</small></span></a>` : "";
  if (!ds.length) return moO || `<p class="ghi">Không tìm thấy. Thử gõ ít chữ hơn.</p>`;
  return moO + ds.map(([ma, r]) => dongO(ma, r)).join("") + `<a class="tat-ca" href="#tim?q=${encodeURIComponent(q)}">Xem tất cả kết quả</a>`;
};
