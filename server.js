const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Proxy route สำหรับดึงข้อมูล MOPH
app.post('/api/moph', async (req, res) => {
  try {
    const { tableName, year, province } = req.body;

    if (!tableName || !year || !province) {
      return res.status(400).json({ error: 'กรุณาส่ง tableName, year, province' });
    }

    const response = await fetch('https://opendata.moph.go.th/api/report_data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tableName, year, province, type: 'json' }),
    });

    if (!response.ok) {
      return res.status(502).json({ error: `MOPH API ตอบกลับ ${response.status}` });
    }

    const data = await response.json();
    res.json(data);

  } catch (err) {
    console.error('Proxy error:', err.message);
    res.status(500).json({ error: 'เชื่อมต่อ MOPH API ไม่ได้: ' + err.message });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server พร้อมใช้งานที่ http://localhost:${PORT}`);
});
