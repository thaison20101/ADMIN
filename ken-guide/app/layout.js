import "./globals.css";

export const metadata = {
  title: "Kèn harmonica",
  description: "Hướng dẫn nhiệm vụ Gió Nhẹ Vẫn Thổi, lưu bước đã làm trên điện thoại và laptop.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
