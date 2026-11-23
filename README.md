# 2026 年 11 月 22 日世界新闻一图

**参赛作品** — make.fun 悬赏 `news-image-20261122`（"Sum up 22 November's world news in one image"）的源码包。

`entry.png` 是一张 1024×1024 的报纸头版风格长图，用一句话的日期标题和 10 条当天新闻概括 2026 年 11 月 22 日（星期日）的世界新闻：`main.ts`（Node 22，仅标准库、离线、两次运行字节相同）把仓库里的 `entry.png` 原样复制到输出目录（`MAKEFUN_OUTPUT_DIR` 或 `/output`）。

`entry.png` 是**真正的 PNG**（文件头 `89 50 4e 47`），由无界面 Chrome 的 1024×1024 截图直接得到：**871,196 字节**，sha256 `683a7a932856a80783d67159fac0c57596679d9b564da3ddc328cf5523abf561`，低于 1 MiB 上限；若截图超过上限，`tools/pngq.mjs` 会用确定性的调色板量化（对图片自身直方图做 median cut、Floyd–Steinberg 误差扩散、固定 zlib 级别与行过滤器，无随机抖动）把它压成索引色 PNG。整个构建可复现：重跑 `tools/render.mjs` 得到同样的 sha256，`main.ts` 两次运行写出的字节完全相同。

```
tools/gen-images.mjs   用 MiniMax image-01 生成配图（密钥只从环境变量读，绝不打印）
news.html              版式与全部文案（图片里所有文字都由代码绘制）
tools/render.mjs       Chrome 无界面渲染 → entry.png（真 PNG，1024×1024，≤1 MiB）
tools/pngq.mjs         确定性 PNG 解码 / 调色板量化 / 索引色 PNG 编码（仅 Node 标准库）
main.ts                把 entry.png 原样复制到输出目录
assets/*.jpg           9 张配图
```

复现：

