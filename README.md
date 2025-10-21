
## Installasi

### Backend
```bash
cd backend
npm install
```

### Frontend
Tidak perlu install, langsung buka dengan Live Server.

## Setup

1. **Buat file `.env` di folder backend:**
```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://127.0.0.1:5500
```

2. **Dapatkan API key Gemini:**
   - Buka: https://makersuite.google.com/app/apikey
   - Create API key
   - Copy ke file `.env`

## Menjalankan

### Backend
```bash
cd backend
npm run dev
```

### Frontend
Buka `frontend/index.html` dengan Live Server di port 5500.

## Troubleshooting

- **CORS Error**: Pastikan CORS_ORIGIN di `.env` sesuai dengan port frontend
- **API Key Error**: Cek API key Gemini di file `.env`
- **Port Error**: Kill process dengan `lsof -ti:3000 | xargs kill -9`
