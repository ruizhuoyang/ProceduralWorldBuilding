# Data Fossil — Final Review 准备指南

> 目标：一支约 **3 分 30 秒** 的视频（30 秒概念 + 2 分钟技术拆解 + 1 分钟完整体验），让外部评审在很短时间内看懂两件事：
> **1）这个世界是“程序化生成”的；2）它为什么叫“数据化石”。**
> 评分沿用期中 rubric。
>
> 第一部分（中文）= 具体要做的步骤；第二部分（English）= 视频文字稿，可直接用来配音或做字幕。

---

## 第一部分：接下来具体做什么（按顺序）

### 第 0 步｜确认代码已上线（约 10 分钟）

- [x] 确认所有改动都已 commit（当前工作区是干净的）。
- [x] 部署到线上：在 `data-fossil` 目录运行 `npm run build`，再运行 `firebase deploy --only hosting`。
- [x] 打开 https://pwb-data-fossil.web.app 自己走一遍：首页 → About（看 4 张配图都显示）→ Enter → Edit → View → Debug layers（Rules & parameters、Structure 都能打开）→ Crack & shatter → Stellar system。
- [x] （可选）之前有一次提交里带进了 `tmp-cracked.png`（约 2.9 MB）。如果在意仓库体积，可以在 push 之前把那次提交改写掉；不在意就忽略。

### 第 1 步｜选定“主角化石”，全片只用这一块（约 30 分钟）

外部评审最容易迷路的地方，是每个画面都是不同的石头。全片只跟着**一块化石**走，故事就清楚了。

- [x] 选一个**有意义的数字**作为主角，例如一个日期（`20240816`）或门牌号。数字位数多一点（6–8 位），数字凸起会更明显。
- [x] 写好这块化石的 **Memory note**（一句话，例如 *"The day we moved out of the old apartment."*）。这句话会在最后的地表行走里被“读出来”。
- [x] 在 Edit 里调好它的外观（见第 2 步），点 **Save** 存进左下角的化石托盘。
- [x] 再准备 **2–3 块配角化石**（不同数字、不同材质），也 Save，用来放进恒星系统里撞击。

### 第 2 步｜视觉打磨：让画面本身会说话（约 1–2 小时）

这次评审特别强调“审美维度”（调色、UI 风格、shader）。逐项检查：

- [ ] **主角石头的配色**：默认的浅白色在截图里像黏土。用 Stone Color 设 2–3 个颜色（例如暖灰 + 深褐 + 一点赭石），Height blend 调到 0.5 左右，让高低处颜色不同。
- [ ] **材质**：主角建议用 **Rock** 或 **Crystal**。Gas giant、Ice、Liquid 留给配角，在恒星系统里显得丰富。
- [ ] **地貌**：主角打开 Volcano + Mountain ridge 两层就够了，太多会乱。
- [ ] **统一的配色体系**：深色背景 + 金色 UI 强调色 + 橙红色发光（裂缝、撞击、内部）。不要再引入第三种主色。
- [ ] **录制时隐藏不需要的按钮**：只在技术段打开 Debug 面板；概念段和体验段保持界面干净（关闭 Debug、关闭 Edit 面板）。
- [ ] **浏览器**：全屏（F11），窗口 1920×1080，关闭书签栏和扩展图标，鼠标移动慢一点、稳一点。

### 第 3 步｜分段录制素材（约 1–2 小时）

**不要一口气录完。** 每个镜头单独录一段 10–20 秒，剪辑时再拼起来。录屏工具用 OBS 或 Windows 自带的 Xbox Game Bar（Win+G），设置 1080p、60fps。

按下面的**镜头表**录（编号对应第二部分文字稿）：

