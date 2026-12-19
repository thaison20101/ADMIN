import "./globals.css";

export const metadata = {
  title: "Hộp thẻ",
  description: "Checklist lá bài còn thiếu, lưu lại khi mở trên điện thoại và laptop.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
