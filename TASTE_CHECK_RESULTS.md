Latest: Home frontend — GATE OPEN 28 (1/1 round). Full original findings and validation: [HOME_FRONTEND_REPORT.md](HOME_FRONTEND_REPORT.md). Composer accessibility refinements applied after audit; browser checks passed.

GATE: OPEN 41 (rounds used up)

Kết quả mới nhất16/12/2026: xem [DAYLIGHT_REDESIGN_REPORT.md](DAYLIGHT_REDESIGN_REPORT.md), có toàn bộ41FAIL và13WARN, phân biệt gate gốc với các kiểm tra thực tế đã PASS. Bản dưới đây là lịch sử trước redesign Daylight, không phải palette/ảnh mới nhất.

---

GATE: OPEN 39 (rounds used up)

Màn hình văn phòng 3D; 39 finding được giữ nguyên từ Taste. Không sửa file Skill hoặc shader Three.js để né checker. Kết quả này không phải PASS.

Sau lần gate, đã sửa nền đặc của hướng dẫn camera (contrast) và hai target mobile (42/40px → 44px). Kiểm chứng cuối: screenshots/office-final/design-audit.json. Các finding recipe landing page/false positive shader được giữ để xem đầy đủ.

- **shader-lint** — assets/OfficeScene-Cc9g0_T6.js "sampler3D": a shader uses "sampler3D" as a name (line 2: uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty
- **shader-lint** — assets/OfficeScene-Cc9g0_T6.js "sampler2DShadow": a shader uses "sampler2DShadow" as a name (line 11: uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty
- **shader-lint** — assets/OfficeScene-Cc9g0_T6.js "common": a shader uses "common" as a name (line 2: #include <common>): GLSL ES reserves it, so a strict GPU rejects the whole shader and the picture stays empty
- **hero-fill** — main#office-main > div.office-main-grid > div.office-main-column "Văn phòng 3D Danh sách Agent Chất lượng ": the next section shows on the first screen: it starts at 172px on a 900px screen (the hero ends at 148px)
- **flush** — main#office-main > div.office-main-grid > div.office-main-column > div.office-stage "Văn phòng 3D Danh sách Agent Chất lượng ": its first line sits 0px under the top edge of div.office-main-column, where the ground changes
- **flush** — div.office-main-column > div.office-simulation-controls > div.office-play-controls > button.button.secondary "Tạm dừng": its button sits 0px above the lower edge of div.office-main-column, where the ground changes to aside.office-side-panel
- **nav** — (the first screen): no nav bar across the top of the first screen (a header with the brand, the section links and the main action)
- **overlap-text** — div.office-stage > div.office-canvas > div > canvas: lies over the text "Đang mô phỏng" (div.office-scene-label > span:nth-of-type(2))
- **button-styles** — (the page): 3 button styles on the page: soft, fill #30362b, outline #30362b x1 ("Giao nhiệm vụ Demo"); soft, fill #fffefb, outline #c9c9be x2 ("Tạm dừng"); square, fill #fffefb x8 ("CE CEO Phân tích")
- **heading-scale** — section.office-summary > div.office-summary-metrics > div:nth-of-type(1) > strong "08": the figure "08" is set at 24px, larger than the section headings (h2 13px); 2 more like it
- **off-grid** — div#root > div.app-shell.office-app > div.app-content > header.app-header.office-header "Agent Office Văn phòng 3D Demo Chưa kết ": left edge at 232px, 24px off the page margin at 256px (6 elements, like h1)
- **contrast** — div.office-main-column > div.office-stage > div.office-scene-help > span "Kéo để xoay · Cuộn để thu phóng · Chuột ": body text over a effect reads at 2.5:1 at its worst tenth (needs 4.5:1), on a busy ground
- **section-gaps** — main#office-main > div.office-page-heading / main#office-main > div.office-main-grid > div.office-main-column: 27px between these sections, -78% against the median 125px
- **section-gaps** — main#office-main > div.office-main-grid > aside.office-side-panel / main#office-main > section.office-roster: 222px between these sections, +78% against the median 125px of gaps at a change of ground
- **run-on** — main#office-main > section.office-roster > div.office-roster-heading:nth-of-type(1) > h2 "Đội ngũ 8 Agent": "Đội ngũ | 8 Agent": the heading runs its first sentence into the grey second one with no stop
- **moment-none** — (the page): a software page (--type) deals no moment: every kind carries one, two on a long page (moments.md)
- **hero-screen** — main#office-main > div.office-page-heading "Văn phòng AgentĐội ngũ của bạn, cùng làm": the hero ends at 148px on a 900px screen, 752px above the fold: it ends at the fold, 1px either way (SR-1)
- **hero-screen** — main#office-main > div.office-main-grid "Văn phòng 3DDanh sách AgentChất lượng đồ": 728px of the next section shows on the first screen (from 172px on a 900px screen): nothing below the hero shows at load (SR-1)
- **section-height** — main#office-main > footer.office-page-footer "Văn phòng 3D tương tác · 8 nhân vật độc ": the section is 33px tall (0 screens), 867px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)
- **section-air** — main#office-main > div.office-main-grid / main#office-main > section.office-roster: 41px of air between the content of these two sections: 128-480px (64-600px WARN) (SR-3)
- **section-air** — main#office-main > section.office-roster > div.office-roster-grid "CECEOPhân tíchTLTech LeadRà soátFEFronte": a top border across 100% of the container, between the section's content: sections and their parts are told apart by air and ground, not lines (SR-3)
- **one-section** — main#office-main > section.office-roster > div.office-roster-heading > h2 "Đội ngũ 8 Agent": the screen at scroll 162px (the top of section 2) shows 215px of section 3 and the heading of section 3 whole and the content of 2 sections, over 24px each beside section 2: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)
- **one-heading** — aside.office-side-panel > section.office-activity > div.office-panel-heading > h2 "Hoạt động mô phỏng": the section holds 3 h2 headings: one per section, first in its .wrap (SR-5)
- **one-heading** — main#office-main > section.office-roster > div.office-roster-heading > h2 "Đội ngũ 8 Agent": headings of two sections show whole on one screen at 4 of 4 scroll positions (100%; at scroll 0, 50, 100, 150px), here with "Đội ngũ trong văn phòng": at most 3% on a desktop (SR-5)
- **container-edges** — div#root > div.app-shell.office-app > div.app-content > header.app-header.office-header "Agent OfficeVăn phòng 3DDemoChưa kết nối": the nav's content runs 294px from the left and 30px from the right (read from its outermost blocks: no .wrap): the page's container starts at 256px; 294 and 30px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
- **container-edges** — main#office-main > div.office-page-heading "Văn phòng AgentĐội ngũ của bạn, cùng làm": the content of section 1 runs 256px from the left and 24px from the right (read from its outermost blocks: no .wrap): 256 and 24px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)
- **container-edges** — main#office-main > div.office-main-grid "Văn phòng 3DDanh sách AgentChất lượng đồ": the content of section 2 runs 256px from the left and 24px from the right (read from its outermost blocks: no .wrap): 256 and 24px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (and 2 more like it: "Đội ngũ 8 AgentTìm Agent", "Văn phòng 3D tương tác ·") (SR-6)
- **container-edges** — div#root "Đến văn phòngAgent OfficeVăn phòng 3DDem": a <div> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)
- **container-edges** — aside.office-side-panel > section.office-summary > div.office-panel-heading > h2 "Đội ngũ trong văn phòng": the h2 starts 889px right of the container's left: every h1 and h2 starts on it, 2px either way (SR-6)
- **container-edges** — aside.office-side-panel > section.office-activity > div.office-panel-heading > h2 "Hoạt động mô phỏng": the h2 starts 889px right of the container's left: every h1 and h2 starts on it, 2px either way (and 2 more like it: "Luồng công việc Demo", x 758) (SR-6)
- **container-edges** — main#office-main > div.office-main-grid > div.office-main-column > div.office-stage "Văn phòng 3DDanh sách AgentChất lượng đồ": a box over half the container wide runs 256-1112px, not on the container's lines at 256-1416px (SR-6)
- **flush** — main#office-main > div.office-page-heading > button.button.primary "Giao nhiệm vụ Demo": its button sits 0px above the lower edge of div.office-page-heading, where the ground changes to div.office-main-column
- **no-visual** — main#office-main > div.office-main-grid > aside.office-side-panel "Đội ngũ trong văn phòng": no picture, effect or mock in this section; a feature section needs a visual
- **text-only** — main#office-main > section.office-roster "Đội ngũ 8 Agent": the closing section is only text: no picture, icon, mock or effect in it
- **cta** — main#office-main > section.office-roster "Đội ngũ 8 Agent": the last section before the footer ends with no button
- **off-grid** — div#root > div.app-shell.office-app > div.app-content > header.app-header.office-header "Agent Office Văn phòng 3D Demo": left edge at 20px, 12px off the page margin at 32px (9 elements, like h1)
- **off-grid** — div.office-main-column > div.office-simulation-controls > label.office-autoplay > span "Tự động trao đổi": left edge at 53px, 21px off the page margin at 32px (9 elements, like aside.office-side-panel)
- **right-edge** — div#root > div.app-shell.office-app > div.app-content > header.app-header.office-header "Agent Office Văn phòng 3D Demo": its right edge runs 12px past the content's right edge (378px, where 4 boxes end)
- **container** — page: no .wrap
