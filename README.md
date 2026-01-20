# Realtime Quiz Room (Next.js Fullstack 1 Repo)

✅ Admin tạo room code, thêm câu hỏi + đáp án + ảnh  
✅ Member nhập tên + room code để tham gia  
✅ Timer 15s mỗi câu  
✅ Điểm rơi theo thời gian:
- Câu thường: 1000 → 400
- Câu cuối DOUBLE: 2000 → 1400  
✅ Hết giờ: hiện đáp án + list đúng/sai (sort theo điểm cao → thấp)  
✅ Kết thúc: podium TOP 1-2-3 trang trọng (animation + confetti)

## Chạy local

```bash
npm install
npm run dev
```

Mở: http://localhost:3000

- Admin: `/admin`
- Member: `/join`

## Deploy
- Chạy `npm run build` rồi `npm start`.
- Vì dùng WebSocket (Socket.IO) nên deploy phù hợp nhất là VPS / server Node (Render, Railway, Fly.io, EC2, ...).
  Các platform serverless thuần (Vercel serverless) thường không giữ WebSocket ổn định.

## Ghi chú
- Room & câu hỏi lưu in-memory (restart server sẽ mất). Muốn lưu DB (Mongo/Postgres) mình có thể nâng cấp tiếp.
