GATE: OPEN 28 (rounds used up: 1/1)

# Home frontend — 2026-12-16

Home provides CEO conversation history, separate drafts, and locally persisted messages. User messages appear as blue bubbles aligned to the right. Sidebar active state follows the URL, including browser Back/Forward. Office and Agent list are management views; Demo task launch buttons have been removed. Existing 3D scene and navigation are unchanged.

AI is not connected: messages are saved locally and visibly marked pending, with no fabricated CEO response.

Validation: production build passed; 24 unit tests passed; Home browser checks passed at widths 1440, 1024, 768, 375, 320; Office browser regression passed. Screenshots: screenshots/home/conversation.png and screenshots/home/375.png. Vite retains the existing large lazy 3D chunk warning.

Taste ran once against the production build. Its result remains OPEN and is not claimed as PASS. Many findings apply marketing page hero/section rules to this workspace. Following the audit, the composer received a visible label, explicit textarea keyboard focus outline and 44px send target. The original findings below are retained unchanged; no additional gate round was run. Functional browser checks were rerun after these changes and passed. Message alignment checks compare rendered bubble bounds to the row edge, avoiding browser-specific serialization of alignment keywords.

## Original Taste findings

### fails

```json
{
  "check": "hero-fill",
  "where": "main#home-main > section.ceo-chat \"CEO Agent\"",
  "msg": "the next section shows on the first screen: it starts at 153px on a 900px screen (the hero ends at 876px)",
  "fix": "let the hero fill the first screen alone (min-height: 100svh, less above it): nothing of the next section on load",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "hero-fill"
  ],
  "wheres": [
    "main#home-main > section.ceo-chat \"CEO Agent\""
  ]
}
```

```json
{
  "check": "flush",
  "where": "main#home-main > aside.chat-history > div.chat-history-note \"Lưu cục bộ trên thiết bị\"",
  "msg": "its last line sits -721px above the rule on top of section.ceo-chat",
  "fix": "give the section its padding at the edge where the ground changes (the closing call keeps a clear gap above the footer)",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "flush"
  ],
  "wheres": [
    "main#home-main > aside.chat-history > div.chat-history-note \"Lưu cục bộ trên thiết bị\""
  ]
}
```

```json
{
  "check": "text-only",
  "where": "main#home-main > section.ceo-chat \"CEO Agent\"",
  "msg": "the closing section is only text: no picture, icon, mock or effect in it",
  "fix": "give the section a visual: a photograph that fits, the real icons, or a UI fragment on a ground",
  "widths": [
    1440,
    390
  ],
  "from": "consistency",
  "ids": [
    "text-only"
  ],
  "wheres": [
    "main#home-main > section.ceo-chat \"CEO Agent\""
  ]
}
```

```json
{
  "check": "copy-headline",
  "where": "header.app-header.office-header > div.office-header-title > div > h1 \"Home\"",
  "msg": "\"Home\" does not name what is sold (khong gian chat lam viec voi ceo, khong, gian, chat, from flags); only the line under it does",
  "fix": "put the category noun in the h1 (and who it is for, or where), in 2 to 8 words",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "copy-headline"
  ],
  "wheres": [
    "header.app-header.office-header > div.office-header-title > div > h1 \"Home\""
  ]
}
```

```json
{
  "check": "copy-fact",
  "where": "header.app-header.office-header > div.office-header-title > div > h1 \"Home\"",
  "msg": "the first screen holds no number, price, date, place, platform or genre",
  "fix": "put one hard fact from the brief on the first screen: a number, a price, a date, the place, the platforms it runs on or a game's genre; take it from the brief or remove the claim",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "copy-fact"
  ],
  "wheres": [
    "header.app-header.office-header > div.office-header-title > div > h1 \"Home\""
  ]
}
```

```json
{
  "check": "heading-scale",
  "where": "section.ceo-chat > div.chat-scroll > div.chat-welcome > h2 \"Bắt đầu từ mục tiêu của bạn.\"",
  "msg": "an h2 at 32px, as large as the h1 (24px) or larger",
  "fix": "size headings by level: the h1 largest, one size per level, each level below the one above",
  "widths": [
    1440,
    390
  ],
  "from": "consistency",
  "ids": [
    "heading-scale"
  ],
  "wheres": [
    "section.ceo-chat > div.chat-scroll > div.chat-welcome > h2 \"Bắt đầu từ mục tiêu của bạn.\""
  ]
}
```

