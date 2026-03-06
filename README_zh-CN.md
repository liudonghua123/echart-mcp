# ECharts MCP 服务器

[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](https://opensource.org/licenses/ISC)

一个使用 Apache ECharts 生成 SVG 图表的 Model Context Protocol (MCP) 服务器。该服务器允许 LLM 和其他 MCP 客户端即时创建高质量的数据可视化图表。

## 特性

- **高保真渲染**: 利用 Apache ECharts 服务端渲染 (SSR) 生成清晰、可缩放的 SVG 图表。
- **MCP 集成**: 完全符合 Model Context Protocol 规范，暴露 `generate_chart` 工具。
- **多种传输方式**: 支持标准 I/O (stdio)、流式 HTTP (Streamable HTTP) 和 SSE 传输，部署灵活。
- **可定制**: 可配置图表宽度、高度和完整的 ECharts 选项。

## 安装

```bash
git clone https://github.com/liudonghua123/echart-mcp.git
cd echart-mcp
npm install
```

## 使用方法

### Stdio 传输 (默认)
最适合与 Claude Desktop 等本地 MCP 客户端集成。

```bash
npx ts-node src/index.ts
# 或
npx ts-node src/index.ts --transport=stdio
```

### 流式 HTTP 传输 (Streamable HTTP)
启动支持 MCP 流式 HTTP 传输规范的 HTTP 服务器。

```bash
npx ts-node src/index.ts --transport=http --port=3000
```
- **端点**: `http://localhost:3000` (同时处理 SSE GET 请求和消息 POST 请求)

### SSE 传输 (传统/Legacy)
启动支持传统 SSE 传输（多租户能力）的 HTTP 服务器。

```bash
npx ts-node src/index.ts --transport=sse --port=3000
```
- **SSE 连接**: `http://localhost:3000/sse`
- **消息端点**: `http://localhost:3000/messages?sessionId=<SESSION_ID>`

## 工具: `generate_chart`

从 ECharts 选项对象生成 SVG 图表。

**参数:**

| 名称 | 类型 | 描述 | 默认值 |
|------|------|-------------|---------|
| `option` | `object` \| `string` | ECharts 选项对象（或 JSON 字符串）。 | (必填) |
| `width` | `number` | 图表宽度（像素）。 | 800 |
| `height` | `number` | 图表高度（像素）。 | 600 |

**示例输入:**
```json
{
  "option": {
    "title": { "text": "销售额" },
    "xAxis": { "data": ["周一", "周二", "周三"] },
    "yAxis": {},
    "series": [{ "type": "bar", "data": [120, 200, 150] }]
  }
}
```

## 许可证

ISC
