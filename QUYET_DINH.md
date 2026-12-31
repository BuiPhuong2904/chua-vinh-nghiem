# Quyết định đã tự chọn, chờ duyệt

Nguồn chính: `Tính năng Vĩnh Nghiêm_v1.xlsx`, tab Chi tiết, các dòng P0. Các dòng từ 108 trở đi (app, Zalo, super admin) không vẽ.

Mở web: `index.html` (trang cho khách), `dat-cho.html` (bấm đúp được, hoặc chạy cấu hình "wireframe" trong `.claude/launch.json`).
Trang CMS: `cms.html` (chung tài khoản và dữ liệu).
Đăng nhập thử: `quantri` / `nhanvien`, mật khẩu `123456`. Tài khoản `congqua` đang bị khóa.

## Trang 1: Quản lý đặt chỗ

| # | Chỗ chưa rõ | Đã chọn |
|---|---|---|
| 1 | Bỏ tick đặt trước thì ô về trống, vậy đặt trước chuyển sang đã sử dụng bằng cách nào | Nút "Nhập tháp: chuyển sang Đã sử dụng". Bỏ tick chỉ dùng để gỡ, có hỏi lại |
| 2 | Xóa, gỡ đặt trước, di dời khác nhau ra sao | Xóa: ghi nhầm (chỉ quản trị, phải ghi lý do). Di dời: rước cốt đi, ghi người nhận, ngày, lý do. Cả ba đều nằm trong "Hồ sơ đã gỡ" |
| 3 | Đặt trước cần ghi gì | Chỉ bắt buộc tên và điện thoại thân nhân |
| 4 | Hưởng thọ | Tự tính: năm mất − năm sinh + 1 (tuổi ta, khớp ảnh phần mềm cũ), sửa được |
| 5 | Ngày mất âm lịch | Chọn ngày, tháng, tick tháng nhuận, gõ năm; tên can chi tự hiện |
| 6 | Số biên lai | Tự điền khi lập phiếu. Hồ sơ cũ chưa có phiếu thì gõ tay được |
| 7 | Khóa số tiền | Số tiền luôn khóa theo gói. Đã có phiếu còn hiệu lực thì khóa luôn gói và ngày bắt đầu |
| 8 | Hủy phiếu khi đã gia hạn | Hủy phiếu mới nhất trước; hạn của ô trở lại như trước phiếu đó |
| 9 | Gia hạn tính từ ngày nào | Từ ngày hết hạn cũ; đã quá hạn thì từ hôm nay |
| 10 | "Sắp hết hạn" là bao lâu | 6 tháng |
| 11 | Nhập dữ liệu cũ ai được làm | Chỉ quản trị. Dòng lỗi bỏ qua, dòng đúng vẫn nhập |
| 12 | Mẫu phiếu thu | Theo biên nhận của chùa (Form_mau_3) |
| 13 | Số ô mỗi dãy | Mặc định lưới 8 × 8 tạm, quản trị khai lại từng khối được. Dãy nhiều khối đánh số nối tiếp (II.A01 đến II.A320) |
| 14 | Hướng theo khối | Hướng mẫu, coi cạnh trên sơ đồ là Bắc, quản trị sửa được. Cần đo la bàn |
| 15 | Màu trạng thái | Trống: trắng viền đứt ○. Đặt trước: vàng cam sọc ◐. Đã sử dụng: đỏ đô ● |
| 16 | Hai người cùng ghi một ô | Người lưu sau được báo lỗi, không ghi đè |
| 17 | Số tiền các gói | 5 năm 5 triệu, 10 năm 9 triệu, 30 năm 24 triệu (đặt tạm) |

| 18 | Bản sao lưu gồm gì | Không gồm tài khoản, mật khẩu, file nghe. Khôi phục giữ tài khoản hiện tại |
| 19 | Đồng ý lưu thông tin | Ô tích, không bắt buộc, để hồ sơ cũ vẫn lưu được |

Đối chiếu từng dòng P0: `DOI_CHIEU.md`.

## Trang 1, bản tối ưu giao diện (31/12/2026)

Học từ phần mềm đặt phòng Cloudbeds (bấm vào ô thì mở ngăn bên phải, lưới vẫn thấy) và phần mềm quản lý nghĩa trang, tro cốt (Chronicle, webCemeteries: bản đồ tô màu theo tình trạng). Chỉ đọc mô tả và trang hướng dẫn qua tìm kiếm, chưa dùng thử.

