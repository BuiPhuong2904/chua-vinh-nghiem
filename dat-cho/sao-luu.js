"use strict";
/* Sao lưu, khôi phục (chỉ quản trị). Bản tự động mỗi ngày cất trong IndexedDB, giữ 7 bản.
   Bản sao lưu không chứa tài khoản, mật khẩu và file nghe. */
const banSaoLuu = () => {
  const { tk, khach, ...db } = VN.db;
  return JSON.stringify({ loai: "vnn-sao-luu", luc: VN.gioPhut(), db });
};
async function tuSaoLuu() {
  if (!VN.toi() || VN.loiMang()) return;
  const khoa = "sl_" + VN.homNay(), da = (await TEP.khoaTep()).filter((k) => /^sl_\d/.test(k)).sort();
  if (da.includes(khoa)) return;
  await TEP.cat(khoa, banSaoLuu());
  for (const cu of [...da, khoa].sort().slice(0, -7)) await TEP.bo(cu);
}
function docBan(chu) {
  let b;
  try { b = JSON.parse(chu); } catch (e) { b = null; }
  if (b?.loai !== "vnn-sao-luu" || !["chua", "o", "phieu", "ls", "go", "soTiep", "idTiep"].every((k) => k in (b.db || {}))) throw new Error("Đây không phải file sao lưu của chùa.");
  return b;
}
function hoiKhoiPhuc(chu) {
  const b = docBan(chu);
  hoi({ tieuDe: "Khôi phục dữ liệu?", nut: "Khôi phục", nguy: true,
    than: `<p>Bản sao lưu lúc <b>${esc(b.luc)}</b>: ${Object.keys(b.db.o).length} ô có hồ sơ, ${b.db.phieu.length} phiếu thu.</p><p>Dữ liệu hiện tại sẽ được thay bằng bản này. Tài khoản giữ nguyên. Chùa vẫn giữ một bản của dữ liệu hiện tại để quay lại.</p>`,
    async lam() {
      if (!laQT()) return "Chỉ quản trị được khôi phục.";
      await TEP.cat("sl_truoc", banSaoLuu());
      const { tk, khach, ...moi } = b.db;
      VN.doi((db) => { for (const k in db) if (k !== "tk" && k !== "khach") delete db[k]; Object.assign(db, moi); });
      ve(); bao("Đã khôi phục dữ liệu");
    } });
}
async function veBanTuDong() {
  const o = $("#ds-sl");
  if (!o) return;
  try {
    await tuSaoLuu();
    const ds = (await TEP.khoaTep()).filter((k) => k.startsWith("sl_")).sort().reverse();
    o.innerHTML = ds.length ? ds.map((k) => `<div class="dong-ls hang" style="justify-content:space-between"><b>${k === "sl_truoc" ? "Trước lần khôi phục gần nhất" : "Ngày " + vn(k.slice(3))}</b><span class="hang"><button class="nut phu nho" data-viec="taiban" data-v="${k}">Tải về</button><button class="nut phu nho" data-viec="phucban" data-v="${k}">Khôi phục</button></span></div>`).join("") : `<p class="ghi">Chưa có bản nào.</p>`;
  } catch (er) { o.innerHTML = `<p class="sai-chu">${esc(er.message)}</p>`; }
}
TRANG["sao-luu"] = () => {
  setTimeout(veBanTuDong);
  return `<div class="dau-trang"><div><h1>Sao lưu, khôi phục</h1><p>Cất một bản dữ liệu phòng khi ghi nhầm hoặc hỏng máy.</p></div></div>
<div class="the khung-lam"><div class="muc"><h2>Tải bản sao lưu về máy</h2><p class="ghi">Gồm hồ sơ ô, phiếu thu, lịch sử và nội dung trang web. Không gồm mật khẩu và file nghe. File có thông tin thân nhân, xin cất nơi kín đáo.</p><button class="nut" data-viec="taisl">Tải bản sao lưu</button></div>
<div class="muc"><h2>Khôi phục từ file</h2><p class="truong"><label for="fsl">Chọn file sao lưu (.json)</label><input id="fsl" type="file" accept=".json" data-viec="filesl"></p></div>
<div class="muc"><h2>Bản tự động hằng ngày</h2><p class="ghi">Mỗi ngày có người mở trang quản lý thì cất một bản, giữ 7 ngày gần nhất.</p><div id="ds-sl"><p class="ghi">Đang tải…</p></div></div></div>`;
};
const taiBan = (chu, ngay) => TEP.taiVe(new Blob([chu], { type: "application/json" }), `sao-luu-chua-${ngay}.json`);
VIEC.taisl = () => { if (!laQT()) return; taiBan(banSaoLuu(), VN.homNay()); bao("Đã tải bản sao lưu"); };
VIEC.filesl = async (el) => {
  const f = el.files[0];
  if (!f) return;
  try { hoiKhoiPhuc(await f.text()); } catch (er) { bao(er.message, true); }
  el.value = "";
};
VIEC.taiban = async (el) => { if (laQT()) taiBan(await TEP.lay(el.dataset.v), el.dataset.v.slice(3)); };
VIEC.phucban = async (el) => { try { hoiKhoiPhuc(await TEP.lay(el.dataset.v)); } catch (er) { bao(er.message, true); } };
addEventListener("hashchange", () => tuSaoLuu().catch(() => {}));
setTimeout(() => tuSaoLuu().catch(() => {}), 500);