```json
{
  "check": "empty-area",
  "where": "main#home-main > aside.chat-history \"Cuộc trò chuyện Cuộc trò chuyện mới Các \"",
  "msg": "66% of the section is empty: 464px of empty rows between its content, in its 703px of rows (WARN over 35%, FAIL over 50%)",
  "fix": "fill the section: a picture or a second column beside the words, or more of its own content; the section stays one or two screens tall (T-height)",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "empty-area"
  ],
  "wheres": [
    "main#home-main > aside.chat-history \"Cuộc trò chuyện Cuộc trò chuyện mới Các \""
  ]
}
```

```json
{
  "check": "field-label",
  "where": "textarea#ceo-message",
  "msg": "a textarea[type=textarea] without a label you can see: its <label> is hidden",
  "fix": "put a <label for> with the field's name above it (references/system.md, Forms); a placeholder is no label",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "field-label"
  ],
  "wheres": [
    "textarea#ceo-message"
  ]
}
```

```json
{
  "check": "focus-ring",
  "where": ".chat-composer textarea:focus-visible",
  "msg": "\".chat-composer textarea:focus-visible\" in index-BlEyp8-N.css removes the focus outline and sets nothing in its place",
  "fix": "keep the kit's :focus-visible ring, or put a change of the same strength (a 2px line in --action) in the rule that removes it",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "focus-ring"
  ],
  "wheres": [
    ".chat-composer textarea:focus-visible"
  ]
}
```

```json
{
  "check": "focus-visible",
  "where": "textarea#ceo-message",
  "msg": "Tab stop 11, textarea \"\": it shows no change when focused",
  "fix": "keep the kit's ring (system.css :focus-visible, 2px in --action, there at once); a control that hides itself shows on focus",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "focus-visible"
  ],
  "wheres": [
    "textarea#ceo-message"
  ]
}
```

```json
{
  "check": "moment-none",
  "where": "(the page)",
  "msg": "a software page (--type) deals no moment: every kind carries one, two on a long page (moments.md)",
  "fix": "deal one (moments.mjs pick --page software) and mount it in its own section",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "moment-none"
  ],
  "wheres": [
    "(the page)"
  ]
}
```

```json
{
  "check": "hero-screen",
  "where": "main#home-main > aside.chat-history \"Cuộc trò chuyệnCuộc trò chuyện mớiCác cu\"",
  "msg": "the hero ends at 876px on a 900px screen, 24px above the fold: it ends at the fold, 1px either way (SR-1)",
  "fix": "make the hero exactly one screen (height: 100svh, its content fitted inside), never taller or shorter",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "hero-screen"
  ],
  "wheres": [
    "main#home-main > aside.chat-history \"Cuộc trò chuyệnCuộc trò chuyện mớiCác cu\""
  ]
}
```

```json
{
  "check": "hero-screen",
  "where": "main#home-main > section.ceo-chat \"CECEO AgentĐiều phối đội ngũ · Ban điều \"",
  "msg": "767px of the next section shows on the first screen (from 133px on a 900px screen): nothing below the hero shows at load (SR-1)",
  "fix": "end the hero at the fold so nothing of the next section shows at load (hero height: 100svh)",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "hero-screen"
  ],
  "wheres": [
    "main#home-main > section.ceo-chat \"CECEO AgentĐiều phối đội ngũ · Ban điều \""
  ]
}
```

```json
{
  "check": "section-height",
  "where": "main#home-main > section.ceo-chat \"CECEO AgentĐiều phối đội ngũ · Ban điều \"",
  "msg": "the section is 743px tall (0.8 screens), 157px short of one screen (900px): every section after the hero is one screen or two, 2px either way (SR-2)",
  "fix": "set the section to one screen or two (height: calc(var(--h,1) * 100vh), --h 1 or 2) and cut or split its content to fit",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "section-height"
  ],
  "wheres": [
    "main#home-main > section.ceo-chat \"CECEO AgentĐiều phối đội ngũ · Ban điều \"",
    "main#home-main > aside.chat-history \"Cuộc trò chuyệnCuộc trò chuyện mớiCác cu\""
  ]
}
```

```json
{
  "check": "section-air",
  "where": "main#home-main > section.ceo-chat > div.ceo-chat-heading \"CECEO AgentĐiều phối đội ngũ · Ban điều \"",
  "msg": "a bottom border across 100% of the container, between the section's content: sections and their parts are told apart by air and ground, not lines (SR-3)",
  "fix": "take the rule out: sections and their parts are parted by their ground and the air between them",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "section-air"
  ],
  "wheres": [
    "main#home-main > section.ceo-chat > div.ceo-chat-heading \"CECEO AgentĐiều phối đội ngũ · Ban điều \""
  ]
}
```