| 镜头     | 时长   | 在网页上具体做什么                                                                                                                                |
| ------ | ---- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **A1** | 8 秒  | 首页，主石头在旋转。鼠标停在 Enter 上，不点。                                                                                                               |
| **A2** | 10 秒 | 进入 Edit，在 Digits 里**逐位输入**主角数字，点 Generate，石头变形。                                                                                          |
| **A3** | 8 秒  | 在 Memory note 输入那句话 → Save，化石出现在左下托盘。                                                                                                    |
| **B1** | 15 秒 | 打开 Debug layers → **Rules & parameters**。镜头停在第 1 条（digits → seed）。再改一位数字，展示 seed 和整块石头一起改变；然后改回来。                                        |
| **B2** | 15 秒 | Debug layers → **Structure**（只看金色的数字标记）。镜头转一圈，让每个数字对应的凸起都能看到。                                                                            |
| **B3** | 15 秒 | **Timelapse build**：石头按顺序叠加 digit → fBm → landforms → grain。再切 **Heatmap = Dominant**，石头按“哪一项塑造了这里”上色。                                   |
| **B4** | 12 秒 | Edit 里依次打开 Volcano、Mountain ridge（Structure 仍然开着，能看到圆环和山脊线跟着出现）。                                                                         |
| **B5** | 12 秒 | 依次点 6 个材质球（Metal → Rock → Liquid → Crystal → Ice → Gas giant），最后回到主角材质。可以顺带开一下 **Wireframe** 1 秒。                                        |
| **B6** | 10 秒 | 打开 **Show particles**（Atmosphere Motion 开着），粒子沿着矢量场流动。                                                                                   |
| **B7** | 10 秒 | 点右下 **Interior**：剖面图 → 分层 → 点一层展开成完整球体。                                                                                                  |
| **B8** | 15 秒 | 进入 **Stellar system**，放入主角 + 2 个配角。打开 Debug 的 **Collision radii** 和 **Event log**，用 **Collide with…** 让两颗相撞，拍下陨石撞击飞溅和日志里出现的 HIT / Merge。 |
| **B9** | 15 秒 | 回到主角单体视图，Structure 开着 → 点 **Crack & shatter**：先出现青色 Voronoi 格子 → 沿着格子裂开 → 碎裂散开。                                                          |
| **C1** | 15 秒 | （关掉所有 Debug）恒星系统全景，点另一个星系的名字飞过去，再飞回来。                                                                                                    |
| **C2** | 25 秒 | 点撞击后形成的行星 → **Surface**：在地表行走，跟着雾带找到印记，点击 → 烟柱升起、弹出记忆卡片，读出 Memory note。                                                                  |
| **C3** | 15 秒 | 回到主角化石，Crack & shatter 碎裂散开 → 再点一次复原。作为结尾画面停 3 秒。                                                                                        |

录制小技巧：
- 每个镜头**开始前停 1 秒、结束后停 1 秒**，剪辑时好裁。
- 动作要慢。外部评审第一次看，需要时间看清。
- B 段可以把 Debug 面板拖进画面左侧，让观众看到“开关”和“结果”同时出现。

### 第 4 步｜剪辑（约 2 小时）

- [ ] 用 CapCut / DaVinci Resolve / Premiere 都可以。
- [ ] **字幕卡**：技术段每个镜头左上角放一行小字，格式统一，例如 `PCG 01 · Noise maps` 或 `DOC 02 · Debug — Structure`，让评审知道这是课上哪个技术。
- [ ] **配音或字幕**：用第二部分的英文文字稿。语速放慢；如果自己配音，每段先录一遍再对齐画面。
- [ ] **音乐**：低沉的环境音（ambient / drone），音量压低在人声下面。
- [ ] **时长检查**：概念段 ≤ 0:30，技术段约 2:00，体验段约 1:00，总长不超过 3:40。
- [ ] 结尾最后一帧：项目名 + 网址 `pwb-data-fossil.web.app` + 你的名字。

### 第 5 步｜用 AI 再做一轮反馈（约 20 分钟）

把剪好的视频（或截图 + 文字稿）发给 AI，让它扮演“第一次看到这个项目的评审”，回答：

1. 看完 30 秒后，你能用一句话说出这个项目是什么吗？
2. 哪个技术镜头你没看懂它在展示什么？
3. 哪个画面最让你记住？哪个可以删？
4. 你看出它是“程序化生成”的吗？是哪个镜头让你看出来的？

按回答修改：看不懂的镜头加字幕或放慢；没人记住的镜头删掉。

### 第 6 步｜交付前检查

- [ ] 视频上传（YouTube 不公开链接 / Google Drive），链接加到 `README.md` 和 `data-fossil/README.md` 顶部。
- [ ] README 里的截图和 About 页的说法和视频一致。
- [ ] 线上网站能正常打开（评审可能会自己点）。
- [ ] 准备好 1–2 句话回答常见问题：“为什么用数字？”“和课程哪几节相关？”（About 页里已经列好了课程对应表，可以直接引用。）

### 时间安排建议

| 时间 | 做什么 |
|---|---|
| 第 1 天 | 第 0–2 步：部署、选主角、视觉打磨 |
| 第 2 天 | 第 3 步：分段录制所有镜头 |
| 第 3 天 | 第 4–5 步：剪辑、AI 反馈、修改 |
| 第 4 天 | 第 6 步：交付检查，留缓冲时间 |

---

## Part 2: Video Script (English)

> Timing assumes a calm pace of about 140 words per minute.
> **VO** = voice-over (or subtitle). **ON SCREEN** = what to show. **CAPTION** = small title card.
> Replace `[YOUR NUMBER]` and `[YOUR NOTE]` with your hero fossil's digits and memory note.

