# 🎤 音综打假 - 音频分析工具

基于AI技术的专业音频分析工具，可检测音准、节奏、瑕疵、假唱等关键指标。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.9+-blue.svg)
![React](https://img.shields.io/badge/react-18+-61DAFB.svg)

## ✨ 功能特性

- 🎯 **音准分析** - 精确检测走调情况，精确到音分误差
- ⏱️ **节奏稳定性** - 检测抢拍、拖拍问题，分析BPM稳定性
- 🎵 **音域分析** - 识别实际演唱音域，标注舒适区和吃力区
- 🔍 **瑕疵检测** - 自动识别破音、气息断裂、喷麦等技术瑕疵
- 💨 **气息分析** - 分析气息支撑能力，检测句尾音量衰减
- 🎭 **假唱检测** - 检测预录人声使用情况，识别可疑特征

## 🚀 快速开始

### 在线演示

访问 [GitHub Pages 演示](https://yourusername.github.io/voice-analysis-app)（前端界面）

### 本地部署

#### 1. 克隆仓库

```bash
git clone https://github.com/yourusername/voice-analysis-app.git
cd voice-analysis-app
```

#### 2. 启动后端服务

```bash
cd backend

# 创建虚拟环境
python -m venv venv

# 激活虚拟环境
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt

# 启动服务
python main.py
```

后端服务将在 `http://localhost:8000` 运行

#### 3. 启动前端开发服务器

```bash
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm start
```

前端将在 `http://localhost:3000` 运行

## 📁 项目结构

```
voice-analysis-app/
├── backend/                 # FastAPI 后端
│   ├── main.py             # 主应用入口
│   ├── requirements.txt    # Python 依赖
│   └── README.md           # 后端文档
├── frontend/               # React 前端
│   ├── public/             # 静态资源
│   ├── src/                # 源代码
│   │   ├── components/     # React 组件
│   │   ├── App.js          # 主应用组件
│   │   └── index.js        # 入口文件
│   ├── package.json        # Node.js 依赖
│   └── README.md           # 前端文档
├── .github/
│   └── workflows/          # GitHub Actions
│       └── deploy.yml      # 自动部署配置
└── README.md               # 项目文档
```

## 🔧 技术栈

### 后端
- **FastAPI** - 现代、快速的Web框架
- **Librosa** - 音频分析和音乐信息检索
- **NumPy** - 数值计算
- **Python 3.9+**

### 前端
- **React 18** - 用户界面库
- **Styled Components** - CSS-in-JS 样式方案
- **Recharts** - 数据可视化图表库
- **React Dropzone** - 文件拖拽上传
- **Axios** - HTTP 客户端

## 📊 API 接口

### 分析音频文件

```http
POST /analyze
Content-Type: multipart/form-data

file: <音频文件>
```

**响应示例：**

```json
{
  "id": "VA20250530120000",
  "timestamp": "2025-05-30T12:00:00",
  "filename": "example.mp3",
  "duration": 180.5,
  "sample_rate": 44100,
  "overall_score": 78.5,
  "pitch_analysis": {
    "accuracy_rate": 0.87,
    "max_deviation": 47,
    "avg_deviation": 12.3,
    "out_of_tune_count": 18
  },
  "rhythm_analysis": {
    "bpm": 128,
    "stability_score": 0.92,
    "rush_count": 3,
    "drag_count": 2
  },
  "vocal_range": {
    "lowest_note": "C3",
    "highest_note": "G4",
    "range_semitones": 19
  },
  "flaw_analysis": {
    "total_count": 5,
    "severity_score": 25
  },
  "breath_analysis": {
    "breath_stability_score": 0.85,
    "average_decay": 0.15
  },
  "prerecorded_analysis": {
    "verdict": "LIVE",
    "confidence": 0.92,
    "suspicion_score": 15
  }
}
```

### 健康检查

```http
GET /health
```

## 🌐 部署指南

### 部署到 GitHub Pages

1. **Fork 本仓库**

2. **启用 GitHub Pages**
   - 进入仓库 Settings > Pages
   - Source 选择 "Deploy from a branch"
   - Branch 选择 "gh-pages"

3. **配置自动部署**
   - 推送代码到 `main` 分支
   - GitHub Actions 将自动构建并部署

### 部署后端服务

#### 使用 Docker

```bash
# 构建镜像
docker build -t voice-analysis-backend ./backend

# 运行容器
docker run -p 8000:8000 voice-analysis-backend
```

#### 使用 Railway / Render / Heroku

1. 连接 GitHub 仓库
2. 选择 `backend` 目录
3. 设置启动命令: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. 部署

## ⚠️ 免责声明

- 本工具仅供学习和娱乐使用
- 分析结果基于算法计算，仅供参考
- 不构成专业音乐鉴定意见
- 请勿用于恶意攻击或诽谤他人

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 🙏 致谢

- [Librosa](https://librosa.org/) - 音频分析库
- [FastAPI](https://fastapi.tiangolo.com/) - Web框架
- [React](https://reactjs.org/) - 前端框架

---

<p align="center">
  Made with ❤️ for music analysis
</p>