```bash
node tools/gen-images.mjs        # 生成/补齐 assets/*.jpg（已存在的跳过）
node tools/render.mjs            # 重新渲染 entry.png
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## 版式

顶部报头写明日期 **SUNDAY 22 NOVEMBER 2026**；其下一条头条（利比亚班加西俄舰遇袭）配大图与摘要；再下 3×3 九张卡片，每张含分类标签、短标题、一两句事实和来源——其中美国国会一则用大字号数字排成"事实框"，其余八张配 AI 插图；页脚注明"插图由 AI 生成，非新闻照片"。缩到 300 px 宽时，日期、头条与各卡片标题仍可读出。

## 最终采用的 10 条新闻与来源

全部为 **2026 年 11 月 22 日当天发生或当天首次报道** 的报道；每条都标注了来源日期。已剔除确属 11/19–11/21 的旧闻（例如深圳 APEC 与中美俄首脑会晤，峰会本身在 11/19–11/21，11/22 只有评论文章，故不采用；巴西南里奥格兰德州风暴实为 11/20 发生、11/22 只有死亡数字更新，同样不采用）。

### 头条｜利比亚：疑似乌克兰海上无人机击中停泊的俄罗斯军舰
- 利比亚军方官员称，两架无人机从利比亚西部一个由乌方人员运营的基地起飞，击中正在班加西海军基地补给加油的俄罗斯 20380 型护卫舰 *Merkury*，另有四架被拦截；舰船严重受损，基地火情被扑灭。俄乌双方均未评论，无组织认领。
- 一艘马耳他籍商船在班加西外海被装有爆炸物的海上无人机击中，全员获救、仅受轻伤。
- 来源：CBS News / AP（2026-11-22 更新）<https://www.cbsnews.com/news/russian-warship-struck-suspected-ukrainian-sea-drones-benghazi-naval-base-libya-officials/>；France 24（2026-11-22 20:41）<https://www.france24.com/en/africa/20261122-russian-warship-hit-by-suspected-ukrainian-drone-at-libya-s-benghazi-naval-base>；Washington Post（2026-11-22）<https://www.washingtonpost.com/world/2026/11/22/libya-russia-vessel-drone-benghazi/7396a146-e689-11f1-8db0-6f1e3c389e7c_story.html>
- 说明：维基百科 11 月 22 日条目称"数人死亡、至少 10 人受伤"，但 AP 系报道（本次直接核对的两篇）未报死亡数字，故图上只写商船船员轻伤与"无人认领"，不作夸大声称。同理，AP 通讯社原文写的是"严重受损、倾覆、部分沉没"，图上只取其中无争议的"严重受损"，不写倾覆或沉没。

### 1｜巴林：伊朗袭击击中民用设施，两人受伤
- 巴林称一枚导弹击中一处民用工业设施、造成两人受伤，并要求联合国采取行动；伊朗革命卫队称其打击的是巴林两处基地的美军防空雷达。巴林公开否认这一说法，并称后续袭击被防空系统拦截。
- 来源：The National（2026-11-22）<https://www.thenationalnews.com/news/mena/2026/11/22/live-bahrain-attack-iran-war/>；Al Jazeera 直播（2026-11-21→22）<https://www.aljazeera.com/news/liveblog/2026/11/21/iran-war-live-iran-targets-us-military-in-bahrain-houthi-strikes-continue>；bdnews24（2026-11-22）<https://bdnews24.com/world/middle-east/d8ikg7i7sg>；Times of Israel 直播（2026-11-22）<https://www.timesofisrael.com/liveblog-november-22-2026/>

### 2｜土耳其安塔利亚：COP31 谈判破裂，无协议收官
- 化石燃料分歧让谈判进入约 44 小时加时仍未达成协议；最终文本完全没有提及化石燃料，欧盟等多个代表团拒绝接受这份"空壳决定"。COP31 主席、土耳其环境部长 Murat Kurum 确认文本未获通过。这是有记录以来持续时间最长的联合国气候峰会。
- 来源：NPR（2026-11-22）<https://www.npr.org/2026/11/22/nx-s1-6046195/cop31-climate-talks-close-disappointment>；Al Jazeera（2026-11-22）<https://www.aljazeera.com/news/2026/11/22/fossil-fuel-impasse-pushes-cop31-climate-talks-into-second-day-of-overtime>；AP <https://apnews.com/article/climate-un-turkey-fossil-fuels-global-warming-f6e36c4caf13ec6fed57c9f077cbd067>；联合国 COP31 官方页 <https://www.un.org/en/climatechange/cop31>

### 3｜韩国：教育部长因 AI 作弊风波辞职
- 教育部部长崔教振为大学修学能力试验（수능）AI 作弊应对失当承担责任并辞职，总统李在明接受辞职。考前临时多次修改以智能眼镜等设备检测作弊的规则，令考生和学校无所适从；事发三天后他才提出辞职。
- 来源：The New York Times（2026-11-22）<https://www.nytimes.com/2026/11/22/world/asia/korea-csat-exam-ai-cheating.html>；The Guardian（2026-11-22）<https://www.theguardian.com/world/2026/nov/22/south-korea-education-minister-resigns-after-ai-cheating-scandal-engulfs-university-exams>；BBC <https://www.bbc.com/news/articles/cw3dgk29d37no>；Anadolu <https://www.aa.com.tr/en/asia-pacific/south-korean-education-minister-resigns-amid-ai-assisted-cheating-scandal/4133330>

### 4｜中国台北：第 63 届金马奖颁给香港电影
- 11 月 22 日晚在台北举行的第 63 届金马奖上，香港电影《我们诞生的好》（*We Are Born Good*）以九项提名拿下最佳剧情片与最佳原创剧本；最佳导演归何许辉（《双喜》），最佳动画长片归新加坡的《The Violinist》。
- 来源：SCMP（2026-11-22）<https://www.scmp.com/news/hong-kong/society/article/3375392/mirrors-anson-kong-rises-step-step-golden-horse-glory-we-are-born-good-wins>；Channel NewsAsia <https://cnalifestyle.channelnewsasia.com/entertainment/63rd-golden-horse-awards-2026-winners-singapore-592046>；The Straits Times <https://www.straitstimes.com/life/singapores-the-violinist-wins-best-animated-feature-adapted-screenplay-at-golden-horse-awards>

### 5｜法国：连续第六个周末上街，逾 50 万人游行
- 工会方面统计全国人数超过 50 万，其中巴黎 17.5 万；内政部给出的数字明显更低。意大利、德国、瑞士、英国也出现以年轻人为主的游行。
- 来源：AFP <https://www.afp.com/en/new-french-protests-bring-more-100000-streets>；Dawn（2026-11-22）<https://www.dawn.com/news/2046255/protesters-rally-for-sixth-weekend-in-france>；Taipei Times（2026-11-22）<https://www.taipeitimes.com/News/world/archives/2026/11/22/2003868191>

### 6｜尼日利亚：载着送葬人群的渡船倾覆，至少 24 死
- 一艘严重超载的渡船载着数百名前往参加葬礼的人，在巴耶尔萨州的水域倾覆；死亡数字从 11 月 20 日初报的至少 4 人升至 11 月 22 日的至少 24 人，救援队仍在搜寻幸存者。
- 来源：AP <https://apnews.com/article/nigeria-boat-capsizes-ba1929311805c37ede05f8496f2826c0>；Al Jazeera（2026-11-22 更新）<https://www.aljazeera.com/news/2026/11/22/overturned-boat-carrying-mourners-to-funeral-kills-at-least-four-in-nigeria>；Sky News <https://news.sky.com/story/at-least-24-dead-after-boat-taking-passengers-to-funeral-capsizes-in-nigeria-13615057>；Washington Post <https://www.washingtonpost.com/world/2026/11/21/nigeria-boat-capsizes/976dc0d4-e5eb-11f1-a99e-b3e3805c6b8b_story.html>

### 7｜体育｜葡萄牙波尔图芒：Márquez 追平 Agostini，第八次夺得 MotoGP 世界冠军
- 11 月 22 日的葡萄牙大奖赛（波尔图芒赛道）上，杜卡的 Marc Márquez 以第八名完赛、锁定个人第八个最高级别（MotoGP）世界冠军，追平 Giacomo Agostini 的纪录；他是在赛季中一度落后 102 分的情况下翻盘的，这也是他连续第二个最高级别总冠军。目前只有 Rossi 的九冠仍在他之上。
- 来源：AP（经 WRAL / CBS17 / WSLS 转载，2026-11-22）<https://www.wsls.com/sports/2026/11/22/marc-marquez-clinches-a-record-tying-eighth-motogp-title-at-the-portuguese-gp/>；MotoGPNews（2026-11-22）<https://www.motogpnews.com/2026/11/22/marc-marquez-reacts-to-equalling-legend-giacomo-agostini-with-record-eighth-motogp-title-in-2026/>；Anadolu <https://www.aa.com.tr/en/sports/marc-marquez-equals-agostinis-record-with-eighth-motogp-world-title/4133808>；Crash.net <https://www.crash.net/motogp/news/1110804/1/marc-marquez-wins-2026-motogp-world-title-portuguese-gp>
- 说明：此条替换了原先的"El Chapo Isidro"墨西哥条目——后者的主要来源日期为 11 月 21 日，不符合"当天发生或首次报道"的要求；对应配图 `assets/mexico.jpg` 已删除。

### 8｜美国：北卡罗来纳州选区胜出，民主党拿下 1992 年以来最大众议院多数
- 民主党人 Chuck Hubbard 在北卡罗来纳州第 5 选区击败 11 连任的共和党人 Virginia Foxx，为民主党赢得第 258 席，创下 1992 年以来任何政党在众议院的最大多数席位。
- 来源：Reuters（2026-11-22）<https://www.reuters.com/world/us/north-carolina-win-gives-democrats-biggest-us-house-majority-since-early-1990s-2026-11-22/>；Al Jazeera（2026-11-22）<https://www.aljazeera.com/news/2026/11/22/democrats-win-largest-house-majority-since-1992-with-north-carolina-seat>

### 9｜体育｜都灵：阿尔卡拉斯首夺 ATP 总决赛冠军
- 周日都灵 ATP 总决赛决赛中，卡洛斯·阿尔卡拉斯以 6-2、7-6 击败世界第一的亚历山大·兹维列夫，拿到个人首个 ATP 总决赛（赛季末锦标赛）冠军；兹维列夫此前在半决赛淘汰梅德韦杰夫。
- 来源：ATP Tour <https://www.atptour.com/en/news/alcaraz-zverev-nitto-atp-finals-2026-sunday>；ATP Tour 成绩页 <https://www.atptour.com/en/news/nitto-atp-finals-2026-results>；Olympics.com <https://www.olympics.com/en/news/atp-finals-2026-alcaraz-shelton-zverev-final>

## 配图

全部由 MiniMax `image-01` 生成（本轮 7 张，另有 2 张沿用上一轮已生成的图）：只画能代表事件的场景、地点、物件，不画真实人物、不出现可辨认的人脸、不模仿新闻照片、不出现国旗或 logo，画面里没有任何文字（文字全部由 HTML/CSS 绘制）。提示词统一要求：35mm 胶片质感、自然光、可见颗粒、不完美非对称构图、无塑料感与过度锐化。

| 文件 | 对应新闻 | 画面 | 本轮 |
| --- | --- | --- | --- |
| `assets/libya.jpg` | 头条（班加西） | 黎明海港中受损的灰色舰艇，远处码头黑烟与火光 | 新生成 |
| `assets/bahrain.jpg` | 巴林 | 蓝调时刻的海湾炼油与港口，天空中一道拦截焰迹 | 新生成（重做） |
| `assets/cop31.jpg` | COP31 | 安塔利亚式海岸边的空会议厅，落地窗外是松林与地中海 | 沿用 |
| `assets/korea.jpg` | 韩国教育部 | 空荡的考场：分隔小桌、顶灯、空白黑板 | 新生成 |
| `assets/taipei.jpg` | 金马奖 | 夜晚影院门前的红毯与金色帷幕 | 新生成 |
| `assets/protest.jpg` | 法国抗议 | 俯拍欧洲城市广场的人潮，只有无字布横幅 | 沿用 |
| `assets/nigeria.jpg` | 尼日利亚渡船 | 尼日尔河三角洲晨雾中的木质客船 | 新生成 |
| `assets/moto.jpg` | MotoGP | 黄昏时分的空赛道：红白路肩、空看台与维修区 | 新生成（替换墨西哥图） |
| `assets/tennis.jpg` | ATP 总决赛 | 夜间的室内网球场 | 新生成 |

## 提交时的检查与打包

`node /Users/a1/makefun-news22/kit/cli/makefun.mjs check --kit /Users/a1/makefun-news22/kit --repo .` 的结果：**5 passed, 1 failed, 15 skipped, 3 checked at submission**

- 通过：`competition_open`、`snapshot`、`license_osi`（MIT）、`entrypoint`（main.ts → node22）、`repo_created_after_open`（历史从 drand anchor 根提交 `5ed31df3` 起）。
- 唯一 FAIL：`transcripts_present`——本赛题强制要求上传本会话 transcript，而 `check` 未带 `--transcripts`；其余 transcript 检查因无会话而 skip。
- 提交时才检查：`repo_owner`（anchor 里写死的钱包 `3JF2Bik…DdSE` 须是提交账户的 entry wallet 之一，必要时 `wallet add --keypair`）、`source_bundle`（`submit --source` 打包整个历史）、`duplicate_snapshot`。

打包 transcript（dry-run 已验证能找到本会话 `sessions/claude/646a78a7-….jsonl`，system prompt 在会话内，MCP 为 none；缺的是 provider）：

```bash
cd /Users/a1/makefun-news22/kit
node cli/makefun.mjs bundle --repo /Users/a1/makefun-news22-a \
  --harness claude-code --harness-version <cc版本> \
  --provider minimax --model "MiniMax-M3.1-Flash" --effort default \
  --out transcripts.tar.gz
node cli/makefun.mjs check --kit . --repo /Users/a1/makefun-news22-a --transcripts transcripts.tar.gz
```

提交（源码包方式）：

```bash
node cli/makefun.mjs submit --competition news-image-20261122 \
  --source /Users/a1/makefun-news22-a --commit <sha> \
  --title "One-day world news front page" --bundle transcripts.tar.gz --keypair wallet.json
```
