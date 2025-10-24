const express = require('express');
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static('public'));

// Statistics tracking
let stats = {
    total: 0,
    success: 0,
    failed: 0,
    times: []
};

// Helper function to simulate processing delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Helper function to generate mock data
const generateMockData = (endpoint, size = 100) => {
    return {
        endpoint: endpoint,
        timestamp: new Date().toISOString(),
        data: Array(size).fill(0).map((_, i) => ({
            id: i,
            value: Math.random() * 1000
        }))
    };
};

// Root endpoint - Serve HTML dashboard
app.get('/', (req, res) => {
    res.send(`
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Siege Load Testing Server</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: radial-gradient(circle at center, #0d0d0d 0%, #000 100%);
            color: #eee;
            padding: 20px;
            min-height: 100vh;
        }
        .container {
            max-width: 1200px;
            margin: auto;
            text-align: center;
        }
        .header {
            padding: 30px;
            border-radius: 16px;
            background: rgba(20, 20, 20, 0.95);
            border: 2px solid #ff0033;
            box-shadow: 0 0 25px #ff0033a0;
            margin-bottom: 40px;
        }
        h1 {
            font-size: 2.5em;
            color: #ff0033;
            text-shadow: 0 0 15px #ff0033;
            margin-bottom: 10px;
        }
        .subtitle {
            color: #ccc;
            font-size: 1.1em;
        }
        .stats {
            display: flex;
            justify-content: space-around;
            flex-wrap: wrap;
            background: rgba(20, 20, 20, 0.95);
            border: 2px solid #ff0033;
            border-radius: 16px;
            box-shadow: 0 0 20px #ff0033a0;
            padding: 20px;
            margin-bottom: 40px;
        }
        .stat-box {
            flex: 1 1 250px;
            padding: 20px;
            margin: 10px;
            border-radius: 12px;
            background: #111;
            border: 1px solid #ff0033;
            color: #ff0033;
            font-size: 1.3em;
            font-weight: bold;
            text-shadow: 0 0 10px #ff0033;
        }
        .endpoints {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 20px;
            margin-bottom: 40px;
        }
        .endpoint-card {
            padding: 20px;
            background: rgba(20, 20, 20, 0.95);
            border: 1px solid #ff0033;
            border-radius: 12px;
            box-shadow: 0 0 20px #ff0033a0;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        .endpoint-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 0 35px #ff0033;
        }
        .method {
            display: inline-block;
            padding: 5px 10px;
            background: #ff0033;
            color: #000;
            font-weight: bold;
            border-radius: 5px;
            font-size: 0.9em;
        }
        .path {
            background: #000;
            padding: 10px;
            border-radius: 5px;
            font-family: monospace;
            margin: 10px 0;
            color: #ffcccc;
        }
        .commands {
            padding: 25px;
            border-radius: 16px;
            background: rgba(20, 20, 20, 0.95);
            border: 2px solid #ff0033;
            box-shadow: 0 0 25px #ff0033a0;
            text-align: left;
        }
        .commands h3 {
            color: #ff0033;
            margin-top: 20px;
        }
        .command {
            background: #000;
            color: #ffcccc;
            padding: 12px;
            border-radius: 8px;
            font-family: monospace;
            margin-top: 8px;
            overflow-x: auto;
        }
        a {
            color: #ff0033;
            text-decoration: none;
        }
        a:hover {
            text-decoration: underline;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 Siege Load Testing Server</h1>
            <p class="subtitle">Server đang chạy tại <a href="http://localhost:${PORT}" target="_blank">http://localhost:${PORT}</a></p>
        </div>

        <div class="stats">
            <div class="stat-box">Tổng request: <span id="total">0</span></div>
            <div class="stat-box">Thành công: <span id="success">0</span></div>
            <div class="stat-box">Thất bại: <span id="failed">0</span></div>
        </div>

        <div class="endpoints">
            <div class="endpoint-card">
                <div class="method">GET</div>
                <h3>/api/fast</h3>
                <p>Response nhanh (~10ms)</p>
                <div class="path">http://localhost:${PORT}/api/fast</div>
            </div>
            <div class="endpoint-card">
                <div class="method">GET</div>
                <h3>/api/medium</h3>
                <p>Response trung bình (~100ms)</p>
                <div class="path">http://localhost:${PORT}/api/medium</div>
            </div>
            <div class="endpoint-card">
                <div class="method">GET</div>
                <h3>/api/slow</h3>
                <p>Response chậm (~500ms)</p>
                <div class="path">http://localhost:${PORT}/api/slow</div>
            </div>
            <div class="endpoint-card">
                <div class="method">GET</div>
                <h3>/api/random</h3>
                <p>Response ngẫu nhiên (10–1000ms)</p>
                <div class="path">http://localhost:${PORT}/api/random</div>
            </div>
            <div class="endpoint-card">
                <div class="method">POST</div>
                <h3>/api/data</h3>
                <p>Nhận và xử lý dữ liệu JSON</p>
                <div class="path">http://localhost:${PORT}/api/data</div>
            </div>
            <div class="endpoint-card">
                <div class="method">GET</div>
                <h3>/api/heavy</h3>
                <p>Xử lý nặng (~1000ms)</p>
                <div class="path">http://localhost:${PORT}/api/heavy</div>
            </div>
        </div>

        <div class="commands">
            <h2>📊 Lệnh Siege mẫu</h2>
            <h3>Test nhanh:</h3>
            <div class="command">siege -c 10 -r 100 http://localhost:${PORT}/api/fast</div>
            <h3>Test trung bình:</h3>
            <div class="command">siege -c 50 -t 30S http://localhost:${PORT}/api/medium</div>
            <h3>Test nhiều endpoint:</h3>
            <div class="command">siege -c 20 -r 50 -f urls.txt</div>
            <h3>Test cực hạn:</h3>
            <div class="command">siege -c 200 -t 60S -b http://localhost:${PORT}/api/heavy</div>
            <h3>Test POST:</h3>
            <div class="command">siege -c 10 -r 50 "http://localhost:${PORT}/api/data POST {\\"name\\":\\"test\\"}"</div>
        </div>
    </div>

    <script>
        async function updateStats() {
            try {
                const res = await fetch('/api/stats');
                const data = await res.json();
                document.getElementById('total').textContent = data.total;
                document.getElementById('success').textContent = data.success;
                document.getElementById('failed').textContent = data.failed;
            } catch (e) {
                console.error(e);
            }
        }
        setInterval(updateStats, 1000);
        updateStats();
    </script>
</body>
</html>
    `);
});