| # | Thay đổi | Lý do |
|---|---|---|
| 1 | Bấm ô thì mở ngăn bên phải (điện thoại: cả màn hình), đóng là về đúng màn đang xem | Không đẩy người dùng sang trang khác |
| 2 | Ô đã có hồ sơ mở ra ở chế độ xem; bấm “Sửa thông tin” mới hiện các ô nhập | Không bày form mở sẵn, tránh sửa nhầm |
| 3 | Lập phiếu, gia hạn xong thì ở lại, có nút “Xem, in phiếu” | Trước đây bị chuyển sang trang phiếu |
| 4 | Đổi chỗ: chọn ngay trên sơ đồ, thay trang chọn tầng/dãy riêng | Cùng cách chọn tầng → dãy → ô |
| 5 | Ô tìm ở đầu trang gợi ý ngay khi gõ | Mở ô không cần qua trang Tìm kiếm |
| 6 | Sắp hết hạn: nút Gọi và Gia hạn ngay trên từng dòng | Làm tại chỗ |
| 7 | Bỏ các thẻ số liệu to; số đếm thành nút lọc kiêm chú thích màu | Thoáng hơn, một việc chính mỗi màn |
| 8 | Bỏ ô “Mở ô” theo mã ở sơ đồ | Ô tìm đầu trang đã làm việc này |
| 9 | Thống kê: chọn tầng từng bảng; Excel, CSV, bản in gom vào một nút | Bớt hộp |

## Bộ màu trang quản trị theo ý chùa (31/12/2026)

Chùa yêu cầu nền nâu nhạt, chữ vàng. Thay quyết định cũ "nền kem, chữ nâu đậm". Dùng đúng màu trang web; độ tương phản tính theo WCAG (chữ thường cần 4,5, chữ lớn cần 3).

| Chỗ | Màu | Tương phản |
|---|---|---|
| Nền trang | nâu nhạt #E2CDA9 (phương án A, đã chọn); chữ nâu đậm, không dùng vàng | 9,3 |
| Menu, thanh trên, thanh dưới | nâu #6B4A2C, chữ kem và vàng kim #F6D57A | 5,6 trở lên |
| Mục đang chọn | nền vàng kim, chữ nâu đỏ | trên 7 |
| Thẻ đọc và nhập liệu | kem #FCF6E9, chữ nâu #3B2414 | trên 13 |
| Nút chính | đỏ đô #6A0413 (không phải yêu cầu của chùa, giữ theo trang web), chữ vàng nhạt | 11,3 |
| Ô "Đã sử dụng" | nâu đậm #5C3A1C, chữ trắng (đã đổi từ đỏ đô theo góp ý; thay dòng 15 ở bảng Trang 1) | trên 9 |

Bảng, form, sơ đồ ô không đặt chữ vàng trên nền nâu vì đọc lâu mỏi mắt và trạng thái ô khó phân biệt. Bản in giữ chữ đen nền trắng.

## Chỉ là giả lập

- Dữ liệu nằm trong trình duyệt của một máy, chưa có máy chủ.
- Mật khẩu chưa mã hóa; phân quyền chỉ kiểm tra trên trình duyệt (dòng 235).
- Tên miền, hosting (dòng 233, 234): không có màn hình. Sao lưu tự động (dòng 237) chỉ cất trên cùng máy.
- "In hoặc lưu PDF" dùng hộp in của trình duyệt.
- Giờ, lỗi mạng, hai người dùng cùng lúc: do thanh mô phỏng tạo ra.
- Tên người, địa chỉ, điện thoại thân nhân đều là giả. Địa chỉ, điện thoại của chùa trên biên nhận là thông tin công khai.

## Trang 2: CMS (bài viết, nội dung trang web)

