GATE: OPEN 41 (rounds used up)

# Agent Office / Duy Nguyen — Daylight redesign

Ngày 16/12/2026. Loại sản phẩm: software, ứng dụng văn phòng 3D tương tác. Thương hiệu người dùng xác nhận: **Duy Nguyen**, monogram **DN** tự tạo. Không dùng thương hiệu trong mockup làm tên công ty.

## Kết quả

- Đã đọc đầy đủ UI/UX Pro Max và Taste; cập nhật DESIGN_SYSTEM.md trước khi sửa UI.
- Fresh Daylight & Cobalt Playground: nền trắng/xanh nhạt, primary cobalt, mint/vàng/coral theo vai trò, font Be Vietnam Pro đủ dấu tiếng Việt, sidebar72px, header gọn, scene trung tâm, ba card aside riêng.
- Thay vật liệu/ánh sáng: sàn birch plank instanced, tường mint với tên Duy Nguyen, ghế và áo có màu, cây xanh/chậu sáng, tranh pastel, sticky notes, thảm xanh và đôn vàng.
- Giữ nguyên OfficeSimulation, navigation, pose, queue/workflow, collision footprints và vị trí bàn/ghế. Camera chỉ điều chỉnh hệ số fit mặc định cho bố cục mới để không cắt mô hình; các lệnh zoom/pan/orbit/focus/reset/fullscreen giữ nguyên.
- Backend Express hiện có không đổi. Chỉ Demo, chưa kết nối AI.

## File chính

- `frontend/src/pages/OfficePage.jsx`: rail/header, timeline badge, role identity trong bảng/roster/profile, giữ handler chức năng hiện có.
- `frontend/src/styles/tokens.css`, `office.css`, `design-system.css`, `index.css`: palette, typography, layout, focus/press/mobile, dọn các override office cũ.
- `frontend/src/features/office/palette.js`: nguồn màu vai trò dùng chung UI/3D; `layout.js` chỉ map màu áo qua palette, không đổi tọa độ/vật cản.
- `frontend/src/three/furniture/Desk.jsx`, `OfficeInterior.jsx`: vật liệu và decor; `scenes/OfficeScene.jsx`: daylight; `cameras/OfficeCamera.jsx`: fit composition.
- `frontend/src/main.jsx`, `frontend/package.json`, `package-lock.json`: font Google Fonts qua Fontsource phục vụ cục bộ.
- `frontend/index.html`, `frontend/public/favicon.svg`: metadata và monogram DN.
- `frontend/scripts/verify-office.mjs`: thêm biến output để giữ bộ bằng chứng cũ và mới riêng biệt; không thay các assertion chức năng.

## Kiểm tra thực tế

- `npm run build`: PASS. Vite còn cảnh báo chunk scene khoảng1.08MB /299KB gzip; scene vẫn lazy-load. Không giấu cảnh báo.
- `npm test`: **15/15 PASS** (7 kiểm tra trang quản lý và8 simulation/navigation/pose/workflow).
- Chrome/WebGL thật: **PASS**, `screenshots/office-daylight/verification.json`: 8 model người nhiều khớp, hoạt ảnh độc lập, pointer/keyboard chọn, fullscreen, pan/focus/reset, di chuyển/khu trao đổi/về bàn/pause Agent, Demo workflow, tab danh sách↔3D, low quality, reduced motion và WebGL fallback. Không lỗi JavaScript ngoài context-loss chủ động kiểm tra. Mẫu đo ngắn khoảng141FPS trên RTX4050 chỉ là tín hiệu hoạt động renderer, không phải benchmark dài hạn.
- Bản cuối sau chỉnh chữ footer/pill/branding: `screenshots/office-daylight/design-audit.json` **PASS** tại1280/1440/1920/375/320px; không tràn ngang, HUD camera không đè trạng thái, primary solid cobalt, tên Duy Nguyen, mobile quality/workflow≥44px, pill không bị bẻ giữa tên; contrast footer≈6.99:1.
- Đã xem ảnh desktop1280/1440 và mobile375. Ảnh cuối `final-1280.png`, `final-1440.png`, `final-1920.png`, `final-375.png`, `final-320.png`; `preview.png` là bản gửi trong lúc làm. `actual-motion.webm` ghi chuyển động scene thật trong regression, trước lần đổi tên trên tường cuối cùng.

