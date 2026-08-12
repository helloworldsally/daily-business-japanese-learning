# 项目展示 · AI Vibe Coding 能力说明

> 本文档用于**面试作品集、GitHub 介绍、AI 协作开发能力展示**  
> 项目：Daily Business Japanese Learning  
> 作者：Sally Zhao · [GitHub 仓库](https://github.com/helloworldsally/daily-business-japanese-learning)

---

## 1. 一句话介绍

我用 **Cursor AI 辅助（Vibe Coding）**，在**无框架、零后端**的前提下，构建了一款**软件行业商务日语学习 Web 应用**——涵盖闪卡、词库、邮件模板、虚拟罗马字键盘打字练习、主题定制与打卡系统，并与韩语学习站保持同步迭代。

---

## 2. 为什么做这个项目？

| 动机 | 说明 |
|------|------|
| **真实需求** | 软件行业与日本团队/客户协作，需要商务日语而非课本日语 |
| **技能缺口** | 会认词 ≠ 会打字；需要「键盘肌肉记忆」训练 |
| **技术选型** | 用最小栈验证「AI + 人」能否快速交付可用产品 |
| **系列化** | 与韩语学习站共享架构，展示可复用的产品模板能力 |

---

## 3. Vibe Coding 协作模式

```
需求/痛点（人） → 自然语言 Prompt（人） → 代码草案（AI）
       ↑                                      ↓
   验收 & 微调（人） ← 运行反馈 / Bug（人+AI）
```

### 本项目中的典型 Prompt 演进

| 阶段 | 产出 |
|------|------|
| MVP | 首版 HTML/CSS/JS + data.json（115 条商务内容） |
| 同步韩语版迭代 | theme.js、keyboard.js、kana-basics.json、四级打字模式 |
| 文档 | docs/USER_GUIDE.md、SHOWCASE.md、截图脚本 |

---

## 4. 技术亮点

| 亮点 | 说明 |
|------|------|
| **零依赖运行时** | 纯静态站点，`fetch` 加载 JSON，localStorage 持久化 |
| **CSS 变量主题** | 8 预设 + 自定义主色/强调色 + 深色模式 + 动森风格 |
| **虚拟键盘联动** | 罗马字键位高亮 + 按键进度提示 |
| **分级打字** | 假名 → 音节 → 词汇 → 句子，自动换题 |
| **可复用架构** | 与韩语版同构，语言差异隔离在 data 与 keyboard 模块 |

---

## 5. 与韩语版的对应关系

| 韩语版 | 日语版 |
|--------|--------|
| `content_kr` | `content_ja` |
| `hangul-basics.json` | `kana-basics.json` |
| 字母 / 音节（두벌식） | 假名 / 音节（罗马字） |
| `kr_business_theme` | `jp_business_theme` |
| `kr_business_checkin` | `jp_business_checkin` |

---

## 6. 面试可强调的点

1. **产品思维**：从真实商务场景出发，而非语言学习 App 的通用功能堆砌
2. **AI 协作效率**：韩语版验证架构后，日语版快速复用并本地化
3. **工程细节**：XSS 防护（邮件 HTML 转义）、主题 CSS 变量体系、响应式侧边栏
4. **可维护性**：JSON 驱动内容，非开发者也可扩展词库

---

**仓库地址**：[github.com/helloworldsally/daily-business-japanese-learning](https://github.com/helloworldsally/daily-business-japanese-learning)