| # | Chỗ chưa rõ | Đã chọn |
|---|---|---|
| 1 | Ai được viết, đăng | Cả quản trị và nhân viên được viết, đăng, gỡ, ẩn. Chỉ quản trị được xóa hẳn |
| 2 | Bỏ bài khỏi web | "Gỡ xuống" giữ lại bài; "Xóa" mất hẳn, có hỏi lại |
| 3 | Chuyên mục | Hai mục cố định: Tin tức, Giới thiệu. Không làm màn quản lý chuyên mục |
| 4 | Trình soạn bài | Đậm, nghiêng, tiêu đề nhỏ, danh sách, chèn ảnh, hoàn tác. Dán từ nơi khác chỉ lấy chữ |
| 5 | Lịch sử, kiến trúc, tham quan... | Mỗi phần một form, thêm, bỏ, đổi thứ tự mục được |
| 6 | Logo, địa chỉ, điện thoại | Sửa một chỗ, biên nhận ở trang đặt chỗ đổi theo |
| 7 | Album ảnh | Gõ tên mới là có album mới; hết ảnh thì album tự mất |
| 8 | Phật âm | Hai loại: Pháp thoại, Tụng kinh. Tải file (tối đa 20 MB) hoặc dán đường dẫn https |
| 9 | Banner (P2), kinh sách (P1) | Không vẽ |
| 10 | "Xóa hết" trên thanh mô phỏng | Xóa bài, ảnh, buổi lễ, bản nghe; giữ tài khoản, thông tin chùa và chữ các phần trang chủ |

## Chỉ là giả lập (trang 2)

- "Đăng bài" chỉ ghi vào trình duyệt này; trang web trên cùng trình duyệt thấy ngay.
- File nghe cất trong trình duyệt của máy tải lên. Hai bản nghe mẫu là tiếng chuông tổng hợp.
- Ảnh mẫu lấy trực tiếp từ vinhnghiemvn.com, cần mạng; chưa xin phép dùng.
- Ảnh tải lên được thu nhỏ để vừa bộ nhớ trình duyệt; tải nhiều quá sẽ báo đầy.
- Chữ các phần trang chủ và bài viết là nội dung mẫu viết lại từ bản landing đã dựng, chùa cần duyệt.

## Trang 3: Trang web cho khách (`index.html`)

| # | Chỗ chưa rõ | Đã chọn |
|---|---|---|
| 1 | Bố cục, màu | Làm lại sau khi mở lại web tham khảo. Giữ màu nâu nhạt, chữ vàng sáng và kem; bố cục mới thay bản `landing-vinh-nghiem` |
| 2 | Nút chọn ngôn ngữ | Bỏ, vì đa ngôn ngữ là P2 và bản cũ chỉ báo "chưa có" |
| 3 | Trang chủ hiện gì | Ảnh chùa toàn màn hình (tự đổi 4 ảnh), giờ mở cửa và địa chỉ, giới thiệu, 4 lối vào bằng ảnh, 3 bài mới, lịch sử, kiến trúc, văn hóa, 4 bản nghe, 7 ảnh, tham quan và bản đồ, quy tắc, hỏi đáp |
| 4 | Phật âm | Máy nghe nằm cuối màn hình, chuyển trang vẫn phát. Bản bị ẩn thì tự dừng |
| 5 | Bài nháp, đã gỡ, ảnh và buổi lễ bị ẩn | Khách không thấy, kể cả gõ thẳng địa chỉ |
| 6 | Liên hệ | Gộp với Tham quan (địa chỉ, điện thoại, bản đồ, chỉ đường, lời nhắn) |
| 7 | Vào trang quản trị | Liên kết "Dành cho nhà chùa" cuối trang. Đã đăng nhập thì có thêm nút trên menu và "Sửa bài này" |
| 8 | "Xem 2 vai trò" ở trang web | Một bên CMS, một bên trang web của khách |
| 9 | Học gì từ web tham khảo | Ba Vàng, Nam Phổ Đà: ảnh chùa lớn làm điểm nhấn. Linh Ẩn: menu một hàng, mục văn hóa bằng thẻ ảnh. Làng Mai: nhiều khoảng trống. Tránh: menu nhiều tầng, dải thông báo, nhiều khối tin dày chữ (Giác Ngộ, Hoằng Pháp) |
| 10 | Kiểu chữ, cỡ chữ | Tiêu đề Cormorant Garamond (có dấu tiếng Việt), chữ đọc Be Vietnam Pro 18px (điện thoại 17px). Web tham khảo dùng 15–19px |
| 11 | Ảnh đầu trang | Ảnh đầu lấy từ CMS, ba ảnh sau lấy từ mục Kiến trúc. Ảnh đầu được phóng nhẹ cho bớt đường phố; chùa nên gửi ảnh chụp riêng |
| 12 | Giới thiệu, Tham quan | Tách thành hai trang riêng. Trang chủ chỉ giới thiệu ngắn rồi dẫn sang. Trang Tham quan rút gọn: 4 thẻ thông tin, lời nhắn cạnh bản đồ, 3 mục bấm mở |
| 13 | Đăng nhập, đăng ký trên trang web | Làm theo yêu cầu, dù bảng v1 xếp tài khoản Phật tử là P1 (app, Mini App). Đăng ký xong ở trạng thái chờ chùa duyệt. Tài khoản này không vào được trang quản trị (đúng dòng 20) |
| 14 | Form để lại liên hệ | Có, ba ô (họ tên, điện thoại, câu hỏi). Bảng v1 xếp P2 nên bỏ được nếu chùa không muốn gọi lại |
| 15 | Nhân viên làm được gì với Phật tử | Xem và đánh dấu lời nhắn. Duyệt, khóa, cấp lại mật khẩu, xóa chỉ dành cho quản trị |
| 16 | Ảnh thêm | Ảnh lễ tại chùa và vài ảnh trang trí (sen, chuông chụp nơi khác) từ Wikimedia Commons, ghi nguồn ở trang “Nguồn ảnh”. Ảnh mục Văn hóa đổi từ bàn thờ sang toàn cảnh sân chùa. Trang Phật âm, Lễ tri ân dùng ảnh nhang, đèn lồng, tượng Phật chụp nơi khác (kể cả Hàn Quốc, Thái Lan), chỉ để minh họa |
| 17 | Đăng nhập | Chỉ một trang đăng nhập (ở web chùa) cho cả Phật tử, quản trị, nhân viên. Người của chùa đăng nhập xong vào thẳng Quản lý đặt chỗ, hoặc đúng màn đang mở dở |
| 18 | Sau khi Phật tử đăng nhập | Quay về trang đang xem, góc trên hiện tên, bấm vào có “Tài khoản của tôi” và “Đăng xuất”. Trang tài khoản nền sáng, ảnh bìa thấp, ba thẻ Thông tin, Lời nhắn, Mật khẩu |