## Taste và các giới hạn

Một lượt gate cho yêu cầu redesign mới, giới hạn1round; đã kết thúc OPEN41, không báo PASS giả, không sửa kit, không tạo waiver để giấu finding. Gate giữ snapshot build tại thời điểm chạy. Sau gate sửa riêng contrast footer được phát hiện thật, kết hợp các chỉnh pill không bẻ tên/tên tường đã chuẩn bị trong lúc gate chạy; build và audit mục tiêu đã chạy lại. Con số41 dưới đây là lịch sử nguyên bản của gate, không phải khẳng định41 lỗi chức năng trong ứng dụng cuối.

Quyết định thiết kế: palette và font theo brief có sẵn thay cho deal ngẫu nhiên; app shell + scene thật thay landing hero/section100vh/moment. Màu role sáng giữ cho áo và dot; pill dùng sắc độ tối hơn để đọc được trên nền trắng. Workflow text #475569 trên #EFF6FF đạt6.96:1, vượtAA4.5:1 nhưng thấp hơn mốc7:1 riêng của Taste. Footer cũ #64748B trên #F3F6FA4.39:1 đã sửa thành #475569, audit cuối6.99:1. Canvas/HUD là overlay có chủ đích, không phải chữ bị che. Các token shader bị lint là cú pháp Three.js đi kèm, thực tế WebGL đã render/animate đầy đủ; không sửa bundle thư viện theo heuristic của checker.

Copy/voice: ngắn, tiếng Việt trực tiếp, tên nhiệm vụ/chức năng cụ thể; các dòng Demo ghi đúng trạng thái. Dữ liệu8Agent/timeline lấy simulation, không bịa khách hàng/KPI. Tên Duy Nguyen do người dùng cung cấp, không phải tên tự đặt cần tìm thương hiệu. Không thêm ảnh stock, dữ liệu thật, địa chỉ, liên hệ hoặc form gửi ra ngoài. Native dialog Demo chỉ kích hoạt simulation cục bộ. Không có canonical domain vì chưa xuất bản website.

Quy trình browser: gate của Taste chạy ChromeCPU riêng để đánh giá tĩnh; regression Playwright bổ sung dùng Three scene graph/renderer thật vì yêu cầu là người di chuyển và thao tác có tác dụng, ảnh tĩnh không đủ chứng minh. Đây là kiểm tra bổ sung theo yêu cầu sản phẩm, không thay bộ gate bằng kết quả giả. Không chạy đầy đủ marketing layout/perf scripts lần nữa; gate đã hết round; báo cáo không tuyên bố các kiểm tra đó PASS.

Font Be Vietnam Pro/Inter OFL; LucideISC; Three/Fiber/DreiMIT; model/decor/pose tự dựng, chưa dùng GLB cao cấp. Chi tiết ASSETS_LICENSE.md. Người procedural còn đơn giản hơn ảnh mockup.

## Tất cả FAIL nguyên bản của gate

