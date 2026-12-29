GATE: OPEN 39 (rounds used up)

# Agent Office — báo cáo văn phòng 3D

Đã chuyển màn hình chính từ bảng phòng ban sang văn phòng 3D thật theo phản hồi và ảnh tham chiếu. `/van-phong` và `/phong-ban` mở văn phòng; trang bảng ban đầu giữ tại `/quan-ly-phong-ban`.

## Design System và Skill

Đã đọc đầy đủ UI/UX Pro Max và Taste Skill trước lần áp dụng Design System. Các truy vấn, kết quả đã chọn, quy tắc xung đột và quyết định được lưu trong `DESIGN_SYSTEM.md`. Token thực thi: `frontend/src/styles/tokens.css`; áp dụng thống nhất vào cả trang văn phòng và bảng cũ bằng `index.css`, `office.css`, `design-system.css`.

Palette sau khi người dùng cho phép chỉnh màu: trắng ngà, xám đá, charcoal và olive xám tiết chế cho lựa chọn/trạng thái. Không tím, gradient, neon, dark mode, glassmorphism hay banner marketing. Panel thông tin phẳng; danh sách Agent dạng hàng, không dùng nhiều card KPI. Typography nhỏ đã tăng lên tối thiểu 12px; input mobile 16px. Dải menu trống vẫn được giữ.

## Không gian và nhân vật

- Canvas Three.js/React Three Fiber thực sự, không dùng ảnh hoặc video để giả lập.
- Sàn gạch instanced, tường cutaway, cửa kính trong, cây, đèn, tủ, bảng nhóm, khu trao đổi và khu nghỉ.
- CEO bàn riêng; Tech Lead vị trí riêng; sáu vai trò kỹ thuật còn lại theo hai dãy ba bàn. Mỗi bàn có ID và chủ sở hữu.
- Tám người độc lập, có đầu/mặt/tóc/kính, áo/quần, tay/bàn tay/chân/giày và các khớp.
- Model procedural tự dựng; chưa dùng GLB chuyên nghiệp, texture da chi tiết hoặc motion capture. Không báo độ chi tiết tương đương ảnh tham chiếu.

## Hành vi

- Pose theo trạng thái: idle, walking, sitting, standing up/down, typing, reading, thinking, talking, listening, reviewing, reporting, resting.
- Damping giữa pose. Nhịp chân theo quãng đường, IK hai đoạn chân; mục tiêu giảm trượt chân. Chưa coi đây là nghiệm thu motion-capture hoặc xử lý mọi va chạm skeletal.
- Đứng dậy, ghế lùi, ra lối đi, A* tránh footprint bàn/ghế/vật cản; đến Agent khác, CEO, khu trao đổi/nghỉ, quay về đúng ghế và ngồi.
- Queue cho lối hẹp: một Agent di chuyển tại mỗi thời điểm; các Agent khác tiếp tục animation làm việc/trao đổi. Không quảng cáo nhiều người đi đồng thời.
- Hover và click trực tiếp mesh người; cũng chọn được qua danh sách bằng bàn phím. Camera orthographic có zoom, xoay, pan bằng nút, focus, reset và fullscreen.
- Global pause, pause từng Agent, tốc độ 0.5×/1×/1.5×, reset, tự động trao đổi.
- Workflow Demo 40 giây: CEO → Tech Lead → Frontend/Backend → Code Review → QA → tổng hợp/báo cáo. Hoàn toàn mô phỏng, không gọi AI hoặc tạo mã nguồn thật.
- Quality thấp/trung bình/cao, lazy load scene, DPR/shadow giới hạn. Tab ẩn ngừng render; reduced motion khởi tạo dừng. WebGL mất context chuyển sang bảng.

## Cấu trúc file mới/chính

