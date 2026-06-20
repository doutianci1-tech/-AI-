# 小语AI系统 · 设计系统规范

> **版本**：v1.0 · 2026-06-20
> **设计方向**：游戏化学习陪伴（"闯关打怪"体验），温暖、鼓励、不施压
> **主要设备**：平板（iPad 768×1024 竖屏优先），手机自适应

---

## 一、色彩体系

整个色彩系统的核心原则：**温暖、鼓励、绝不惩罚**。不用红色表示错误（红色 = 惩罚感，触发孩子逆反），用暖橙色。紫色代表"魔法冒险"，琥珀色代表"游戏化能量"，绿色代表"成长/毕业"。

### 1.1 品牌主色（紫色系）

| Token | 色值 | 用途 |
|-------|------|------|
| `brand.50` | `#F5F3FF` | 最浅背景 |
| `brand.100` | `#EDE9FE` | 浅背景、输入框聚焦环 |
| `brand.200` | `#DDD6FE` | 次级浅背景 |
| `brand.300` | `#C4B5FD` | 卡片边框 |
| `brand.400` | `#A78BFA` | 悬浮态强调 |
| **`brand.500`** | **`#8B5CF6`** | **主按钮、进度条、AI头像、品牌色** |
| `brand.600` | `#7C3AED` | 激活态、深色强调 |
| `brand.700` | `#6D28D9` | 深色元素 |
| `brand.800` | `#5B21B6` | 极深背景、TopBar底色 |
| `brand.900` | `#4C1D95` | 最深 |

### 1.2 温暖强调色（琥珀系 — 游戏化能量）

| Token | 色值 | 用途 |
|-------|------|------|
| `warm.50` | `#FFFBEB` | 高亮卡片背景 |
| `warm.100` | `#FEF3C7` | "NEW"徽章、高亮区域 |
| `warm.200` | `#FDE68A` | 次级高亮 |
| `warm.300` | `#FCD34D` | 中等高亮 |
| `warm.400` | `#FBBF24` | 进度条填充 |
| **`warm.500`** | **`#F59E0B`** | **星星、徽章、连续打卡火焰、庆祝动效** |
| `warm.600` | `#D97706` | 深色强调（少用） |

### 1.3 成功色（绿色系 — 不刺眼）

| Token | 色值 | 用途 |
|-------|------|------|
| `success.50` | `#ECFDF5` | 成功背景 |
| `success.100` | `#D1FAE5` | 成功卡片背景 |
| `success.200` | `#A7F3D0` | 成功边框 |
| `success.400` | `#34D399` | 成功图标 |
| **`success.500`** | **`#10B981`** | **答对标记、任务完成、毕业徽章** |

### 1.4 温和提醒色（橙色系 — 绝不用红色！）

| Token | 色值 | 用途 |
|-------|------|------|
| `alert.50` | `#FFF7ED` | 提醒背景 |
| `alert.100` | `#FFEDD5` | 提醒卡片背景 |
| `alert.200` | `#FED7AA` | 提醒边框 |
| `alert.400` | `#FB923C` | 提醒图标 |
| **`alert.500`** | **`#F97316`** | **答错标记、"需复习"标签** |

> ⚠️ **设计红线**：整个 App 任何地方都不使用红色（`#EF4444` / `#DC2626` 等）来表达错误或失败。红色只允许在高危安全提醒中出现（家长端）。

### 1.5 学科颜色

| Token | 色值 | 学科 | 用途 |
|-------|------|------|------|
| `math` | `#6366F1` | 🔢 数学 | 阶段胶囊、数学卡片边框、数学图标 |
| `chinese` | `#EC4899` | 📖 语文 | 阶段胶囊、语文卡片边框、语文图标 |
| `english` | `#06B6D4` | 🔤 英语 | 阶段胶囊、英语卡片边框、英语图标 |
| `review` | `#8B5CF6` | 🧠 归纳 | 阶段胶囊、复习/归纳图标 |

### 1.6 中性色（暖灰，非冷灰）

