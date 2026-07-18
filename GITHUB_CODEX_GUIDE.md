# ColCraft GitHub、GitHub Desktop 与 Codex 指南

项目仓库：<https://github.com/bcdahb0-jpg/colcraft>

这份文档面向刚开始使用 GitHub 的开发者。

## 1. 先理解 Git

```text
本地文件 -- commit --> 本地版本 -- push --> GitHub
GitHub   -- pull ----> 本地文件
```

- **Commit**：保存一个本地版本。
- **Push**：把本地版本上传到 GitHub。
- **Pull**：把 GitHub 的新版本下载到本地。
- **Pull Request**：请求把一个功能分支合并到 `main`。

推荐流程：

```text
功能分支 -> Pull Request -> Review -> 合并到 main
```

## 2. 当前项目配置

```text
GitHub 用户：bcdahb0-jpg
GitHub 仓库：bcdahb0-jpg/colcraft
主分支：main
本地目录：C:\Users\Elysia\Desktop\colcraft
```

检查远程地址：

```powershell
cd C:\Users\Elysia\Desktop\colcraft
git remote -v
```

正确结果应该包含：

```text
origin  https://github.com/bcdahb0-jpg/colcraft.git (fetch)
origin  https://github.com/bcdahb0-jpg/colcraft.git (push)
```

## 3. `.gitignore`

`.gitignore` 用来排除不应该上传的文件。当前项目建议包含：

```gitignore
.idea/
.venv/
__pycache__/
.pytest_cache/
*.py[cod]
.env
.env.*
*.log
```

不要提交 API Key、密码、Token、虚拟环境、缓存、日志和本地数据库。

## 4. GitHub Desktop

### 添加项目

选择 `File -> Add Local Repository`，然后选择：

```text
C:\Users\Elysia\Desktop\colcraft
```

正确目录中有隐藏的 `.git` 文件夹。

### 查看修改

打开左侧 `Changes` 页面查看文件差异。绿色通常表示新增，红色通常表示删除。

### Commit

在左下角填写：

```text
feat: add SQLite persistence
```

然后点击 `Commit to 当前分支`。

### Push

Commit 后点击右上角 `Push origin`，这一步才会上传到 GitHub。

### Fetch 与 Pull

- `Fetch origin`：检查远程是否有更新，不修改本地文件。
- `Pull origin`：下载并合并远程更新。

开始工作前通常执行 `Fetch origin -> Pull origin`。

## 5. 分支管理

`main` 应保持可以运行。开发新功能时创建独立分支。

推荐名称：

```text
feat/add-sqlite
feat/add-rdkit
fix/export-api
docs/update-readme
test/add-api-tests
chore/update-dependencies
```

GitHub Desktop 操作：

1. 切换到 `main`。
2. 点击顶部当前分支。
3. 选择 `New Branch`。
4. 输入分支名，例如 `feat/add-sqlite`。
5. 点击 `Create Branch`。
6. 点击 `Publish branch`。

命令行操作：

```powershell
git switch main
git pull origin main
git switch -c feat/add-sqlite
```

## 6. Codex 设置

在 ChatGPT 中打开 `Settings -> Apps / Connectors -> GitHub`，授权账号 `bcdahb0-jpg`，确认仓库 `bcdahb0-jpg/colcraft` 可见。

在 `Settings -> Git` 中建议设置：

- Branch prefix：`codex/`
- Always force push：关闭
- Create draft pull requests：开启
- Review delivery：Inline

Commit instructions 可以填写：

```text
Use Conventional Commits.
Keep commit messages concise.
Use English commit messages.
Do not mention AI or Codex.
Use feat for features, fix for bugs, docs for documentation, test for tests, and chore for maintenance.
```

Pull Request instructions 可以填写：

```text
Every pull request must include a summary, testing performed, known limitations, and follow-up work.
Keep pull requests focused.
Create draft pull requests by default.
Do not include secrets, .env files, virtual environments, logs, or IDE settings.
```

## 7. 给 Codex 下任务

### 只读分析

