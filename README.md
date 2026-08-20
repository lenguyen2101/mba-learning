# MBA Learning — Website ôn tập Thạc sĩ MBA

Website ôn tập các môn học trong chương trình **Thạc sĩ MBA (UEH 2026–2028)**.
Ứng dụng dạng single-page, thiết kế theo phong cách "sổ cái kế toán", có phần học theo
Môn → Chương, quiz, và tính năng **dịch nhanh Anh → Việt** khi bôi đen văn bản.

Môn hiện có: **Strategic Management Accounting (Chương 1–5, 7, 8)**.

---

## Cấu trúc dự án

```
mba-learning/
├── index.html          # Toàn bộ ứng dụng (self-contained: HTML + CSS + JS)
├── api/
│   └── translate.js    # Vercel serverless function — proxy dịch qua Anthropic API
├── vercel.json         # Cấu hình Vercel
├── package.json
├── .env.example        # Mẫu biến môi trường
└── .gitignore
```

Ứng dụng chính nằm gọn trong `index.html` — mở trực tiếp bằng trình duyệt là chạy được
phần học và quiz. Chỉ riêng **tính năng dịch** cần cấu hình API key (xem bên dưới).

---

## Chạy thử ở máy (local)

Chỉ xem phần học/quiz, không cần dịch:

```bash
# mở thẳng file
open index.html
```

Muốn thử luôn cả tính năng dịch (cần Vercel CLI):

```bash
npm i -g vercel
cp .env.example .env          # rồi điền ANTHROPIC_API_KEY vào .env
vercel dev                    # chạy tại http://localhost:3000
```

---

## Deploy lên Vercel

1. Push code này lên GitHub (repo `lenguyen2101/mba-learning`).
2. Vào [vercel.com](https://vercel.com) → **Add New → Project** → chọn repo `mba-learning`.
3. Framework Preset để **Other** (không cần build step). Bấm **Deploy**.
4. (Tùy chọn — để bật dịch) Vào **Project → Settings → Environment Variables**, thêm:

   | Name                | Value                    |
   | ------------------- | ------------------------ |
   | `ANTHROPIC_API_KEY` | key của bạn từ Anthropic |

   Lấy key tại <https://console.anthropic.com/>. Sau khi thêm, bấm **Redeploy**.

Xong. Mỗi lần push lên nhánh `main`, Vercel tự động deploy lại.

---

## Tính năng dịch hoạt động thế nào

Khi bôi đen một đoạn tiếng Anh, app gọi `POST /api/translate`. Serverless function
[`api/translate.js`](api/translate.js) sẽ gọi Anthropic API bằng key phía server rồi
trả về bản dịch tiếng Việt — **key không bao giờ lộ ra trình duyệt**.

Nếu chưa cấu hình `ANTHROPIC_API_KEY`, phần học và quiz vẫn chạy bình thường; chỉ nút
dịch báo lỗi nhẹ nhàng.

---

## Bảo mật

- Không có API key nào được hardcode trong mã nguồn.
- File `.env` đã được `.gitignore` — không bao giờ commit.
- Key chỉ nằm ở biến môi trường trên Vercel.
