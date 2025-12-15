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
