# Google Tasks API 脚本集（GitHub多设备共享版）

通过GitHub MCP在多台电脑间使用的Google Tasks API自动化脚本。

## 🎯 这是什么？

这是一组可以**在不同电脑上使用**的Google Tasks API脚本，通过GitHub访问和同步。

**优势**：
- ✅ 在任何电脑上都能使用
- ✅ 通过GitHub MCP工具访问
- ✅ 无需重复配置环境
- ✅ 代码自动同步更新

## 🚀 快速开始

### 方式1：通过GitHub MCP访问（推荐）

```javascript
// 读取API封装
const apiCode = await mcp__zread__read_file({
  repo_name: "kingofswordsdavid/google-tasks-scripts",
  file_path: "tasks-api.js"
});

// 保存到本地并使用
// ...
```

### 方式2：克隆仓库

```bash
git clone https://github.com/kingofswordsdavid/google-tasks-scripts.git
cd google-tasks-scripts
npm install
```

## 📋 首次使用配置

### 1. 安装依赖

```bash
npm install
```

### 2. 配置OAuth凭证

**重要**：每台电脑都需要自己的OAuth凭证！

#### 步骤A：创建你自己的Google Cloud项目

1. 访问 https://console.cloud.google.com
2. 创建新项目
3. 启用Tasks API
4. 配置OAuth同意屏幕
5. 创建OAuth客户端ID
6. 下载 `credentials.json`

详细步骤见：[API_SETUP_GUIDE.md](API_SETUP_GUIDE.md)

#### 步骤B：配置凭证文件

1. 将下载的 `credentials.json` 复制到本目录
2. 或者复制 `credentials.json.template` 为 `credentials.json`，填入你的凭证

```bash
cp credentials.json.template credentials.json
# 编辑credentials.json，填入你的client_id和client_secret
```

#### 步骤C：获取访问令牌

```bash
node get-token.js
```

按照提示：
1. 打开浏览器访问显示的链接
2. 允许访问你的Tasks
3. 复制授权码并粘贴到命令行
4. 完成！token.json会自动生成

### 3. 测试

```bash
# 测试添加任务
node test-add-task.js
```

## 📁 文件说明

### 核心脚本

- `get-token.js` - OAuth认证脚本
- `tasks-api.js` - Tasks API封装（主要功能）
- `exchange-code.js` - 交换授权码脚本
- `test-add-task.js` - 测试脚本

### 配置文件

- `credentials.json` - **OAuth凭证（敏感，每台电脑独立）**
- `token.json` - **访问令牌（敏感，自动生成）**
- `credentials.json.template` - 凭证模板
- `.gitignore` - 排除敏感文件

### 文档

- `README.md` - 本文件
- `API_SETUP_GUIDE.md` - 完整设置指南
- `API_COMPARISON.md` - API vs 浏览器对比

## 🔧 使用方法

### 在Node.js中直接使用

```javascript
const { addTask, completeTask, getTasks, searchTasks } = require('./tasks-api');

// 添加任务
await addTask('@default', '新任务', '描述', '2026-01-08');

// 标记完成
await completeTask('@default', 'TASK_ID');

// 获取所有任务
const tasks = await getTasks('@default', false); // false=不显示已完成

// 搜索任务
const found = await searchTasks('@default', '关键词');
```

### 通过命令行使用

```bash
# 使用REPL
node
> const api = require('./tasks-api')
> await api.addTask('@default', '测试任务')
```

## 🔒 安全注意事项

### ⚠️ 绝对不要分享

- ❌ `credentials.json` - 包含OAuth客户端密钥
- ❌ `token.json` - 包含你的访问令牌

### ✅ 已在.gitignore中

这些文件已被排除，不会上传到GitHub：
```
credentials.json
token.json
node_modules/
```

### 🌐 多设备使用策略

**方式1：每台设备独立凭证（推荐）**
- 每台电脑创建自己的Google Cloud项目
- 使用相同的代码和脚本
- 凭证文件不共享

**方式2：共享凭证（不推荐）**
- 使用同一个Google账号的OAuth凭证
- 需要安全地分享credentials.json和token.json
- 风险较高，不推荐