1. **shader-lint** (1440px): a shader uses "sampler3D" as a name (line 2: uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty

   Vị trí: `assets/OfficeScene-CZLol-bH.js "sampler3D"`

2. **shader-lint** (1440px): a shader uses "sampler2DShadow" as a name (line 11: uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty

   Vị trí: `assets/OfficeScene-CZLol-bH.js "sampler2DShadow"`

3. **shader-lint** (1440px): a shader uses "common" as a name (line 2: #include <common>): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty

   Vị trí: `assets/OfficeScene-CZLol-bH.js "common"`

4. **hero-fill** (1440px): the next section shows on the first screen: it starts at 133px on a 900px screen (the hero ends at 925px)

   Vị trí: `main#office-main > div.office-main-grid > aside.office-side-panel "Đội ngũ trong văn phòng"`

5. **flush** (1440px): its button sits 0px above the lower edge of div.office-main-column, where the ground changes to aside.office-side-panel

   Vị trí: `div.office-main-column > div.office-simulation-controls > div.office-play-controls > button.button.secondary "Tạm dừng"`

6. **flush** (1440, 390px): its first line sits 0px under the top edge of aside.office-side-panel, where the ground changes

   Vị trí: `main#office-main > div.office-main-grid > aside.office-side-panel > section.office-summary "Đội ngũ trong văn phòng 08 Agent 01 Di c"`

7. **flush** (1440, 390px): its last line sits 0px above the lower edge of aside.office-side-panel, where the ground changes to section#office-roster

   Vị trí: `main#office-main > div.office-main-grid > aside.office-side-panel > section.office-workflow "Luồng công việc Demo Giao việc cho CEO v"`

8. **overlap-text** (1440, 390px): lies over the text "Đang mô phỏng" (div.office-scene-label > span:nth-of-type(2))

   Vị trí: `div.office-stage > div.office-canvas > div > canvas`

9. **text-only** (1440, 390px): the closing section is only text: no picture, icon, mock or effect in it

   Vị trí: `section#office-roster "Đội ngũ 8 Agent"`

10. **button-styles** (1440, 390px): 3 button styles on the page: soft, fill #2563eb, outline #2563eb x1 ("Giao nhiệm vụ Demo"); soft, fill #ffffff, outline #93c5fd x1 ("Chạy một nhiệm vụ Demo"); soft, fill #ffffff, outline #cbd5e1 x9 ("Tạm dừng")

   Vị trí: `(the page)`

11. **button-styles** (1440, 390px): one button style (soft, fill #ffffff, outline #cbd5e1) in 2 heights: 40, 68px ("CE CEO Phân tích" 68px, "Tạm dừng" 40px)

   Vị trí: `section#office-roster > div.office-roster-grid > button:nth-of-type(1) "CE CEO Phân tích"`

12. **heading-scale** (1440, 390px): the figure "08" is set at 24px, larger than the section headings (h2 16px); 2 more like it

   Vị trí: `section.office-summary > div.office-summary-metrics > div:nth-of-type(1) > strong "08"`

13. **off-grid** (1440px): left edge at 72px, 24px off the page margin at 96px (4 elements, like div.office-stage)

   Vị trí: `div#root > div.app-shell.office-app > div.app-content > header.app-header.office-header "Văn phòng Agent Duy Nguyen Đội ngũ của b"`

14. **right-edge** (1440px): its right edge runs 24px past the content's right edge (1416px, where 4 boxes end)

   Vị trí: `div#root > div.app-shell.office-app > div.app-content > header.app-header.office-header "Văn phòng Agent Duy Nguyen Đội ngũ của b"`

15. **text-contrast** (1440, 390px): body text in #475569 on #eff6ff reads 6.96:1 (needs 7:1)

   Vị trí: `div.office-main-grid > aside.office-side-panel > section.office-workflow > p "Giao việc cho CEO và quan sát các vai tr"`

16. **text-contrast** (1440, 390px): a caption, label or muted line in #64748b on #f3f6fa reads 4.39:1 (needs 4.5:1); 2 like it, like "Demo cục bộ · Không gọ"

   Vị trí: `main#office-main > footer.office-page-footer > span:nth-of-type(1) "Văn phòng 3D tương tác · 8 nhân vật độc "`

17. **run-on** (1440px): "Đội ngũ | 8 Agent": the heading runs its first sentence into the grey second one with no stop

   Vị trí: `section#office-roster > div.office-roster-heading:nth-of-type(1) > h2 "Đội ngũ 8 Agent"`

18. **moment-none** (1440px): a software page (--type) deals no moment: every kind carries one, two on a long page (moments.md)

   Vị trí: `(the page)`

19. **hero-screen** (1440px): the hero ends at 925px on a 900px screen, 25px below the fold: it ends at the fold, 1px either way (SR-1)

   Vị trí: `main#office-main > div.office-main-grid "Văn phòng 3DDanh sách AgentChất lượng đồ"`

20. **section-height** (1440px): the section is 35px tall (0 screens), 865px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)

   Vị trí: `main#office-main > footer.office-page-footer "Văn phòng 3D tương tác · 8 nhân vật độc "`

21. **section-height** (1440px): the section is 238px tall (0.3 screens), 662px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)

   Vị trí: `section#office-roster "Đội ngũ 8 AgentTìm Agent trong văn phòng"`

22. **one-section** (1440px): the screen at scroll 133px (the top of section 1) shows 84px of section 2 and the heading of section 2 whole and the content of 2 sections, over 24px each beside section 1: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)

   Vị trí: `section#office-roster > div.office-roster-heading > h2 "Đội ngũ 8 Agent"`

23. **one-section** (1440px): a <div> sits directly in <main>: every part of <main> is a <section> (SR-4)

   Vị trí: `main#office-main > div.office-main-grid "Văn phòng 3DDanh sách AgentChất lượng đồ"`

24. **one-heading** (1440px): the hero holds an h2 (3): its heading is the h1, and an h2 opens the next section (SR-5)

   Vị trí: `aside.office-side-panel > section.office-summary > div.office-panel-heading > h2 "Đội ngũ trong văn phòng"`

25. **one-heading** (1440px): headings of two sections show whole on one screen at 5 of 7 scroll positions (71.4%; at scroll 100, 150, 200, 250px), here with "Đội ngũ trong văn phòng": at most 3% on a desktop (SR-5)

   Vị trí: `section#office-roster > div.office-roster-heading > h2 "Đội ngũ 8 Agent"`

26. **container-edges** (1440px): the nav's content runs 96px from the left and 24px from the right (read from its outermost blocks: no .wrap): 96 and 24px are not one margin (one container, equal margins, 2px either way) (SR-6)

   Vị trí: `div#root > div.app-shell.office-app > div.app-content > header.app-header.office-header "Văn phòng AgentDuy NguyenĐội ngũ của bạn"`

27. **container-edges** (1440px): the content of section 1 runs 96px from the left and 24px from the right (read from its outermost blocks: no .wrap): 96 and 24px are not one margin (one container, equal margins, 2px either way) (SR-6)

   Vị trí: `main#office-main > div.office-main-grid "Văn phòng 3DDanh sách AgentChất lượng đồ"`

28. **container-edges** (1440px): the content of section 2 runs 117px from the left and 45px from the right (read from its outermost blocks: no .wrap): the page's container starts at 96px; 117 and 45px are not one margin (one container, equal margins, 2px either way) (and 1 more like it: "Văn phòng 3D tương tác ·") (SR-6)

   Vị trí: `section#office-roster "Đội ngũ 8 AgentTìm Agent trong văn phòng"`

29. **container-edges** (1440px): a <div> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)

   Vị trí: `div#root "Đến văn phòngDNVăn phòng 3DNhiệm vụ Demo"`

