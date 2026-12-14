# 节气农事助手（Solar Farm Helper）

> 课程考核作品：**Vue3 前端 + Supabase（PostgreSQL）后端**，前端免费托管到 **GitHub Pages / Surge**，后端使用 **Supabase**。
> 移动端 H5 界面（仿小程序底部 Tab），手机浏览器可直接打开；同时提供微信小程序工程骨架，可平滑迁移。

**一句话介绍**：把二十四节气变成"看得懂、用得上、记得住"的农事工具——查节气 → 读农谚 → 按地域生成农事提醒 → AI 识物沉淀田间图鉴，形成完整功能闭环。

---

## 一、需求分析

### 1. 背景与痛点

二十四节气是传统农事生产的时间指南，但市面上节气类内容多为纯科普，缺少"落到自己地里"的工具：

| 痛点 | 本作品的解法 |
| --- | --- |
| 知道节气，却不知道这个节气该干什么 | 节气详情提供三候、农谚与具体农事提示 |
| 农谚朗朗上口，但看不懂背后道理 | 每条农谚配白话解读与对应农活 |
| 农事待办散落在纸上/备忘录，容易漏 | 农事提醒支持节气关联、截止日期、完成勾选 |
| 南北方农时差异大，通用建议不接地气 | 六大区域 × 四季的本地化建议，一键生成待办 |
| 田间看到的作物/病虫害无处记录 | AI 识物 + 田间图鉴，识别后一键归档 |

### 2. 目标用户

种植户、涉农专业学生、家庭菜园爱好者、对传统农耕文化感兴趣的用户。

### 3. 产品目标

做一个**能落地、有实用价值**的轻量工具：认识时令 → 理解原理 → 安排农活 → 记录观察，四步闭环。

### 4. 设计亮点（评答辩可讲）

1. **闭环而非单点**：四个模块数据互通——农谚可一键转成农事待办，识物结果可直接存为田间记录。
2. **地域化**：不是泛泛的节气科普，而是"华北/华东/华南/西南/西北/东北"六大区域各有农事 recommendations。
3. **AI 识物双引擎**：默认离线本地特征识别（零成本、演示稳定），可切换真实视觉大模型（Supabase Edge Function 代理，密钥不暴露在前端）。
4. **降级设计**：Supabase 未配置或网络不可用时，节气用内置数据、待办与记录落 localStorage，演示永不中断。
5. **设备级数据隔离**：用 `device_id` 逻辑隔离不同访客的数据，避免公开演示时互相污染。

---

## 二、功能设计

| 模块 | 功能点 | 数据来源 |
| --- | --- | --- |
| 🌾 节气日历 | 24 节气按季节筛选、精确判断当前节气、距下一节气倒计时、三候物候、农事提示、季节主题配色 | `solar_terms` 表 + 前端兜底数据 |
| 📜 农谚解读 | 按季节/关键词浏览，白话解读，展开查看对应农事与物候，**一键加入农事提醒** | 内置农谚库 |
| 🗒️ 农事提醒 | 新增/勾选完成/删除，关联节气与截止日期，逾期高亮，完成进度环；**按地域+当前节气一键生成建议** | `farm_tasks` 表 + `localAdvice` 规则库 |
| 🔍 AI 识物 | 拍照/选图 → 图像颜色特征提取 → 知识库画像匹配 → 输出名称/类别/置信度/特征/农事建议 → 一键存为记录；示例图鉴保证演示可复现；图鉴库分类检索 | `identify_records` 表 + 本地知识库（可选视觉大模型） |
| ⚙️ 设置 | 地域切换、识物引擎切换、后端/设备运行状态查看 | localStorage |

**功能闭环示意**：

```
节气日历（判断现在是什么时令）
   ↓ 一键加入
农谚解读（理解为什么这么做）
   ↓ 地域化建议
农事提醒（落实要做什么）
   ↓ 观察记录
AI 识物（沉淀看到了什么） → 田间图鉴
```

---

## 三、技术栈

