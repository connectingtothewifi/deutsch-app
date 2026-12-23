# Wortschatz — Ứng dụng học từ vựng tiếng Đức A1 (Standalone)

Bản nguồn độc lập (không phụ thuộc Base44), chạy hoàn toàn trên máy của bạn và hỗ trợ cài lên màn hình chính iPhone (PWA).

## Cách chạy trên máy (VS Code)

```bash
npm install
npm run dev
```

Mở đường dẫn hiển thị trên terminal (thường là `http://localhost:5173`).

> Lưu ý trên Windows PowerShell: nếu bị chặn script `npm.ps1`, dùng `npm.cmd run dev` hoặc `npm.cmd run build`.

## Build bản chạy độc lập

```bash
npm run build
npm run preview
```

Thư mục `dist/` chứa toàn bộ bản build tĩnh để triển khai lên bất kỳ hosting nào (Netlify, Vercel, GitHub Pages, Cloudflare Pages) và cài lên iPhone qua **Safari → Chia sẻ → Thêm vào Màn hình chính**.

## Đưa dữ liệu từ Base44 sang

1. Trong app Base44 cũ, xuất toàn bộ dữ liệu ra file `.json` (Backup).
2. Mở app này → tab **Cài đặt** → **Nhập dữ liệu từ file JSON** và chọn file backup vừa xuất.
3. App hỗ trợ tự động cả định dạng snake_case và camelCase.
