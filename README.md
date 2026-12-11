# Liquid Glass Design Skill（液态物理玻璃设计规范 + WebGL2 引擎源码）

告别「紫蓝霓虹渐变 + 灰蒙蒙 `backdrop-filter` / 奶白塑料片」的廉价 AI 网页味。

![Hero Crystal Liquid Glass Demo](./assets/hero-photo-demo.gif)

> **真实摄影叠加效果（高清 MP4 原片：[hero-photo-demo.mp4](./assets/hero-photo-demo.mp4)）** —— `GlassSegmentedControl` 永久通透弹簧滑块、`TERRAIN` 透明棱边折射卡片与 `← / →` 物理折光圆钮均由单共享 WebGL2 着色器实时绘制。

这个开源仓库是一个可直接安装到 **Antigravity / Claude Code / Codex / Cursor** 的设计系统 Skill，同时附带一套**零额外依赖的 WebGL2 物理液态玻璃核心组件源码**（React + Tailwind / 原生 CSS 通用），让 AI 一次性写出具备真实边缘光学折射、水滴弹性融合、明暗不对称审美与布局克制的高级界面。

---

## 核心交互动效演示（真实 WebGL2 渲染）

![WebGL2 Interactive Components Demo](./assets/components-webgl2-demo.gif)

*高清 MP4 演示原片：[components-webgl2-demo.mp4](./assets/components-webgl2-demo.mp4)（包含悬停水滴膨胀 `GlassButton`、GLSL SDF 液滴平滑熔融 `GlassActionButton`、弹簧拉伸滑块 `GlassSegmentedControl` 与液态颈部下拉菜单 `GlassPopup`）*

---

## 案例截图：摄影通透折射 & 明暗不对称美学

| 摄影叠加 · 亮色模式（通透折射零奶白） | 摄影叠加 · 暗色模式（0.95px 极细高光白边） |
| :---: | :---: |
| ![Hero Light Mode](./assets/hero-light.png) | ![Hero Dark Mode](./assets/hero-dark.png) |

| 文档级卡片 · 暗色厚玻璃（1.5× 色彩增艳） | 文档级卡片 · 亮色雾面（去黑框双层柔影） |
| :---: | :---: |
| ![Dark Cards Stage](./assets/cards-stage-dark.png) | ![Light Cards Stage](./assets/cards-stage-light.png) |

---

## 一句话喂给你的 AI Agent（最省心用法）

不用记命令行路径，直接把下面这段话发给 **Claude Code / Cursor / Antigravity / Codex** 即可：

> 帮我学习并安装这个开源设计 Skill：`https://github.com/ericchan916/liquid-glass-design-skill`。先完整阅读里面的 `SKILL.md` 和 `references/`，严格遵守摄影场景使用 `CRYSTAL_*_OPTICS` 与 `GlassSegmentedControl` 防奶白规范；需要真实液态玻璃特效时，直接复用仓库 `components/liquid-glass/` 里的零依赖 WebGL2 组件。以后我让你写网页或界面时，默认按这套规范来写。

---

## 核心特性

1. **真实物理折射，不做假半透明糊框**
   - 单一共享 WebGL2 上下文 + `dom-snapshot` 采样背景像素，沿玻璃边缘按径向/贝塞尔曲线真实弯折光线，静止时 **0% GPU 占用**。
2. **摄影叠加防奶白预设（`CRYSTAL_*_OPTICS`）**
   - 自动锁定 `dark.tint`（`0.10–0.18`）并开启强 Bezel 折光、色散与边缘高光，彻底解决在深色/摄影大图上“糊成奶白块”或“发黑发浑”的问题。
3. **明确交互动词，一组件一手感**
   - `GlassButton`（悬停鼓起膨胀）、`GlassLayer droplet="apart" | "merged"`（液滴分离与 SDF 平滑熔融）、`GlassSegmentedControl`（永久通透弹簧滑块）、`GlassPopup`（下拉框液态颈部拉伸与弹开）、`GlassCard`（稳重内容卡片）。
4. **整屏克制原则**
   - 仅小控件（按钮 / 滑块 / 浮窗）与特色卡片使用玻璃材质；侧边栏、大段正文与表单保持高对比纯净纯色。

---

## 快速安装给你的 AI 助手

### 方式 1：一条命令克隆到全局 Skill 目录

