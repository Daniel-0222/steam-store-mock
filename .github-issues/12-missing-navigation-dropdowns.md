### 描述

缺少顶部导航栏的下拉菜单功能。真实 Steam 商店的 Browse、Categories 等导航项都有下拉菜单，但 mock 中未实现。

### 复现步骤

1. 查看导航栏
2. 尝试悬停或点击"Browse"、"Categories"等导航项
3. 没有下拉菜单出现

### 期望行为

真实 Steam 商店顶部导航栏中，Browse（浏览）、Recommendations（推荐）、Categories（分类）、Ways to Play（游戏方式）、Special Sections（特别栏目）等菜单项在点击或悬停时会展开下拉菜单，显示子分类选项。

### 实际行为

CSS 中仅定义了 .store-nav__link 的基本样式，没有下拉菜单的 HTML 结构、CSS 样式或 JS 交互逻辑。导航项只是静态链接，没有展开内容。
