# Agent Office — Design System

Cập nhật 16/12/2026. Hướng thiết kế chính thức: **Fresh Daylight & Cobalt Playground**, theo brief và mockup mới của người dùng. Thay thế palette monochrome/olive và khoảng menu trống 232px trước đây.

## Skill và thứ tự ưu tiên

Đã đọc đầy đủ `C:/Users/ADMIN/.agents/skills/ui-ux-pro-max/SKILL.md` và `C:/Users/ADMIN/.agents/skills/design-taste-frontend/SKILL.md` (Taste 2.5.1) trước khi triển khai. Yêu cầu trực tiếp mới nhất → tài liệu này → khuyến nghị Skill phù hợp ứng dụng web.

UI/UX Pro Max: truy vấn `collaborative workspace playful daylight --design-system` trả Minimalism & Swiss Style, CTA cobalt, hover nhẹ, focus/contrast/reduced motion. Giữ hệ lưới và tính rõ ràng; bỏ preset landing hero/features và palette cam chủ đạo vì brief đã chỉ định màu. Truy vấn `Be Vietnam Pro --domain google-fonts` xác nhận font sans hỗ trợ Vietnamese/Latin. Dùng font Google Fonts qua package Fontsource phục vụ cục bộ, không phụ thuộc request Google lúc mở trang.

Taste: ưu tiên sản phẩm thật, tỷ lệ và căn chỉnh nhất quán, màu có mục đích, không glow/blur/gradient trang trí. Không ép ứng dụng thành landing page 100vh, marketing footer hay dealt moment. Scene 3D chuyển động là chức năng hiện có, không thêm hiệu ứng trang trí.

## Sản phẩm và phạm vi

React + Express; văn phòng Three.js/React Three Fiber thật là trung tâm. Chỉ thay UI, bố cục, typography và vật liệu/ánh sáng. Giữ nguyên simulation, đường đi, pose, workflow Demo, quality, camera, fullscreen, tab, pause, tốc độ, chọn Agent và WebGL fallback. Dữ liệu đội ngũ/timeline phải lấy từ simulation hiện tại. Không tạo hoạt động hoặc số liệu giả. Demo chưa kết nối AI được ghi rõ.

## Tokens

Nguồn CSS: `frontend/src/styles/tokens.css`. Màu vai trò dùng chung 2D/3D: `frontend/src/features/office/palette.js`.

| Vai trò | Giá trị |
| --- | --- |
| Canvas trang | #F3F6FA |
| Surface/header/sidebar | #FFFFFF |
| Surface hover | #F1F5F9 |
| Border / hover | #E2E8F0 / #CBD5E1 |
| Text chính/phụ/mờ | #0F172A / #475569 / #64748B |
| Primary / hover / chữ | #2563EB / #1D4ED8 / #FFFFFF |
| Tint workflow / border | #EFF6FF / #BFDBFE |
| Badge Demo nền/chữ/border | #FEF3C7 / #92400E / #FDE68A |
| Running dot | #10B981 |
| Scene sky | #EEF5FE; nền trời dịu #EBF3FE → #F8FBFF |
| CEO | #1E293B |
| Tech Lead | #EAB308 |
| Frontend | #2563EB |
| Backend, DevOps | #F97316 |
| Database | #FB7185 |
| QA | #14B8A6 |
| Code Review | #0EA5E9 |