```json
{
  "check": "one-section",
  "where": "section.ceo-chat > div.ceo-chat-heading > div > h2 \"CEO Agent\"",
  "msg": "the screen at scroll 0px (stride 0) shows 743px of section 2 and the heading of section 2 whole and the content of 2 sections, over 24px each beside section 1: a screen shows one section (another may peek 8px, 24px WARN) (SR-4)",
  "fix": "make each section exactly one screen or two, so a screen shows one section and no neighbour peeks",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "one-section"
  ],
  "wheres": [
    "section.ceo-chat > div.ceo-chat-heading > div > h2 \"CEO Agent\""
  ]
}
```

```json
{
  "check": "one-section",
  "where": "main#home-main > aside.chat-history \"Cuộc trò chuyệnCuộc trò chuyện mớiCác cu\"",
  "msg": "a <aside> sits directly in <main>: every part of <main> is a <section> (SR-4)",
  "fix": "put every block of <main> in a <section>, and give a band its own section instead of a ground inside one",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "one-section"
  ],
  "wheres": [
    "main#home-main > aside.chat-history \"Cuộc trò chuyệnCuộc trò chuyện mớiCác cu\""
  ]
}
```

```json
{
  "check": "one-heading",
  "where": "section.ceo-chat > div.chat-scroll > div.chat-welcome > h2 \"Bắt đầu từ mục tiêucủa bạn.\"",
  "msg": "the section holds 2 h2 headings: one per section, first in its .wrap (SR-5)",
  "fix": "give each section one h2, first in its .wrap, and the hero only its h1",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "one-heading"
  ],
  "wheres": [
    "section.ceo-chat > div.chat-scroll > div.chat-welcome > h2 \"Bắt đầu từ mục tiêucủa bạn.\""
  ]
}
```

```json
{
  "check": "container-edges",
  "where": "main#home-main > section.ceo-chat \"CECEO AgentĐiều phối đội ngũ · Ban điều \"",
  "msg": "the content of section 2 runs 377px from the left and 25px from the right (read from its outermost blocks: no .wrap): 377 and 25px are not one margin; the margin is 64-120px at 1440px (one container, equal margins, 2px either way) (SR-6)",
  "fix": "use one container on every section and the nav (.wrap): one margin left and right, 64-120px on a desktop, 16-24px on a phone",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "container-edges"
  ],
  "wheres": [
    "main#home-main > section.ceo-chat \"CECEO AgentĐiều phối đội ngũ · Ban điều \""
  ]
}
```

```json
{
  "check": "container-edges",
  "where": "div#root > div.app-shell.office-app > div.app-content > header.app-header.office-header \"HomeDuy NguyenKhông gian làm việc của bạ\"",
  "msg": "the nav's content runs 96px from the left and 24px from the right (read from its outermost blocks: no .wrap): the page's container starts at 377px; 96 and 24px are not one margin (one container, equal margins, 2px either way) (SR-6)",
  "fix": "use one container on every section and the nav (.wrap): one margin left and right, 64-120px on a desktop, 16-24px on a phone",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "container-edges"
  ],
  "wheres": [
    "div#root > div.app-shell.office-app > div.app-content > header.app-header.office-header \"HomeDuy NguyenKhông gian làm việc của bạ\""
  ]
}
```

```json
{
  "check": "container-edges",
  "where": "div#root \"Đến cuộc trò chuyệnDNHomeVăn phòng Agent\"",
  "msg": "a <div> at the top of the page, outside header.nav, main, footer.closing and nav.actionbar (SR-6)",
  "fix": "build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "container-edges"
  ],
  "wheres": [
    "div#root \"Đến cuộc trò chuyệnDNHomeVăn phòng Agent\""
  ]
}
```

```json
{
  "check": "container-edges",
  "where": "main#home-main > aside.chat-history \"Cuộc trò chuyệnCuộc trò chuyện mớiCác cu\"",
  "msg": "the section needs exactly one in-flow child .wrap (it has 4 in-flow children, 0 .wrap) (and 1 more like it: \"CECEO AgentĐiều phối đội\") (SR-6)",
  "fix": "build the page as header.nav, a main of sections (each one in-flow .wrap plus background layers) and footer.closing",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "container-edges"
  ],
  "wheres": [
    "main#home-main > aside.chat-history \"Cuộc trò chuyệnCuộc trò chuyện mớiCác cu\""
  ]
}
```

