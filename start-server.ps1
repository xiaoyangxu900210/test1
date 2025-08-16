# 启动Web服务器的PowerShell脚本

# 设置端口号
$port = 8000

# 获取当前脚本所在目录
$currentDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# 创建HTTP服务器
$http = New-Object System.Net.HttpListener
$http.Prefixes.Add("http://localhost:$port/")
$http.Start()

Write-Host "服务器运行在 http://localhost:$port/"
Write-Host "按 Ctrl+C 停止服务器"

# 处理请求的函数
function Handle-Request($context) {
    $request = $context.Request
    $response = $context.Response

    # 获取请求的文件路径
    $filePath = $request.RawUrl
    if ($filePath -eq "/") {
        $filePath = "/index.html"
    }

    # 构建完整的文件路径
    $fullPath = Join-Path $currentDir $filePath.TrimStart('/')

    # 检查文件是否存在
    if (Test-Path $fullPath -PathType Leaf) {
        # 读取文件内容
        $content = Get-Content -Path $fullPath -Raw
        $buffer = [System.Text.Encoding]::UTF8.GetBytes($content)

        # 设置响应头
        $response.ContentLength64 = $buffer.Length
        $response.ContentType = "text/html"

        # 发送响应
        $output = $response.OutputStream
        $output.Write($buffer, 0, $buffer.Length)
        $output.Close()
    } else {
        # 文件不存在，返回404
        $response.StatusCode = 404
        $buffer = [System.Text.Encoding]::UTF8.GetBytes("<h1>404 - 文件未找到</h1>")
        $response.ContentLength64 = $buffer.Length
        $response.ContentType = "text/html"

        $output = $response.OutputStream
        $output.Write($buffer, 0, $buffer.Length)
        $output.Close()
    }
}

# 主循环，监听请求
try {
    while ($http.IsListening) {
        $context = $http.GetContext()
        Start-Job -ScriptBlock ${function:Handle-Request} -ArgumentList $context
    }
} catch {
    Write-Host "服务器已停止: $_"
} finally {
    $http.Stop()
}