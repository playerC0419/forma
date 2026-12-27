# Forma · 让想法成形

[打开 GitHub Pages 镜像](https://playerc0419.github.io/forma/) · [打开 Forma 原站](https://forma-pocket.wjciajackson.chatgpt.site/)

用一句话描述想做的事，挑选参考方向，再逐段检查和修改提示词。

| 模式 | 你可以试试 |
| --- | --- |
| 快速生成 | 写一份下周组会的汇报提纲，限时 8 分钟。 |
| 灵感探索 | 想做一场校园活动，先选方向再整理成简报。 |
| 模板发现 | 查找演讲、论文或面试模板，选一份继续编辑。 |
| 提示词融合 | 分别从两条提示词中选出任务要求和输出格式。 |
| 反向解析 | 拆解示例文字，或从图片提取画幅、配色和明暗。 |
| 实验室 | 贴入两版输出，逐项对比和评分。 |

## 使用自己的 ChatGPT 套餐

[在镜像中打开电脑伴侣说明](https://playerc0419.github.io/forma/login.html) · [安装与隐私说明](companion/README.txt) · [源码下载](https://github.com/playerC0419/forma/archive/refs/heads/main.zip)

升级时请先停止旧伴侣，再打开新版。登录页右上角应显示「本机伴侣 1.2.1」。反馈故障时只需提供 AUTH 错误码，请勿发送回调地址、验证码或登记文件。

1. 首次在 Windows x64 使用时，下载 [Forma.exe](https://github.com/playerC0419/forma/releases/download/companion-v1.2.1/Forma.exe) 并双击。无需解压或另装 Node.js。此版本未签名，请从[发布页](https://github.com/playerC0419/forma/releases/tag/companion-v1.2.1)核对来源和 SHA256.txt。
2. 在自动打开的本机登录页点「使用 ChatGPT 继续」，在 OpenAI 页面确认授权。验证和生成会使用个人套餐额度。关闭伴侣后需要重新登录。
3. 可以在伴侣窗口选择「允许网页唤起」。以后在镜像的「接入 AI」里选择「本机 ChatGPT 登录」，点「一键启动伴侣」。这项设置可以取消，只影响当前 Windows 用户。
4. 保留镜像标签页，选择「带入草稿并打开」即可在本机工作台继续创作，再选择是否送回提示词。网页版和本机端分别保存历史和偏好。网页版不能直接使用套餐，也不会读取登录凭据。

手机可使用本地模板或自行配置服务商 API Key。macOS 和 Linux 用户可在已有 Node.js 22 或更新版本的电脑上，从源码包的 companion 目录运行 `node app/server.mjs --connect`。

## 连接与隐私

- 本地模板无需密钥。选择「本机 ChatGPT 登录」查看授权步骤。使用套餐时无需复制回复。
- 在「接入 AI」中可点「如何获取 API Key？查看官方文档」阅读新手指南。选择 API Key 后，选择服务商并验证。密钥随请求通过 Forma 镜像服务端转发到选定服务商，仅在当前页面会话内使用。验证及调用可能产生费用。
- 联网发现按需读取 [prompts.chat](https://github.com/f/prompts.chat) 的公开模板，关键词在本机筛选。请检查模板内容后再使用。
- 两个网址的浏览器存储相互独立，请先复制需要的提示词。分享链接不会附带输入、偏好或历史。
