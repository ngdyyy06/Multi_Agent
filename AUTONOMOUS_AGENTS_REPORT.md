# CEO tự phân việc và Agent thực thi cục bộ

Đã triển khai runtime thực thi bằng công cụ, dùng model AI qua backend. Đây là bước tiếp theo sau chat tham vấn: CEO khảo sát dự án và giao việc, từng Agent có ngữ cảnh/bộ nhớ riêng, có thể sửa code, trao đổi với đồng nghiệp và chạy kiểm thử. Giao diện phản ánh trạng thái và bằng chứng từ runtime.

## Bắt đầu

1. Điền `AI_API_KEY` trong `backend/.env`; chọn model hỗ trợ function calling của Chat Completions. Có thể cấu hình model riêng cho 8 Agent trong UI.
2. `AI_WORKSPACE_ROOT` là đường dẫn tuyệt đối đến dự án cần làm việc. Nếu bỏ trống, runtime dùng chính thư mục Multi-Agent. Đường dẫn hiện trên composer và trên mỗi lượt chạy. Đổi môi trường cần khởi động lại backend.
3. Chạy `npm run dev:backend` và `npm run dev` từ thư mục gốc; mở http://127.0.0.1:5173/.
4. Tạo hội thoại mới, giữ **Tự thực thi**, nhập một yêu cầu có kết quả cụ thể. CEO sẽ tự chọn chuyên môn, bạn không cần tick từng Agent. CEO và QA cần được bật.
5. Theo dõi nhiệm vụ, file trước/sau, output/exit code kiểm thử và trao đổi giữa Agent. **Dừng thực thi** hủy công việc đang chạy, giữ những thay đổi đã ghi. **Chỉ trao đổi** tiếp tục hỗ trợ luồng chat tư vấn cũ.

Backend không còn chạy auto-watch: việc Agent sửa source của chính ứng dụng không tự khởi động lại server giữa nhiệm vụ. Khi muốn nạp source backend mới, khởi động lại thủ công.

## Cách thực thi

- CEO có vòng gọi model/công cụ để liệt kê/đọc dự án và gửi kế hoạch qua `submit_plan`. Mỗi nhiệm vụ có người phụ trách, chỉ dẫn cụ thể và phụ thuộc. Runtime xác thực Agent, ID và đồ thị, không chấp nhận vòng phụ thuộc.
- Từng Agent có vòng làm việc riêng: model chọn công cụ, runtime thực thi thật, kết quả công cụ quay lại ngữ cảnh của Agent để tiếp tục sửa/kiểm tra. `finish_task` chỉ ghi nhận kết quả hoặc vướng mắc công khai, không lưu suy luận nội bộ.
- Công cụ gồm `list_files`, `read_file`, `write_file`, `run_checks`, `ask_agent`, `remember`, `finish_task`. Ghi file yêu cầu nội dung cũ chính xác (`expectedContent`), tạo file dùng null; nếu file thay đổi thì Agent phải đọc lại. Không có công cụ xóa file hoặc shell tự do.
- `ask_agent` gọi một phiên model riêng của đồng nghiệp, có bộ nhớ và công cụ của người đó, sau đó trả kết quả về người gửi. Ví dụ QA gửi lỗi cho Frontend, Frontend sửa code, QA đọc kết quả và chạy test lại. Chặn trao đổi vòng, tối đa hai cấp hỏi đồng nghiệp.
- Bộ nhớ theo Agent và workspace, gồm ghi chú sự kiện/quyết định và kết quả nhiệm vụ, được lưu bền vững rồi nạp lại ở lượt chạy sau. UI cho xem các bản ghi trong phần cấu hình Agent. Đây là bộ nhớ ứng dụng cung cấp cho model, không phải model tự học hoặc thay trọng số.
- Mỗi kế hoạch có bước QA nghiệm thu cuối sau toàn bộ nhiệm vụ. Nếu có thay đổi file, runtime cần ít nhất một lượt `test` PASS sau lần ghi cuối và các loại kiểm tra đã chạy phải có kết quả mới, không lỗi. Lời khẳng định “test PASS” của model không thay thế được exit code. Model còn lượt thì có thể tiếp tục sửa/nhờ đồng nghiệp sửa rồi kiểm tra lại.
- CEO nhận kết quả nhiệm vụ, danh sách file và log kiểm thử để báo cáo. Runtime quyết định trạng thái cuối: completed, needs_review, failed, cancelled hoặc interrupted.

Các Agent có ngữ cảnh và bộ nhớ độc lập; thao tác trên workspace chung được điều phối tuần tự theo phụ thuộc để tránh ghi đè. Phiên hỗ trợ đồng nghiệp có thể chạy lồng trong phiên của người gửi. Không có tiến trình AI làm việc vô hạn khi không có yêu cầu.

## Công việc nền và lưu trữ

`POST /api/runs` trả 202 cùng ID, không giữ request HTTP mở tới khi làm xong. Runtime làm việc độc lập với kết nối trình duyệt. Client poll tiến độ, chống chạy lặp cùng ID tin nhắn và chỉ thêm một báo cáo CEO. Tải lại/chuyển hội thoại khôi phục run đang có, kể cả khi response tạo run trước đó bị thất lạc.