```json
{
  "check": "container-edges",
  "where": "header.app-header.office-header > div.office-header-title > div > h1 \"Home\"",
  "msg": "\"Home\" runs 96-162px, outside the container lines of the nav at 377-1415px: full width is for background layers and grounds only (and 10 more like it: \"Không gian làm việc của \", \"Cuộc trò chuyện mới\", \"Lưu cục bộ trên thiết bị\") (SR-6)",
  "fix": "keep it inside the container lines (.wrap): full width is for background layers and grounds only",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "container-edges"
  ],
  "wheres": [
    "header.app-header.office-header > div.office-header-title > div > h1 \"Home\""
  ]
}
```

```json
{
  "check": "container-edges",
  "where": "section.ceo-chat > div.chat-scroll > div.chat-welcome > p.chat-eyebrow \"LÀM VIỆC CÙNG CEO\"",
  "msg": "1 text block starts on a left line at x 824, 447px from the container's left: text starts on the container's left, or on one split line (x 820, 908, 997) (and 7 more like it: x 750, \"Bắt đầu từ mục tiêucủa b\", x 723) (SR-6)",
  "fix": "start the text on the container's left, or on the one split line every split shares",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "container-edges"
  ],
  "wheres": [
    "section.ceo-chat > div.chat-scroll > div.chat-welcome > p.chat-eyebrow \"LÀM VIỆC CÙNG CEO\""
  ]
}
```

```json
{
  "check": "container-edges",
  "where": "main#home-main > section.ceo-chat > div.chat-compose-wrap > p.chat-compose-note \"Chưa kết nối AI. Tin nhắn được lưu cục b\"",
  "msg": "\"Chưa kết nối AI. Tin nhắn được l\" is set centred across 764px, over half the 1038px container: text that wide is set left (SR-6)",
  "fix": "set the text left (text-align: start)",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "container-edges"
  ],
  "wheres": [
    "main#home-main > section.ceo-chat > div.chat-compose-wrap > p.chat-compose-note \"Chưa kết nối AI. Tin nhắn được lưu cục b\""
  ]
}
```

```json
{
  "check": "container-edges",
  "where": "main#home-main > section.ceo-chat > div.chat-compose-wrap > form.chat-composer \"Tin nhắn cho CEOEnter để lưu · Shift + E\"",
  "msg": "a box over half the container wide runs 514-1278px, not on the container's lines at 377-1415px (SR-6)",
  "fix": "run the picture or box from the container's left line to its right line, or put it in a row or a split",
  "widths": [
    1440
  ],
  "from": "consistency",
  "ids": [
    "container-edges"
  ],
  "wheres": [
    "main#home-main > section.ceo-chat > div.chat-compose-wrap > form.chat-composer \"Tin nhắn cho CEOEnter để lưu · Shift + E\""
  ]
}
```

```json
{
  "check": "copy-actions",
  "where": "div.chat-scroll > div.chat-welcome > div.chat-starters > button:nth-of-type(3) \"Tổng hợp tiến độ\"",
  "msg": "3 actions in the hero (\"Lập kế hoạch dự án\", \"Phân tích yêu cầu\", \"Tổng hợp tiến độ\"); at most 2",
  "fix": "few actions, one wording: at most 2 in the hero, the main action word for word in nav, hero and close",
  "widths": [
    390
  ],
  "from": "consistency",
  "ids": [
    "copy-actions"
  ],
  "wheres": [
    "div.chat-scroll > div.chat-welcome > div.chat-starters > button:nth-of-type(3) \"Tổng hợp tiến độ\""
  ]
}
```

```json
{
  "check": "container",
  "where": "page",
  "msg": "no .wrap",
  "fix": "put the content in one .wrap",
  "widths": [
    1440,
    390
  ],
  "from": "layout",
  "ids": [
    "container"
  ],
  "wheres": [
    "page"
  ]
}
```

### warns

```json
{
  "check": "copy-headline",
  "where": "header.app-header.office-header > div.office-header-title > div > h1 \"Home\"",
  "msg": "the h1 has 1 word (2 to 8 read at a glance)",
  "fix": "put the category noun in the h1 (and who it is for, or where), in 2 to 8 words",
  "widths": [
    1440
  ],
  "from": "consistency"
}
```