```text
检查 bcdahb0-jpg/colcraft 当前 main 分支的项目结构。
只读分析，不要修改代码。
说明项目如何启动，以及下一步实现 SQLite 需要修改哪些文件。
```

### 实现功能

```text
在当前 colcraft 项目中实现 SQLite 持久化。

要求：
1. 从 main 创建 codex/add-sqlite 分支。
2. 持久化 Project、Run、Evidence、ToolRun。
3. 保留现有 API 接口。
4. 增加测试并运行测试。
5. 完成后创建 Draft Pull Request。
6. 不提交密钥、.env、虚拟环境、日志和 IDE 配置。
```

### Code Review

```text
请 review 当前分支相对于 main 的改动。
优先检查功能错误、数据丢失、API 行为变化、异常处理和测试缺失。
只报告问题，不要直接修改代码。
```

## 8. Pull Request 审核

在 GitHub 仓库打开 `Pull requests`，检查：

1. `Files changed` 中改了哪些文件。
2. 是否提交了 `.env`、密钥或无关文件。
3. 测试是否通过。
4. PR 描述是否说明了改动、测试和限制。

确认无误后点击：

```text
Ready for review -> Merge pull request -> Confirm merge
```

合并后，功能才正式进入 `main`。

## 9. 每次开发的标准流程

```text
1. 切换到 main
2. Pull 最新代码
3. 创建功能分支
4. 让 Codex 实现一个小功能
5. 查看代码差异
6. 运行测试
7. Commit
8. Push
9. 创建 Draft PR
10. Review
11. 合并到 main
12. 回到 main 并 Pull
```

命令行版本：

```powershell
git switch main
git pull origin main
git switch -c feat/your-feature
git status
git add app frontend tests README.md
git commit -m "feat: describe the feature"
git push -u origin feat/your-feature
```

## 10. ColCraft 推荐开发顺序

1. SQLite 持久化
2. Research Run 创建 API
3. Run 状态管理：`queued`、`running`、`succeeded`、`failed`
4. RDKit SMILES 校验和标准化
5. 文献检索接口
6. Evidence 证据存储
7. Markdown、BibTeX、CSV、SDF 导出
8. 后台任务队列
9. MCP 工具适配层
10. Workflow Studio

每项使用独立分支和独立 PR。

## 11. 常用命令

```powershell
git status
git log --oneline --graph --all
git branch
git remote -v
git diff
git diff --staged
```

取消暂存但保留文件修改：

```powershell
git restore --staged 文件路径
```

修改远程地址：

```powershell
git remote set-url origin https://github.com/bcdahb0-jpg/colcraft.git
```

## 12. 常见错误

### `remote origin already exists`

说明远程地址已经存在，不需要再次添加。用 `git remote -v` 检查即可。

### `src refspec main does not match any`

通常说明还没有 Commit：

```powershell
git add .
git commit -m "feat: initialize project"
git branch -M main
git push -u origin main
```

### `nothing to commit`

说明没有新的修改需要提交。用 `git log --oneline -5` 查看历史。

### `Failed to connect to github.com port 443`

通常是网络、代理或防火墙问题。可以检查浏览器、切换网络、检查 Git 代理，或改用 GitHub Desktop 的 `Push origin`。

查看代理：

```powershell
git config --global --get http.proxy
git config --global --get https.proxy
```

不要随便使用 `git reset --hard` 或 `git push --force`。

## 13. 安全检查

提交前确认：

```text
[ ] 没有 .env 和 API Key
[ ] 没有 .venv、.idea 和缓存
[ ] 没有日志和敏感数据库
[ ] 已查看 git diff
[ ] 测试已运行
```

## 14. 记忆口诀

```text
修改代码 -> Commit 保存版本 -> Push 上传 GitHub
```

```text
main -> 功能分支 -> Draft PR -> Review -> 合并 main
```

当前项目推荐的分工是：

> Codex 负责实现和测试，GitHub Desktop 负责本地同步和查看差异，GitHub 网页负责 Pull Request 审核与合并。
