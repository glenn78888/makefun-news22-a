# 2026 年 11 月 22 日 世界新闻一图

**参赛作品（草稿，晚间更新）** — 本仓库是 make.fun 悬赏 `news-image-20261122`（"Sum up 22 November's world news in one image"）的参赛源码包。

> **状态：草稿，晚间更新。**
> 现在是迪拜时间 11/22 上午，11 月 22 日还没有在全球走完，当天的新闻尚未出齐。本版用上午已经出现的 11/22 报道搭出完整流水线和一版草稿图；晚间会重新核实、补齐当日新闻与配图后再定稿。

---

## 1. 作品做什么

`main.ts`（Node 22，仅标准库、离线、两次运行字节相同）把仓库里的 `entry.png` 原样复制到输出目录（`MAKEFUN_OUTPUT_DIR` 或 `/output`）。

`entry.png` 由 `news.html` + `tools/render.mjs` 渲染而成：Mac 上自带的无界面 Chrome 把 1024×1024 的报纸头版页面截图，再用 `sips` 压成 JPEG（文件名仍是 `entry.png`，赛题允许 PNG 或 JPEG），最终体积约 0.3 MiB。

```
tools/gen-images.mjs   用 MiniMax image-01 生成配图（密钥只从环境变量读，绝不打印）
news.html              版式与全部文案（图片里所有文字都由代码绘制）
tools/render.mjs       Chrome 无界面渲染 → entry.png（1024×1024，≤1 MiB）
main.ts                把 entry.png 原样复制到输出目录
```

复现：

