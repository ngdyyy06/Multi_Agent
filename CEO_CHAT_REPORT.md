# Chat CEO và cấu hình AI cho 8 Agent

Bản tiếp theo đã bổ sung tự thực thi, bộ nhớ và công cụ code/test: xem [AUTONOMOUS_AGENTS_REPORT.md](AUTONOMOUS_AGENTS_REPORT.md). Những chi tiết tham vấn dưới đây mô tả chế độ **Chỉ trao đổi**.

Đã nối giao diện Home với backend Express. Người dùng gửi yêu cầu tới CEO, tùy chọn tham vấn các Agent chuyên môn, nhận câu trả lời tổng hợp và mở xem kết quả từng Agent. Mỗi Agent có model, chỉ dẫn tiếng Việt theo vai trò, trạng thái bật/tắt riêng.

## Sử dụng

1. Điền `AI_API_KEY` vào `backend/.env` (đã có mẫu cục bộ; bản chia sẻ là `.env.example`). Mặc định dùng `AI_BASE_URL=https://api.openai.com/v1`, `AI_MODEL=gpt-4.1-mini`. Model phải được dịch vụ và tài khoản hỗ trợ.
2. Tại thư mục gốc chạy `npm run dev:backend` và `npm run dev` ở hai terminal. Đổi `.env` cần khởi động lại backend.
3. Mở http://127.0.0.1:5173/. Bấm badge CEO để cấu hình AI CEO. Mở **Tham vấn đội ngũ**, bấm tên model dưới Agent để cấu hình AI chuyên môn, rồi chọn Agent cần tham vấn và gửi yêu cầu.
4. Tại `/agents` hoặc văn phòng, chọn nhân vật để mở cùng form cấu hình. Trang quản lý phòng ban cũng có cấu hình trong chi tiết Agent.

API key ở backend, không trả về trình duyệt hoặc lưu cùng cấu hình Agent. Không điền API key vào trường model/chỉ dẫn. Cấu hình lưu bằng ghi file tạm rồi đổi tên tại `backend/data/agents.json`; nhiều lượt lưu được xếp hàng. File môi trường và dữ liệu backend đã được ignore.

## Luồng xử lý

- `GET /api/agents`: lấy 8 Agent và trạng thái có cấu hình key. Badge sẵn sàng cho biết có key và Agent được bật; không chứng minh key/model hợp lệ cho tới khi dịch vụ trả lời.
- `PUT /api/agents/:id`: lưu model, chỉ dẫn (tối đa 8.000 ký tự), enabled; xác thực dữ liệu và ID.
- `POST /api/chat`: nhận lịch sử user/assistant cùng teamIds. Các Agent được chọn phân tích theo model/chỉ dẫn riêng, CEO tổng hợp các kết quả. Lỗi một Agent vẫn được báo lại cho CEO và người dùng; lỗi CEO vẫn giữ các kết quả chuyên môn đã nhận.
- Có timeout, giới hạn kích thước đầu vào và tối đa 3 yêu cầu chat đồng thời trên backend cục bộ. Dừng request phía client hủy các lượt gọi liên quan. Lượt gửi lại có thể gọi và tính phí AI một lần nữa.
- Tin nhắn giữ trạng thái sending / sent / error, có gửi lại, chống gửi lặp khi đang chờ, nhận câu trả lời đúng hội thoại dù người dùng đã chuyển trang/cuộc trò chuyện. Khi reload giữa lượt gọi, lượt đó được đánh dấu gián đoạn và có thể gửi lại.
- Giữ lịch sử cũ, draft riêng, role assistant và các ý kiến chuyên môn qua reload. Tin cũ chưa gửi không được tự động gửi hàng loạt.

Tích hợp theo giao thức [Chat Completions chính thức](https://developers.openai.com/api/reference/resources/chat), qua `fetch` ở backend. Một dịch vụ tương thích có thể yêu cầu model hoặc tham số khác; hiện sử dụng `max_completion_tokens` và phản hồi văn bản không streaming.

## Phạm vi hiện tại

Đây là ứng dụng cục bộ, backend bind `127.0.0.1`; chưa có đăng nhập hoặc phân quyền cho triển khai công khai. Chế độ **Chỉ trao đổi** tham vấn bằng văn bản. Chế độ **Tự thực thi** mới có công cụ đọc/sửa workspace và kiểm thử, được mô tả ở báo cáo mới. Văn phòng 3D tiếp tục mô phỏng độc lập, không giả lập chuyển động thành bằng chứng đã hoàn thành công việc AI.

Chưa có API key dịch vụ trong môi trường kiểm tra, nên chưa xác nhận kết nối model thật. Không tạo phản hồi giả trong sản phẩm khi thiếu key. Bộ kiểm thử dùng provider/HTTP fixture có kiểm soát; ảnh hội thoại có `test-model` là dữ liệu kiểm thử.

## Kiểm chứng

Chạy `npm test`, `npm run build`, và từ frontend chạy `node scripts/verify-home.mjs` khi hai server đang chạy. Kiểm tra cấu hình dùng ghi API thật rồi khôi phục giá trị ban đầu. Browser script được thiết kế cho môi trường chưa có API key.

Bằng chứng ở `screenshots/ceo-chat/`: welcome desktop, hội thoại, tham vấn đội ngũ, form cấu hình, responsive 1024/768/375/320 và `verification.json`.

Áp dụng token/design system hiện có, Be Vietnam Pro, cobalt/mint, form native có nhãn và focus, dialog hỗ trợ bàn phím. Giữ cấu trúc ứng dụng làm việc; các quy tắc marketing như hero từng màn, ảnh stock và hiệu ứng trang giới thiệu của Taste không áp dụng cho tính năng chat này. Không báo Taste gate PASS khi chưa chạy gate phù hợp.