| File | Vai trò |
| --- | --- |
| `frontend/src/pages/OfficePage.jsx` | Bố cục văn phòng, inspector, controls và đội ngũ |
| `frontend/src/features/office/layout.js` | Registry bàn/chỗ đứng/vật cản/diện mạo |
| `frontend/src/features/office/navigation.js` | A*, kiểm tra point/segment và radius |
| `frontend/src/features/office/OfficeSimulation.js` | State machine, travel queue, dialogue, event và Demo workflow |
| `frontend/src/features/office/DemoTaskForm.jsx` | Form nhiệm vụ Demo, validation và thông báo |
| `frontend/src/features/office/OfficeErrorBoundary.jsx` | Bảo vệ ứng dụng khi render lỗi |
| `frontend/src/stores/officeStore.js` | Snapshot Zustand và telemetry scene/camera/renderer |
| `frontend/src/three/characters/HumanAgent.jsx` | Model người có khớp, hover/click, cập nhật ref |
| `frontend/src/three/characters/pose.js` | Các pose, gait và IK chân |
| `frontend/src/three/furniture/Primitives.jsx` | Geometry/material dùng chung |
| `frontend/src/three/furniture/Desk.jsx` | Bàn, màn hình, bàn phím, ghế theo Agent |
| `frontend/src/three/furniture/OfficeInterior.jsx` | Sàn instanced, tường, kính, nội thất và cây |
| `frontend/src/three/cameras/OfficeCamera.jsx` | Orthographic camera, controls và giới hạn |
| `frontend/src/three/scenes/OfficeScene.jsx` | Canvas, clock, lighting, quality và context loss |
| `frontend/src/styles/tokens.css` | Màu/type/space/radius/motion tokens |
| `frontend/src/styles/office.css` | Base layout văn phòng |
| `frontend/src/styles/design-system.css` | Quy tắc thống nhất theo Design System |
| `frontend/src/test/office.test.js` | Test navigation, collision, pose, workflow và dialogue |
| `frontend/scripts/verify-office.mjs` | Kiểm tra Chrome/WebGL, scene graph, controls, ảnh và video |

Đã sửa `frontend/src/main.jsx`, `frontend/index.html`, `frontend/package.json`, `package-lock.json`, `frontend/src/styles/index.css`, `README.md`, `IMPLEMENTATION_PLAN.md`, `ASSETS_LICENSE.md`. Các file bảng phòng ban được giữ để dùng lại.

## Luồng kỹ thuật và validation

`OfficeSimulation.update(delta)` điều khiển state; `beginNextTravel` lấy queue, `findPath` tìm A*, `move` cập nhật vị trí, `arrive` chuyển sang trao đổi hoặc quay ghế. `finishConversation` kết thúc đối thoại kể cả người dùng yêu cầu về bàn sớm. Điểm đến trong nội thất bị từ chối. Nếu chưa có đường, thử lại có throttle, không A* mỗi frame.

`samplePose` sinh góc khớp; `HumanAgent` áp vào Three object/ref với damping, không set React state từng frame. Pose được khởi tạo đúng ngay cả khi người dùng đang reduced motion/pause. `OfficeSimulation` phát snapshot khoảng 3Hz và khi có transition; UI đọc qua Zustand.

Form Demo chặn nội dung rỗng và chặn nhiệm vụ chạy chồng. Lỗi giữ nguyên dữ liệu nhập, có thông báo liên kết field và focus. Nhiệm vụ được ghi nhãn Demo từ đầu đến cuối.

Stack giữ đúng React/Vite/JavaScript/Tailwind/Three/Fiber/Drei/Zustand/Router. Lucide/Inter dùng cục bộ. Express backend tách riêng. Socket.IO Client đã chuẩn bị nhưng chưa kết nối backend. Playwright chỉ phục vụ kiểm tra, không nằm trong bundle ứng dụng.

## Kiểm chứng và giới hạn

- `npm run build`: thành công. Scene là lazy chunk khoảng 1.08MB minified / 299KB gzip; Vite có cảnh báo chunk >500KB. Không che cảnh báo bằng cách nâng ngưỡng.
- `npm test`: 15/15 qua, gồm 8 test office và 7 test phòng ban trước đó.
- Test đường đi: từ cả 8 bàn đến CEO/khu trao đổi/khu nghỉ; segment không đi vào footprint vật cản.
- Test mô phỏng 8 người đi theo queue đến khu trao đổi: không cặp người nào gần dưới 0.5m; đã thử vòng đi–về–xoay–ngồi.
- Test trình duyệt ban đầu: xác nhận 8 model, mỗi model có trên 30 mesh; các khớp đổi thực sự; đi bộ, pause, về bàn, focus, Demo task, responsive và fallback đều qua. Kết quả ban đầu trong `screenshots/office/verification.json`.
- Ảnh đầu tiên đã gửi người dùng trong lúc làm. Video là MediaRecorder ghi trực tiếp canvas đang render; không dùng làm tài nguyên phát lại trong sản phẩm.

Bộ kiểm tra cuối sau Design System ghi tại `screenshots/office-final/verification.json`. Không lấy kết quả cũ làm PASS cho thay đổi mới. Kết quả/FPS cuối được bổ sung ở dưới sau khi kiểm tra.

Chưa có backend AI thật, API CRUD, database, secret, workflow bền vững, sandbox coding hoặc đồng bộ socket. Menu vẫn để trống theo yêu cầu. Model/layout là bản procedural có thể tiếp tục nâng chi tiết; thêm Agent cần thêm bàn/điểm đứng trong cấu hình layout.

## Chạy và xem

