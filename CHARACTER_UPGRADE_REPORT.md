# Agent Office — nhân vật v2

Thực hiện theo concept Duy Nguyen được người dùng chốt. Ảnh tham khảo giữ tại `design/approved-character-concept.png`. Đây là nâng cấp geometry runtime thật cho cả8Agent, không sử dụng ảnh tĩnh làm người.

## Thay đổi

- Tỷ lệ chibi người trưởng thành, đầu lớn hơn, mặt sculpt với mắt trắng/iris/pupil/highlight, mũi, môi cười, tai và chân mày.
- Tóc phủ theo hairline, khối fringe và strand; tóc bob/wavy/ponytail cho nhân vật nữ; tóc side-part/swept/textured cho các vai trò khác.
- CEO: suit charcoal, shirt trắng, lapel, tie, pocket square, kính và giày da. Frontend: blouse cobalt, bob, trousers beige, sneakers. Backend: shirt coral, pockets, watch, trousers slate. QA: blouse mint, kính, ponytail, trousers beige, loafers. Các vai trò khác có profile cùng họ phong cách.
- Cổ áo, khuy, viền, cuffs, belt, ngón tay, đồng hồ, đế/dây giày. Limb geometry liên tục quanh khớp để giảm khe hở kiểu capsule cũ.
- Giữ toàn bộ pose/nav/state machine và các điểm khớp phục vụ ngồi/đi/đánh máy/trao đổi. Vòng chọn chuyển sang cobalt đồng bộ giao diện.

## File

`frontend/src/three/characters/characterProfiles.js`:8profile render. `CharacterGeometry.jsx`: geometry dùng chung, curve cache và ghép các chi tiết tĩnh theo material. `CharacterRig.jsx`: mặt/tóc/outfit/tay/chân. `HumanAgent.jsx`: giữ loop điều khiển và interaction, thay mesh con. `features/office/layout.js`: bỏ appearance cũ đã không dùng; vị trí, desk, obstacles không đổi.

Assembly cache giới hạn các profile/side trong ứng dụng; khớp động tách riêng; không cấp geometry từng frame. Phiên bản model gắn userData.characterVersion=2 để audit runtime. Backend và UI2D không đổi.

## Xác minh

- Build Vite: PASS, scene lazy≈1.09MB /303KB gzip; vẫn có cảnh báo chunk lớn, không giấu.
- Unit tests:15/15 PASS.
- Browser regression: PASS trong `screenshots/characters-v2/verification.json`:8human meshes có hoạt ảnh độc lập, pointer/keyboard picking, camera, fullscreen, di chuyển/khu trao đổi/pause/về bàn, Demo workflow, tab, quality, reduced motion, WebGL fallback, responsive320–1024. Mẫu đo renderer ngắn≈141FPS trên RTX4050, không phải benchmark dài hạn.
- Sau tinh chỉnh hình dáng hông/giày/tóc cuối: build PASS; audit `model-audit.json` xác nhận8profile phiên bản2, mesh có vertex hữu hạn và không lỗi JavaScript; ảnh `office-final.png` và `lineup.png` dùng mesh mới nhất. Các chỉnh cuối chỉ geometry tĩnh, không đổi animation logic.
- `lineup.png`: render cận cảnh4model CEO/Frontend/Backend/QA từ clone mesh của scene thật, đặt neutral pose/ánh sáng studio để xem mặt. Không phải ảnh AI hoặc ảnh gắn vào canvas. `office-final.png`: screenshot trang thật. Video `actual-motion.webm` ghi regression trước tinh chỉnh hông/giày cuối.

## Phạm vi thẩm mỹ

Bản runtime là model procedural nhẹ theo hướng concept đã duyệt. Mức sculpt/texture vải/tóc vẫn đơn giản hơn ảnh concept AI; không khẳng định giống ảnh từng chi tiết hoặc chuyển trực tiếp ảnh thành GLB. Không cần account/credit ngoài, không tải model trả phí. Thay model rigged cao cấp về sau có thể tăng độ chi tiết, cần ghép lại bộ động tác với bàn/ghế.

Design System đã cập nhật mục Nhân vật. Không chạy lại marketing Taste gate vì lần này chỉ thay mesh3D, không thiết kế lại bố cục/controls; kết quả OPEN41 của UI trước được giữ trong DAYLIGHT_REDESIGN_REPORT.md, không tuyên bố Taste PASS mới. Ưu tiên xác minh scene/joints/animation thật và xem render theo yêu cầu người dùng.
