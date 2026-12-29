# Agent Office — kế hoạch văn phòng 3D

Kind: software/admin. Trắng–xám, vật liệu trắng ngà, màu da tự nhiên, Inter tiếng Việt. Áp dụng Taste Skill cho spacing, typography, focus và độ gọn; recipe landing page không phù hợp màn hình văn phòng.

## Phạm vi đã sửa theo phản hồi

Màn hình chính phải là văn phòng 3D thật có 8 người chuyển động. Giữ trang bảng trước ở /quan-ly-phong-ban. /van-phong và /phong-ban đều mở văn phòng. Dải menu trống: 232px desktop, 72px màn hình hẹp, 20px mobile.

## 1. Nền tảng

React/Vite/JavaScript/Tailwind, Zustand và React Router. Frontend/backend riêng. Backend vẫn chỉ scaffold Express, chưa có AI thật.

## 2. Không gian

Sàn instanced; tường cutaway, cửa kính, cây, tủ và đèn. Bàn CEO riêng phía cuối, bàn Tech Lead riêng. Sáu Agent còn lại theo hai dãy ba bàn; mỗi bàn có ID và chủ sở hữu. Khu trao đổi, bảng nhóm và khu nghỉ. Camera orthographic: orbit, pan, zoom, focus, reset, fullscreen.

## 3. Người và chuyển động

Model người tự dựng có mặt, tóc, kính, quần áo, tay/chân phân khớp. Tách pose/mesh/nội thất/camera/navigation. Pose idle, walking, sitting, standing up/down, typing, reading, thinking, talking, listening, reviewing, reporting, resting. Chuyển pose bằng damping; bước chân gắn quãng đường với IK hai đoạn.

Agent đứng dậy, ghế lùi, đi theo A* tránh footprint đồ đạc; đến bàn Agent/CEO, khu trao đổi/nghỉ; quay lại, xoay đúng hướng và ngồi xuống. Queue giữ một người di chuyển trên các lối hẹp mỗi thời điểm để tránh đi xuyên nhau. Những Agent khác vẫn có animation làm việc/trao đổi đồng thời.

## 4. Demo

Clock dùng delta time. Three object/ref cập nhật mỗi frame; snapshot UI khoảng 3Hz và khi transition. Log từ sự kiện mô phỏng. Có tự động trao đổi, pause toàn cục/từng Agent, tốc độ và reset. Workflow Demo qua CEO → Tech Lead → chuyên môn → Code Review → QA → báo cáo; không gọi AI hoặc tạo code thật.

Chất lượng thấp/trung bình/cao, lazy load, giới hạn DPR/shadow; mất WebGL chuyển về bảng. Tôn trọng reduced motion và dừng khi tab ẩn.

## Kiểm chứng

Unit test đường đi từ 8 bàn, các điểm đến, vòng đi–về–ngồi, collision 8 người, pause, pose, workflow. Browser WebGL kiểm tra mesh/joint thật, đi bộ, camera, controls, responsive, fallback. Ảnh và video ghi trực tiếp từ ứng dụng. Không tuyên bố đạt 45–60 FPS khi chưa đo GPU máy người dùng.

## Chưa triển khai

Menu, PostgreSQL, API CRUD, Socket.IO server, OpenAI/runtime/coding sandbox và vận hành thật. Model hiện là người procedural có khớp, chưa phải GLB/motion capture chuyên nghiệp. Thêm Agent cần mở rộng cấu hình bàn/chỗ đứng tại features/office/layout.js; thuật toán không phụ thuộc tên của 8 vai trò.

Tài liệu: https://r3f.docs.pmnd.rs/api/hooks ; https://drei.docs.pmnd.rs/controls/introduction ; https://threejs.org/docs/