Tại thư mục gốc: `npm install`, `npm run dev`, mở `http://127.0.0.1:5173/van-phong`. Build/test: `npm run build`, `npm test`. Đứng trong `frontend/`, chạy `node scripts/verify-office.mjs` để kiểm tra Chrome hiện có. Thêm `OFFICE_TEST_SOFTWARE=1` khi muốn ép SwiftShader.

Tài liệu tham khảo: [R3F hooks](https://r3f.docs.pmnd.rs/api/hooks), [Drei controls](https://drei.docs.pmnd.rs/controls/introduction), [Three migration guide](https://github.com/mrdoob/three.js/wiki/Migration-Guide). Nguồn và giấy phép trong `ASSETS_LICENSE.md`.

## Kết quả cuối

- Build production cuối thành công; 15/15 unit/component test qua. Chunk 3D vẫn được lazy load và vẫn có cảnh báo kích thước >500KB.
- Browser verification cuối: PASS tại screenshots/office-final/verification.json. 8 model người thực, mỗi model trên 30 mesh, khớp đổi theo frame. Đã thử hover/click mesh trực tiếp, chọn bằng Enter, global/individual pause, đi đến khu trao đổi rồi về bàn, focus/pan/reset, fullscreen, workflow Demo, quality thấp, reduced motion, context-loss fallback và chuyển bảng ↔ 3D.
- 1600px, 1024px, 768px, 390px, 375px và 320px: không phát hiện tràn ngang. Ảnh từng kích thước trong screenshots/office-final/.
- Mẫu đo ngắn khoảng 1.5 giây, quality trung bình, 1600×1050: khoảng 142 FPS với ANGLE/NVIDIA RTX 4050 Laptop GPU, Direct3D11. Đây không phải benchmark dài hoặc cam kết mọi thiết bị. Lần ép SwiftShader trước đó khoảng 6 FPS; không dùng CPU software renderer để tuyên bố hiệu suất GPU.
- Audit thiết kế cuối: PASS trong design-audit.json; quality select và nút workflow mobile đều cao 44px, không overflow tại 375/320px. Hint camera dùng chữ rgb(80,86,74) trên nền đặc rgb(255,254,251), không còn đặt chữ trực tiếp lên vùng 3D bận.
- Copy lint của trang render: 0 FAIL, 0 WARN.
- Nguồn và giấy phép được cập nhật, không dùng ảnh/video để giả văn phòng. Video actual-motion.webm được ghi từ canvas đang render.

## Taste: phần không đạt và cách đọc

Taste automated gate hiện OPEN 39, không phải PASS. Danh sách từng finding trong TASTE_CHECK_RESULTS.md và JSON gốc ở .taste-skill/gate.json. Không có waiver che lỗi.

Phần lớn finding là recipe landing page: hero 100vh, nav marketing, footer CTA, mỗi section một màn hình, container cân hai mép và hình/ảnh trong mọi section. Chúng xung đột application shell, khoảng menu trống và văn phòng trung tâm mà người dùng yêu cầu; không chuyển ứng dụng thành trang marketing để đáp ứng checker.

Ba shader-lint finding đánh dấu sampler3D, sampler2DShadow và include common trong bundle Three.js. Đây là kiểu sampler và include của thư viện, không phải shader tự viết đặt tên biến sai; render thật trên GPU và SwiftShader đã được kiểm tra. Không sửa shader chuẩn hoặc file Skill để xóa finding.

Finding overlap canvas/status xuất phát từ overlay HTML trên Canvas; chữ nằm trong panel nền đặc phía trên canvas và đã xem bằng ảnh. Khác biệt style giữa nút hành động và hàng chọn Agent là phân biệt loại control theo Design System, không phải các card marketing. Badge số Agent cạnh tiêu đề là count, không phải một câu run-on.

Hai WARN tap target và FAIL contrast của hint được sửa sau khi đọc kết quả. Design audit cuối xác nhận target 44px và nền đặc. Kết quả gate được lưu nguyên trạng; không tuyên bố các finding còn lại đã PASS.

## Media và tài liệu

- Ảnh cuối: screenshots/office-final/desktop-final.png, mobile-final.png.
- Clip thật: screenshots/office-final/actual-motion.webm.
- Ảnh focus/đi bộ: agent-detail.png, walking.png trong cùng thư mục.
- Design System: DESIGN_SYSTEM.md; cả hai Skill được xác nhận đã đọc đầy đủ ở đầu tài liệu.
- Vẫn là Demo và model procedural; chưa tích hợp backend AI/CRUD/database hoặc đạt độ chi tiết GLB của ảnh tham chiếu. Không có domain canonical, endpoint form thương mại, giá hoặc dữ liệu khách hàng được tự bịa.
