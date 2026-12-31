"use strict";
/* Nội dung mẫu của trang web: bài viết, các phần trang chủ, ảnh, lễ tri ân, Phật âm.
   Lấy từ bản landing đã dựng; bài viết viết lại, không chép nguyên văn trang ngoài. */
/* Ảnh giấy phép dùng tự do trên Wikimedia Commons. le… chụp tại chùa Vĩnh Nghiêm; sen, chuông là ảnh trang trí chụp nơi khác */
const ANH_THEM = {
  leToan: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Chua_Vinh_nghiem%2C_tphcm_vietnam_-_panoramio_%283%29.jpg/1920px-Chua_Vinh_nghiem%2C_tphcm_vietnam_-_panoramio_%283%29.jpg",
  leSan: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Chua_Vinh_nghiem%2C_tphcm_vietnam_-_panoramio_%282%29.jpg/1280px-Chua_Vinh_nghiem%2C_tphcm_vietnam_-_panoramio_%282%29.jpg",
  leCong: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Chua_Vinh_nghiem%2C_tphcm_vietnam_-_panoramio_%284%29.jpg/1920px-Chua_Vinh_nghiem%2C_tphcm_vietnam_-_panoramio_%284%29.jpg",
  leCo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Chua_Vinh_nghiem%2C_tphcm_vietnam_-_panoramio.jpg/1280px-Chua_Vinh_nghiem%2C_tphcm_vietnam_-_panoramio.jpg",
  sung: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a1/Waterlily_%288677125409%29.jpg/1280px-Waterlily_%288677125409%29.jpg",
  hoSen: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Lotus_lake_in_Hue%2C_Vietnam_%2825672760978%29.jpg/1920px-Lotus_lake_in_Hue%2C_Vietnam_%2825672760978%29.jpg",
  phat: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/Interior_view_of_the_Buddhist_temple_Amidado_with_a_golden_statue_of_the_Buddha_seated_Kiyomizu-dera_Kyoto_Japan.jpg/1920px-Interior_view_of_the_Buddhist_temple_Amidado_with_a_golden_statue_of_the_Buddha_seated_Kiyomizu-dera_Kyoto_Japan.jpg",
  tuong: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/Golden_Buddha_statues_in_the_temple.jpg/1280px-Golden_Buddha_statues_in_the_temple.jpg",
  nhang: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Hanoi_Temple_of_Literature_incense.jpg/1920px-Hanoi_Temple_of_Literature_incense.jpg",
  dangNhang: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Pray_for_Luck_%28Unsplash%29.jpg/1280px-Pray_for_Luck_%28Unsplash%29.jpg",
  denLong: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Insadong%2C_Seoul_-_Insadong3300.jpg/1280px-Insadong%2C_Seoul_-_Insadong3300.jpg",
};
const NGUON_ANH = [
 {
  "ten": "Chua Vinh Nghiem (ảnh đầu trang chủ)",
  "ai": "ntt",
  "gp": "CC BY-SA 3.0",
  "link": "https://commons.wikimedia.org/wiki/File:Chua_Vinh_Nghiem.jpg"
 },
 {
  "ten": "Chua Vinh nghiem, tphcm vietnam - panoramio (3)",
  "ai": "trungydang",
  "gp": "CC BY 3.0",
  "link": "https://commons.wikimedia.org/wiki/File:Chua_Vinh_nghiem,_tphcm_vietnam_-_panoramio_(3).jpg"
 },
 {
  "ten": "Chua Vinh nghiem, tphcm vietnam - panoramio (2)",
  "ai": "trungydang",
  "gp": "CC BY 3.0",
  "link": "https://commons.wikimedia.org/wiki/File:Chua_Vinh_nghiem,_tphcm_vietnam_-_panoramio_(2).jpg"
 },
 {
  "ten": "Chua Vinh nghiem, tphcm vietnam - panoramio (4)",
  "ai": "trungydang",
  "gp": "CC BY 3.0",
  "link": "https://commons.wikimedia.org/wiki/File:Chua_Vinh_nghiem,_tphcm_vietnam_-_panoramio_(4).jpg"
 },
 {
  "ten": "Chua Vinh nghiem, tphcm vietnam - panoramio",
  "ai": "trungydang",
  "gp": "CC BY 3.0",
  "link": "https://commons.wikimedia.org/wiki/File:Chua_Vinh_nghiem,_tphcm_vietnam_-_panoramio.jpg"
 },
 {
  "ten": "Waterlily (8677125409)",
  "ai": "Clumsyninja",
  "gp": "CC BY 4.0",
  "link": "https://commons.wikimedia.org/wiki/File:Waterlily_(8677125409).jpg"
 },
 {
  "ten": "Lotus lake in Hue, Vietnam (25672760978)",
  "ai": "dronepicr",
  "gp": "CC BY 2.0",
  "link": "https://commons.wikimedia.org/wiki/File:Lotus_lake_in_Hue,_Vietnam_(25672760978).jpg"
 },
 {
  "ten": "Interior view of the Buddhist temple Amidado with a golden statue of the Buddha seated Kiyomizu-dera Kyoto Japan",
  "ai": "Basile Morin",
  "gp": "CC BY-SA 4.0",
  "link": "https://commons.wikimedia.org/wiki/File:Interior_view_of_the_Buddhist_temple_Amidado_with_a_golden_statue_of_the_Buddha_seated_Kiyomizu-dera_Kyoto_Japan.jpg"
 },
 {
  "ten": "Hanoi Temple of Literature incense",
  "ai": "Myrabella",
  "gp": "CC BY-SA 4.0",
  "link": "https://commons.wikimedia.org/wiki/File:Hanoi_Temple_of_Literature_incense.jpg"
 },
 {
  "ten": "Pray for Luck (Unsplash)",
  "ai": "Chinh Le Duc mero_dnt",
  "gp": "CC0",
  "link": "https://commons.wikimedia.org/wiki/File:Pray_for_Luck_(Unsplash).jpg"
 },
 {
  "ten": "Insadong, Seoul - Insadong3300",
  "ai": "lumoplank",
  "gp": "CC0",
  "link": "https://commons.wikimedia.org/wiki/File:Insadong,_Seoul_-_Insadong3300.jpg"
 },
 {
  "ten": "Golden Buddha statues in the temple",
  "ai": "Dr. Ondřej Havelka (cestovatel)",
  "gp": "CC BY-SA 4.0",
  "link": "https://commons.wikimedia.org/wiki/File:Golden_Buddha_statues_in_the_temple.jpg"
 }
];
function NOI_DUNG_MAU() {
  const WP = "https://www.vinhnghiemvn.com/wp-content/uploads/2026/";
  const anh = { cong: WP + "11/chua-vinh-nghiem.jpg", toa: WP + "11/Central-Building-vinh-nghiem-pagoda.jpg", quanAm: WP + "11/vinh-nghiem-Pagoda-2.jpg", da: WP + "11/vinh-nghiem-stone.jpg", xaLoi: WP + "11/d-chua-vinh-nghiem.jpg", banTho: WP + "11/The-ancient-Vinh-Nghiem-Pagoda.jpg", chay: WP + "12/Vegetarian-Diet.jpg", tong: WP + "11/vinh-nghiem-Pagoda.jpg" };
  const bai = (id, tieuDe, muc, trangThai, ngay, hinh, tomTat, noiDung) => ({ id, tieuDe, muc, trangThai, ngay, anh: hinh, tomTat, noiDung, ai: "Thầy Minh Tâm", suaLuc: "", sua: 1 });
  const m = (ten, moTa, them = {}) => ({ ten, moTa, ...them });
  return {
    chuaThem: { logo: "", anhBia: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Chua_Vinh_Nghiem.jpg/1920px-Chua_Vinh_Nghiem.jpg", email: "", moCua: "07:00", dongCua: "21:00" },
    bai: [
      bai(1, "Ăn chay: lợi ích, các kiểu ăn và cách bắt đầu", "tin", "dang", "2026-12-10", anh.chay, "Ăn chay đúng cách tốt cho tim mạch và giúp giữ cân nặng. Người mới bắt đầu cần chú ý ăn đủ chất.",
        "<p>Ăn chay đúng cách tốt cho tim mạch và giúp giữ cân nặng.</p><h3>Bắt đầu thế nào</h3><ul><li>Tập ăn chay vài ngày trong tháng trước.</li><li>Ăn đủ đạm từ đậu, nấm và các loại hạt.</li><li>Người có bệnh nên hỏi bác sĩ.</li></ul>"),
      bai(2, "Tìm hiểu các tông phái Phật giáo", "tin", "dang", "2026-12-08", anh.tong, "Các nhánh lớn của Phật giáo khác nhau ở đâu, và cùng giữ những lời dạy nào của Đức Phật.",
        "<p>Phật giáo có nhiều truyền thống, mỗi truyền thống nhấn mạnh một cách tu tập.</p><p>Điểm chung là cùng nương theo lời dạy của Đức Phật về khổ và con đường thoát khổ.</p>"),
      bai(3, "Lịch sử Tổ Đình Vĩnh Nghiêm", "gt", "dang", "2026-11-20", anh.toa, "Chùa khởi công năm 1964 và hoàn thành năm 1971.",
        "<p>Chùa Vĩnh Nghiêm được xây dựng dưới sự hướng dẫn của Hòa thượng Thích Tâm Giác và Hòa thượng Thích Thanh Kiểm.</p><p>Chùa khởi công năm 1964, hoàn thành năm 1971, trên khuôn viên khoảng 6.000 m².</p>"),
      bai(4, "Thông báo giờ mở cửa dịp Tết (bài mẫu)", "tin", "nhap", "", "", "Bài đang soạn, chưa đăng.", "<p>Giờ mở cửa dịp Tết sẽ được cập nhật tại đây.</p>"),
      bai(5, "Chuẩn bị mùa Vu Lan (bài mẫu)", "tin", "go", "2026-08-01", anh.banTho, "Bài của mùa lễ trước, đã gỡ xuống.", "<p>Nội dung của mùa lễ trước.</p>"),
    ],
    web: {
      gioiThieu: { khau: "Ngôi chùa giữa lòng Sài Gòn, nơi Phật tử và khách thập phương về lễ Phật, học đạo và tìm sự bình an.", tieuDe: "Tìm về bình yên giữa lòng Sài Gòn",
        noiDung: "Rời nhịp sống vội của thành phố, quý vị bước vào khuôn viên rộng thoáng của chùa Vĩnh Nghiêm, nơi thờ tự trang nghiêm và cũng là nơi gìn giữ văn hóa Phật giáo Việt Nam.\n\nQuý vị có thể đến lễ Phật, học đạo, chụp ảnh kiến trúc hoặc chỉ ngồi yên một lúc. Chùa luôn chào đón mọi người.",
        muc: [m("Chốn tâm linh", "Nơi hàng ngàn Phật tử về lễ Phật và tu học."), m("Kiến trúc độc đáo", "Nét chùa Việt truyền thống kết hợp yếu tố hiện đại."), m("Không gian yên bình", "Sân vườn rộng, nhiều cây xanh giữa thành phố đông đúc."), m("Văn hóa và học đạo", "Nghi lễ, giảng pháp và giáo dục Phật giáo."), m("Dễ tìm đến", "Cách sân bay khoảng 20 phút đi xe.")] },
      lichSu: { tieuDe: "Di sản Phật giáo Việt Nam", noiDung: "Chùa Vĩnh Nghiêm được xây dựng dưới sự hướng dẫn của Hòa thượng Thích Tâm Giác và Hòa thượng Thích Thanh Kiểm.\n\nTừ đó, chùa trở thành nơi đào tạo Tăng Ni, làm từ thiện và phát triển giáo dục, văn hóa.\n\nNgày nay, chùa vẫn là biểu tượng cho sự phát triển bền bỉ của Phật giáo tại miền Nam.",
        muc: [m("1964", "Khởi công xây dựng"), m("1971", "Hoàn thành"), m("6.000 m²", "Diện tích khuôn viên")] },
      kienTruc: { tieuDe: "Năm điểm nhấn kiến trúc", noiDung: "Mái ngói lớn, tường gạch đỏ, cửa gỗ chạm khắc và khảm xà cừ tạo cho chùa vẻ trang nghiêm, thanh tịnh.",
        muc: [m("Cổng Tam Quan", "Cổng lớn ba lối vào, cao khoảng 12 m và rộng 16 m, mái cong, cánh cửa khảm xà cừ.", { anh: anh.cong }), m("Tòa nhà trung tâm", "Công trình hai tầng rộng khoảng 1.500 m², gồm nơi thờ Phật, giảng đường và nơi thiền tập.", { anh: anh.toa }), m("Tháp Quan Âm", "Tháp hình hoa sen cao 32 m, thờ Bồ Tát Quán Thế Âm.", { anh: anh.quanAm }), m("Tháp đá Vĩnh Nghiêm", "Tháp ba tầng cao 14 m, bên trong thờ Phật.", { anh: anh.da }), m("Tháp Xá Lợi Cộng Đồng", "Tháp bốn tầng, nơi lưu giữ tro cốt của hàng ngàn người đã khuất.", { anh: anh.xaLoi })] },
      vanHoa: { tieuDe: "Hơn cả một thắng cảnh", noiDung: "Chùa Vĩnh Nghiêm là một trung tâm quan trọng trong đời sống Phật tử Việt Nam, góp phần gìn giữ truyền thống và truyền dạy giáo lý.\n\nChùa tổ chức nghi lễ, giảng pháp, và hỗ trợ các hoạt động từ thiện, giáo dục, hoằng pháp.", anh: ANH_THEM.leToan },
      thamQuan: { tieuDe: "Tham quan chùa Vĩnh Nghiêm", noiDung: "Dù quý vị đến lễ Phật, tìm hiểu văn hóa hay ngắm kiến trúc, đây là những thông tin cần biết.", vaoCua: "Miễn phí. Quý vị vui lòng xem thông báo của chùa trước khi đến.", guiXe: "Xe máy gửi gần cổng. Ô tô gửi tại 391A Nam Kỳ Khởi Nghĩa, tùy tình trạng còn chỗ.",
        muc: [m("Từ sân bay Tân Sơn Nhất", "Khoảng 6 km, 20 phút đi taxi hoặc Grab, tùy giao thông."), m("Từ trung tâm thành phố", "Đi đường Nam Kỳ Khởi Nghĩa, chùa gần cầu Công Lý."), m("Bằng xe buýt", "Tuyến 04 và 152 có trạm gần chùa. Quý vị kiểm tra giờ chạy trước khi đi."), m("Từ chợ Bến Thành", "Khoảng 3,5 km.")] },
      quyTac: { tieuDe: "Lưu ý khi vào chùa", noiDung: "Chùa là nơi thờ tự có nhiều người về lễ bái. Mong quý vị cùng giữ những điều sau.",
        muc: [m("Mặc trang phục kín đáo", "Tránh đồ quá ngắn hoặc hở. Quý vị nên che vai và đầu gối."), m("Đi đúng lối ở cổng Tam Quan", "Quý vị đi theo biển chỉ dẫn. Lối chính giữa thường dành cho chư Tăng."), m("Giữ lòng tôn kính", "Khi vào nơi thờ tự, quý vị cư xử nhẹ nhàng quanh pháp khí, tượng thờ."), m("Không chỉ tay vào tượng", "Tránh chỉ thẳng vào tượng Phật hoặc các vật thờ."), m("Chụp ảnh đúng nơi", "Không chụp ảnh, quay phim trong nơi thờ tự khi chưa được phép."), m("Giữ yên lặng", "Nói nhỏ, tắt chuông điện thoại.")] },
      hoiDap: { tieuDe: "Giải đáp trước khi đến chùa", noiDung: "Những điều quý vị thường hỏi khi chuẩn bị đến thăm chùa.",
        muc: [m("Chùa mở cửa giờ nào?", "Chùa mở cửa hằng ngày. Vào các ngày lễ lớn, quý vị nên hỏi chùa trước vì giờ có thể thay đổi."), m("Có phải trả phí vào cửa không?", "Không. Chùa mở cửa miễn phí cho mọi người."), m("Nên dành bao lâu để tham quan?", "Khoảng 1 đến 2 giờ."), m("Có được chụp ảnh trong chùa không?", "Một số nơi thờ tự có thể hạn chế chụp ảnh. Quý vị làm theo biển báo."), m("Chùa có chỗ gửi xe không?", "Có. Xe máy gửi gần cổng, ô tô gửi tại 391A Nam Kỳ Khởi Nghĩa nếu còn chỗ.")] },
    },
    thuVien: [["cong", "Cổng Tam Quan"], ["toa", "Tòa nhà trung tâm"], ["quanAm", "Tháp Quan Âm"], ["da", "Tháp đá"], ["xaLoi", "Tháp Xá Lợi Cộng Đồng"], ["banTho", "Bàn thờ Phật"]].map(([k, chu], i) => ({ id: i + 1, anh: anh[k], chu, album: k === "banTho" ? "Lễ Vu Lan 2026 (mẫu)" : "Kiến trúc", an: false })).concat([["leSan", "Sân chùa ngày lễ"], ["leCong", "Cổng chùa rợp cờ hoa"], ["leCo", "Lối vào ngày hội"], ["leToan", "Toàn cảnh sân chùa"]].map(([k, chu], i) => ({ id: i + 7, anh: ANH_THEM[k], chu, album: "Ngày lễ ở chùa", an: false }))),
    khach: [{ id: 1, ten: "Lê Thị Mẫu", sdt: "0900000111", mk: "123456", duyet: false, khoa: false, luc: "30/12/2026 09:15" }],
    loiNhan: [{ id: 1, ten: "Trần Văn Mẫu", sdt: "0900000222", noiDung: "Gia đình muốn hỏi giờ làm lễ cầu an đầu năm.", luc: "30/12/2026 14:20", xong: false, khachId: 0 }],
    triAn: [
      { id: 1, ten: "Lễ tri ân mùa Vu Lan (mẫu)", ngay: "2026-08-27", noiDung: "Phật tử cùng tưởng nhớ công ơn cha mẹ, tổ tiên.\n\nĐây là nội dung mẫu, chùa thay bằng bài và ảnh thật.", anhds: [ANH_THEM.dangNhang, ANH_THEM.nhang, ANH_THEM.denLong], an: false },
      { id: 2, ten: "Lễ tri ân chư vị Tổ sư (mẫu)", ngay: "2026-03-15", noiDung: "Nội dung đang bổ sung.", anhds: [ANH_THEM.nhang], an: true },
    ],
    phatAm: [
      { id: 1, ten: "Chuông chùa (bản thu mẫu)", nguoi: "Ban Văn hóa", loai: "tung", tep: "mau", link: "", an: false },
      { id: 2, ten: "Pháp thoại: Sống an lạc (bản thu mẫu)", nguoi: "Giảng sư mẫu", loai: "thoai", tep: "mau", link: "", an: false },
    ],
  };
}