| 层 | 技术 | 说明 |
| --- | --- | --- |
| 前端框架 | Vue 3（组合式 API `<script setup>`） | 满足考核"Vue3 前端"要求 |
| 构建工具 | Vite 5 | 快速开发与生产构建 |
| 路由 | Vue Router 4（hash 模式） | GitHub Pages 刷新不 404 |
| 后端 / 数据库 | Supabase（PostgreSQL） | 考核允许的免费后端，替代自建 MySQL；提供托管数据库、RLS、Storage、Edge Functions |
| 后端 SDK | @supabase/supabase-js | 前端直连 Supabase 读写 |
| AI | 本地特征匹配 + 可选豆包视觉模型 | 本地引擎零成本；Edge Function 代理保证 API Key 不暴露 |
| 前端托管 | GitHub Pages / Surge | 免费静态托管 |
| CI/CD | GitHub Actions | 推送 main 自动构建发布 |
| 小程序 | 原生微信小程序工程骨架 | 见 `miniprogram/` 目录 |

> 关于 MySQL：考核要求写的是 MySQL，但评分说明明确允许"后端 Supabase"。Supabase 底层是 PostgreSQL，属同类关系型数据库，SQL 建表、主键、外键、索引、RLS 等能力完整，答辩时可直接说明这一选型理由。

### 数据表设计（Supabase / public schema）

**solar_terms（节气基础数据）**：`id`、`order_index`、`name`、`season`、`date_range`、`phenology`、`proverb`、`farming_tip`

**farm_tasks（农事提醒）**：`id`、`title`、`term`、`due_date`、`done`、`note`、`device_id`、`created_at`

**identify_records（识物记录）**：`id`、`category`、`name`、`note`、`image_url`、`confidence`、`engine`、`device_id`、`created_at`

完整建表 + 种子数据 + RLS + Storage 脚本见 [`supabase/schema.sql`](supabase/schema.sql)。

---

## 四、快速开始

### 一键启动（推荐，适合演示）

- **Windows**：双击项目根目录的 `一键启动.bat`
- **macOS / Linux**：在项目根目录执行 `bash start.sh`

脚本会自动检测 Node.js、安装依赖、启动服务（http://localhost:5173）并尝试打开浏览器。首次运行需联网安装依赖（约 1–2 分钟），之后再次运行会直接启动。停止服务在窗口按 `Ctrl + C`。

### 手动启动

```bash
# 1. 安装依赖
npm install

# 2. 本地开发（默认 http://localhost:5173）
npm run dev

# 3. 生产构建（输出 dist/）
npm run build

# 4. 本地预览构建产物
npm run preview
```

不配置 Supabase 也能完整体验：节气/农谚走内置数据，待办与识物记录落 localStorage。

---

## 五、Supabase 后端接入

1. 打开 <https://supabase.com/>，注册登录 → **New Project**，填项目名、数据库密码，选区域，等待初始化。
2. 左侧 **SQL Editor → New query**，粘贴 `supabase/schema.sql` 全部内容 → **Run**。成功后可见 3 张表 + 24 节气种子数据。
3. **Project Settings → API**，复制：
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** 公钥 → `VITE_SUPABASE_ANON_KEY`
4. 复制 `.env.example` 为 `.env.local`，填入上述值。
5. 重启 `npm run dev`，农事与识物数据写入 Supabase 云端。

**可选：启用真实 AI 识物**

```bash
# 本地需先安装 Supabase CLI
supabase login
supabase link --project-ref 你的项目ref
supabase functions deploy identify --no-verify-jwt
```

在 **Project Settings → Edge Functions → Secrets** 配置 `DOUBAO_API_KEY`、`DOUBAO_ENDPOINT`、`DOUBAO_MODEL`，然后到应用「设置」页打开"启用视觉大模型"。未配置或调用失败会自动降级到本地识别引擎。

> 安全说明：课程演示阶段 RLS 放开匿名读写，通过 `device_id` 做逻辑隔离。正式上线应接入 Supabase Auth，并将策略收紧为 `auth.uid() = user_id`。

---

## 六、部署上线