| Token | 色值 | 用途 |
|-------|------|------|
| `surface.0` | `#FAFAF9` | 页面背景（暖白） |
| `surface.1` | `#F5F5F4` | 卡片背景 |
| `surface.2` | `#E7E5E4` | 分割线、禁用态 |
| `text.primary` | `#1C1917` | 主文字（接近黑） |
| `text.secondary` | `#57534E` | 副文字、说明 |
| `text.tertiary` | `#A8A29E` | 占位符、提示 |

### 1.7 深色导航区

| Token | 色值 | 用途 |
|-------|------|------|
| `dark.700` | `#4338CA` | 底部导航激活项 |
| `dark.800` | `#312E81` | 暗区卡片头 |
| `dark.900` | `#1E1B4B` | TopBar、BottomNav 背景 |

---

## 二、字体层级

### 2.1 字体族

```css
--font-sans: 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', system-ui, sans-serif;
--font-display: 'ZCOOL KuaiLe', 'PingFang SC', sans-serif; /* 仅游戏化标题 */
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;     /* 数学表达式 */
```

- **正文 100% PingFang SC**（iOS/Mac 原生中文字体，清晰干净）
- **ZCOOL KuaiLe** 仅用于关卡标题、徽章文字、积分商店大标题——少量使用，体量大需子集化
- **系统字体必须可用在展示字体加载前**——ZCOOL KuaiLe 是渐进增强

### 2.2 字号层级

| Token | rem | px | 用途 |
|-------|-----|-----|------|
| `text-xs` | 0.75rem | 12px | 时间戳、小型标签 |
| `text-sm` | 0.875rem | 14px | 副文本、卡片说明 |
| **`text-base`** | **1rem** | **16px** | **正文、聊天消息——基准** |
| `text-lg` | 1.125rem | 18px | 卡片标题、区域头 |
| `text-xl` | 1.25rem | 20px | 页面标题 |
| `text-2xl` | 1.5rem | 24px | 主要标题、积分大数 |
| `text-3xl` | 1.875rem | 30px | 启动页、庆祝时刻 |

> 基准 16px（非 14px）——孩子用平板，阅读距离比手机远。所有可交互文字 ≥ 16px（防止 iOS 聚焦缩放）。

---

## 三、间距系统

基于 4px 网格。Tailwind 原生值扩展。

| Token | 值 | 用途 |
|-------|-----|------|
| `1` | 4px | 图标内边距、紧凑间距 |
| `2` | 8px | 行内间距、徽章内边距 |
| `3` | 12px | 卡片内边距（紧凑） |
| **`4`** | **16px** | **标准卡片内边距、区域间距** |
| `5` | 20px | 页面水平内边距（平板） |
| `6` | 24px | 区域垂直间距 |
| `8` | 32px | 主要内容区分割 |
| `10` | 40px | 页面上下留白 |
| `12` | 48px | 启动页间距 |

**页面最大宽度**：
- 聊天界面：`max-w-2xl` (672px) — 像聊天 App，窄而聚焦
- 卡片网格：`max-w-4xl` (896px) — 画廊视图
- 报告页面：`max-w-3xl` (768px) — 可读栏宽
- 所有页面：`mx-auto` + 手机 `px-5` / 平板 `px-8`

---

## 四、圆角体系

整体圆润、友好。不锋利、不尖锐（尖角 = 攻击性）。

| Token | 值 | 用途 |
|-------|-----|------|
| `sm` | 6px | 小徽章、标签、行内代码 |
| `md` | 10px | 按钮、输入框、小卡片 |
| **`lg`** | **14px** | **卡片、聊天气泡、面板 — 默认** |
| `xl` | 20px | 大卡片、模态框、底部分页 |
| `2xl` | 28px | 浮动按钮、奖励图标 |
| `full` | 9999px | 胶囊、头像、进度条端点、连续打卡徽章 |

