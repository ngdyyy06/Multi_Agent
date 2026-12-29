# Agent Office — Duy Nguyen

Giao diện Fresh Daylight & Cobalt Playground: thương hiệu Duy Nguyen / DN, cobalt–mint–vàng, font Be Vietnam Pro, sidebar icon 72px và scene daylight. Palette vai trò dùng chung UI/3D trong `frontend/src/features/office/palette.js`.

Văn phòng tương tác bằng React, Vite, JavaScript, Three.js, React Three Fiber/Drei. Tám Agent có model người phân khớp, làm việc, đi lại và trao đổi. Văn phòng 3D là mô phỏng. Backend AI có chat, CEO tự phân việc, ngữ cảnh/bộ nhớ riêng cho từng Agent, công cụ sửa file, trao đổi và chạy kiểm thử thật trong workspace khi cấu hình API key.

Design System chính thức: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), được tổng hợp từ UI/UX Pro Max và Taste Skill theo yêu cầu người dùng. Token chung nằm trong `frontend/src/styles/tokens.css`.

## Chạy

Yêu cầu Node >=22.12. Từ thư mục gốc: npm install, sau đó npm run dev.

Mở http://127.0.0.1:5173/van-phong. /phong-ban cũng mở văn phòng; bảng quản lý ban đầu được giữ tại /quan-ly-phong-ban. Build: npm run build. Production preview: npm run preview. Kiểm thử: npm test.

Chat AI cần backend: sao chép `backend/.env.example` thành `backend/.env`, điền `AI_API_KEY`, rồi chạy `npm run dev:backend` trong terminal thứ hai. Health tại http://127.0.0.1:3001/api/health. Vite dev và preview đều proxy `/api` tới backend cục bộ. Khi đổi `.env`, khởi động lại backend. Chi tiết: [CEO_CHAT_REPORT.md](CEO_CHAT_REPORT.md).

## Điều khiển

- Góc isometric cố định. Chỉ nút Phóng to / Thu nhỏ thay đổi zoom; kéo, cuộn, chụm hai ngón và chuột phải không thay đổi camera.
- Không có nhãn tên thường trực. Hover nhân vật hiện tooltip; click mở inspector. Tab Danh sách Agent hỗ trợ tìm và chọn bằng bàn phím, không tự focus/zoom.
- Bấm pill trạng thái ở góc dưới trái để pause/resume. Icon thiết lập ở rail mở dialog tốc độ, reset và tự động trao đổi theo vai trò. Quality ở góc trên phải scene.
- Bàn CEO xoay để lưng hướng bảng Duy Nguyen và mặt nhìn vào phòng. Khách đứng trước bàn. Ba cụm bốn chỗ gồm8Agent thật và5chỗ dự phòng, không tăng counter bằng nhân vật giả.
- Mọi station/ghế/decor có footprint chung với scene. Agent rời ghế ra mép ngoài cụm, đi theo lối trống, chờ đối tác ở bàn/rảnh và trở về đúng ghế.
- Demo gồm12bước nghiệp vụ: CEO/Tech Lead → Frontend/Backend/Database → Code Review/QA → DevOps → Tech Lead/CEO. Tiến trình chờ chuyến đi/gặp/về bàn hoàn tất, không kết thúc bằng timer40giây. Chưa gọi AI.
- Mất WebGL chuyển sang bảng; nút thử lại tạo context mới. Tab ẩn tự dừng; reduced motion khởi tạo dừng.

## Cấu trúc

- src/pages/OfficePage.jsx: bố cục, panel và controls.
- src/features/office/layout.js: cấu hình bàn, vật cản, điểm đến và diện mạo.
- src/features/office/navigation.js: A*, footprint và segment.
- src/features/office/OfficeSimulation.js: state machine, queue, events và workflow Demo.
- src/stores/officeStore.js: bridge simulation/Zustand và telemetry renderer.
- src/three/characters/: model người, pose và IK chân.
- src/three/furniture/: nội thất, hình học/material dùng chung, sàn instanced.
- src/three/scenes/ và cameras/: Canvas, clock, light và camera.
- src/styles/office.css: layout, responsive và sidebar icon.

Các đường dẫn src ở trong frontend/. Three object/ref cập nhật theo frame; UI nhận snapshot khoảng 3Hz. Hình học/material dùng chung. Module 3D lazy-load.

## Kiểm tra browser

Sau khi chạy dev server, đứng trong frontend/ và chạy `node scripts/verify-reference-office.mjs` (hoặc alias `verify-office.mjs`). Chrome headless dùng WebGL/GPU để kiểm tra8model, animation, hướng CEO, hover-only tooltip, camera không đổi với gesture, chỉ2nút zoom, chọn không auto-focus, hành trình Frontend→Backend/về bàn, workflow đầy đủ, quality/fallback/reduced motion và responsive320–1920px. Bằng chứng tại `screenshots/office-reference/verification.json` và ảnh cùng thư mục. Có thể đổi thư mục bằng `OFFICE_TEST_OUTPUT`.