## Chỉ là giả lập (trang 3)

- Chưa đưa lên mạng: bài đăng ở CMS chỉ hiện trên cùng máy, cùng trình duyệt.
- Bản đồ và chỉ đường dùng Google Maps, cần mạng.
- Đăng ký không gửi mã xác nhận tới điện thoại; mật khẩu Phật tử lưu chữ thường trong trình duyệt.
- Lời nhắn không gửi tin hay email, chỉ hiện trong CMS trên cùng máy.


## Trang quản trị, bản cùng chất với trang web (31/12/2026, thay hai bảng màu trước)
Lý do: người dùng ưng trang web, chưa ưng phần quản trị.

| Phần | Chọn |
|---|---|
| Menu, thanh trên | kem #FBF3E2, chữ nâu, mục đang chọn đỏ đô chữ vàng |
| Nền làm việc, thẻ | kem đậm #EFE2C6, thẻ #FFFAEF |
| Đầu mỗi màn hình | dải nâu #5E3F24 có ảnh chùa, tiêu đề vàng #FFE45C (đáp ứng "nền nâu, chữ vàng" của chùa) |
| Chữ tiêu đề, nút | Cormorant Garamond, nút bo tròn như trang web |
| Ô "Đã sử dụng" | giữ nâu đậm #5C3A1C |
| Danh sách bài (CMS) | một thanh lọc gọn, bỏ ô tìm lặp ở thanh trên, nút Xóa để mờ |

Tham khảo: Làng Mai, Linh Ẩn (nền sáng, chữ thư pháp, nhiều khoảng trống); vài bài viết về giao diện quản trị (nền trung tính, một màu nhấn, màu trạng thái tách khỏi màu thương hiệu). Không tìm được giao diện quản trị tháp cốt của chùa nào công khai.

### Thẻ số liệu đầu mỗi tab (31/12/2026, theo yêu cầu người dùng)
Code ở chung/kpi.js. Có ở: Sơ đồ tháp, Phiếu thu, Sắp hết hạn, Thống kê, Hồ sơ đã gỡ, Tài khoản, Bài viết, Thư viện ảnh, Lễ tri ân, Phật âm, Phật tử lời nhắn. Không đặt ở Tìm kiếm, Nhập dữ liệu, Sao lưu, Nội dung trang web và các màn soạn, vì không có số nào giúp làm việc. Việc cần xử lý thì thẻ có viền đỏ.
