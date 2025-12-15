# React 初始化脚手架

基于 Vite 构建的现代化、各依赖包版本搭配合理且稳定的 React + TypeScript 的传统 SPA 前端项目模板。

仅提供了一个 Axios 初始化和 React Router 初始化

## 🎯 技术栈选择说明

本脚手架的所有技术选型都经过精心考虑，选择了**稳定性高、社区活跃、维护良好**的成熟方案：

- **React 18.3** - React 18 是当前最稳定的版本，拥有完善的生态系统和广泛的社区支持，19 版本还不够稳定
- **TypeScript 5.9** - TypeScript 5.x 系列提供了更好的性能和类型推断能力，是企业级项目的标准选择
- **Vite 5.4** - 极速的前端构建工具，提供快速的开发体验
- **React Router DOM 7.10** - 最新版本的 React Router，使用 Data Router API，支持声明式路由和数据加载
- **Tailwind CSS 3.4** - 当前最稳当，v4 还不够稳定
- **shadcn/ui** - 自动根据当前 TW 版本进行初始化
- **Axios 1.13** - 功能强大的 HTTP 客户端，已配置完整的请求/响应拦截器

## 搭建过程

### 1. Vite 初始化项目并降级 React 相关包

使用 Vite 创建 React + TypeScript 项目：

```bash
pnpm create vite
```

选择 react 和 TypeScript

初始化后，需要将 React 相关包降级到稳定版本（React 19 还不够稳定）：

```bash
pnpm add react@^18.3.1 react-dom@^18.3.1
pnpm add -D @types/react@^18.3.12 @types/react-dom@^18.3.1
```

会自动删除老的重名包

### 2. 通过 PostCSS 集成 Tailwind CSS

安装 Tailwind CSS 及其依赖

```bash
pnpm add -D tailwindcss@^3.4.19 postcss autoprefixer
```

初始化 Tailwind 配置：

```bash
npx tailwindcss init
```

配置 `vite.config.ts`，在 CSS 处理中集成 PostCSS，无需配置 postcss.config.js

```vite.config.ts
import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";
  ...
  css: {
    postcss: {
      plugins: [tailwindcss, autoprefixer],
    },
  },
  ...
```

配置 `tailwind.config.js`，设置内容路径和主题扩展，这里记得加上`ts`，`tsx`

```tailwind.config.js
module.exports = {
  content: ["./src/**/*.{html,js,ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

在 `src/index.css` 中删除所有原有样式，引入 Tailwind 指令和主题变量：

```src/index.css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

创建.vscode/setting.json 文件，配置这段话后 vscode 不再检查未知的 CSS 语法

```setting.json
{
  "css.lint.unknownAtRules": "ignore"
}
```

### 3. 删除 App.tsx 和 App.css

删除 Vite 初始化时生成的 `src/App.tsx` 和 `src/App.css` 文件，因为我们将使用自定义的路由结构和样式系统。

### 4. 集成 shadcn/ui

在 tsconfig.json 中配置路径别名

```json
{
  "files": [],
  "references": [
    {
      "path": "./tsconfig.app.json"
    },
    {
      "path": "./tsconfig.node.json"
    }
  ],
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

在 tsconfig.app.json 配置路径别名：

```json
{
  "compilerOptions": {
    // ...
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
    // ...
  }
}
```

在 vite.config.ts 中配置路径别名

```json
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
```

初始化 shadcn/ui 配置,使用 CLI：

```bash
pnpm dlx shadcn@latest init
```

初始化后，会在根目录下形成`components.json` 文件，然后再`index.css`中生成样式变量，并在`tailwind.congig.js` 中配置变量

### 5. 安装 React Router 并配置

安装 React Router DOM：

```bash
pnpm add react-router-dom
```

创建路由配置文件 `src/router/index.tsx`：

```1:18:src/router/index.tsx
import { createBrowserRouter } from "react-router-dom";

// 创建 router 实例并导出，以便在非组件代码中使用
export const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <div className="flex flex-col items-center justify-center h-screen">
        <h1 className="text-6xl font-bold">Hello World</h1>
      </div>
    ),
  },
  {
    path: "/login",
    element: <div>登录页面</div>, // 临时占位，后续可以替换为实际的登录组件
  },
]);
```

在 `src/main.tsx` 中使用 RouterProvider：

```1:12:src/main.tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "./index.css";
import { router } from "./router";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
```

### 6. 安装 Axios 并配置

安装 Axios：

```bash
pnpm add axios
```

创建 HTTP 请求封装 `src/lib/request.ts`：

```1:49:src/lib/request.ts
import axios from "axios";
import { router } from "../router";

const request = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
});

// 请求拦截器
// 默认从localStorage中获取token。如果不是这样存token的，请重写拦截器
request.interceptors.request.use((config) => {
  config.headers = config.headers ?? {};
  // 如果config.headers中已经有Authorization，则跳过，否则再从localStorage读取
  if (config.headers.Authorization) return config;

  // 没有主动设置token，则从localStorage读取
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器
// 第一个参数为当请求成功时（响应状态码为2xx）执行的操作，第二个参数为当请求失败时（响应状态码不为2xx）执行的操作
request.interceptors.response.use(
  // 这里的response是完整的http响应对象，包含响应状态码、响应头、响应体等。我们只返回响应体data部分
  // 走这里仅代表http请求执行成功且状态码为2xx，但是不代表业务执行成功
  (response) => {
    return response.data;
  },

  // 走这里可能时http请求失败，也可能是业务执行失败，具体看后端逻辑
  (error) => {
    const status = error?.response?.status;

    if (status === 401) {
      localStorage.removeItem("token");
      // 使用 React Router Data Router 的 navigate 方法进行跳转
      router.navigate("/login");
    }

    // 没有 response 说明是网络类错误
    return Promise.reject(error);
  }
);

export default request;
```

**注意**：需要在项目根目录创建 `.env` 文件配置 API 基础地址：

```env
VITE_API_URL=http://localhost:3000/api
```

## 项目结构

```
src/
├── lib/           # 工具库
│   ├── request.ts # HTTP 请求封装
│   └── utils.ts   # 通用工具函数
├── router/        # 路由配置
│   └── index.tsx  # 路由定义
└── assets/        # 静态资源
```

## 使用方法

1. clone 代码
2. `pnpm install`
3. 创建`.env` 文件，配置环境变量
4. `pnpm run dev`
