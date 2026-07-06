import http from 'http'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// 创建测试图片
const pngBytes = Buffer.from([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,0,1,0,0,0,1,8,2,0,0,0,144,119,83,222,0,0,0,12,73,68,65,84,8,215,99,248,15,0,1,1,0,5,189,228,181,0,0,0,0,73,69,78,68,174,66,96,130])
const testFile = path.join(__dirname, 'test.png')
fs.writeFileSync(testFile, pngBytes)

function request(method, urlPath, headers, body) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: urlPath,
      method,
      headers
    }
    const req = http.request(options, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        try { resolve({ status: res.statusCode, data: JSON.parse(data) }) }
        catch { resolve({ status: res.statusCode, data }) }
      })
    })
    req.on('error', reject)
    if (body) req.write(body)
    req.end()
  })
}

// 1. 登录
console.log('=== 1. Login ===')
const loginRes = await request('POST', '/api/auth/login',
  { 'Content-Type': 'application/json' },
  JSON.stringify({ username: 'admin', password: 'admin123' })
)
console.log('Login status:', loginRes.status)
const token = loginRes.data.token
console.log('Token obtained, length:', token.length)

// 2. 上传文件（手动构建 multipart）
console.log('\n=== 2. Upload ===')
const boundary = '----TestBoundary' + Date.now()
const fileContent = fs.readFileSync(testFile)

const bodyParts = [
  `--${boundary}\r\n`,
  `Content-Disposition: form-data; name="image"; filename="test.png"\r\n`,
  `Content-Type: image/png\r\n\r\n`,
  fileContent,
  `\r\n--${boundary}--\r\n`
]

const body = Buffer.concat(bodyParts.map(p => typeof p === 'string' ? Buffer.from(p) : p))

const uploadRes = await request('POST', '/api/upload/image',
  {
    'Authorization': `Bearer ${token}`,
    'Content-Type': `multipart/form-data; boundary=${boundary}`,
    'Content-Length': body.length
  },
  body
)
console.log('Upload status:', uploadRes.status)
console.log('Upload result:', JSON.stringify(uploadRes.data))

// 3. 验证文件可访问
if (uploadRes.data.url) {
  console.log('\n=== 3. Verify file ===')
  const fileRes = await request('GET', uploadRes.data.url, {})
  console.log('File status:', fileRes.status)
}

// 清理
fs.unlinkSync(testFile)
console.log('\n=== Test completed ===')