```json
{
  "check": "copy-headings",
  "where": "section.ceo-chat > div.chat-scroll > div.chat-welcome > h2 \"Bắt đầu từ mục tiêu của bạn.\"",
  "msg": "\"Bắt đầu từ mục tiêu của bạn.\" names no product, part, place or section (the one brand line a page may have)",
  "fix": "name the thing in every heading: the product, a part, the place or a section noun",
  "widths": [
    1440
  ],
  "from": "consistency"
}
```

```json
{
  "check": "copy-buttons",
  "where": "div.app-shell.office-app > div.app-content > header.app-header.office-header > a.button.secondary \"Quản lý Agent\"",
  "msg": "\"Quản lý Agent\" does not start with a verb (book, buy, try, start, get, see...) (and 4 more like it: \"Cuộc trò chuyện mới\", \"Lập kế hoạch dự án\", \"Phân tích yêu cầu\", \"Tổng hợp tiến độ\")",
  "fix": "label buttons with a verb and what the visitor gets (\"Book a room\", \"Start free trial\")",
  "widths": [
    1440
  ],
  "from": "consistency"
}
```

```json
{
  "check": "copy-actions",
  "where": "(the page)",
  "msg": "the main action \"Cuộc trò chuyện mới\" does not read word for word the same in the closing section",
  "fix": "few actions, one wording: at most 2 in the hero, the main action word for word in nav, hero and close",
  "widths": [
    1440
  ],
  "from": "consistency"
}
```

```json
{
  "check": "section-gaps",
  "where": "main#home-main > aside.chat-history / main#home-main > section.ceo-chat",
  "msg": "the sections overlap by 701px",
  "fix": "use one gap between sections (all within 25% of each other)",
  "widths": [
    1440
  ],
  "from": "consistency"
}
```

```json
{
  "check": "links",
  "where": "div.app-shell.office-app > aside.office-rail > nav.office-rail-nav > a.office-rail-item:nth-of-type(2) \"Văn phòng Agent\"",
  "msg": "\"Văn phòng Agent\" goes to /van-phong, which does not exist here",
  "fix": "point every link at a real section, page or file",
  "widths": [
    1440
  ],
  "from": "consistency"
}
```

```json
{
  "check": "links",
  "where": "div.app-shell.office-app > aside.office-rail > nav.office-rail-nav > a.office-rail-item:nth-of-type(3) \"Danh sách Agent\"",
  "msg": "\"Danh sách Agent\" goes to /agents, which does not exist here",
  "fix": "point every link at a real section, page or file",
  "widths": [
    1440
  ],
  "from": "consistency"
}
```

```json
{
  "check": "skip-link",
  "where": "div#root > div.app-shell.office-app > a.skip-link \"Đến cuộc trò chuyện\"",
  "msg": "the first Tab stop is \"Đến cuộc trò chuyện\", not a skip link: a keyboard user tabs through the whole nav on every visit",
  "fix": "add the starter's skip link as the header's first child: <a class=\"skip-link\" href=\"#top\">Skip to content</a>",
  "widths": [
    1440
  ],
  "from": "consistency"
}
```

```json
{
  "check": "share-meta",
  "where": "head",
  "msg": "the head lacks og:image, twitter:card: a shared link shows no picture or title of its own",
  "fix": "copy the head block of starter.html: og tags, twitter:card, the icon and theme-color (references/system.md, Head)",
  "widths": [
    1440
  ],
  "from": "consistency"
}
```

```json
{
  "check": "form-fields",
  "where": "main#home-main > section.ceo-chat > div.chat-compose-wrap:nth-of-type(3) > form.chat-composer",
  "msg": "the submit button is disabled before anything is typed: it says nothing about what is missing",
  "fix": "give each field its type, autocomplete and inputmode, never block paste or disable the button before a submit, and add the status line (references/system.md, Forms)",
  "widths": [
    1440
  ],
  "from": "consistency"
}
```

```json
{
  "check": "tap-size",
  "where": "main#home-main > section.ceo-chat > div.ceo-chat-heading > button.icon-button.history-mobile-toggle",
  "msg": "a 36x36px tap target: under the 44px a phone needs",
  "fix": "make every link and control outside running text 44px tall on a phone: display: inline-flex; align-items: center; min-height: 44px (a footer list then needs no gap), a 44px small button, or a transparent ::before laid past the box",
  "widths": [
    390,
    320
  ],
  "from": "consistency"
}
```

### crashed