**聊天气泡特殊规则**（模仿 iMessage 不对称风格）：
- 发出的消息：`rounded-2xl rounded-br-md`（右下角小圆角）
- 收到的消息：`rounded-2xl rounded-bl-md`（左下角小圆角）

---

## 五、阴影 / 海拔系统

微妙、温暖。避免生硬阴影——体现深度但不压迫。

| Token | CSS | 用途 |
|-------|-----|------|
| `card` | `0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)` | 默认卡片 |
| `elevated` | `0 4px 6px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.04)` | 悬浮卡片、活跃聊天气泡 |
| `modal` | `0 20px 25px rgba(0,0,0,0.08), 0 8px 10px rgba(0,0,0,0.05)` | 模态框、底部分页 |
| `glow-purple` | `0 0 15px rgba(139,92,246,0.15)` | 品牌元素激活发光 |
| `glow-amber` | `0 0 12px rgba(245,158,11,0.2)` | 庆祝/成就发光 |

---

## 六、动效规范

### 6.1 原则
- 鼓励性，非惊吓性
- 时长：UI 过渡 200-400ms / 庆祝时刻 500-800ms
- 缓动：进入 `cubic-bezier(0.4, 0, 0.2, 1)`（ease-out）/ 退出 `cubic-bezier(0.4, 0, 1, 1)`
- 无无限循环动画（除小狗进度条空闲微光）
- 优先用 `transform` + `opacity`（GPU 合成，平板友好）
- **全部关键动效包裹 `prefers-reduced-motion` 检查**

### 6.2 动画列表

| 名称 | 时长 | 缓动 | 用途 |
|------|------|------|------|
| `fade-in` | 300ms | ease-out | 页面切换、卡片出现 |
| `slide-up` | 350ms | ease-out | 底部弹出、新消息 |
| `scale-in` | 250ms | `cubic-bezier(0.34,1.56,0.64,1)` | 徽章获得、星星弹出 |
| `typewriter` | 逐字 | linear | 流式光标闪烁 |
| `progress-fill` | 600ms | ease-out | 进度条前进 |
| `celebration` | 800ms | ease-out | 任务完成彩纸/星星 |
| `bounce-once` | 400ms | `cubic-bezier(0.34,1.56,0.64,1)` | 获得积分弹跳 |
| `shake-gentle` | 300ms | ease-in-out | 答错友好摇头（非攻击性） |
| `shimmer` | 2s | infinite | 骨架屏加载 |

---

## 七、图标策略