Model người là geometry procedural tự dựng, còn đơn giản hơn ảnh concept. Xem `REFERENCE_LAYOUT_REPORT.md` cho lần sửa bố cục/camera/đường đi mới nhất.

Xem DAYLIGHT_REDESIGN_REPORT.md cho lần thiết kế mới; IMPLEMENTATION_PLAN.md, OFFICE_3D_REPORT.md cho cơ chế 3D; ASSETS_LICENSE.md cho tài nguyên. IMPLEMENTATION_REPORT.md và kết quả Taste cũ mô tả trang bảng của lần trước, không phải nghiệm thu văn phòng mới.


## Ngoại hình Agent v2

Concept đã duyệt: `design/approved-character-concept.png`. Cả8Agent có profile riêng và model chibi mềm hơn, khuôn mặt/tóc/vest/blouse/cuffs/tay/giày chi tiết hơn. Xem `CHARACTER_UPGRADE_REPORT.md`. Trong frontend/, `node scripts/preview-characters.mjs` xuất lineup từ model thật và ảnh văn phòng; không thay scene sản phẩm. Ảnh cuối trong `screenshots/characters-v2/`.


## Home — làm việc với CEO

Mở `/` hoặc `/home`. Menu chung có Home, Văn phòng Agent (`/van-phong`), Danh sách Agent (`/agents`), active theo URL. Tab văn phòng/danh sách cũng đổi URL. Trang quản lý không còn nút/form giao nhiệm vụ Demo.

Home có tạo/chuyển cuộc trò chuyện, gợi ý điền nội dung, composer Enter/Shift+Enter, tin của Giám đốc căn phải và CEO căn trái, lưu lịch sử và draft riêng trên thiết bị. Gửi tin gọi backend `/api/chat`; lỗi được hiển thị cùng nút gửi lại, không tạo câu trả lời giả. Lưu trữ thất bại vẫn giữ nội dung trong phiên và báo lỗi.

Hội thoại mới mặc định **Tự thực thi**: CEO khảo sát dự án, tự chọn Agent và giao nhiệm vụ có phụ thuộc. Agent dùng công cụ đọc/sửa file, nhờ đồng nghiệp hỗ trợ, lưu bộ nhớ riêng và chạy npm scripts kiểm thử. QA nghiệm thu sau cùng; CEO tổng hợp kết quả. Giao diện hiển thị từng nhiệm vụ, file trước/sau, log kiểm thử, trao đổi và nút dừng. Lượt chạy tiếp tục ở backend khi bạn chuyển trang; tải lại trang khôi phục tiến độ theo ID.

Trong **Chỉ trao đổi**, mở **Tham vấn đội ngũ** để tự chọn chuyên gia phân tích bằng văn bản. Chế độ này không dùng công cụ sửa file. Các hội thoại cũ giữ chế độ này khi nâng cấp.

Bấm trạng thái CEO ở đầu chat hoặc model bên dưới mỗi Agent để chỉnh model, chỉ dẫn và bật/tắt. Có cùng form cấu hình trong inspector văn phòng / danh sách Agent và chi tiết phòng ban. Cấu hình lưu tại `backend/data/agents.json`, dùng chung giữa các trình duyệt truy cập backend đó. API key chỉ đặt trong môi trường backend. `AI_BASE_URL` mặc định `https://api.openai.com/v1`; có thể thay bằng dịch vụ tương thích Chat Completions; `AI_MODEL` là model mặc định cho các Agent chưa có cấu hình riêng.

Workspace thực thi mặc định là thư mục Multi-Agent này; đặt `AI_WORKSPACE_ROOT` thành đường dẫn tuyệt đối nếu muốn làm việc trên dự án khác. Đường dẫn được hiển thị ngay trên ô nhập. Backend cần khởi động lại sau khi đổi môi trường hoặc source; đã bỏ auto-watch để việc Agent sửa source không tự làm mất lượt chạy. Công cụ kiểm thử hỗ trợ các npm scripts `test`, `build`, `lint`, `typecheck`. Bộ nhớ riêng nằm tại `backend/data/runtime/memory/<agent-id>.json`, có thể xem trong phần cấu hình Agent. Chi tiết và giới hạn: [AUTONOMOUS_AGENTS_REPORT.md](AUTONOMOUS_AGENTS_REPORT.md).

Kiểm tra: `npm test` chạy cả frontend và backend; `npm run build`. Sau khi chạy frontend, trong frontend chạy `node scripts/verify-runtime.mjs` để kiểm tra CEO phân việc → sửa file → test lỗi → trao đổi/sửa lại → test/build PASS trên backend và workspace tạm thật; bằng chứng ở `screenshots/autonomous-agents/`. Model trong kiểm thử là fixture, không gọi dịch vụ ngoài. Script tự đóng server kiểm thử và xóa workspace tạm. Với hai server phát triển đang chạy và chưa có API key, `node scripts/verify-home.mjs` kiểm tra chat tư vấn cũ; bằng chứng ở `screenshots/ceo-chat/`.
