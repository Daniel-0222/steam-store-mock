### 描述

项目缺少 requirements.txt 或其他依赖管理文件，无法确定和安装所需的 Python 包。

### 复现步骤

1. 克隆仓库
2. 查找 requirements.txt、setup.py、pyproject.toml 或 Pipfile
3. 均不存在

### 期望行为

项目根目录应有 requirements.txt 文件，至少列出 Flask、SQLAlchemy 等核心依赖及其版本号，使开发者可以通过 `pip install -r requirements.txt` 快速搭建环境。

### 实际行为

没有任何依赖管理文件。models.py 中导入了 sqlalchemy，但无法确认应安装哪些包及其兼容版本。
