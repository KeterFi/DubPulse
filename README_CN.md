<div align="center">
  <img src="web/logo.svg" alt="DubPulse Logo" width="68" height="68" />
  <h1>DubPulse</h1>
  <p><strong>本地优先的 24 国跨境商业配音与毫秒级同步 SRT 字幕工作台</strong></p>
  <p>
    <a href="README.md">English</a> ·
    <a href="#快速开始">快速开始</a> ·
    <a href="#核心特性">核心特性</a> ·
    <a href="#支持国家与语种">24 国支持</a> ·
    <a href="#rest-api-调用">API 调用</a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Python-3.10%2B-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python 3.10+" />
    <img src="https://img.shields.io/badge/推理引擎-纯%20CPU%20ONNX%20(44.1kHz)-FFFF00?style=flat-square&labelColor=111116" alt="CPU ONNX" />
    <img src="https://img.shields.io/badge/覆盖市场-24%20国语种-3FB950?style=flat-square" alt="24 国" />
    <img src="https://img.shields.io/badge/开源协议-MIT-blue?style=flat-square" alt="MIT" />
  </p>
  <br />
  <img src="docs/preview.png" alt="DubPulse 实机界面" width="100%" />
</div>

---

## 核心特性

**DubPulse** 是一款面向 **跨境短视频（TikTok / Reels / YouTube Shorts）、商业广告配音与多语种本地化** 的轻量级开源配音工作台，完全支持本地离线运行：

- **纯 CPU 本地离线极速推理**：基于 99M 轻量级 **Supertonic 3** ONNX 引擎，直出 **44.1 kHz / 16-bit 无损 WAV**，无需昂贵显卡，普通笔记本即可流畅运行。
- **24 国高价值市场 + 10 商业声线 2 秒快听**：覆盖欧美主力、中东欧（CEE）及亚太新兴市场；内置 `F1–F5` 女声与 `M1–M5` 男声商业音色标签，支持点击即听 2 秒母语样音。
- **毫秒级精准同步 SRT & TXT 导出**：采用「**逐句合成 + RMS 静音裁切 + 句内波形能量谷底吸附**」算法，彻底解决普通 TTS 字幕越往后越飘的问题；播放音频时右侧 SRT 字幕实时亮黄高亮跟随，点击任意一句字幕即可精准跳转播放；导出文件默认带 **UTF-8 BOM**，在 Windows 记事本、剪映、CapCut、Premiere 中零乱码。
- **智能语种识别 + 一键中文直译**：粘贴外语台词时自动识别并切换对应国家口播引擎；输入中文后一键翻译为目标国外语口播，并支持 **`↩ 还原原文`** 一套中文脚本批量配多国。
- **暗黑烟熏毛玻璃与低内存光速粒子**：零前端框架依赖，纯原生 HTML/CSS/JS；待机静谧低占，点击合成时触发 `< 4 KB` 极轻内存占用的 3D 光速长粒子穿梭动效。
- **开箱即用 REST API**：内置 `/api/synthesize`、`/api/translate`、`/api/voice-preview`，可直接接入剪映自动化、n8n 或 AI Agent 工作流。

---

## 快速开始

### 方式 1：一键启动脚本（最推荐）

**Windows：**
```bat
git clone https://github.com/KeterFi/DubPulse.git
cd DubPulse
start.bat
```

**macOS / Linux：**
```bash
git clone https://github.com/KeterFi/DubPulse.git
cd DubPulse
chmod +x start.sh && ./start.sh
```

> 首次运行会自动从 Hugging Face 拉取 Supertonic 3 ONNX 模型权重（约 380 MB）至 `./models/supertonic-3`；之后每次启动仅需不到 1 秒，且可完全离线使用。

### 方式 2：手动 Python 启动（需 Python 3.10+）

```bash
git clone https://github.com/KeterFi/DubPulse.git
cd DubPulse
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python server.py --open
```

浏览器访问 **http://127.0.0.1:4173** 即可使用。

### 方式 3：Docker 一行启动

```bash
docker build -t dubpulse .
docker run -p 4173:4173 -v "$(pwd)/models:/app/models" dubpulse
```

---

## 可选环境变量（`.env`）

无需任何配置即可开箱使用。如需自定义，复制 `.env.example` 为 `.env`：

| 变量名 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `DUBPULSE_HOST` | `127.0.0.1` | 监听地址（局域网/Docker 可设为 `0.0.0.0`） |
| `DUBPULSE_PORT` | `4173` | 服务端口 |
| `DUBPULSE_THREADS` | `4` | ONNX CPU 线程数（建议 2–4，防止电脑卡顿） |
| `DUBPULSE_MODEL_DIR` | `./models/supertonic-3` | 自定义模型权重缓存目录 |
| `GEMINI_API_KEY` | *(留空)* | 可选：配置后启用 Gemini 3 Flash 商业带货口播润色直译；留空则自动使用内置免密钥多级极速翻译 |

---

## 支持国家与语种

| 区域 | 覆盖市场（24 国） |
| :--- | :--- |
| **欧美主力（8）** | `US` 美国英语 · `ES` 西班牙语 · `DE` 德国德语 · `FR` 法国法语 · `IT` 意大利语 · `PT` 葡萄牙/巴西葡语 · `NL` 荷兰语 · `SE` 瑞典语 |
| **中东欧 CEE（11）** | `PL` 波兰语 · `CZ` 捷克语 · `HU` 匈牙利语 · `RO` 罗马尼亚语 · `SK` 斯洛伐克语 · `SI` 斯洛文尼亚语 · `LT` 立陶宛语 · `BG` 保加利亚语 · `HR` 克罗地亚语 · `GR` 希腊语 · `RU` 俄语 |
| **亚太与新兴市场（5）** | `JP` 日本日语 · `KR` 韩国韩语 · `VN` 越南语 · `ID` 印尼语 · `TR` 土耳其语 |

---

## REST API 调用

### 合成配音与同步 SRT/TXT（`POST /api/synthesize`）

```bash
curl -X POST http://127.0.0.1:4173/api/synthesize \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Stop scrolling! Smooth wrinkles in 15 seconds flat.",
    "lang": "en",
    "voiceId": "F1",
    "speed": 1.05,
    "quality": 8,
    "srtMaxChars": 38,
    "silence": 0.25,
    "autoDetect": true
  }'
```

返回包含 `audioUrl`（通过 `GET /api/audio/<file>.wav` 下载无损 WAV）、`srtText`、`txtText`、结构化时间轴数组 `cues`、音频时长与采样率。

### 一键翻译（`POST /api/translate`）

```bash
curl -X POST http://127.0.0.1:4173/api/translate \
  -H "Content-Type: application/json" \
  -d '{"text": "别划走！每天早上还在花二十分钟熨衣服吗？", "targetLang": "hu"}'
```

---

## 致谢与开源协议

- **代码协议**：[MIT License](LICENSE) — © 2026 [KeterFi](https://github.com/KeterFi)
- **底层语音模型**：由 Supertone 开源的 [Supertonic 3](https://huggingface.co/supertone-oss-archive/supertonic-3) 驱动；模型权重在首次运行时自动下载，遵循 Supertone 的 **OpenRAIL-M** 许可协议。