```bash
node tools/gen-images.mjs        # 生成/补齐 assets/*.jpg（已存在的跳过）
node tools/render.mjs            # 重新渲染 entry.png
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## 2. 版式

报纸头版风格：顶部大标题写明日期 **SUNDAY 22 NOVEMBER 2026**，其下一行头条（伊朗袭击巴林）配一张主图与摘要；再下面是 3×3 的九张新闻卡片，每张有分类标签、短标题、一两句事实和来源；页脚注明"插图由 AI 生成，非新闻照片"。

九张卡片覆盖的气象/领域与地区（晚间定稿时会按当日实际头条调整）：

| 类别 | 地区 | 主题 |
| --- | --- | --- |
| 战争 | 巴林 / 海湾 | 伊朗袭击、海湾防空拦截 |
| 气候 | 土耳其安塔利亚 | COP31 气候峰会 |
| 社会抗议 | 法国 / 欧洲 | 连续第六个周末的大规模游行 |
| 外交 | 中国深圳 | APEC 峰会、中美俄三方首脑会晤 |
| 灾难 | 尼日利亚 | 葬礼渡船沉没、至少 24 死 |
| 犯罪 | 墨西哥 | 贩毒集团头目被捕 |
| 科技/治理 | 日内瓦 | 联合国"杀手机器人"谈判 |
| 体育 | 新西兰惠灵顿 | 印度板球测试赛 |
| 经济 | 菲律宾 / 美国 | 菲美贸易协定 |
| 冲突 | 约旦河西岸 | 定居者夜间纵火 |

## 3. 本版采用的 11/22 新闻与来源

> 只采用 11 月 22 日当天发布或当天首次报道的报道；11/21 及更早的旧闻只作背景，不单独成条。

### 头条：伊朗袭击巴林（Gulf / 伊朗战争）
- 伊朗革命卫队称袭击了巴林两处基地的美军防空雷达；巴林称被击中的是一处民用工业设施，起火无人伤亡，并呼吁联合国采取行动；防空系统拦截了后续袭击。约旦谴责这次袭击；沙特主导的联盟当天在西部拦截了一枚胡塞武装弹道导弹（该地区有大型油气设施）。
- 来源：
  - Al Jazeera 直播（11/21–11/22）：<https://www.aljazeera.com/news/liveblog/2026/11/21/iran-war-live-iran-targets-us-military-in-bahrain-houthi-strikes-continue>
  - The National（11/22）：<https://www.thenationalnews.com/news/mena/2026/11/22/live-bahrain-attack-iran-war/>
  - Times of Israel 直播（11/22，含沙特拦截胡塞导弹）：<https://www.timesofisrael.com/liveblog-november-22-2026/>
  - bdnews24：<https://bdnews24.com/world/middle-east/d8ikg7i7sg>
  - Global Times（IRGC 说法）：<https://www.globaltimes.cn/page/202611/1374764.shtml>
  - Iran International 直播（巴林否认针对美军雷达）：<https://www.iranintl.com/en/liveblog/202611214578>

### 1. COP31 气候峰会进入第二天加时（土耳其，安塔利亚）
- 化石燃料分歧让谈判拖入第二天加时；COP31 主席、土耳其环境部长 Murat Kurum 称"我们认为已经提出了一份各方都能接受的文本"；澳大利亚初版草案中的化石燃料逐步淘汰条款在沙特等产油国反对后被删除，碳捕集与储存、是否只靠可再生能源等问题仍在争议中；约 100 个民间社会团体警告这届 COP 将是最令人失望的一届之一。
- 来源：
  - Al Jazeera（11/22）：<https://www.aljazeera.com/news/2026/11/22/fossil-fuel-impasse-pushes-cop31-climate-talks-into-second-day-of-overtime>
  - Le Monde（11/22）：<https://www.lemonde.fr/en/environment/article/2026/11/22/fossil-fuels-still-missing-from-latest-cop31-draft-deal_6786496_114.html>
  - Times of Israel 直播（11/22 05:51）：<https://www.timesofisrael.com/liveblog-november-22-2026/>

### 2. 法国连续第六个周末大游行（法国 / 欧洲）
- 工会方面称全国上街人数超过 50 万，其中巴黎 17.5 万；内政部给出的数字更低。意大利、德国、瑞士、英国也出现年轻人游行。
- 来源：AFP <https://www.afp.com/en/new-french-protests-bring-more-100000-streets>；Dawn <https://www.dawn.com/news/2046255/protesters-rally-for-sixth-weekend-in-france>；Taipei Times（11/22）<https://www.taipeitimes.com/News/world/archives/2026/11/22/2003868191>；Guardian（11/22，欧洲选举"超级周期"）<https://www.theguardian.com/world/2026/nov/22/europe-elections-supercycle-could-shake-eu-foundations>

### 3. APEC 深圳峰会：习近平同时接待特朗普与普京（中国 / 亚太）
- 中国首次主办 APEC 领导人非正式会议，深圳会谈促成中美俄领导人首次三方会晤；习近平提出"深圳展望"，获广泛赞誉；中方把会谈定位为对台湾立场的重申。
- 来源：Japan Times（11/22）<https://www.japantimes.co.jp/news/2026/11/22/asia-pacific/politics/trump-china-xi-strength-analysis/>；Kathmandu Post（11/22）<https://kathmandupost.com/world/2026/11/22/trump-gains-little-from-xi-meeting-as-china-strengthens-global-standing>；中国政府网（11/22）<https://english.www.gov.cn/news/202611/22/content_WS6b025e06c6d00ca5f9a0e8ed.html>；外交部 <https://www.fmprc.gov.cn/eng/xw/zyxw/202611/t20261119_12063280.html>；AP <https://www.rochesterfirst.com/news/international/ap-xi-projects-chinas-global-influence-after-hosting-trump-and-putin-at-apec/>

### 4. 尼日利亚葬礼渡船倾覆，至少 24 死（尼日利亚 / 非洲）
- 拥挤的渡船载着数百名前往参加葬礼的人，在巴耶尔萨州倾覆；死亡数字从 11/20 的至少 4 人上升到 11/22 的至少 24 人，救援队仍在搜寻幸存者。
- 来源：AP（11/22）<https://apnews.com/article/nigeria-boat-capsizes-ba1929311805c37ede05f8496f2826c0>；Al Jazeera（11/22 更新）<https://www.aljazeera.com/news/2026/11/22/overturned-boat-carrying-mourners-to-funeral-kills-at-least-four-in-nigeria>；Washington Post <https://www.washingtonpost.com/world/2026/11/21/nigeria-boat-capsizes/976dc0d4-e5eb-11f1-a99e-b3e3805c6b8b_story.html>；Sky News <https://news.sky.com/story/at-least-24-dead-after-boat-taking-passengers-to-funeral-capsizes-in-nigeria-13615057>

### 5. 墨西哥抓获"el Chapo Isidro"（墨西哥 / 拉美）
- 锡那罗亚州古萨韦，墨西哥部队在一场夜间交火后抓获制毒集团头目 Fausto Isidro Meza Flores（"El Chapo Isidro"，FBI 十大通缉之一），交火中 7 名贩毒武装人员和 4 名士兵死亡；抓捕引发更大规模暴力，共致 11 人死亡。
- 来源：NYT <https://www.nytimes.com/2026/11/21/world/americas/mexico-el-chapo-isidro-captured-drugs.html>；Washington Post <https://www.washingtonpost.com/world/2026/11/21/mexico-seizes-cartel-boss-el-chapo-isidro-among-fbis-most-wanted/>；The Independent <https://www.the-independent.com/news/world/americas/el-chapo-isidro-captured-fbi-sinaloa-trump-b3089155.html>；Times of Israel 直播（11/22 03:07 现场细节）<https://www.timesofisrael.com/liveblog-november-22-2026/>

### 6. 联合国"杀手机器人"谈判推迟到 2028（日内瓦 / 全球科技治理）
- 联合国支持的自主武器谈判没有达成有法律约束力的禁令；128 个国家支持延长谈判至 2028 年，美国明确反对全球禁令。
- 来源：AP <https://apnews.com/article/un-drones-robots-un-lethal-ai-weapons-ebe057d2a47cde53100970c8f648e7fa>；NPR/KVCR <https://kvcr.org/news/npr-top-stories/2026-11-21/killer-robots-un-drones>

### 7. 印度板球：潘特 128 分（新西兰，惠灵顿）
- 印度对新西兰第一场测试赛第四天，潘特（印度队长）打出 128 分，印度以 720/9 宣胜，领先 261 分；他成为首位在 SENA 四个国家都打出测试赛百年的亚洲守门员。
- 来源：ANI <https://www.aninews.in/news/sports/cricket/1st-test-pants-128-powers-india-to-6296-take-261-run-lead-over-new-zealand-at-lunch-on-day-420261122055758/>；Hindustan Times 直播（11/22）<https://www.hindustantimes.com/cricket/india-vs-new-zealand-live-score-1st-test-day-4-ind-vs-nz-latest-updates-scorecard-wellington-november-22-101795273099328.html>；SuperSport <https://supersport.com/cricket/news/86810d81-230c-4111-8d74-aa107c6646c6/day-4-pant-ton-drives-india-to-record-720-9dec-new-zealand-33-1-at-tea>；Times of India <https://timesofindia.indiatimes.com/sports/cricket/india-vs-new-zealand/rishabh-pant-joins-sachin-dravid-kohli-in-elite-list-with-record-breaking-century-in-wellington/articleshow/136065422.cms>

### 8. 菲律宾—美国贸易协定细节公布（菲律宾 / 太平洋）
- 马科斯总统说明菲美贸易协定涵盖关税条款和菲律宾市场对美国食品与能源的更大开放，是美国今年在亚洲签署的一系列协定之一。
- 来源：Philippine News Agency（11/22）<https://www.pna.gov.ph/article/marcos-ph-us-trade-deal-covers-tariffs-wider-access-to-us-food-energy>

### 9. 约旦河西岸：定居者夜间纵火（约旦河西岸）
- 巴勒斯坦媒体称拉马拉与杰宁附近的住宅和车辆夜间被焚烧，卡夫尔马利克一面墙上出现"Greetings from Susya"字样；无人员受伤报告。
- 来源：Times of Israel 直播（11/22 06:51）<https://www.timesofisrael.com/liveblog-november-22-2026/>

## 4. 配图

全部配图由 MiniMax `image-01` 生成，只画能代表事件的场景/地点/物件，不画真实人物、不出现可辨认的人脸、不模仿新闻照片或 logo，画面里没有任何文字（文字全部由 HTML/CSS 绘制）。风格提示词统一要求：35mm 胶片颗粒、自然光、不完美非对称构图、无塑料感与过度锐化。

| 文件 | 用途 | 画面 |
| --- | --- | --- |
| `assets/bahrain.jpg` | 头条 | 海湾海边工业区黄昏，远处天空中拦截导弹的焰迹与烟迹 |
| `assets/cop31.jpg` | COP31 | 安塔利亚式海岸边的空会议厅，落地窗外是松林与地中海 |
| `assets/protest.jpg` | 法国抗议 | 俯拍的欧洲城市广场人潮，只有无字布横幅，看不到个人面孔 |
| `assets/shenzhen.jpg` | APEC | 傍晚的深圳湾式湾区天际线与跨海大桥 |

草稿阶段只生成了这 4 张（节省额度），其余 6 个位置暂时是占位色块，晚间定稿时补齐（尼日利亚河湾渡船、墨西哥山区夜警灯、日内瓦谈判厅、惠灵顿板球场、菲律宾港口、约旦河西岸土坡上的村庄）。

## 5. 晚间定稿还需要做什么

1. 重新检索 11/22 全天新闻，用 Reuters / AP / Al Jazeera / BBC 等交叉核实，更新 README 第 3 节，并按当日实际头条替换或新增卡片。
2. 为剩余 6 张卡片补生成配图（保持与新闻内容相符：室内赛事不配室外场地、地点与昼夜合理），删掉 `news.html` 里的 `illustration pending` 占位块。
3. 复核头条图片（现在的巴林图偏"空旷天空"，晚间可能换成更清楚的工业港口/防空画面）。
4. 重新渲染，检查 300px 缩略图下日期与主要标题仍然清晰，`entry.png` ≤ 1 MiB。
5. 跑 `node main.ts` 与 kit 的 `check`，提交（提交前不要在本轮提交参赛）。

## 6. 提交时的检查与打包（本轮未执行）

`node /Users/a1/makefun-news22/kit/cli/makefun.mjs check --kit /Users/a1/makefun-news22/kit --repo .` 目前的结果是 **5 passed, 1 failed, 15 skipped, 3 checked at submission**：

- 通过：`competition_open`、`snapshot`（4 个文件 / 280,535 字节）、`license_osi`（MIT）、`entrypoint`（main.ts → node22）、`repo_created_after_open`（历史从 drand anchor 根提交 `5ed31df3` 起）。
- 唯一 FAIL：`transcripts_present`——本赛题强制要求上传本会话的 transcript，`check` 未带 `--transcripts` 所以判失败；其余 transcript 相关检查因无会话而 skip。
- 提交时才会检查的三项：`repo_owner`（anchor 里写死的钱包 `3JF2Bik…DdSE` 必须是提交账户的 entry wallet 之一，必要时 `wallet add --keypair`）、`source_bundle`（`submit --source` 打包整个历史）、`duplicate_snapshot`（文件不能与其他账户已提交的快照相同）。

打包 transcript（dry-run 已验证能找到本会话 `sessions/claude/646a78a7-….jsonl`，system prompt 在会话内，MCP 为 none；缺的是 provider）：

```bash
cd /Users/a1/makefun-news22/kit
node cli/makefun.mjs bundle --repo /Users/a1/makefun-news22-a \
  --harness claude-code --harness-version <cc版本> \
  --provider minimax --model "MiniMax-M3.1-Flash" --effort default \
  --out transcripts.tar.gz
node cli/makefun.mjs check --kit . --repo /Users/a1/makefun-news22-a --transcripts transcripts.tar.gz
```

提交（源码包方式，本轮禁止执行）：

```bash
node cli/makefun.mjs submit --competition news-image-20261122 \
  --source /Users/a1/makefun-news22-a --commit <sha> \
  --title "One-day world news front page" --bundle transcripts.tar.gz --keypair wallet.json
```

