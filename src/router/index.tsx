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
