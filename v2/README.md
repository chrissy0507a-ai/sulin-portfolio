# 粟琳 · Portfolio V2

这是独立的预览目录。仓库根目录仍是原版作品集。无构建步骤，无外部字体、分析脚本或服务端依赖。

## 先看效果

[下载轻量预览包](https://github.com/chrissy0507a-ai/sulin-portfolio/raw/refs/heads/preview-v2/v2/review/Lin-Su-V2.zip) · [完整预览分支](https://github.com/chrissy0507a-ai/sulin-portfolio/archive/refs/heads/preview-v2.zip)

轻量包解压后直接打开 Lin-Su-V2.html。首页图片、案例文案、四个分步示意和中英文简历已内嵌。其余图片、视频和原版归档从原站读取，需保持联网。预览分支没有上线至正式站。

| 原版 | V2 预览 |
| --- | --- |
| 微缩工作室是首页主视觉 | 姓名、照片、方向、案例、HR 速览和简历优先，工作室成为独立章节 |
| 按作品模块浏览 | 七个案例支持弧形轮盘、目录选择、封面直达和列表模式 |
| 项目与作品速览 | 增加按简历倒序的四段经历、SHEIN 案例、四项 AI 工具、三场主持 |
| 中文 PDF 下载 | 分开提供中英文 PDF，保留原文件 |
| 昼夜、探索计数、五个物件 | 延续这些交互，增加签名和地球仪彩蛋，可随时绕过探索 |

## 浏览器截图

[桌面首页](review/01-Desktop.jpg) · [项目轮盘](review/02-Projects.jpg) · [AI 实验室](review/03-AI-Lab.jpg) · [手机首页](review/04-Mobile.jpg)

![桌面首页](review/01-Desktop.jpg)
![弧形项目轮盘](review/02-Projects.jpg)
![AI 实验室](review/03-AI-Lab.jpg)
<img src="review/04-Mobile.jpg" alt="手机首页" width="390">

## 验收记录 · 2027-01-01

[通过的浏览器检查](https://github.com/chrissy0507a-ai/sulin-portfolio/actions/runs/53086809096) 测试了 [2eeeffa 版本](https://github.com/chrissy0507a-ai/sulin-portfolio/tree/2eeeffa154d9e2b7bdf6a71ec959479bdbd68847/v2)。[含四张 PNG、单文件版与测量记录的测试包](https://github.com/chrissy0507a-ai/sulin-portfolio/actions/runs/53086809096/artifacts/18380712337) 需要登录 GitHub，有效至 2027-01-15。上面的 JPG、轻量包与源码随分支保留。

| 项目 | 结果 |
| --- | --- |
| 桌面 Chrome 159，1440 × 960 | 七个项目、列表切换、封面点击、拖动、方向键、原生滚动、弹窗、焦点返回及浏览器后退通过 |
| 模拟触屏，390 × 844 | 七个导航入口、横滑、垂直滚动、项目保持、案例双语和两份 PDF 下载通过 |
| 中英文宽度检查 | 320、360、390、430、768、820、1024、1280、1440 像素全部通过，检查页面和主要容器横向溢出及减少动效 |
| AI 实验室 | 四组步骤、待接入状态、播放切换通过。中文转英文板块顶部偏移约 0.31 像素，切回中文复位 |
| 工作室与档案 | 五个物件、昼夜、暂停、签名、地球仪、播放与关闭通过。核验 238 条文案记录，27 条站内视频的时长元数据与原目录匹配 |
| 交付包 | 解压轻量包成功。离线打开、首屏照片和项目目录通过。中英文 PDF 分别为 737,226 和 9,210 字节，内嵌内容与对应源文件一致 |
| 首屏性能 | 自动测试环境的本地静态服务器上，首次内容绘制 148 ms，DOMContentLoaded 91 ms，load 143 ms。初始 10 个请求合计 561,513 字节，未请求视频 |
| 范围 | 本轮未出现 JavaScript 异常或本地资源 HTTP 错误。未做实体手机、Safari、跨地区公网测速、外部社交平台逐帖可用性测试或内部工具实机演示 |

## 打开预览

- 下载整条预览分支并解压。直接打开 `v2/index.html`，保留父级文件夹。视频、原作品页面及 PDF 从相对路径加载。
- 也可以在仓库根目录运行 `python3 -m http.server 8000 --bind 127.0.0.1`，在同一台电脑打开 [中文](http://127.0.0.1:8000/v2/?lang=zh)、[English](http://127.0.0.1:8000/v2/?lang=en)、[HR](http://127.0.0.1:8000/v2/?lang=zh&view=hr)、[轮盘](http://127.0.0.1:8000/v2/?lang=zh#work)、[AI 实验室](http://127.0.0.1:8000/v2/?lang=zh#lab) 或 [工作室](http://127.0.0.1:8000/v2/?lang=zh#studio)。
- 浏览器检查生成的单文件版 Lin-Su-V2.html 内嵌双语简历、封面和工作室图片。视频、原版作品和外部原帖需要联网。请用 Chrome 或 Safari 打开 HTML，聊天应用的文件预览器可能禁用 JavaScript。
- If using a full checkout, keep the original assets and open v2/index.html directly. Alternatively, run the local server above in the repository root. The standalone version in the review bundle uses the original site for video and archive links.

## 内容与出处

以原站提交 `33c497c8748b966edbb83ee616aec9b1a7d84257` 为基线。保留七个原始 HTML 页面、原有 JS、样式、中文简历和素材。旧站根目录名字中带 v2 的 CSS 与 JS 是原站依赖，不属于此次开发目录。

- 照片文件直接提取自现有中文简历中的 JPEG，144 × 214。没有换脸、重绘或生成职业照。墨尔本相片来自 Home Republic 原稿，粉色花瓶和椅子来自原始影片封面。
- 中文简历沿用原站下载文件。英文简历依据现有英文单页的全文重新排版，单独存为英文 PDF。申请材料原文件均未改写。
- 工作经历顺序按简历。达人筛选、签约与寄样发布率分品牌、分阶段呈现。锦汉合计广告浏览与自然流量及互动环比分开。四项工具只有一项常规操作的前后估时，没有推算总工时或个人营收。
- AI LAB 的分步演示使用合成编号和示意图，不调用内部产品、接口或抓取服务。未得到可公开的脱敏录屏、截图或在线演示。正式接入前需检查公开授权，清除账号、联系人、合同、支付和后台信息。
- 旧版工作室和归档有独立入口。只在点击时打开原作品页或原帖。外部社交平台内容可见性由原平台决定。

## 维护

- `content.js` 管理案例、工具、工作室及影片索引。中文在前、英文在后。案例列表与轮盘使用同一数据源。顺序不同的经历单独映射。
- `portfolio.js` 负责键盘、拖动、触屏、弹窗与历史、语言、进度和演示。仅把原工作室的语言、昼夜、动效、探索状态存入浏览器。
- `style.css` 管理基本样式、导航和首屏。`exhibits.css` 管理轮盘、工具、工作室、详情与各尺寸适配。
- 工具的 demo 默认 null。经批准后，可把**独立公开版**放在 `v2/demos/<slug>/index.html`，再将对应 demo 写成 `demos/<slug>/index.html`。只接受小写字母、数字、短横线的子目录。单文件导出时还应处理这些额外目录。
- `node v2/checks/portable.cjs` 重新生成便携版。不要编辑导出的 HTML。
- 检查环境为 Node.js、Python 3、Chrome 与 playwright-core。运行 `npm install --prefix v2/checks --no-save --ignore-scripts playwright-core@1.55.0` 后运行 `node v2/checks/preview.cjs`。截图与结果在 `v2/checks/results/`。检查只监听本地 8037 端口。CI 仅在 preview-v2 分支的 checks 目录变更时触发，不含部署步骤。

## 审批后的上线与回滚

1. 记录正式分支当前提交并保留原站快照。复核简历、肖像、授权和链接，确认选用独立子路径还是替换主入口。
2. 若批准仅上线子路径，只将 v2 目录的运行文件和新增英文 PDF、肖像作为单独提交加入正式项目。不带入预览 CI、测试、导出包和截图，不修改 Pages 来源。验证两种语言、两个下载、原始详情和移动端。
3. 若批准把 V2 设为首页，另行处理根目录的相对路径和旧版归档入口。现有 main 工作流会在根 index.html 等文件变动时重新导入旧清单，可能覆盖文件。须先明确批准并解决导入冲突，不能直接把 v2/index.html 覆盖到根目录。
4. 出现问题时只撤销该次上线提交，保留其他人的后续修改。确认原入口、简历与素材恢复后再处理异常。没有正式变更时无需回滚。
