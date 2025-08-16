import http.server
import socketserver
import os
import http.server
import json
import time
import traceback

# Starting to load strategy optimizer...
print('Starting to load strategy optimizer...')
try:
    from strategy_optimizer import StrategyOptimizer
    print('Strategy optimizer loaded successfully')
except Exception as e:
    print(f'Error loading strategy optimizer: {e}')
    print(traceback.format_exc())

# Set server port
PORT = 8000

# Get current directory
current_dir = os.path.dirname(os.path.abspath(__file__))

# Create strategy optimizer instance
optimizer = StrategyOptimizer()

# Create custom request handler
class CustomHandler(http.server.SimpleHTTPRequestHandler):
    # 处理POST请求
    def do_POST(self):
        # 处理优化参数请求
        if self.path == '/optimize':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            params = json.loads(post_data)

            # 调用优化方法
            start_time = time.time()
            best_params, fitness = optimizer.genetic_algorithm_optimization(params)
            end_time = time.time()

            # 构建响应
            response = {
                'best_params': best_params,
                'fitness': fitness,
                'execution_time': round(end_time - start_time, 2)
            }

            # 发送响应
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(response).encode())

        # 处理参数敏感性分析请求
        elif self.path == '/sensitivity':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            params = json.loads(post_data)

            # 调用敏感性分析方法
            start_time = time.time()
            sensitivity_results = optimizer.parameter_sensitivity_analysis(params)
            end_time = time.time()

            # 构建响应
            response = {
                'sensitivity_results': sensitivity_results,
                'execution_time': round(end_time - start_time, 2)
            }

            # 发送响应
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.end_headers()
            self.wfile.write(json.dumps(response).encode())

        else:
            # 其他POST请求返回404
            self.send_response(404)
            self.end_headers()

    # Allow cross-origin requests
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()

# 更改工作目录到当前脚本所在目录
os.chdir(current_dir)

# 创建服务器
with socketserver.TCPServer(("", PORT), CustomHandler) as httpd:
    print(f"服务器运行在 http://localhost:{PORT}/")
    print("按 Ctrl+C 停止服务器")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("Server stopped")