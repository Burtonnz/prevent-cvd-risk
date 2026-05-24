# PREVENT 心血管疾病风险预测小程序

一个无外部依赖的 Node.js 小程序，用 AHA PREVENT 1.0.0 base model 计算 10 年与 30 年 CVD、ASCVD、heart failure 风险，并在后台匿名统计累计使用人数和计算次数。

## 运行

```powershell
npm.cmd start
```

打开 `http://localhost:3000`。

## 测试

```powershell
npm.cmd test
```

## 统计

后台会在 `data/stats.json` 保存：

- `uniqueVisitors`：基于本地匿名 Cookie 的累计使用人数
- `pageViews`：页面访问次数
- `calculations`：成功计算次数

不保存用户录入的临床指标。

## 部署成微信群可用链接

本项目已经包含 Render 部署配置：

- `render.yaml`：Web Service 配置
- `.node-version` / `package.json engines`：固定 Node.js 版本
- `server.js`：监听 `0.0.0.0`，可接收公网请求

推荐流程：

1. 把整个目录上传到一个 GitHub 仓库。
2. 登录 Render，选择 `New > Web Service`。
3. 连接这个 GitHub 仓库。
4. Render 会读取 `render.yaml`，使用 `npm install` 构建、`npm start` 启动。
5. 部署成功后会得到一个 `https://...onrender.com` 地址，可直接发到微信群，苹果和安卓手机都能用浏览器打开。

如果需要在中国大陆访问更稳定，建议后续部署到腾讯云或阿里云，并绑定已备案域名。

## 模型范围

- 适用于 30-79 岁、无既往冠心病/卒中/心力衰竭的人群。
- 变量包括年龄、出生登记性别、总胆固醇、HDL-C、收缩压、BMI、eGFR、糖尿病、当前吸烟、降压药、他汀/降脂药。
- 本程序面向中文输入场景和手机端使用习惯，支持血脂 `mmol/L` 与 `mg/dL`。

## 主要来源

- AHA PREVENT 页面：https://professional.heart.org/en/guidelines-and-statements/prevent-risk-calculator
- Khan SS, et al. Development and Validation of the American Heart Association's PREVENT Equations. Circulation. 2024.
- Khan SS, et al. Novel Prediction Equations for Absolute Risk Assessment of Total Cardiovascular Disease Incorporating Cardiovascular-Kidney-Metabolic Health. Circulation. 2023.
