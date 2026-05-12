### 描述

static/img/ 目录存在但为空，网站没有任何图片资源（logo、占位图、图标等）。

### 复现步骤

1. 查看 static/img/ 目录
2. 目录完全为空

### 期望行为

static/img/ 目录应至少包含：Steam logo 图片、游戏封面占位图、平台图标（Windows/Mac/Linux）、以及用户头像默认图片等基本图片资源。真实 Steam 商店在页面顶部有 Steam logo，游戏卡片都有封面图。

### 实际行为

img/ 目录为空。CSS 中引用了 .top-nav__logo img、.game-card__image img 等元素，但没有任何图片文件可供使用。
