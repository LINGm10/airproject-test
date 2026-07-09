const fs = require('fs')
const path = require('path')

const sqlPath = path.join(__dirname, 'server/docker/init.sql')
const sql = fs.readFileSync(sqlPath)

// 检查是否已经是 UTF-8
const asUtf8 = sql.toString('utf8')
const hasGarbage = /[ÃÂ©ÃÂ¨ÃÂ®ÃÂ¯ÃÂ°ÃÂ±ÃÂ²ÃÂ³ÃÂ´ÃÂµÃÂ¶ÃÂ·ÃÂ¸ÃÂ¹ÃÂºÃÂ»ÃÂ¼ÃÂ½ÃÂ¾ÃÂ¿]/.test(asUtf8)

// 尝试用 GBK 解码再用 UTF-8 编码来检测
try {
  const iconv = require('iconv-lite')
  const asGBK = iconv.decode(sql, 'gbk')
  const reEncoded = Buffer.from(asGBK, 'utf8')
  const reEncodedStr = reEncoded.toString('utf8')
  
  // 如果重新编码后看起来更像正常中文，说明原文件是 GBK
  const originalHasChinese = /[\u4e00-\u9fff]/.test(asUtf8)
  const gbkHasChinese = /[\u4e00-\u9fff]/.test(asGBK)
  
  console.log('Original (UTF-8 decode) has Chinese:', originalHasChinese)
  console.log('GBK decode has Chinese:', gbkHasChinese)
  
  if (gbkHasChinese && !originalHasChinese) {
    console.log('File is GBK encoded! Converting to UTF-8...')
    fs.writeFileSync(sqlPath, asGBK, 'utf8')
    console.log('Converted to UTF-8 successfully!')
  } else if (originalHasChinese) {
    console.log('File is already UTF-8, no conversion needed.')
  } else {
    console.log('Cannot determine encoding. Manual check needed.')
  }
} catch (e) {
  console.log('iconv-lite not available, checking raw bytes...')
  
  // 简单检测：如果文件包含 EF BB BF (UTF-8 BOM)
  if (sql[0] === 0xEF && sql[1] === 0xBB && sql[2] === 0xBF) {
    console.log('File has UTF-8 BOM, might need BOM removal')
  }
  
  // 检查是否有高位字节模式像 GBK
  const asStr = sql.toString('binary')
  console.log('First 50 bytes (hex):', Buffer.from(asStr.substring(0, 50), 'binary').toString('hex'))
}
