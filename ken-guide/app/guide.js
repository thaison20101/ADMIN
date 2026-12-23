"use client";

import { useEffect, useState } from "react";
import { ALL_STEPS, ROCKET_STEPS, STEPS } from "../lib/steps.js";

const STORAGE_KEY = "ken-guide-progress-v1";

const KEN_IMAGES = [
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

const TAJ_IMAGES = [
  ["taj-vi-spawn-map.png", "12 điểm Taj Faris có thể đứng"],
  ["taj-vi-01-garbi.png", "Di Chỉ Garbi, cổng bắc và bia mộ"],
  ["taj-vi-02-ranch.png", "Nông Trại Đường Cát"],
  ["taj-vi-03-phong-mat-ma.png", "Phòng mật mã ở Trang Trại Nhỏ hoặc Thị Trấn Amiya"],
  ["taj-vi-04-roi-may-bay.png", "Nơi Rơi Máy Bay, cột đèn cạnh dây trượt"],
  ["taj-vi-05-tram-bien-ap.png", "Trạm Biến Áp, cửa tây và cuộn cáp"],
  ["taj-vi-06-tram-kiem-soat.png", "Kho cần thẻ ở Trạm Kiểm Soát"],
  ["taj-vi-07-ga-sieu-sao.png", "Ga Siêu Sao, cửa tây và bệ cao"],
  ["taj-vi-89-radar-cua.png", "Hai cửa Trạm Radar Haavk"],
  ["taj-vi-08-radar-do.png", "Chỗ nhặt đồ cửa bên Trạm Radar Haavk"],
  ["taj-vi-09-radar-cong-chinh.png", "Cổng chính Trạm Radar Haavk và sân bay"],
  ["taj-vi-10-amiya.png", "Thị Trấn Amiya, ba chỗ chai có thể nằm"],
  ["taj-vi-11-ben-cang-xanh.png", "Bến Cảng Xanh, bàn vàng dưới ô che"],
  ["taj-lang-bo-hoang-map.png", "Làng Bỏ Hoang phía đông bản đồ"],
  ["taj-lang-bo-hoang-nha.png", "Nhà hai tầng của Taj"],
  ["taj-vi-nha-taj-trong.png", "Trong nhà Taj, radio và bàn lắp ráp"],
  ["taj-lang-bo-hoang-radio.png", "Radio để nhận danh sách vật liệu"],
  ["taj-lang-bo-hoang-ban.png", "Bàn nộp vật liệu, mỗi trận một lượt"],
  ["taj-vi-vat-lieu.png", "Bốn lô vật liệu nộp ở bàn của Taj"],
];

function emptyDone() {
  const done = {};
  for (const step of ALL_STEPS) done[step.id] = false;
  return done;
}

function readLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyDone();
    const parsed = JSON.parse(raw);
    const done = emptyDone();
    for (const step of ALL_STEPS) done[step.id] = parsed?.[step.id] === true;
    return done;
  } catch {
    return emptyDone();
  }
}

function writeLocal(done) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(done));
}

function tabFromHash() {
  if (typeof window === "undefined") return "ten-lua";
  return window.location.hash === "#ken" ? "ken" : "ten-lua";
}