### 7.1 功能图标
- 使用 **[lucide-react](https://lucide.dev)**（轻量、Tree-shakeable、React 原生）
- 描边宽度：`2px`
- 默认尺寸：`20px`
- 颜色继承（`currentColor`），跟随父级文字色

### 7.2 游戏化表情
- **Emoji** 作为一等设计元素（非装饰）
- 在 UI 中保持统一尺寸和间距
- 与 AI 人设（也大量用 emoji）风格一致
- 常用：🧋🥩🐶🔢📖🔤🧠⚡🎓⭐🔥🏆💡🔍🎮🎯💪😊😄😤😏🤔

### 7.3 自定义图标（SVG 手绘风格）
- App Logo（小狗 + 书本）
- 学科图标（数学/语文/英语）
- 等级徽章 L1-L5（铜→铁→银→金→钻）
- 小狗吉祥物（出现在进度条和加载状态）
- 风格参考：圆润、友好、轻微手绘质感（呼应孩子爱画画）

---

## 八、组件接口规范

> 以下是关键组件的 Props 定义（TypeScript）。完整实现在代码中。

### 8.1 布局组件

```typescript
// AppShell — 顶层壳
interface AppShellProps {
  activeTab: 'home' | 'chat' | 'cards' | 'rewards';
  childName: string;
  variant: 'child' | 'parent' | 'fullscreen';
  children: ReactNode;
}

// TopBar — 顶部栏
interface TopBarProps {
  phase?: { name: string; subject: SubjectType };
  timeRemaining?: number;        // 秒
  points: number;
  streak: number;
  variant: 'compact' | 'full';   // compact=聊天中只显示阶段+计时
  onBack?: () => void;
}

// BottomNav — 底部导航（仅孩子端）
interface BottomNavProps {
  activeTab: 'home' | 'chat' | 'cards' | 'rewards';
  onTabChange: (tab: string) => void;
  hidden?: boolean;              // 聊天中自动隐藏
}
```

### 8.2 聊天组件

```typescript
interface MessageBubbleProps {
  role: 'user' | 'assistant' | 'system';
  content: string;               // Markdown 格式
  isStreaming?: boolean;
  timestamp: Date;
}

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;            // 流式输出时禁用
  placeholder?: string;
}

interface PhaseIndicatorProps {
  phase: 'opening' | 'math' | 'break1' | 'chinese' | 'english' | 'break2' | 'review' | 'closing';
  timeRemaining: number;         // 秒
  isBreak?: boolean;
}
```

### 8.3 游戏化组件

```typescript
interface ProgressBarProps {
  current: number;
  target: number;
  label: string;                 // "🧋 奶茶" / "🥩 烤肉" / "🐶 小狗"
  variant: 'milk-tea' | 'bbq' | 'puppy';
  animated?: boolean;
}

interface PointsBadgeProps {
  points: number;
  size: 'sm' | 'md' | 'lg';
  animate?: boolean;             // 变动时弹跳
}

interface LevelBadgeProps {
  level: 1 | 2 | 3 | 4 | 5;
  subject: 'math' | 'chinese' | 'english';
}

interface CelebrationOverlayProps {
  type: 'task-done' | 'card-graduated' | 'streak-milestone' | 'level-up';
  message: string;
  pointsEarned?: number;
  onDismiss: () => void;
}
```

### 8.4 学习组件

```typescript
interface ErrorCardProps {
  id: string;
  typeName: string;              // 孩子自己起的题型名
  method: string;                // 一句话招式
  signalWords: string;           // 识别信号
  selfProblem?: string;          // 孩子自己出的同类题
  subject: SubjectType;
  status: 'learning' | 'reviewing' | 'graduated';
}

interface AnswerInputProps {
  type: 'text' | 'choice' | 'true-false';
  onSubmit: (answer: string) => void;
  choices?: string[];            // choice 模式的 A/B/C/D 选项
}

interface ThreeStepInductionProps {
  step: 1 | 2 | 3;
  question: string;              // AI 的引导问题
  hint?: string;                 // 可选的提示
  onComplete: (result: { typeName?: string; method?: string; signalWords?: string }) => void;
}
```

### 8.5 通用组件

```typescript
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost' | 'danger';
  size: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
  fullWidth?: boolean;
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
}

interface EmotionCheckinProps {
  onSelect: (score: 1 | 2 | 3 | 4 | 5) => void;
  label: string;                 // "今天状态怎么样？给自己打个分🔋"
}

interface TimerDisplayProps {
  seconds: number;
  variant: 'compact' | 'full';   // compact=纯文字 / full=环形进度
  urgent?: boolean;              // 最后5分钟橙色提醒
}

type SubjectType = 'math' | 'chinese' | 'english' | 'review';
type PhaseType = 'opening' | 'math' | 'break1' | 'chinese' | 'english' | 'break2' | 'review' | 'closing';
```

---

## 九、响应式断点与布局

### 9.1 断点（Tailwind）

```typescript
screens: {
  'xs': '375px',    // 小手机（iPhone SE）
  'sm': '480px',    // 大手机
  'md': '768px',    // 平板竖屏 ⭐ 主要设计目标
  'lg': '1024px',   // 平板横屏 / 小桌面
  'xl': '1280px',   // 桌面（家长看报告）
}
```

### 9.2 Shell 布局

```
+------------------------------------------+
|  TopBar                                   |
|  [返回] [阶段胶囊] [倒计时]    [积分] [头像] |
+------------------------------------------+
|                                          |
|         主内容区（可滚动）                  |
|                                          |
|                                          |
+------------------------------------------+
|  BottomNav (仅孩子端)                      |
|  [🏠首页] [💬学习] [📇卡片] [🎁奖励]       |
+------------------------------------------+
```

- TopBar：手机 48px / 平板 56px
- BottomNav：56px（始终），学习对话中自动隐藏
- 触控目标最小 44px（iOS HIG）— 实际上是 48px
- 底部导航标签名：首页 / 学习 / 卡片 / 奖励

---

## 十、状态与空状态

### 10.1 加载态
- 聊天消息：骨架屏（灰白闪烁，模拟气泡形状）
- 卡片网格：骨架卡片（圆角矩形）
- 进度条：骨架条
- 页面首次加载：带小狗吉祥物的全屏加载

### 10.2 空状态（鼓励性文案）
- 错题本为空："还没有错题卡片～做错题并完成三步归纳后，卡片就会出现在这里！每一张卡片都是一个被拿下的关卡 💪"
- 积分商店无兑换记录："积分攒起来可以换奶茶和烤肉哦～开始学习就能赚积分！"
- 无提醒："一切正常，没有任何需要关注的事项 ✅"

### 10.3 错误态
- 网络断开：小狗插图 + "哎呀，网络断开了😵 检查一下WiFi再试试？"
- DeepSeek 接口异常："桅栀（AI）暂时掉线了…稍等一下就好！"
- 页面崩溃：友好提示 + 刷新按钮

### 10.4 边界状态
- 非学习时间（<9:00 或 >11:00）：显示倒计时或"今日学习已完成"
- 已完成今日学习：CTA 按钮变为"今日学习已完成 🎉"
- 屏幕时间满 2 小时：强制进入收尾，不能加时

---

## 十一、7条语气铁律的 UI 落地

| 铁律 | UI 落地方式 |
|------|-----------|
| L1 禁用否定式批评 | 错误 = 暖橙 #F97316，不是红色；摇晃动画轻而友好 |
| L2 禁用命令/"应该" | 提示按钮文案："💡 给个提示？" 而非 "你应该先审题" |
| L3 先具体肯定再引导 | 答对 = 具体表扬；答错 = 先肯定已做对的部分 |
| L4 结论让孩子自己说 | UI 用提问引导（三步归纳的每个步骤文案），不给答案 |
| L5 不空泛表扬 | 正确反馈总是具体（引用她用的方法/步骤） |
| L6 不拿孩子跟别人比 | 进度条只显示"和昨天的自己比"；无排行榜 |
| L7 不施压、不催 | 倒计时用中性设计；超时不是"你慢了"而是"明天继续" |

---

## 十二、关键设计决策与权衡

1. **平板优先，非传统手机优先**：响应式断点以 768px 为主目标，但组件架构是手机优先（可降级到 375px）。聊天界面在平板上故意收窄（max 672px）维持"发消息"的感觉。

2. **Emoji 作为一等设计元素**：UI 中的 emoji 与 AI 聊天中的 emoji 风格统一。Emoji 承载游戏化信号（奖杯🏆、星星⭐、火焰🔥）和情感温度，不只是装饰。

3. **错题卡片"手绘"美学**：用 CSS 模拟手绘风格边框（border-radius 不对称 + box-shadow 偏移），让归纳过程感觉像"画卡片"而非"写作业"，与孩子爱画画的特点连接。

4. **游戏化渐进增强**：核心学习流不依赖动效。星星、彩纸、进度条动效是增强体验，不影响功能。支持 reduced-motion 用户和老旧设备。

5. **家长端隐私设计**：报告组件只接收结构化聚合数据（`reports.content` JSON），不接收原始 `messages` 行。不存在"查看聊天记录"功能。

6. **MVP 不做深色模式**：深色"冒险壳"（TopBar/BottomNav）+ 浅色内容区（2小时学习需要高可读性）。主题选择器延后到 Phase 4。

---

*文档结束 · 实现时请对照本规范*