Role swatch/shirt giữ chính xác màu brief; pill tên vai trò dùng nền màu tối hơn khi cần đạt contrast 4.5:1 (QA #0F766E, cam #C2410C, hồng #BE185D, vàng chữ #713F12 trên #FEF3C7). Màu không phải tín hiệu duy nhất: luôn có tên/trạng thái.

Mọi nút, avatar, badge, card nền đặc; Tên công ty **Duy Nguyen**, logo monogram **DN** tự dựng bằng chữ/hình học (không dùng logo SocGO). Badge Duy Nguyen nền #EFF6FF, chữ #2563EB, viền #BFDBFE; avatar DN cobalt. Không tím, dark mode, neon, glow, glassmorphism, gradient nút/avatar. Chỉ nền trời phía sau mô hình được dùng gradient rất nhẹ theo brief.

## Typography / spacing / shape

Be Vietnam Pro 400/500/600/700, đủ dấu tiếng Việt; font-display swap. Title 24px/1.4 700; section 16px/1.5 600; body 14px/1.6; metadata 12px/1.5. Mobile input/select 16px. Counter, timer, progress dùng tabular-nums. Giữ font 3D local Inter cho nhãn mô hình, không thay geometry/logic vì đổi UI.

Spacing 4/8/12/16/24/32/48. Desktop gutter 24px, gap giữa scene và aside 24px, aside gap 16px. Scene radius20, card16, metric12, control10, toolbar14. Shadow gọn: 0 2px 4px #0F172A06 và 0 1px 2px #0F172A08. Không bóng đổ lớn/mờ bao quanh panel.

## Bố cục

- Rail trái 72px, nền trắng, viền phải, fixed; logo hình học cobalt/vàng/mint; icon44px/radius12. Tooltip hover và focus; accessible name cho mọi nút. Mục chưa triển khai có thông báo rõ khi bấm, không dựng route giả.
- Header trắng một dải: title + badge, subtitle bên trái; Demo + CTA bên phải. Desktop cao104px, có thể wrap ở màn nhỏ.
- Desktop1280–1920: scene ~68%, aside ~32% (giới hạn aside420px). Scene cao khoảng viewport trừ header/gutter, tối thiểu560px. Tablet hẹp xếp aside xuống dưới. Mobile rail chuyển hàng ngang trên cùng, không chiếm chiều ngang scene.
- HUD: tab trái trên, quality phải trên; trạng thái trái dưới, camera giữa dưới. Camera giữ đủ 10 nút hiện có; chỉ chỉnh hệ số fit mặc định để mô hình không bị cắt trong bố cục mới, giữ nguyên mọi lệnh camera; thêm khoảng dọc giữa status và camera để không đè nhau. Hint di chuột đưa xuống ngoài scene.
- Aside3 card tách biệt: team, timeline, workflow tintblue. Khi chọn Agent, inspector thay đúng vị trí aside.
- Roster giữ dưới khu chính, tìm/chọn/focus hoạt động như cũ.

## 3D daylight

Giữ nguyên vị trí bàn, ghế, khu nghỉ/họp và collision footprint để không thay đổi đường đi. Sàn gỗ birch #E6D3B3, plank lệch mạch và sắc độ gỗ nhẹ. Tường #F9FAFB, mảng mint #99DFCB phía sau tên thương hiệu Duy Nguyen chữ trắng. Ghế cobalt/vàng/coral/mint xen kẽ, khung/monitor trung tính. Áo theo shared role palette. Cây xanh tươi, chậu gốm trắng; tranh pastel áp sát tường; sticky notes nhiều màu. Thảm tròn xanh pastel và đôn vàng, sofa xanh nhạt. Không thêm đồ vật vào lối đi.

Hemisphere daylight sáng, directional nắng nhẹ và fill dịu để bóng không xám tối; giữ quality/dpr/shadow controls hiện có. Vật liệu thật có roughness, không làm phát sáng.

## Tương tác và accessibility

Focus2px cobalt offset3; nút desktop40–44px, mobile44px. Hover150–180ms; press scale.98, reduced-motion bỏ transform/transition và mô phỏng tuân theo cơ chế pause hiện tại. Pointer/keyboard chọn Agent, có các nút thay gesture camera. Native form/dialog labels và fallback giữ nguyên. Không aria-live cho timer cập nhật liên tục; thông báo hành động dùng region có sẵn.

## Kiểm tra

Build Vite, toàn bộ unit tests hiện có; browser regression trên WebGL thật (8 người, joints, di chuyển, camera, workflow, tab, quality, fallback). Screenshot1280/1440/1920, mobile375 và kiểm tra overflow320. Soi ảnh thực tế: tỷ lệ scene, phân tầng chữ, màu nhất quán, HUD không che khu làm việc. Taste gate phản ánh quy tắc marketing không phù hợp được ghi riêng, không báo PASS giả hoặc sửa kit để qua kiểm tra.


## Nhân vật — concept được duyệt

Người dùng chốt concept Duy Nguyen: người trưởng thành phong cách chibi mềm, đầu lớn vừa phải, khuôn mặt/tóc/trang phục văn phòng chi tiết. 8 model 3D thật được dựng lại trên rig cũ; không dùng ảnh concept làm billboard. CEO suit charcoal, sơ mi trắng, cà vạt xanh và giày da; Frontend tóc bob/blouse cobalt/quần beige/sneaker; Backend overshirt coral/quần slate; QA tóc đuôi ngựa/kính/blouse mint/quần beige. Các vai trò khác có phối màu, tóc và phụ kiện riêng cùng họ phong cách.

Nguồn hình dáng render: `characterProfiles.js`, `CharacterRig.jsx`, `CharacterGeometry.jsx`. Màu vải dùng sắc độ cotton dịu trong cùng họ màu vai trò, riêng palette badge UI giữ nguyên. Khuôn mặt có mắt/iris/highlight, mũi, miệng, má/ tai; tóc có khối và strand; áo có cổ, khuy, viền, vest/lapel; bàn tay có ngón, giày có đế và dây. Static mesh ghép theo vật liệu, cache giới hạn8profile; rig không cấp geometry từng frame.

Giữ chiều dài xương chân/tay, hip/seat và state machine hiện có để hoạt động ngồi/đi/làm việc tiếp tục chạy. Tỷ lệ đầu/tóc và silhouette thay đổi trong footprint cũ. Ảnh AI là art direction; model runtime vẫn là geometry procedural, không cam kết giống từng chi tiết texture trong ảnh render.


## Bố cục phòng và camera cố định — yêu cầu mới nhất

Yêu cầu trực tiếp mới ưu tiên hơn phần giữ camera/đường đi trong brief đính kèm cũ. Dựng phòng theo bố cục ảnh: một bàn CEO riêng ở phía sau bên trái trước tường mint; ba cụm bàn trắng đối diện nhau (cụm điều phối/QA phía cửa sổ, cụm phát triển giữa trái, cụm dữ liệu/vận hành phía trước), cửa sổ lớn phía sau, góc nghỉ gọn bên phải với bàn tròn/ghế xanh/đôn vàng, bảng sticky notes treo tường, cây/khung tranh/tủ góc. Thương hiệu Duy Nguyen / DN được giữ theo tên người dùng đã chốt, không phục hồi SocGO.

Ảnh minh họa có nhiều người hơn counter8. Giữ đúng8Agent thật, dùng13vị trí bàn (CEO+3cụm4) để khớp bố trí, các ghế dự phòng không sinh thêm người hoặc số liệu giả. Layout/stations/decor và collision footprints dùng chung dữ liệu, tính cả ghế trống.

Camera isometric cố định: chỉ hai nút phóng to/thu nhỏ. Bỏ OrbitControls, drag/orbit/pan/wheel/pinch/double-click, nút focus/reset/fullscreen và tự focus khi chọn. Cuộn qua canvas vẫn cuộn trang bình thường. Chọn Agent chỉ mở inspector, không đổi camera. HUD zoom ở góc dưới phải; trạng thái mô phỏng là nút pause/resume ở góc dưới trái. Thiết lập mô phỏng/reset/speed/autoplay nằm trong dialog mở từ icon bánh răng; đội ngũ/search nằm ở tab Danh sách Agent, không tạo thêm roster bên dưới làm lệch ảnh.

Đường đi: từ ghế đứng dậy → điểm trống trước ghế → lối ra bên ngoài cụm bàn → hành lang tránh tất cả đồ đạc/người → điểm trao đổi cạnh bàn đối tác → quay về đúng ghế. Mỗi cột bàn thoát về mép ngoài cụm, không đi xuyên bàn đôi. Chỉ bắt đầu khi đối tác ở bàn và rảnh; giữ chỗ giao tiếp; trả lại trạng thái khi cuộc trao đổi kết thúc.

Nghiệp vụ: CEO↔Tech Lead; Tech Lead phân công các vai trò; Frontend↔Backend thống nhấtAPI; Backend↔Database thiết kế dữ liệu; Code Review↔developer rà soát; QA↔developer kiểm thử và QA→Tech Lead báo cáo; DevOps↔Backend/Database chuẩn bị triển khai. Không dùng chuyến thăm ngẫu nhiên sai vai trò. Luồng Demo chờ việc đi/gặp/về bàn thực sự hoàn tất mới chuyển bước; progress theo bước nghiệp vụ, không chạy hết bằng timer40giây trong khi Agent đang đi. Đây vẫn là simulation, không gọiAIthật.


Điều chỉnh nhãn theo yêu cầu mới: không có bảng tên luôn nổi trên đầu Agent; chỉ tooltip khi hover. Chọn Agent mở inspector; nhãn nhận diện vẫn có trong tab danh sách/timeline.


Hướng CEO bắt buộc: bàn/ghế/nhân vật dùng rotation=-π/2, CEO ngồi phía tây của bàn, mặt nhìn sang+X vào phòng; bảng Duy Nguyen ở tường phía tây sau lưng. Bàn CEO xoay toàn bộ, không chỉ xoay nhân vật. Điểm tiếp khách nằm phía trước bàn (phía đông). Tất cả seat/stand/exit/visit và collision bàn/ghế chuyển từ hệ tọa độ local sang world theo cùng rotation, tránh lệch đường đi khi xoay bàn.


## Home và điều hướng ứng dụng

Home tại `/` là nơi trao đổi với CEO. `/van-phong` để quan sát/quản lý Agent bằng văn phòng3D, `/agents` mở danh sách. Shared Sidebar dùng React Router NavLink, active từ URL và aria-current=page; chỉ một mục xanh. Chuyển tab văn phòng/danh sách cũng đổi URL, back/forward giữ đúng mục. Logo DN dẫn về Home. Không dùng menubutton hardcodeactive.

Bỏ mọi CTA/form giao nhiệm vụ Demo trên trang quản lý, thay card cuối bằng hướng dẫn mở Home. Giữ room/camera/animation/movement hiện có. Home nền trắng, khung lịch sử trái gọn, chat chính với typography30px/16px; composer ở cuối khung, trắng viền xám, primarycobalt, CEOavatar chữCE/navy. Không metriccard/gradient/glow. Responsive: lịch sử có disclosure trên mobile, composer không che tin cuối; textarea16px, focus rõ và Enter/Shift+Enter.

Backend hiện không có chatAPI: Home cho nhập/lưu tin nhắn vào cuộc trò chuyện và chuyển lịch sử cục bộ; trạng thái ghi rõ CEOAI chưa kết nối, tin nhắn chưa gửi. Không giả streaming, online, typing hoặc câu trả lờiAI. Nội dung user render text, không innerHTML. localStorage có kiểm tra dữ liệu và xử lý lỗi ghi; draft riêng từng cuộc trò chuyện.

Tin nhắn của Giám đốc căn phải, bong bóng cobalt/chữ trắng, tối đa85% khung (94% mobile); phản hồi CEO dành phía trái. Trạng thái chưa gửi căn phải dưới tin, không biến thành lời CEO.