```bash
# Antigravity
git clone https://github.com/ericchan916/liquid-glass-design-skill.git ~/.gemini/config/skills/liquid-glass-design

# Claude Code
git clone https://github.com/ericchan916/liquid-glass-design-skill.git ~/.claude/skills/liquid-glass-design

# 通用 Agent Skills 目录（Codex / 通用 CLI）
git clone https://github.com/ericchan916/liquid-glass-design-skill.git ~/.agents/skills/liquid-glass-design
```

> 使用 Cursor 的同学，可以直接把仓库里的 [SKILL.md](./SKILL.md) 与 [references/](./references/) 放进项目 `.cursor/rules/` 目录作为规则上下文。

### 方式 2：在你的 React 项目中使用内置 WebGL2 核心组件

仓库内 [components/liquid-glass/](./components/liquid-glass/) 目录仅依赖 `react`，内置 `CRYSTAL_*_OPTICS` 光学预设与 `<GlassSegmentedControl />`，开箱即现通透折光与弹簧液态滑动，不会再出现「奶白色半透明塑料片」：

```tsx
import {
  GlassLayer,
  GlassSegmentedControl,
  CRYSTAL_BUTTON_OPTICS,
  CRYSTAL_CARD_OPTICS,
} from './components/liquid-glass'

// 1. 摄影/大图悬浮卡片（通透高折射 + 高光棱边，绝不奶白糊脸）
<div data-glass-host="" className="relative rounded-2xl p-4 text-white">
  <GlassLayer
    material="clear"
    backdrop=".scene"
    except=".scene-controls"
    live
    tint={0.18}
    blur={0.8}
    swell
    optics={CRYSTAL_CARD_OPTICS}
  />
  ...
</div>

// 2. 永久通透液态玻璃分段切换条（滑块弹簧拉伸 + 全程物理折射）
<GlassSegmentedControl
  ariaLabel="场景切换"
  backdrop=".scene"
  except=".scene-controls"
  live
  value={tab}
  onChange={setTab}
  options={[
    { value: 'lake', label: 'Lake' },
    { value: 'ridge', label: 'Ridge' },
    { value: 'forest', label: 'Forest' },
  ]}
/>

// 3. 悬停鼓起物理折射按钮 / 液滴融合按钮
<button data-glass-host="" className="relative inline-flex h-12 items-center rounded-full pl-6 pr-10">
  <GlassLayer material="clear" backdrop=".scene" live optics={CRYSTAL_BUTTON_OPTICS} tint={0.12} blur={0.2} />
  <span>确认发布</span>
</button>
```

---

## 目录结构

```text
liquid-glass-design-skill/
├── SKILL.md                          # 核心设计法则、材质决策矩阵与工作流
├── references/
│   ├── optical-physics.md            # WebGL2 单上下文渲染管线、折射公式与精确参数
│   ├── editorial-tokens.md           # 亮暗双色板 Token、字体比例与瑞士网格规范
│   └── component-verbs.md            # 21 种组件单一动词规范与上线前自检清单
├── components/
│   └── liquid-glass/                 # 零第三方依赖 MIT WebGL2 核心组件源码
│       ├── engine.ts                 # 共享 WebGL2 着色器与弹簧物理引擎
│       ├── dom-snapshot.ts           # DOM 像素快照采样器
│       ├── presets.ts                # CRYSTAL_*_OPTICS 通透高折射光学预设（防奶白/防暗浊）
│       ├── glass-segmented-control.tsx # 永久通透弹簧滑块胶囊组件（带液态拉伸）
│       ├── glass-layer.tsx           # 通用液态玻璃层（悬停膨胀 & droplet 液滴融合）
│       ├── glass-card.tsx            # radial 径向弯折卡片容器
│       ├── glass-lens.tsx            # 分段开关滑动放大镜
│       ├── glass-popup.tsx           # 下拉与浮窗液态颈部拉伸引擎
│       └── index.ts
├── SOURCES.md                        # 上游 MIT 开源组件致谢
└── LICENSE                           # MIT License
```

---

## 对话 Prompt 示范

安装 Skill 后，下次让 AI 写页面时只需这样说：

> 「请严格遵循 `liquid-glass-design` Skill 的光学准则与组件动词规范，帮我做一个暗色极简官网首屏：背景不要霓虹渐变，大块区域保持纯色高对比，只给顶部切换标签和主操作按钮加上真实 WebGL2 液态玻璃折射。」

---

## License

[MIT License](./LICENSE) — 核心 WebGL2 物理着色器与组件源码遵循上游 [Liquid Glass UI](https://liquidglass.onemorethink.dev/) MIT 协议，详见 [SOURCES.md](./SOURCES.md)。