- `GET /api/runtime`: workspace, lỗi đường dẫn, giới hạn và run đang hoạt động.
- `GET /api/runs?conversationId=...`: lịch sử và tiến độ theo hội thoại.
- `GET /api/runs/:id`: nhiệm vụ, sự kiện, file trước/sau, checks và trao đổi.
- `POST /api/runs/:id/cancel`: hủy run.
- `GET /api/agents/:id/memory`: bộ nhớ Agent cho workspace hiện tại.

Dữ liệu ở `backend/data/runtime/runs/<id>.json` và `memory/<agent-id>.json`, ghi qua file tạm và hàng đợi. Thư mục này đã được ignore. Khi backend dừng bình thường, runtime hủy lượt gọi/tiến trình kiểm thử; sau khi khởi động lại, run chưa kết thúc được đánh dấu interrupted và không tự phát lại thao tác ghi file. File đã sửa được giữ nguyên, không tự rollback.

## Phạm vi và giới hạn

- Một run đang hoạt động cho workspace, tối đa 80 lượt AI, 160 công cụ, 16 vòng mỗi phiên Agent và 30 phút mỗi run. Mỗi script kiểm tra có timeout 120 giây; đầu ra log giữ 24.000 ký tự cuối. Nội dung đọc/ghi mỗi file tối đa 100 KB. Có thể dừng trước khi đạt giới hạn.
- Kiểm thử chạy `npm run test/build/lint/typecheck` tại thư mục package do Agent chọn, không nhận chuỗi shell tùy ý. Các npm scripts vẫn là mã dự án chạy bằng quyền của người dùng; đây không phải sandbox hệ điều hành. Chỉ chạy trên dự án tin cậy. Biến môi trường API key/token và cấu hình npm/test của tiến trình cha không được truyền xuống tiến trình kiểm tra.
- Công cụ file chặn đường dẫn ngoài workspace, symlink/junction, `.env`, khóa riêng, `.git`, dependency/build output và dữ liệu runtime. Không có công cụ triển khai, git push, gửi thư hoặc thao tác dịch vụ bên ngoài.
- Chưa có đăng nhập, hàng đợi phân tán, container sandbox, semantic/vector memory, làm việc song song trên các checkout hoặc tiếp tục chính xác từ bước tool sau khi process crash. Ứng dụng vẫn chạy cục bộ trên `127.0.0.1`.
- Văn phòng 3D mô phỏng độc lập; chuyển động không phải bằng chứng code/test thật. Bằng chứng thực thi nằm tại Home.
- Hiệu quả phân công và chất lượng code phụ thuộc model, yêu cầu và dự án. Nhiệm vụ vướng mắc/hết giới hạn được báo rõ, không chuyển thành completed bằng timer.

Giao thức công cụ được triển khai theo [hướng dẫn function calling chính thức](https://developers.openai.com/api/docs/guides/function-calling). Model/provider cần hỗ trợ phần Chat Completions có `tools`, `tool_calls` và `tool` messages.

## Kiểm chứng

`npm test`: 30 kiểm thử frontend và 17 kiểm thử backend đều PASS. `npm run build`: PASS; còn cảnh báo chunk scene 3D lớn của Vite.

`frontend/scripts/verify-runtime.mjs` chạy browser với backend thật, workspace tạm thật và provider function-calling fixture có kiểm soát. Đã kiểm tra:

1. CEO lập kế hoạch và tự giao Frontend nhiệm vụ.
2. Frontend đọc/sửa file thật, lưu ghi chú bộ nhớ.
3. QA chạy `npm test`, nhận exit 1; gửi lỗi cho Frontend qua `ask_agent`.
4. Frontend sửa lại code; QA chạy `npm test` và `npm run build`, nhận exit 0.
5. Báo cáo CEO được thêm một lần, reload không thực thi lại; bộ nhớ Agent được hiển thị trong inspector.
6. Dừng một run đang gọi model; responsive 1440/1024/768/375/320 không tràn ngang và không có lỗi JS.

Backend tests còn kiểm tra chống ghi đè, giới hạn đường dẫn, symlink/junction, cấu hình protected, test timeout, hủy cây tiến trình Windows, DAG, phục hồi sau restart, idempotency, giới hạn model và chặn lời khẳng định hoàn tất khi chưa có test thật.

Bằng chứng: `screenshots/autonomous-agents/verification.json`, welcome/completed/checks/files/memory/cancelled và ảnh các kích thước. `node scripts/verify-home.mjs` cũng PASS cho chat tư vấn cũ với backend phát triển chưa có API key.

**Chưa có API key thật trong môi trường hiện tại**, nên chưa xác nhận hành vi của model dịch vụ trên một yêu cầu thực tế. Fixture chỉ thay quyết định/response của model trong kiểm thử; thao tác file, tiến trình test/build, bộ nhớ, API và UI đều được chạy thật. Sản phẩm không dùng fixture khi thiếu key.