// API Endpoints

// Fast endpoint (~10ms)
app.get('/api/fast', async (req, res) => {
    const start = Date.now();
    stats.total++;
    
    await delay(10);
    
    stats.success++;
    const responseTime = Date.now() - start;
    
    res.json({
        status: 'success',
        endpoint: '/api/fast',
        message: 'Fast response',
        responseTime: responseTime + 'ms',
        timestamp: new Date().toISOString()
    });
});

// Medium endpoint (~100ms)
app.get('/api/medium', async (req, res) => {
    const start = Date.now();
    stats.total++;
    
    await delay(100);
    const data = generateMockData('medium', 100);
    
    stats.success++;
    const responseTime = Date.now() - start;
    
    res.json({
        status: 'success',
        endpoint: '/api/medium',
        message: 'Medium response',
        responseTime: responseTime + 'ms',
        timestamp: new Date().toISOString(),
        data: data
    });
});

// Slow endpoint (~500ms)
app.get('/api/slow', async (req, res) => {
    const start = Date.now();
    stats.total++;
    
    await delay(500);
    const data = generateMockData('slow', 500);
    
    stats.success++;
    const responseTime = Date.now() - start;
    
    res.json({
        status: 'success',
        endpoint: '/api/slow',
        message: 'Slow response',
        responseTime: responseTime + 'ms',
        timestamp: new Date().toISOString(),
        data: data
    });
});

// Random endpoint (10-1000ms)
app.get('/api/random', async (req, res) => {
    const start = Date.now();
    stats.total++;
    
    const randomDelay = Math.floor(Math.random() * 990) + 10;
    await delay(randomDelay);
    
    // 5% chance of failure
    if (Math.random() < 0.05) {
        stats.failed++;
        return res.status(500).json({
            status: 'error',
            endpoint: '/api/random',
            message: 'Random failure simulation',
            timestamp: new Date().toISOString()
        });
    }
    
    stats.success++;
    const responseTime = Date.now() - start;
    
    res.json({
        status: 'success',
        endpoint: '/api/random',
        message: 'Random response',
        randomDelay: randomDelay + 'ms',
        responseTime: responseTime + 'ms',
        timestamp: new Date().toISOString()
    });
});

// Data endpoint (POST)
app.post('/api/data', async (req, res) => {
    const start = Date.now();
    stats.total++;
    
    await delay(150);
    
    stats.success++;
    const responseTime = Date.now() - start;
    
    res.json({
        status: 'success',
        endpoint: '/api/data',
        message: 'Data processed successfully',
        receivedData: req.body,
        responseTime: responseTime + 'ms',
        timestamp: new Date().toISOString()
    });
});

// Heavy endpoint (~1000ms)
app.get('/api/heavy', async (req, res) => {
    const start = Date.now();
    stats.total++;
    
    await delay(1000);
    
    // Simulate heavy computation
    const data = generateMockData('heavy', 2000);
    
    stats.success++;
    const responseTime = Date.now() - start;
    
    res.json({
        status: 'success',
        endpoint: '/api/heavy',
        message: 'Heavy computation completed',
        responseTime: responseTime + 'ms',
        timestamp: new Date().toISOString(),
        data: data
    });
});

// Stats endpoint
app.get('/api/stats', (req, res) => {
    res.json(stats);
});

// Reset stats endpoint
app.post('/api/reset', (req, res) => {
    stats = {
        total: 0,
        success: 0,
        failed: 0,
        times: []
    };
    res.json({ status: 'success', message: 'Stats reset' });
});

// Start server
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════╗
║   🚀 Siege Load Testing Server đang chạy!            ║
╚════════════════════════════════════════════════════════╝

📍 Server URL: http://localhost:${PORT}
🌐 Dashboard: http://localhost:${PORT}

📊 Endpoints có sẵn:
   • GET  /api/fast    - Response nhanh (~10ms)
   • GET  /api/medium  - Response trung bình (~100ms)
   • GET  /api/slow    - Response chậm (~500ms)
   • GET  /api/random  - Response ngẫu nhiên (10-1000ms)
   • POST /api/data    - Xử lý dữ liệu JSON
   • GET  /api/heavy   - Xử lý nặng (~1000ms)
   • GET  /api/stats   - Xem thống kê

🔧 Ví dụ lệnh Siege:
   siege -c 10 -r 100 http://localhost:${PORT}/api/fast
   siege -c 50 -t 30S http://localhost:${PORT}/api/medium
   siege -c 200 -t 60S -b http://localhost:${PORT}/api/heavy

Press Ctrl+C to stop the server
    `);
});