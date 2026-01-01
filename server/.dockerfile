# 第一阶段：构建Go应用
FROM golang:1.25-alpine AS builder

# 设置Go环境变量
ENV GO111MODULE=on \
    CGO_ENABLED=1 \
    GOOS=linux \
    GOARCH=amd64 \
    GOPROXY=https://goproxy.cn,direct

# 设置工作目录
WORKDIR /app

# 🔧 关键修复：安装C编译器和SQLite开发库
RUN apk add --no-cache gcc musl-dev sqlite-dev

# 复制依赖文件并下载
COPY go.mod go.sum ./
RUN go mod download

# 复制源代码并构建
COPY . .
RUN go build -o main .

# 第二阶段：运行阶段
FROM alpine:latest

# 设置工作目录
WORKDIR /app

# 从构建阶段仅复制必要的文件：二进制文件和SQLite运行时库
COPY --from=builder /app/main .
# 如果你的应用在运行时需要读取 .env，但通常建议运行时挂载，而非构建时复制
# COPY --from=builder /app/.env .env

# 安装运行时所必需的库：SQLite
RUN apk add --no-cache sqlite-libs

# 暴露端口
EXPOSE 8080

# 运行应用
CMD ["./main"]