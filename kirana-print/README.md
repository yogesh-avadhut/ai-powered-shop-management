# kirana-print v2.0 — QR Label Print Station

## Setup
```bash
npm install
npm run dev   # http://localhost:3001 (proxies API to :5000)
```

## How it works
1. Select product from grid
2. Click "Read Scale" → serial port reads weight (2s timeout → manual fallback)
3. Generate QR label via backend
4. Preview + set copies + Print

## Serial Port
Set SERIAL_PORT_PATH and SERIAL_BAUD_RATE in backend .env
