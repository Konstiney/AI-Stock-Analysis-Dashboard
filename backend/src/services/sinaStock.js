const https = require('https');
const iconv = require('iconv-lite');

function fetchSinaStock(stockCode) {
  return new Promise((resolve, reject) => {
    const isSh = stockCode.startsWith('6');
    const prefix = isSh ? 'sh' : 'sz';
    const url = `https://hq.sinajs.cn/list=${prefix}${stockCode}`;

    const req = https.get(url, {
      headers: {
        'Referer': 'https://finance.sina.com.cn',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    }, (res) => {
      // 使用二进制模式接收数据，然后用iconv解码GBK
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        try {
          // 将GBK编码转换为UTF-8
          const buffer = Buffer.concat(chunks);
          const data = iconv.decode(buffer, 'GBK');

          const match = data.match(/var hq_str_[^=]+="([^"]+)"/);
          if (!match || !match[1]) {
            return reject(new Error('Stock data not found'));
          }
          const parts = match[1].split(',');
          if (parts.length < 33) {
            return reject(new Error('Invalid stock data format'));
          }
          const name = parts[0];
          const open = parseFloat(parts[1]);
          const close = parseFloat(parts[2]);
          const current = parseFloat(parts[3]);
          const high = parseFloat(parts[4]);
          const low = parseFloat(parts[5]);
          const volume = parseInt(parts[8]);
          const amount = parseFloat(parts[9]);

          // Calculate change and change percent
          const change = current - close;
          const changePercent = close !== 0 ? (change / close) * 100 : 0;

          resolve({
            code: stockCode,
            name: name,
            open: open,
            close: close,
            price: current,
            high: high,
            low: low,
            volume: volume,
            amount: amount,
            change: change,
            changePercent: changePercent,
            buy: 0,
            sell: 0,
            date: parts[30],
            time: parts[31]
          });
        } catch (err) {
          reject(err);
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
  });
}

module.exports = { fetchSinaStock };