## 📊 API配额

Google Tasks API免费配额：
- 每天：10,000次查询请求
- 每天：10,000次写入请求
- 每秒：10次请求/用户

**个人使用完全够用！** 即使每天添加100个任务，也只用1%的配额。

## 🐛 常见问题

### Token过期

```bash
# 删除旧token，重新获取
rm token.json
node get-token.js
```

### 401/403错误

- 检查Tasks API是否已启用
- 确认OAuth同意屏幕配置正确
- 尝试重新授权

### 找不到任务

- 使用正确的tasklist ID
- 检查showCompleted参数
- 确认任务确实存在

## 💡 使用示例

### 场景1：从其他工具导入任务

```javascript
// 从Notion/Jira/其他工具导入
const tasksFromNotion = [
  { title: '设计数据库', notes: '使用PostgreSQL' },
  { title: '编写API', notes: 'RESTful API' },
  { title: '前端开发', notes: 'React + TypeScript' }
];

for (const task of tasksFromNotion) {
  await addTask('@default', task.title, task.notes);
}
```

### 场景2：定时提醒

```javascript
// 定期检查即将到期的任务
setInterval(async () => {
  const tasks = await getTasks('@default', false);
  const urgent = tasks.filter(t => {
    if (!t.due) return false;
    const due = new Date(t.due);
    const now = new Date();
    const hoursUntilDue = (due - now) / (1000 * 60 * 60);
    return hoursUntilDue > 0 && hoursUntilDue < 24;
  });

  if (urgent.length > 0) {
    console.log(`⚠️  你有 ${urgent.length} 个任务将在24小时内到期`);
  }
}, 60 * 60 * 1000); // 每小时检查
```

### 场景3：批量完成

```javascript
// 完成所有包含"发票"的任务
const tasks = await searchTasks('@default', '发票', false);

for (const task of tasks) {
  await completeTask('@default', task.id);
  console.log(`✅ 已完成：${task.title}`);
}
```

## 🚀 高级用法

### 与其他API集成

```javascript
// 结合GitHub API
const githubIssues = await getGitHubIssues();
for (const issue of githubIssues) {
  await addTask('@default', `修复Issue: ${issue.title}`, issue.url);
}

// 结合邮件API
const emails = await unreadEmails();
for (const email of emails) {
  if (email.subject.includes('任务')) {
    await addTask('@default', email.subject, email.body);
  }
}
```

### 创建工作流

```javascript
async function dailyWorkflow() {
  // 1. 获取邮件中的任务
  const emailTasks = await extractTasksFromEmails();

  // 2. 添加到Google Tasks
  for (const task of emailTasks) {
    await addTask('@default', task.title, task.notes);
  }

  // 3. 检查今日到期任务
  const todayTasks = await getTasksDueToday();
  console.log('今日到期任务：', todayTasks.length);

  // 4. 发送通知
  if (todayTasks.length > 0) {
    await sendNotification(todayTasks);
  }
}
```

## 📈 性能优势

| 操作 | 浏览器方式 | API方式 | 提升 |
|------|-----------|---------|------|
| 添加任务 | 3-5秒 | 0.3-0.5秒 | **10倍** |
| 批量添加10个 | 30-50秒 | 2-3秒 | **15倍** |
| 标记完成 | 2-3秒 | 0.2-0.3秒 | **10倍** |
| 搜索任务 | 手动查找1-2分钟 | 0.5秒 | **240倍** |
| 获取任务ID | 不可能 | 立即返回 | **∞** |

## 🎉 总结

通过GitHub使用这个脚本集，你可以：
- ✅ 在任何电脑上快速配置
- ✅ 享受API的速度和稳定性
- ✅ 与其他工具集成
- ✅ 自动化你的任务管理

**开始享受高效的任务管理吧！** 🚀

---

## 🔗 相关资源

- Google Tasks API：https://developers.google.com/tasks
- Google Cloud Console：https://console.cloud.google.com
- GitHub仓库：https://github.com/kingofswordsdavid/google-tasks-scripts

---

**最后更新**：2026-01-08
**许可证**：MIT
