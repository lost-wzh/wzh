FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/

# 复制前端文件
COPY dist /usr/share/nginx/html

# 设置权限
RUN chown -R nginx:nginx /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