### 方案 A：GitHub Pages（推荐，含 CI/CD）

1. GitHub 新建仓库，例如 `solar-farm-helper`。
2. `vite.config.js` 默认使用相对路径 `base: './'`，资源在根路径和仓库子路径下都能正确加载，无需按仓库名修改。
3. 推送代码（本地仓库已 init 并 commit，只需建好仓库后执行后两条）：
   ```bash
   git remote add origin https://github.com/<用户名>/<仓库名>.git
   git push -u origin main
   ```
   若在新环境未初始化，可先运行 `bash deploy-github.sh <用户名> <仓库名>` 自动完成 build + init + commit。
4. 仓库 **Settings → Secrets and variables → Actions**，添加 `VITE_SUPABASE_URL`、`VITE_SUPABASE_ANON_KEY`。
5. **Settings → Pages → Build and deployment**，Source 选 **GitHub Actions**。
6. 推送后 Actions 自动构建发布，访问 `https://<用户名>.github.io/<仓库名>/`。

### 方案 B：Surge（更快，无需 CI）

```bash
npm install -g surge
npm run build
cd dist
surge --project ./ --domain solar-farm-helper.surge.sh
```

首次使用会要求注册，按提示完成即可。若需注入 Supabase 密钥，构建前设置环境变量：

```bash
VITE_SUPABASE_URL=... VITE_SUPABASE_ANON_KEY=... VITE_BASE=/ npm run build
```

> 默认相对路径 `./` 在 Surge 根路径下即可正常工作，无需额外设置 `VITE_BASE`。

---

## 七、CI/CD 与运维说明（答辩要点）

- **CI**：推送 main → GitHub Actions 自动拉代码、装依赖、跑 `npm run build`，产物为 `dist/`。
- **CD**：`actions/deploy-pages` 自动发布，无需手工上传。
- **运维**：前端纯静态免服务器；数据库由 Supabase 托管；密钥通过 Secrets 注入，不写死在代码里。
- **技术决策**：
  - 为什么 hash 路由：静态托管不支持服务端重定向，hash 模式刷新不 404。
  - 为什么直连 Supabase：省去自建后端服务器，适合免费部署场景。
  - 为什么要兜底：保证评委断网/未配置后端时仍能完整演示。

---

## 八、微信小程序适配

`miniprogram/` 目录提供原生微信小程序工程骨架，页面结构、数据字段与 H5 版保持一致：

- 四个 Tab 页：节气、农谚、农事、识物
- 数据层复用 `miniprogram/data/`（与前端同源），本地用 `wx.setStorageSync` 持久化
- 网络层用 `wx.request` 直连 Supabase REST API（匿名 key）
- 用微信开发者工具导入 `miniprogram/` 目录即可预览

> 说明：考核要求前端部署到 surge/GitHub Pages，因此主交付物是 H5 版；小程序版作为扩展形态，用于展示"可迁移到微信小程序"的设计能力。

---

## 九、已知限制与后续改进

- 本地识物基于颜色特征匹配，对光照敏感；接入视觉大模型后精度显著提升。
- 图片当前以 base64 存 `image_url`；数据在 Supabase 时建议改存 Storage 的公开 URL（schema 已建好 `field-photos` 桶）。
- 未做 Supabase Auth 登录，采用 device_id 逻辑隔离；正式产品需补账号体系。
- 节气日期按常见公历交节日判断，未接入天文算法的高精度交节时刻。

---

## 十、目录结构

```
.
├── src/
│   ├── views/                 五个页面（节气/农谚/农事/识物/设置）
│   ├── components/TabBar.vue  底部导航
│   ├── data/                  节气库、地域建议库、识物知识库
│   ├── lib/                   Supabase 客户端、识物引擎、偏好设置
│   └── router/                路由（hash 模式）
├── supabase/
│   ├── schema.sql             建表 + 种子数据 + RLS + Storage
│   └── functions/identify/    可选 AI 识物 Edge Function
├── miniprogram/               微信小程序工程骨架
├── .github/workflows/         GitHub Pages 自动部署
└── vite.config.js
```
