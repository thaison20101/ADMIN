"use client";

import { useEffect, useState } from "react";
import { STEPS } from "../lib/steps.js";

const IMAGES = [
  ["ken-vi-00-ban-do.png", "Bản đồ chỗ lấy phụ kiện và các khu cần nhớ"],
  ["ken-vi-01-zola.png", "Hang có thuyền, đường vào chỗ Zola"],
  ["ken-vi-02-mu.png", "Mũ nằm cạnh hộp đồ của Reis"],
  ["ken-vi-03-giap.png", "Cửa hang cá sấu và chỗ lấy giáp"],
  ["ken-vi-04-phu-kien.png", "Bốn chỗ lấy phụ kiện"],
  ["ken-vi-05-bai-min.png", "Bãi mìn dưới thác"],
  ["ken-vi-06-thap.png", "Đỉnh tháp Thị Trấn Amiya"],
  ["ken-vi-07-garbi.png", "Cửa phòng quan tài ở Di Chỉ Garbi"],
  ["ken-vi-08-lan.png", "Chỗ lặn và cửa hang dưới nước"],
  ["ken-vi-09-duong-lan.png", "Đường trong hang ngập"],
  ["ken-vi-10-trang-phuc.png", "Giá đồ trong hang Zola"],
  ["ken-vi-11-haavk.png", "Thông báo khi dọn xong Haavk"],
  ["ken-vi-12-truc-thang.png", "Trực thăng trận cuối"],
  ["ken-vi-13-thu.png", "Thư cảm ơn và Kèn Harmonica"],
];

