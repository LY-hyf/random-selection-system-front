# =====================================================================
# 朔州市随机抽取系统 - 前端 Docker 镜像构建文件
#
# 技术栈：Vue 2 + Vue CLI 5 + Element UI + ECharts
# 运行方式：Nginx 托管静态资源，并反向代理 /api 到后端服务
#
# 重要说明（宿主机预构建方案）：
#   由于容器内访问 npm 源网络不稳定，本镜像不再在容器内执行 npm install，
#   而是要求先在宿主机本地构建好 dist 目录，再由本镜像直接打包静态产物。
#
# 构建步骤（在 random-selection-system-front 目录执行）：
#   1. 本地安装依赖并构建：
#        npm config set registry https://registry.npmmirror.com
#        npm install
#        npm run build
#   2. 构建镜像：
#        docker build -t random-selection-system-front:latest .
# =====================================================================

# ---------------------------------------------------------------------
# 运行阶段：Nginx 托管静态资源
# ---------------------------------------------------------------------
FROM nginx:1.25-alpine

# 复制自定义 Nginx 配置（含 /api 反向代理、history 路由 fallback、gzip）
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 复制宿主机本地已构建好的静态产物到 Nginx 静态资源目录
COPY dist /usr/share/nginx/html

# 暴露端口
EXPOSE 80

# 前台运行 Nginx
CMD ["nginx", "-g", "daemon off;"]