### 1 · Concept — 0:00–0:30 (about 70 words)

**Shots A1 → A3**

**VO:**
> Rock keeps a record of events long after anyone remembers them.
> Our data does something similar: a birthday, an old address, a date we once marked.
> **Data Fossil** turns a number into a stone.
> The digits shape it. A short note keeps what the number meant.
> Fossils orbit, collide and form planets — and the memory survives as an imprint on the surface.
> If a record outlasts the memory that gave it meaning, what has been preserved?

**ON SCREEN:** Home page → type `[YOUR NUMBER]` → the stone forms → type the note → Save.
**CAPTION:** `A number becomes a fossil`

---

### 2 · Technical breakdown — 0:30–2:30 (about 280 words)

**B1 · Seed (0:30–0:45)**
**CAPTION:** `DOC 02 · Debug — Rules & parameters`
**VO:**
> Everything starts from the digits. They are hashed into a single seed, and every random decision reads from it — so the same n umber always grows the same stone. Change one digit, and the whole stone changes.

**B2b · Mapping (≈8s)**  
**CAPTION:** `Show mapping · Digit → place`  
**VO:**  
Show mapping labels each digit: where it sits on the stone, and how far it pushed. The number stays readable in the rock.

**B2 · Digit bumps (0:45–1:00)**
**CAPTION:** `DOC 02 · Debug — Structure`
**VO:**
> Each digit owns a region on a golden spiral around the sphere. Its value sets how high that region rises — a nine is a peak, a zero stays flat.

**B3 · Displacement field (1:00–1:15)**
**CAPTION:** `PCG 01 · Noise as a function of position`
**VO:**
> The surface is one radius function, built in layers: digit bumps, then fractal noise, then landforms, then fine grain. The heatmap shows which layer shaped each point.

**B4 · Shaders (1:27–1:39)**
**CAPTION:** `PCG 03 · Shaders`
**VO:**
> A custom GLSL shader paints the stone from 3D noise and height, with six material classes — from metal to a gas giant with flowing bands.

**B4b · Shape controls (≈15 s)**  
**CAPTION:** `Edit · Shape`  
**VO:**
> Every layer is exposed as a slider. Under Shape, noise strength, scale and octaves set how rough the fractal noise is; digit strength sets how hard the digits push the surface, and resolution sets the mesh detail. 
> 
**B5 · Landforms (1:15–1:27)**
**CAPTION:** `PCG 02 · Density & CSG  ·  PCG 04 · Distributions`
**VO:**
> Volcanoes, basins, caves and mountain ridges are scattered over the surface by count and clustering, then added or carved into the shape.

**B4b · Appearance controls (≈15 s)**  
**CAPTION:** `Edit · Appearance`  
> Under Appearance, each stone color is pinned to an altitude, so the shader blends a gradient from the lowest valleys to the highest peaks. Height tint and surface grain then add shading and fine texture.


**B6 + B7 · Particles & interior (1:39–1:59)**
**CAPTION:** `PCG 04 · Vector fields & particles`
**VO:**
> B6b
> The atmosphere is a particle haze moved by a vector field: curl noise pulls it into filaments, and you choose how it drifts: a spinning vortex, free-swirling curl noise, or a steady wind.

**B7 · Exploded view**
>Inside, crust, mantle and core follow the terrain above them, and each layer can be pulled out and opened.

**B8 · Collisions (1:59–2:14)**
**CAPTION:** `DOC 02 · Debug — Collision radii & event log`
**VO:**
> In the stellar system, fossils orbit on their own tracks. When two meet, they merge into a planet — and the impact leaves an imprint that carries the fossil's memory.

**B9 · Crack & shatter (2:14–2:30)**
**CAPTION:** `Voronoi fracture`
**VO:**
> Finally, the crust can break. A Voronoi diagram on the sphere decides where: wide rifts open first, finer cracks branch off them, and the stone splits apart along exactly those cells.

---

### 3 · The experience — 2:30–3:30 (about 60 words, mostly visuals)

**C1 · Systems (2:30–2:45)**
**VO:**
> Each fossil can live in its own star system, and you can fly between them.

**C2 · Surface walk (2:45–3:10)**
**VO:**
> Down on a formed planet, mist guides you to the imprints. Touch one, and the memory rises again:
> *"[YOUR NOTE]"*

**C3 · Ending (3:10–3:30)**
**VO:**
> The record outlasts the moment. Data Fossil asks what is left of a memory when only the number remains.

**ON SCREEN:** The hero fossil shatters, holds for a beat, then pulls back together.
**END CARD:** `Data Fossil — pwb-data-fossil.web.app — Procedural World Building, Design Tech 2026`