export function Guide() {
  const [tab, setTab] = useState("ten-lua");
  const [done, setDone] = useState(null);
  const [store, setStore] = useState("local");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState("");

  useEffect(() => {
    setTab(tabFromHash());
    const onHash = () => setTab(tabFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    let cancel = false;
    fetch("/api/progress", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("load");
        return res.json();
      })
      .then((data) => {
        if (cancel) return;
        setDone({ ...emptyDone(), ...data.done });
        setStore("server");
      })
      .catch(() => {
        if (cancel) return;
        setDone(readLocal());
        setStore("local");
      });
    return () => {
      cancel = true;
    };
  }, []);

  function choose(next) {
    setTab(next);
    const hash = next === "ken" ? "#ken" : "#ten-lua";
    if (window.location.hash !== hash) history.replaceState(null, "", hash);
  }

  async function toggle(id) {
    if (!done) return;
    const next = !done[id];
    const optimistic = { ...done, [id]: next };
    setSaving(id);
    setDone(optimistic);
    if (store === "local") {
      writeLocal(optimistic);
      setSaving("");
      setError("");
      return;
    }
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, done: next }),
      });
      if (!res.ok) throw new Error("save");
      const data = await res.json();
      setDone({ ...emptyDone(), ...data.done });
      setError("");
    } catch {
      setDone(done);
      setError("Chưa lưu được. Bấm lại.");
    } finally {
      setSaving("");
    }
  }

  const steps = tab === "ken" ? STEPS : ROCKET_STEPS;
  const finished = done ? steps.filter((step) => done[step.id]).length : 0;

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">Thung Lũng Layali · Garena Việt Nam</p>
        <h1>{tab === "ken" ? "Kèn harmonica" : "Tên lửa Taj"}</h1>
        <p>
          {tab === "ken"
            ? "Nhiệm vụ Gió Nhẹ Vẫn Thổi của Zola Zar. Làm hết chuỗi này mới có kèn. Sự kiện nhận kèn miễn phí đã kết thúc ngày 09/11."
            : "Chuỗi lấy tên lửa Ahsarah I của Taj Faris. Làm xong việc đầu chưa có tên lửa. Tên lửa chỉ về thư sau giai đoạn cuối."}
        </p>
      </header>

      <div className="tabs" role="tablist" aria-label="Chọn hướng dẫn">
        <button type="button" role="tab" aria-selected={tab === "ten-lua"} className={tab === "ten-lua" ? "tab on" : "tab"} onClick={() => choose("ten-lua")}>
          Tên lửa Taj
        </button>
        <button type="button" role="tab" aria-selected={tab === "ken"} className={tab === "ken" ? "tab on" : "tab"} onClick={() => choose("ken")}>
          Kèn harmonica
        </button>
      </div>

      <section className="panel">
        <div className="check-head">
          <h2>Tiến độ</h2>
          <p>{done ? `${finished}/${steps.length} bước` : "Đang tải"}</p>
        </div>
        <p className="hint">
          {store === "server"
            ? "Bấm một bước khi làm xong. Tiến độ giữ lại trên điện thoại và laptop."
            : "Bấm một bước khi làm xong. Tiến độ lưu trên máy bạn đang mở."}
        </p>
        {error ? <p className="error">{error}</p> : null}
        <ol className="checks">
          {steps.map((step, index) => {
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

      {tab === "ken" ? <HarmonicaGuide /> : <RocketGuide />}
    </main>
  );
}

function RocketGuide() {
  return (
    <>
      <section className="panel">
        <p className="stage">Đoạn 1</p>
        <h2>Gặp Taj và làm việc ông ấy giao</h2>
        <ul>
          <li>Vào <strong>Thung Lũng Layali</strong>. Đoạn tìm Taj và nộp vật liệu làm được trên độ Dễ.</li>
          <li>Mỗi trận Taj đứng tối đa một chỗ, có trận không xuất hiện. Đừng bắn ông ấy.</li>
          <li>Trong một trận chỉ một người nhận được việc. Đồng đội nhận trước thì bạn vào trận khác.</li>
          <li>Nhận việc trước, rồi mới nhặt. Nhặt trước thì không được tính.</li>
          <li>Làm đúng yêu cầu trên màn hình. Một việc đã gặp là <strong>Chai Cháy Động Cơ</strong>. Chai chỉ nằm gần chỗ Taj đứng trận đó. Mua ở chợ hoặc mang từ kho không được tính.</li>
          <li>Phòng mật mã chỉ cần nói chuyện. Mã 3 số nằm quanh cửa. Mã 4 số trong ngày không mở phòng này.</li>
          <li>Ở kho Trạm Kiểm Soát cần thẻ kho. Không có thẻ thì bỏ qua điểm đó.</li>
          <li>Làm xong phải rút quân. Chết trước khi rút thì lần đó không được lưu.</li>
          <li>Bản vá Garena ngày 09/11/2026 giảm giai đoạn 1 xuống còn làm <strong>một lần</strong>.</li>
          <li>Làm xong việc này chưa có tên lửa, chưa có thư, và túi cũng chưa có món nào. Bước này chỉ mở nhà Taj.</li>
        </ul>
      </section>

      <section className="panel">
        <h2>12 chỗ Taj có thể đứng</h2>
        <p>Nếu Taj không có trong trận, vào trận mới nhanh hơn đi hết bản đồ. Gặp rồi thì lại sát mới hiện nút nhặt.</p>
        <div className="rows places">
          <div className="row head">
            <span>Số</span>
            <span>Chỗ Taj đứng</span>
            <span>Việc cần làm</span>
          </div>
          <div className="row"><span>1</span><span>Di Chỉ Garbi, cổng bắc, sau dãy nhà đổ</span><span>Đồ nhiệm vụ nằm dưới bia mộ phía sau bên phải</span></div>
          <div className="row"><span>2</span><span>Nông Trại Đường Cát, bãi đất phía nam, trước nhà kho</span><span>Thùng tầng 2 ngôi nhà phía sau Taj</span></div>
          <div className="row"><span>3</span><span>Trang Trại Nhỏ, phòng mật mã 3 số</span><span>Chỉ nói chuyện. Không có chai để nhặt</span></div>
          <div className="row"><span>4</span><span>Nơi Rơi Máy Bay, điểm cao cạnh dây trượt</span><span>Chai trên cột đèn vàng. Phải leo lên rồi nhảy tới</span></div>
          <div className="row"><span>5</span><span>Trạm Biến Áp, cửa tây, lối đất dưới gốc cây</span><span>Chai trên cuộn cáp giữa sân</span></div>
          <div className="row"><span>6</span><span>Trạm Kiểm Soát, kho cần thẻ</span><span>Không có chai ngoài sân. Vào được thì làm theo yêu cầu trên màn hình</span></div>
          <div className="row"><span>7</span><span>Ga Siêu Sao, bên trái lối vào cửa tây</span><span>Bệ cao trong sân ga, thường có lính đứng quanh</span></div>
          <div className="row"><span>8</span><span>Trạm Radar Haavk, cửa bên</span><span>Sàn gỗ bệ bắn, phía trái lối vào</span></div>
          <div className="row"><span>9</span><span>Trạm Radar Haavk, cổng chính</span><span>Cạnh thùng hàng không trên sân bay trực thăng</span></div>
          <div className="row"><span>10</span><span>Thị Trấn Amiya, trên đường</span><span>Một trong ba chỗ: thùng xe, sofa tầng 2, hoặc thùng trên tháp</span></div>
          <div className="row"><span>11</span><span>Bến Cảng Xanh, bồn hoa cạnh thang máy</span><span>Bàn vàng dưới ô che</span></div>
          <div className="row"><span>12</span><span>Thị Trấn Amiya, phòng mật mã 3 số</span><span>Chỉ nói chuyện. Không có chai để nhặt</span></div>
        </div>
      </section>

      <section className="panel">
        <p className="stage">Đoạn 2</p>
        <h2>Tới nhà Taj ở Làng Bỏ Hoang</h2>
        <ul>
          <li>Vào lại trận, tới <strong>Làng Bỏ Hoang</strong> phía đông bản đồ. Đây là nhà Taj, không phải chỗ ông ấy vừa đứng.</li>
          <li>Vào căn nhà hai tầng phía nam làng, tầng trệt.</li>
          <li>Đứng sát radio trên bàn rồi bấm tương tác. Radio đọc danh sách vật liệu thì việc vừa rồi đã được tính.</li>
          <li>Radio im thì việc chưa được tính: chưa nộp đồ, chưa rút quân, hoặc đồng đội đã nhận việc trước.</li>
        </ul>
      </section>

      <section className="panel">
        <p className="stage">Đoạn 3 đến đoạn 6</p>
        <h2>Nộp bốn lô vật liệu</h2>
        <p>Nghe radio để lấy đúng danh sách của lô hiện tại. Nộp lên mô hình tên lửa trên bàn. Mỗi trận chỉ nộp một lô, rồi phải rút quân mới sang lô tiếp theo.</p>
        <ul>
          <li>Đồ phải nhặt trong trận và còn chưa khóa.</li>
          <li>Đồ mua ở chợ hoặc đồ đã khóa sẽ không được nhận.</li>
          <li>Nếu radio ghi tên khác bảng này, theo radio.</li>
        </ul>
        <div className="rows materials">
          <div className="row head">
            <span>Lô</span>
            <span>Món</span>
            <span>Chỗ nhặt</span>
          </div>
          <div className="row">
            <span>1</span>
            <span>Thép Đặc Biệt và Sợi Nhựa PE</span>
            <span>Đập Nước Zero, Trạm Không Gian</span>
          </div>
          <div className="row">
            <span>2</span>
            <span>Bo Mạch Chủ ASOS, Bộ Vi Xử Lý Tự Lập Trình, Rơ Le</span>
            <span>Thung Lũng Layali, Trạm Không Gian</span>
          </div>
          <div className="row">
            <span>3</span>
            <span>Máy Xúc Công Suất Cao và Cưa Cầm Tay</span>
            <span>Đập Nước Zero, Trạm Không Gian</span>
          </div>
          <div className="row">
            <span>4</span>
            <span>1 Nhiên Liệu Hiệu Suất Cao</span>
            <span>Thung Lũng Layali, Trạm Không Gian</span>
          </div>
        </div>
        <p>Món nào có trên Thung Lũng Layali thì nhặt và nộp luôn trong trận đó. Món không có trên Layali thì nhặt ở map trong bảng, giữ chưa khóa, rồi mang vào trận Layali để nộp. Rút quân rồi vào trận mới để lấy lô sau. Làm đủ bốn trận nộp.</p>
      </section>

      <section className="panel">
        <p className="stage">Đoạn 7</p>
        <h2>Phóng thử, kết thúc giai đoạn 1</h2>
        <ol>
          <li>Nộp xong lô cuối, rút quân, rồi vào lại trận.</li>
          <li>Tới nhà Taj và dùng radio.</li>
          <li>Taj tới, bảo lấy tên lửa trên bàn.</li>
          <li>Đi theo ông ấy tới chỗ phóng, tương tác khi được nhắc.</li>
          <li>Nói chuyện lại với Taj để kết thúc giai đoạn 1. Lúc này vẫn chưa nhận tên lửa về kho.</li>
        </ol>
      </section>

      <section className="panel">
        <p className="stage">Đoạn 8</p>
        <h2>Điều kiện trước giai đoạn cuối</h2>
        <ul>
          <li>Cần <strong>Kèn Harmonica</strong> từ nhiệm vụ Gió Nhẹ Vẫn Thổi. Bấm tab Kèn harmonica để làm chuỗi đó.</li>
          <li>Cần cấp câu cá đủ cao và đã qua các mốc nộp cá với Joe Reed. Hướng dẫn kiểm tra trực tiếp ghi cấp 40. Một bản tiếng Việt khác ghi cấp 30. Nếu bàn hoặc laptop chưa mở đoạn cuối, câu tiếp rồi gặp lại Joe.</li>
          <li>Giai đoạn cuối chỉ làm trên <strong>Thung Lũng Layali - Thường</strong>. Ở độ Dễ không có laptop tầng hầm.</li>
          <li>Mùa này map Thường chỉ mở cuối tuần. Xem sảnh trước khi xếp trận.</li>
        </ul>
      </section>

      <section className="panel">
        <p className="stage">Đoạn 9 đến đoạn 15</p>
        <h2>Chiến Dịch Truy Tìm Sao</h2>
        <ol>
          <li>Xuống tầng hầm nhà Taj, bên trái cầu thang, dùng laptop.</li>
          <li>Trong 5 phút đầu trận, tới lều được đánh dấu và nhận nhiệm vụ. Quá 5 phút thì phải vào trận khác.</li>
          <li>Tới Ga Siêu Sao, kéo cần điều khiển tàu trước khi hết giờ.</li>
          <li>Lên tầng 2 Trạm Radar Haavk, vào phòng điều khiển dữ liệu, tải chương trình 120 giây. Không để bị cắt. Không cần hạ hết lính, chỉ cần giữ việc tải.</li>
          <li>Quay lại ga và chờ khoảng 3 phút 45 giây. Lên tàu, giải mã thùng, lấy <strong>Nhiên Liệu Vật Chất Tối</strong>. Giải mã sẽ báo động, nên rời tàu ngay. Món này chiếm nhiều ô, nên mang ba lô lớn.</li>
          <li>Chạy tới cầu, gọi hỗ trợ rút quân, giữ vị trí khoảng 1 phút. Joe Reed sẽ tới đón.</li>
          <li>Rút quân thành công, mở thư để nhận tên lửa <strong>Ahsarah I</strong>. Chỉ người đã xong các việc trước mới nhận được.</li>
        </ol>
        <p>Tên lửa là đồ sưu tầm. Bỏ vào Bộ Công Cụ EDC thì mang vào trận và phóng được.</p>
      </section>

      <section className="shots">
        {TAJ_IMAGES.map(([file, alt]) => (
          <img key={file} src={`/images/${file}`} alt={alt} />
        ))}
      </section>
    </>
  );
}

function HarmonicaGuide() {
  return (
    <>
      <section className="panel">
        <h2>Làm trước khi vào trận</h2>
        <ul>
          <li>Vào <strong>Thung Lũng Layali - Thường</strong>. Mùa này map Thường chỉ mở cuối tuần. Xem sảnh trước khi xếp trận.</li>
          <li>Nhận việc với Zola trước, rồi mới nhặt. Nhặt trước thì không được tính.</li>
          <li>Mỗi giai đoạn xong phải rút quân và vào trận mới mới nhận việc tiếp.</li>
          <li>Một ngày làm được tối đa 2 giai đoạn. Nếu Zola chưa giao việc mới, xem giờ ghi trong hộp thoại.</li>
          <li>Mũ, giáp, phụ kiện và túi bỏ vào hộp an toàn ngay. Ba lô chiếm 2x2 và không bỏ vào hộp an toàn được.</li>
        </ul>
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
        {KEN_IMAGES.map(([file, alt]) => (
          <img key={file} src={`/images/${file}`} alt={alt} />
        ))}
      </section>
    </>
  );
}