30. **container-edges** (1440px): the h2 starts 926px right of the container's left: every h1 and h2 starts on it, 2px either way (SR-6)

   Vị trí: `aside.office-side-panel > section.office-summary > div.office-panel-heading > h2 "Đội ngũ trong văn phòng"`

31. **container-edges** (1440px): the h2 starts 926px right of the container's left: every h1 and h2 starts on it, 2px either way (and 1 more like it: "Luồng công việc Demo") (SR-6)

   Vị trí: `aside.office-side-panel > section.office-activity > div.office-panel-heading > h2 "Hoạt động mô phỏng"`

32. **container-edges** (1440px): a box over half the container wide runs 96-977px, not on the container's lines at 96-1416px (SR-6)

   Vị trí: `main#office-main > div.office-main-grid > div.office-main-column > div.office-stage "Văn phòng 3DDanh sách AgentChất lượng đồ"`

33. **no-visual** (390px): no picture, effect or mock in this section; a feature section needs a visual

   Vị trí: `main#office-main > div.office-main-grid > aside.office-side-panel "Đội ngũ trong văn phòng"`

34. **off-grid** (390px): left edge at 16px, 4px off the page margin at 12px (3 elements)

   Vị trí: `div.app-content > header.app-header.office-header > div.header-end > span.demo-label "Demo · Chưa kết nối AI"`