export function Guide() {
  const [done, setDone] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState("");

  useEffect(() => {
    let cancel = false;
    fetch("/api/progress", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("load");
        return res.json();
      })
      .then((data) => {
        if (!cancel) setDone(data.done);
      })
      .catch(() => {
        if (!cancel) setError("Chưa tải được tiến độ. Tải lại trang.");
      });
    return () => {
      cancel = true;
    };
  }, []);

  async function toggle(id) {
    if (!done) return;
    const next = !done[id];
    setSaving(id);
    setDone({ ...done, [id]: next });
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, done: next }),
      });
      if (!res.ok) throw new Error("save");
      const data = await res.json();
      setDone(data.done);
      setError("");
    } catch {
      setDone({ ...done, [id]: !next });
      setError("Chưa lưu được. Bấm lại.");
    } finally {
      setSaving("");
    }
  }

  const finished = done ? STEPS.filter((step) => done[step.id]).length : 0;

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Thung Lũng Layali · Garena Việt Nam</p>
        <h1>Kèn harmonica</h1>
        <p>
          Nhiệm vụ <strong>Gió Nhẹ Vẫn Thổi</strong> của Zola Zar. Làm hết chuỗi này mới có kèn.
          Sự kiện nhận kèn miễn phí đã kết thúc ngày 09/11.
        </p>
      </header>

      <section className="panel">
        <h2>Làm trước khi vào trận</h2>
        <ul>
          <li>Vào <strong>Thung Lũng Layali - Thường</strong>.</li>
          <li>Nhận việc với Zola trước, rồi mới nhặt. Nhặt trước thì không được tính.</li>
          <li>Mỗi giai đoạn xong phải rút quân và vào trận mới mới nhận việc tiếp.</li>
          <li>Một ngày làm được tối đa 2 giai đoạn. Nếu Zola chưa giao việc mới, xem giờ ghi trong hộp thoại.</li>
          <li>Mũ, giáp, phụ kiện và túi bỏ vào hộp an toàn ngay. Ba lô chiếm 2x2 và không bỏ vào hộp an toàn được.</li>
        </ul>
      </section>

      <section className="panel">
        <div className="check-head">
          <h2>Tiến độ</h2>
          <p>{done ? `${finished}/${STEPS.length} bước` : "Đang tải"}</p>
        </div>
        <p className="hint">Bấm một bước khi làm xong. Tiến độ giữ lại trên điện thoại và laptop.</p>
        {error ? <p className="error">{error}</p> : null}
        <ol className="checks">
          {STEPS.map((step, index) => {
            const checked = Boolean(done?.[step.id]);
            return (
              <li key={step.id}>
                <button
                  type="button"
                  className={checked ? "check done" : "check"}
                  onClick={() => toggle(step.id)}
                  disabled={!done || saving === step.id}
                  aria-pressed={checked}
                >
                  <span className="box">{checked ? "✓" : index + 1}</span>
                  <span>{step.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="panel">
        <h2>Bảng chỗ lấy đồ</h2>
        <div className="rows">
          <div className="row head">
            <span>Bước</span>
            <span>Chỗ làm</span>
            <span>Đồ cần lấy</span>
          </div>
          <div className="row">
            <span>1</span>
            <span>Hang Động Sườn Bắc, dưới thác Trạm Kho</span>
            <span>Nói chuyện với Zola, nhận việc</span>
          </div>
          <div className="row">
            <span>2</span>
            <span>Chỗ Reis ngã, hay ở Khách Sạn Diamond Empress hoặc Trạm Radar Haavk</span>
            <span>Mũ Của Anh Hùng Đã Mất, nằm cạnh hộp đồ, không nằm trong hộp</span>
          </div>
          <div className="row">
            <span>3</span>
            <span>Hang cá sấu, từ thuyền gỗ nhìn cửa hang sáng</span>
            <span>Giáp Chống Đạn Của Anh Hùng Đã Mất, sau tảng đá giữa hang</span>
          </div>
          <div className="row">
            <span>4</span>
            <span>Bãi mìn dưới thác, tháp Amiya, xe tăng, quan tài Di Chỉ Garbi</span>
            <span>7 phụ kiện: 2 + 1 + 1 + 3</span>
          </div>
          <div className="row">
            <span>5</span>
            <span>Bốn cửa nhà được đánh dấu ở Thị Trấn Amiya</span>
            <span>Đặt Nước Tinh Khiết, Cồn Y Tế, Đồ Hộp, Nhiên Liệu Thường</span>
          </div>
          <div className="row">
            <span>6</span>
            <span>Chân tháp cao Thị Trấn Amiya, trận sau khi đã đặt vật tư</span>
            <span>Túi Chiến Thuật Của Anh Hùng Đã Mất</span>
          </div>
          <div className="row">
            <span>7</span>
            <span>Kênh phía đông nam Trạm Kiểm Soát, hang ngập</span>
            <span>Ba Lô Của Anh Hùng Đã Mất</span>
          </div>
          <div className="row">
            <span>8</span>
            <span>Ga Siêu Sao, Trạm Radar Haavk, rồi về hang Zola</span>
            <span>Mặc bộ đồ trên giá, dọn Haavk, bắn trực thăng</span>
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Bốn vật tư cần mang</h2>
        <p>Mua trên chợ trước khi vào trận. Mỗi món đặt ở một cửa, đứng yên khoảng 5 giây. Nếu cửa trong trận khác bảng này, theo dấu nhiệm vụ trên cửa.</p>
        <div className="rows supplies">
          <div className="row head">
            <span>Món</span>
            <span>Chỗ đặt</span>
          </div>
          <div className="row">
            <span>Cồn Y Tế</span>
            <span>Nhà bên phải đường chính, cửa phía trên</span>
          </div>
          <div className="row">
            <span>Nước Tinh Khiết</span>
            <span>Nhà bên phải đường chính, cửa bên phải</span>
          </div>
          <div className="row">
            <span>Đồ Hộp</span>
            <span>Nhà phía dưới khu nghỉ, cửa phía dưới</span>
          </div>
          <div className="row">
            <span>Nhiên Liệu Thường</span>
            <span>Nhà phía dưới khu nghỉ, cửa bên trái</span>
          </div>
        </div>
        <p>Đặt xong thì rút quân. Trận sau túi chiến thuật mới nằm dưới chân tháp.</p>
      </section>

      <section className="panel">
        <h2>Bước lặn</h2>
        <ul>
          <li>Cần Phòng Lặn cấp 2 hoặc 3, và đặc vụ Tempest.</li>
          <li>Gắn đèn pin. Hang rất tối.</li>
          <li>Dùng nút lặn lên xuống. Bơi nhanh bằng cần sẽ hết oxy sớm.</li>
          <li>Tới gần ba lô là nhặt được, không cần chạm đáy.</li>
          <li>Dùng dây neo của Tempest trước khi vào đoạn cuối, nhặt xong thì kéo dây về.</li>
        </ul>
      </section>

      <section className="shots">
        {IMAGES.map(([file, alt]) => (
          <img key={file} src={`/images/${file}`} alt={alt} />
        ))}
      </section>
    </main>
  );
}