35. **off-grid** (390px): left edge at 16px, 4px off the page margin at 12px (3 elements)

   Vị trí: `div.app-content > header.app-header.office-header > div.header-end > button.button.primary "Giao nhiệm vụ Demo"`

36. **off-grid** (390px): left edge at 16px, 4px off the page margin at 12px (3 elements)

   Vị trí: `header.app-header.office-header > div.office-header-title > div > h1 "Văn phòng Agent"`

37. **off-grid** (390px): left edge at 16px, 4px off the page margin at 12px (3 elements)

   Vị trí: `div.app-content > header.app-header.office-header > div.office-header-title > p "Đội ngũ của bạn, cùng làm việc trong một"`

38. **off-grid** (390px): left edge at 29px, 17px off the page margin at 12px (3 elements, like button.button.secondary); 8 more in this section off the grid too (div.office-summary-dept at 29px, span.office-event-marker at 33px, span.office-event-marker at 33px, span.office-event-marker at 33px, ...)

   Vị trí: `aside.office-side-panel > section.office-summary > div.office-summary-metrics > div:nth-of-type(1) "08 Agent"`

39. **off-grid** (390px): left edge at 35px, 23px off the page margin at 12px (3 elements, like button.button.secondary)

   Vị trí: `div.office-main-column > div.office-simulation-controls > label.office-autoplay > span "Tự động trao đổi"`

40. **off-grid** (390px): left edge at 25px, 13px off the page margin at 12px (3 elements, like span:nth-of-type(1)); 4 more in this section off the grid too (button:nth-of-type(3) at 25px, button:nth-of-type(5) at 25px, button:nth-of-type(7) at 25px, h2 at 25px)

   Vị trí: `section#office-roster > div.office-roster-grid > button:nth-of-type(1) "CE CEO Phân tích"`

41. **container** (1440, 390px): no .wrap

   Vị trí: `page`


## WARN nguyên bản

1. **fold-cut**: a line of the hero text is sliced by the bottom of the first screen

2. **fold-cut**: the hero's button "Tạm dừng" is cut by the bottom of the first screen (25px of its 40px below the fold)

3. **copy-buttons**: "Giao nhiệm vụ Demo" does not start with a verb (book, buy, try, start, get, see...) (and 10 more like it: "Tạm dừng", "Chạy một nhiệm vụ Demo", "CE CEO Phân tích", "TL Tech Lead Rà soát", ...)

4. **copy-actions**: 11 different button labels on the page (at most 10)

5. **section-gaps**: the sections overlap by 792px

6. **one-screen**: 1 section is shorter than the screen, so the next one's heading or picture shows with it: "Đội ngũ trong văn phòng" is 612px of the 900px under the nav, and "Đội ngũ 8 Agent" shows below it

7. **skip-link**: the first Tab stop is "Đến văn phòng", not a skip link: a keyboard user tabs through the whole nav on every visit

8. **share-meta**: the head lacks og:image, twitter:card: a shared link shows no picture or title of its own

9. **flush**: its first line sits 19px under the top edge of section#office-roster, where the ground changes

10. **flush**: its button sits 17px above the lower edge of section#office-roster, where the ground changes to the footer

11. **flush**: its first line sits 18px under the top edge of footer.office-page-footer, where the ground changes

12. **label-centre**: its label sits 56px off-centre (7px of room at the left, 63px at the right) (and 7 more like it: "TL Tech Lead Rà soát", "FE Frontend Di chuyển", "BE Backend Làm việc", "DB Database Làm việc", ...)

13. **stranded-action**: stands 244px down from the nearest text of its block ("Tìm Agent trong văn phòng") (and 1 more like it: "DO DevOps Làm việc")
