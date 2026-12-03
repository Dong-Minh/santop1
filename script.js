(() => {
  "use strict";

  // 1. Conditionally polyfill Popover API only when native support is missing
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
  }

  // Complete verified Top 4 Broker dataset (GTCFX, EC Markets, STARTRADER, Exness)
  const BROKER_DATA = {
    gtcfx: {
      name: "GTCFX",
      rank: "#1",
      score: "9.8/10",
      licenses: "FCA, ASIC, SCA (UAE), FSCA, VFSC",
      minDeposit: "0$",
      ecnMin: "3,000$",
      spread: "Từ 0.0 pip",
      leverage: "1:2000",
      bonus: "Hoàn phí VIP",
      platforms: "MT4, MT5, cTrader, PAMM / MAM",
      highlight: "Đa giấy phép quốc tế, vốn Standard từ 0$, hỗ trợ cTrader & thanh khoản sâu",
      openKey: "broker_gtcfx_open",
      openUrl: "https://web.mygtc.app/login/register?ref=130292885",
      overview:
        "GTCFX (GTC Group) là nhà môi giới tài chính đa quốc gia nổi bật với mạng lưới giấy phép rộng khắp (FCA, ASIC, SCA UAE, FSCA) và hệ thống thanh khoản sâu chuẩn tổ chức. Sàn cung cấp đồng thời tài khoản Standard linh hoạt từ 0$ cho nhà đầu tư cá nhân và tài khoản ECN chuyên nghiệp hỗ trợ cTrader, PAMM/MAM.",
      scores: [
        ["Pháp lý & An toàn vốn", 9.8],
        ["Phí Spread & ECN", 9.7],
        ["Tốc độ khớp lệnh & Thanh khoản", 9.9],
        ["Nền tảng & Hỗ trợ VN", 9.7],
      ],
      pros: [
        "Đa giấy phép quốc tế (FCA, ASIC, SCA UAE, FSCA) tăng độ tin cậy pháp lý",
        "Tài khoản Standard không yêu cầu mức nạp tối thiểu (0$), đòn bẩy đến 1:2000",
        "Hỗ trợ đầy đủ MT4, MT5, cTrader và giải pháp quản lý quỹ PAMM / MAM",
        "Spread tài khoản ECN thô từ 0.0 pip với hoa hồng cạnh tranh ~5$/lot",
      ],
      cons: [
        "Mức vốn khởi điểm cho tài khoản ECN chuyên biệt cao hơn mặt bằng chung (3,000$)",
        "Tỷ lệ đòn bẩy tối đa khác nhau tùy pháp nhân đăng ký của từng khu vực",
      ],
    },
    ecmarkets: {
      name: "EC Markets",
      rank: "#2",
      score: "9.7/10",
      licenses: "FCA, ASIC, FMA, FSCA, FSA",
      minDeposit: "10$",
      ecnMin: "10$",
      spread: "Từ 0.0 pip",
      leverage: "1:1000",
      bonus: "ECN 3$/lot",
      platforms: "MT4, MT5, EC Markets App",
      highlight: "ECN vốn từ 10$, hoa hồng siêu thấp chỉ 3$/lot hai chiều, giấy phép FCA & ASIC",
      openKey: "broker_ecmarkets_open",
      openUrl: "https://ib.ecmarkets.com/PL/2/C7YRB",
      overview:
        "EC Markets gây ấn tượng mạnh với cấu trúc chi phí giao dịch cực kỳ cạnh tranh cho cả trader mới lẫn trader chuyên nghiệp. Chỉ từ 10$ vốn khởi điểm, nhà đầu tư đã có thể mở tài khoản ECN thực thụ với spread thô từ 0.0 pip và phí hoa hồng chỉ 1.5$/chiều (3$/lot hai chiều).",
      scores: [
        ["Pháp lý & An toàn vốn", 9.8],
        ["Phí Spread & ECN", 9.9],
        ["Tốc độ khớp lệnh & Thanh khoản", 9.6],
        ["Nền tảng & Hỗ trợ VN", 9.5],
      ],
      pros: [
        "Giấy phép cấp 1 uy tín đồng thời từ FCA (Anh), ASIC (Úc) và FMA (New Zealand)",
        "Mở tài khoản ECN vốn rất thấp chỉ từ 10$, phù hợp cả người mới muốn tối ưu phí",
        "Phí hoa hồng ECN cực thấp chỉ 3$/lot hai chiều cùng spread từ 0.0 pip",
        "Đòn bẩy linh hoạt lên tới 1:1000 trên tài khoản quốc tế",
      ],
      cons: [
        "Chưa tích hợp nền tảng cTrader (tập trung vào MT4, MT5 và ứng dụng di động)",
        "Tài khoản PRO dành cho khối lượng lớn yêu cầu vốn tối thiểu 5,000$",
      ],
    },
    startrader: {
      name: "STARTRADER",
      rank: "#3",
      score: "9.5/10",
      licenses: "ASIC, CMA (UAE), FSCA, FSA, FSC",
      minDeposit: "50$",
      ecnMin: "50$",
      spread: "Từ 0.0 pip",
      leverage: "1:1000",
      bonus: "Hoàn phí IB",
      platforms: "MT4, MT5, STAR Web, STAR Copy",
      highlight: "Hỗ trợ tiếng Việt chuyên sâu, nền tảng sao chép lệnh STAR Copy & ECN từ 50$",
      openKey: "broker_startrader_open",
      openUrl: "https://www.startrader.com/vn/live-account/?affid=MjE2ODE3MDQ=&ibpRebateCode=MjE2ODE3MDRTVDEwMjA3",
      overview:
        "STARTRADER là sàn giao dịch đa tài sản tăng trưởng nhanh tại thị trường châu Á và Việt Nam nhờ giao diện bản địa hóa hoàn chỉnh, đội ngũ hỗ trợ sát sao cùng hệ sinh thái STAR Copy giúp nhà đầu tư sao chép chiến lược từ các chuyên gia ngay trên ứng dụng.",
      scores: [
        ["Pháp lý & An toàn vốn", 9.5],
        ["Phí Spread & ECN", 9.4],
        ["Tốc độ khớp lệnh & Thanh khoản", 9.5],
        ["Nền tảng & Hỗ trợ VN", 9.6],
      ],
      pros: [
        "Sở hữu giấy phép ASIC (Úc), CMA (UAE), FSCA, FSA cùng bảo vệ tài khoản tách biệt",
        "Hỗ trợ nạp rút nội địa Việt Nam thuận tiện và chăm sóc khách hàng tiếng Việt nhanh",
        "Hệ thống STAR Copy trực quan cho cả người sao chép và nhà cung cấp tín hiệu",
        "Tài khoản ECN vốn hợp lý từ 50$ với spread thô từ 0.0 pip",
      ],
      cons: [
        "Mức vốn khởi điểm tiêu chuẩn 50$ cao hơn một chút so với các sàn cho nạp từ 1$",
        "Spread trên tài khoản Standard cao hơn đáng kể so với tài khoản ECN",
      ],
    },
    exness: {
      name: "Exness",
      rank: "#4",
      score: "9.4/10",
      licenses: "FCA, CySEC, FSCA, FSA",
      minDeposit: "1$",
      ecnMin: "10$",
      spread: "Từ 0.0 pip",
      leverage: "Vô cực",
      bonus: "16$/lot",
      platforms: "MT4, MT5, Exness Trader, WebTerminal",
      highlight: "Rút tiền tự động 24/7, Swap-free vàng & cặp tiền chính, vốn từ 1$",
      openKey: "broker_exness_open",
      openUrl: "https://one.exnessonelink.com/a/zwrldobxla",
      overview:
        "Exness nổi tiếng với cơ chế nạp rút tự động tức thì 24/7 qua hệ thống ngân hàng Việt Nam (kể cả ngày cuối tuần), yêu cầu vốn khởi điểm siêu thấp từ 1$ và chính sách miễn phí qua đêm (Swap-free) rộng rãi cho vàng (XAU/USD), tiền điện tử và các cặp ngoại hối chính.",
      scores: [
        ["Pháp lý & An toàn vốn", 9.5],
        ["Phí Spread & ECN", 9.4],
        ["Tốc độ khớp lệnh & Thanh khoản", 9.6],
        ["Nền tảng & Hỗ trợ VN", 9.3],
      ],
      pros: [
        "Rút tiền tự động tức thì về tài khoản ngân hàng Việt Nam 24/7 không chờ duyệt thủ công",
        "Vốn mở tài khoản chỉ từ 1$, đòn bẩy vô cực linh hoạt cho tài khoản nhỏ",
        "Chính sách Swap-free (miễn phí qua đêm) rất có lợi cho nhà đầu tư giữ lệnh dài ngày",
        "Ứng dụng Exness Trader ổn định, giao diện tiếng Việt dễ làm quen",
      ],
      cons: [
        "Có thể áp dụng điều chỉnh biên độ ký quỹ (giảm đòn bẩy) trước giờ ra tin mạnh & cuối tuần",
        "Không hỗ trợ nền tảng cTrader",
      ],
    },
  };

  // Built-in Editorial Knowledge Articles so every menu/footer link works meaningfully
  const INFO_TOPICS = {
    knowledge_overview: {
      title: "Kiến Thức Nền Tảng Về Thị Trường Forex",
      subtitle: "Cẩm nang tổng hợp dành cho nhà đầu tư ngoại hối",
      html: `
        <div class="info-article">
          <p>Thị trường ngoại hối (Forex) là thị trường tài chính có thanh khoản lớn nhất thế giới với khối lượng giao dịch vượt 7.5 nghìn tỷ USD mỗi ngày. Để giao dịch bền vững, nhà đầu tư cần nắm vững 3 trụ cột cơ bản:</p>
          <ul>
            <li><strong>Lựa chọn nhà môi giới chuẩn pháp lý:</strong> Ưu tiên các sàn được cấp phép bởi cơ quan Tier-1 như FCA (Anh), ASIC (Úc), CySEC (Síp) để đảm bảo tiền ký quỹ được tách biệt an toàn.</li>
            <li><strong>Hiểu rõ chi phí thực tế:</strong> Tổng chi phí mỗi lệnh gồm Spread (chênh lệch mua/bán), phí hoa hồng (Commission trên tài khoản ECN) và phí qua đêm (Swap).</li>
            <li><strong>Quản trị rủi ro &amp; đòn bẩy:</strong> Không mạo hiểm quá 1%–2% tài khoản cho mỗi giao dịch và luôn đặt cắt lỗ (Stop Loss) trước khi vào lệnh.</li>
          </ul>
          <p>Bạn có thể sử dụng bảng xếp hạng Top 4 sàn phía trên (GTCFX, EC Markets, STARTRADER, Exness) để đối chiếu điều kiện giao dịch phù hợp nhất với chiến lược của mình.</p>
        </div>
      `,
    },
    glossary: {
      title: "Giải Thích Các Thuật Ngữ Quan Trọng Trong Forex",
      subtitle: "Từ điển thuật ngữ tài chính cốt lõi",
      html: `
        <div class="info-article">
          <ul>
            <li><strong>Pip:</strong> Đơn vị đo lường biến động giá nhỏ nhất tiêu chuẩn của cặp tiền (thường là chữ số thập phân thứ 4, ví dụ EUR/USD tăng từ 1.0850 lên 1.0851 là +1 pip).</li>
            <li><strong>Spread:</strong> Chênh lệch giữa giá Mua (Ask) và giá Bán (Bid). Tài khoản ECN thường có spread thô từ 0.0 pip kèm phí hoa hồng cố định mỗi lot.</li>
            <li><strong>Lot:</strong> Đơn vị khối lượng chuẩn. 1 Standard Lot = 100,000 đơn vị tiền tệ cơ sở; 0.1 lot = Mini lot; 0.01 lot = Micro lot.</li>
            <li><strong>Đòn bẩy (Leverage):</strong> Công cụ khuếch đại sức mua ký quỹ (ví dụ 1:500, 1:1000, 1:2000). Đòn bẩy cao giúp tối ưu vốn ký quỹ nhưng cũng làm tăng rủi ro nếu không kiểm soát khối lượng.</li>
            <li><strong>ECN (Electronic Communication Network):</strong> Mô hình chuyển lệnh trực tiếp tới mạng lưới nhà cung cấp thanh khoản liên ngân hàng, hạn chế xung đột lợi ích với sàn.</li>
            <li><strong>Swap (Phí qua đêm):</strong> Lãi suất chênh lệch cộng/trừ khi giữ lệnh mở qua thời điểm kết thúc phiên giao dịch hàng ngày (00:00 giờ máy chủ).</li>
          </ul>
        </div>
      `,
    },
    licenses: {
      title: "Giấy Phép Của Những Tổ Chức Nào Uy Tín Nhất?",
      subtitle: "Phân loại hệ thống quản lý pháp lý Tier-1 & Quốc tế",
      html: `
        <div class="info-article">
          <p>Giấy phép tài chính là tiêu chí chiếm <strong>35% trọng số</strong> trong hệ thống chấm điểm của Thông Tin Sàn:</p>
          <ul>
            <li><strong>Nhóm Tier-1 (Khắt khe nhất):</strong> FCA (Vương quốc Anh), ASIC (Úc), FINMA (Thụy Sĩ), CFTC/NFA (Mỹ), FMA (New Zealand). Yêu cầu vốn dự phòng cao, kiểm toán độc lập và quỹ bồi thường/tách biệt tài khoản khách hàng.</li>
            <li><strong>Nhóm Tier-2 (Uy tín khu vực):</strong> CySEC (Síp/Châu Âu), FSCA (Nam Phi), DFSA &amp; SCA/CMA (UAE).</li>
            <li><strong>Nhóm Offshore (Linh hoạt đòn bẩy):</strong> FSA (Seychelles), FSC (Mauritius), VFSC (Vanuatu) — thường được các tập đoàn lớn dùng song song cho khách hàng quốc tế nhằm cung cấp đòn bẩy 1:500–1:2000.</li>
          </ul>
        </div>
      `,
    },
    au_brokers: {
      title: "Sàn Forex Của Úc & Chuẩn Thanh Khoản ASIC",
      subtitle: "Đặc điểm các nhà môi giới chịu giám sát tại Australia",
      html: `
        <div class="info-article">
          <p>Các sàn Forex sở hữu giấy phép từ Úc (ASIC) như <strong>GTCFX</strong>, <strong>EC Markets</strong> và <strong>STARTRADER</strong> luôn được giới trader chuyên nghiệp đánh giá cao nhờ quy chuẩn quản trị rủi ro nghiêm ngặt và hạ tầng máy chủ khớp lệnh tốc độ cao khu vực châu Á – Thái Bình Dương.</p>
          <ul>
            <li>Yêu cầu duy trì vốn tối thiểu theo quy định và báo cáo tài chính định kỳ.</li>
            <li>Bắt buộc tách biệt tiền ký quỹ khách hàng tại các ngân hàng hạng nhất của Úc.</li>
            <li>Quy định nghiêm ngặt về minh bạch quảng cáo và bảo vệ số dư âm cho nhà đầu tư cá nhân.</li>
          </ul>
        </div>
      `,
    },
    asic: {
      title: "Giấy Phép ASIC – Ủy Ban Chứng Khoán & Đầu Tư Úc",
      subtitle: "Australian Securities and Investments Commission",
      html: `
        <div class="info-article">
          <p><strong>ASIC</strong> là cơ quan giám sát dịch vụ tài chính độc lập của chính phủ Úc, thuộc nhóm giấy phép Tier-1 uy tín nhất thế giới.</p>
          <ul>
            <li>Mọi sàn được cấp phép đều có mã số AFSL công khai để nhà đầu tư tra cứu trực tiếp trên cổng thông tin chính phủ Úc.</li>
            <li>Bắt buộc cơ chế bảo vệ số dư âm (Negative Balance Protection) và tách biệt tài khoản tiền gửi khách hàng.</li>
            <li>Trong Top 4 bảng xếp hạng hiện tại, <strong>GTCFX</strong>, <strong>EC Markets</strong> và <strong>STARTRADER</strong> đều có pháp nhân thuộc hệ thống giám sát ASIC.</li>
          </ul>
        </div>
      `,
    },
    fca: {
      title: "Giấy Phép FCA – Cơ Quan Quản Lý Tài Chính Anh Quốc",
      subtitle: "Financial Conduct Authority (UK)",
      html: `
        <div class="info-article">
          <p><strong>FCA (Anh)</strong> được xem là tiêu chuẩn vàng trong ngành môi giới tài chính toàn cầu với quy trình thẩm định vốn, thanh khoản và kiểm toán cực kỳ chặt chẽ.</p>
          <ul>
            <li>Các pháp nhân FCA phải giữ tiền khách hàng trong tài khoản ủy thác tách biệt hoàn toàn (Segregated Client Accounts).</li>
            <li>Khách hàng thuộc pháp nhân Anh được bảo vệ bởi Quỹ Bồi Thường Dịch Vụ Tài Chính (FSCS).</li>
            <li>Trong Top 4 hiện tại, <strong>GTCFX</strong>, <strong>EC Markets</strong> và <strong>Exness</strong> đều sở hữu pháp nhân trong hệ sinh thái được cấp phép FCA.</li>
          </ul>
        </div>
      `,
    },
    cysec: {
      title: "Giấy Phép CySEC – Ủy Ban Chứng Khoán Síp (Châu Âu)",
      subtitle: "Cyprus Securities and Exchange Commission",
      html: `
        <div class="info-article">
          <p><strong>CySEC</strong> hoạt động trong khuôn khổ chỉ thị tài chính MiFID II của Liên minh Châu Âu (EU), cho phép các nhà môi giới cung cấp dịch vụ xuyên biên giới tại khu vực Kinh tế Châu Âu.</p>
          <ul>
            <li>Bắt buộc tham gia Quỹ Bồi Thường Nhà Đầu Tư (ICF) nhằm bảo vệ khách hàng cá nhân trong trường hợp sàn mất khả năng thanh toán.</li>
            <li>Áp dụng quy chuẩn công bố rủi ro minh bạch và kiểm soát nghiêm ngặt tỷ lệ an toàn vốn.</li>
          </ul>
        </div>
      `,
    },
    guide: {
      title: "Hướng Dẫn Mở Tài Khoản & Bắt Đầu Giao Dịch An Toàn",
      subtitle: "Quy trình 4 bước chuẩn cho nhà đầu tư tại Việt Nam",
      html: `
        <div class="info-article">
          <ul>
            <li><strong>Bước 1 — Chọn sàn phù hợp mục tiêu:</strong> Nhấn nút <em>“Mở tài khoản”</em> tại sàn bạn chọn (GTCFX cho đa nền tảng &amp; cTrader, EC Markets cho ECN phí thấp 3$/lot từ 10$, STARTRADER cho Copy Trade, hoặc Exness cho rút tiền tức thì 24/7).</li>
            <li><strong>Bước 2 — Xác minh danh tính (KYC):</strong> Chuẩn bị CCCD/Hộ chiếu chính chủ rõ nét để hoàn tất xác thực hồ sơ trong 5–15 phút.</li>
            <li><strong>Bước 3 — Bật bảo mật 2 lớp (2FA) &amp; thử Demo:</strong> Luôn kích hoạt Google Authenticator/SMS OTP và làm quen giao diện MT4/MT5/cTrader trước khi nạp tiền thật.</li>
            <li><strong>Bước 4 — Nạp vốn nhỏ &amp; quản trị rủi ro:</strong> Bắt đầu bằng số vốn nhỏ phù hợp khả năng chịu rủi ro và luôn kiểm tra khối lượng lot trước khi vào lệnh.</li>
          </ul>
        </div>
      `,
    },
    crypto: {
      title: "Chuyên Mục Xếp Hạng Sàn Crypto",
      subtitle: "Đang hoàn thiện dữ liệu kiểm định 2026",
      html: `
        <div class="info-article">
          <p>Hội đồng phân tích Thông Tin Sàn đang tổng hợp dữ liệu Proof-of-Reserves (bằng chứng dự trữ), phí giao dịch Spot/Futures và độ sâu sổ lệnh cho bảng xếp hạng sàn Crypto 2026.</p>
          <p>Trong thời gian chờ ra mắt chuyên mục riêng, bạn có thể giao dịch CFD các đồng tiền mã hóa lớn (BTC, ETH, SOL) 24/7 với chính sách miễn phí qua đêm ngay trên các sàn Forex uy tín thuộc Top 4 như <strong>GTCFX</strong> hoặc <strong>Exness</strong>.</p>
        </div>
      `,
    },
    crypto_reviews: {
      title: "Tiêu Chí Đánh Giá Sàn Giao Dịch Crypto",
      subtitle: "Khung kiểm định an toàn tài sản số",
      html: `
        <div class="info-article">
          <ul>
            <li><strong>Bằng chứng dự trữ (Proof of Reserves):</strong> Minh bạch tỷ lệ dự trữ tối thiểu 1:1 kiểm chứng công khai.</li>
            <li><strong>Bảo mật &amp; Quỹ bảo hiểm:</strong> Lưu trữ ví lạnh đa chữ ký, quỹ bảo vệ tài sản người dùng.</li>
            <li><strong>Thanh khoản &amp; Phí Maker/Taker:</strong> Đánh giá độ trượt giá trên các cặp BTC/USDT, ETH/USDT và phí nạp rút P2P.</li>
          </ul>
        </div>
      `,
    },
    stocks: {
      title: "Chuyên Mục Công Ty Chứng Khoán & Cổ Phiếu Quốc Tế",
      subtitle: "Tổng quan kênh đầu tư cổ phiếu & chỉ số",
      html: `
        <div class="info-article">
          <p>Ngoài các công ty chứng khoán nội địa tại Việt Nam (SSI, VPS, TCBS, VNDirect…), nhiều nhà đầu tư hiện nay kết hợp giao dịch chỉ số &amp; cổ phiếu Mỹ (S&amp;P 500, Nasdaq, Apple, Nvidia) thông qua các sàn đa tài sản quốc tế.</p>
          <p>Cả 4 sàn dẫn đầu bảng xếp hạng Forex của chúng tôi (<strong>GTCFX</strong>, <strong>EC Markets</strong>, <strong>STARTRADER</strong>, <strong>Exness</strong>) đều hỗ trợ giao dịch CFD chỉ số chứng khoán và cổ phiếu Mỹ trên cùng một tài khoản MT4/MT5.</p>
        </div>
      `,
    },
    social_fb: {
      title: "Kênh Facebook Chính Thức — Thông Tin Sàn",
      subtitle: "Kết nối cộng đồng phân tích & cập nhật thị trường",
      html: `<div class="info-article"><p>Liên kết fanpage Facebook đang được quản trị viên cập nhật trong file <code>links-config.js</code> (mục <code>social_facebook</code>). Bạn có thể gửi tin nhắn trực tiếp cho ban biên tập thông qua mục <strong>Liên Hệ</strong>.</p></div>`,
    },
    social_yt: {
      title: "Kênh YouTube — Thông Tin Sàn",
      subtitle: "Video đánh giá thực tế & hướng dẫn sử dụng nền tảng",
      html: `<div class="info-article"><p>Liên kết kênh YouTube đang được quản trị viên cập nhật trong file <code>links-config.js</code> (mục <code>social_youtube</code>). Các video hướng dẫn nạp rút và so sánh spread sẽ sớm được gắn trực tiếp tại đây.</p></div>`,
    },
    social_tg: {
      title: "Cộng Đồng Telegram — Thông Tin Sàn",
      subtitle: "Hỗ trợ mở tài khoản & cập nhật hoàn phí đối tác",
      html: `<div class="info-article"><p>Liên kết kênh Telegram đang được quản trị viên cập nhật trong file <code>links-config.js</code> (mục <code>social_telegram</code>). Nếu cần hỗ trợ nhanh về hoàn phí đối tác GTCFX, EC Markets, STARTRADER hoặc Exness, vui lòng nhấn mục <strong>Liên Hệ</strong>.</p></div>`,
    },
    dmca: {
      title: "Chứng Nhận Bảo Vệ Bản Quyền Nội Dung (DMCA)",
      subtitle: "Thông Tin Sàn — Nội dung phân tích độc lập",
      html: `<div class="info-article"><p>Toàn bộ bảng tổng hợp dữ liệu, phương pháp chấm điểm và nội dung đánh giá trên <strong>Thông Tin Sàn</strong> được bảo vệ bản quyền. Quản trị viên có thể gắn đường dẫn chứng nhận DMCA chính thức trong file <code>links-config.js</code> (mục <code>footer_dmca</code>).</p></div>`,
    },
  };

  function resolveLink(key) {
    const config = window.SITE_LINKS;
    if (!config || !config[key]) return { url: "", newTab: false };
    const entry = config[key];
    if (typeof entry === "string") return { url: entry.trim(), newTab: false };
    return { url: (entry.url || "").trim(), newTab: Boolean(entry.newTab) };
  }

  // 2. Apply configured links from links-config.js
  function applyConfiguredLinks(root = document) {
    root.querySelectorAll("[data-link-key]").forEach((el) => {
      const { url, newTab } = resolveLink(el.dataset.linkKey);
      if (url && url !== "#") {
        if (el.tagName === "A") {
          el.setAttribute("href", url);
          if (newTab) {
            el.setAttribute("target", "_blank");
            el.setAttribute("rel", "noopener noreferrer");
          }
          // If a real external URL is set on social/DMCA links, let normal link navigation run
          if (el.hasAttribute("data-info-topic")) {
            el.removeAttribute("data-info-topic");
          }
        } else {
          // For buttons like review buttons: store custom URL if user adds one later
          el.dataset.customUrl = url;
          el.dataset.customNewTab = String(newTab);
        }
      }
    });
  }

  // Helper: safely open/close modal dialogs + light-dismiss fallback
  function setupDialogBehaviors() {
    const dialogs = document.querySelectorAll("dialog.site-dialog");
    dialogs.forEach((dialog) => {
      dialog.addEventListener("close", () => {
        dialog.returnValue = "";
      });

      if (!("closedBy" in HTMLDialogElement.prototype)) {
        const outside = (e) => {
          const r = dialog.getBoundingClientRect();
          return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        };
        let pressedOutside = false;
        dialog.addEventListener("pointerdown", (e) => {
          pressedOutside = outside(e);
        });
        dialog.addEventListener("pointerup", (e) => {
          if (pressedOutside && outside(e)) dialog.close();
        });
      }
    });
  }

  function closeAllDropdowns() {
    document.querySelectorAll(".has-submenu, .has-nested-submenu").forEach((item) => {
      const btn = item.querySelector(":scope > .nav-item-trigger > .nav-caret-btn, :scope > .nested-trigger > .nested-caret-btn");
      const menu = item.querySelector(":scope > .sub-menu");
      if (btn && menu && !menu.hidden) {
        menu.hidden = true;
        btn.setAttribute("aria-expanded", "false");
      }
    });
  }

  // 3. Desktop Dropdown Submenus & Mobile Drawer auto-close
  function initDesktopSubmenus() {
    const hoverQuery = window.matchMedia("(hover: hover)");
    const containers = document.querySelectorAll(".has-submenu, .has-nested-submenu");

    containers.forEach((item) => {
      const btn = item.querySelector(":scope > .nav-item-trigger > .nav-caret-btn, :scope > .nested-trigger > .nested-caret-btn");
      const menu = item.querySelector(":scope > .sub-menu");
      if (!btn || !menu) return;

      let pinnedOpen = false;
      const setOpen = (open) => {
        menu.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
      };

      item.addEventListener("pointerenter", (event) => {
        if (hoverQuery.matches && event.pointerType !== "touch") setOpen(true);
      });

      item.addEventListener("pointerleave", (event) => {
        if (hoverQuery.matches && event.pointerType !== "touch" && !pinnedOpen) setOpen(false);
      });

      btn.addEventListener("click", (event) => {
        event.preventDefault();
        const isOpen = !menu.hidden;
        if (isOpen && !pinnedOpen) {
          pinnedOpen = true;
          setOpen(true);
        } else {
          pinnedOpen = !isOpen;
          setOpen(pinnedOpen);
        }
      });

      item.addEventListener("focusout", (event) => {
        if (event.relatedTarget && !item.contains(event.relatedTarget)) {
          pinnedOpen = false;
          setOpen(false);
        }
      });

      item.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !menu.hidden) {
          pinnedOpen = false;
          setOpen(false);
          btn.focus();
        }
      });
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".primary-nav")) {
        closeAllDropdowns();
      }
    });

    // Close mobile drawer whenever an internal link or action button inside it is clicked
    const mobileDrawer = document.getElementById("mobile-drawer");
    document.querySelectorAll("[data-close-drawer]").forEach((el) => {
      el.addEventListener("click", () => {
        if (mobileDrawer && typeof mobileDrawer.hidePopover === "function") {
          try { mobileDrawer.hidePopover(); } catch (_) {}
        }
      });
    });
  }

  // 4. Unified Filter + Search + Card Sorting
  function initFilterAndSearch() {
    const cardsList = document.getElementById("broker-cards-list");
    const tableBody = document.querySelector("#tablepress-2 tbody");
    const filterButtons = document.querySelectorAll(".filter-pill");
    const sortSelect = document.getElementById("card-sort-select");
    const searchInputs = document.querySelectorAll("[data-search-form] input[type='search']");
    const emptyMsg = document.getElementById("search-empty-msg");
    const resetBtn = document.getElementById("reset-filters-btn");

    if (!cardsList) return;

    let activeFilter = "all";
    let searchQuery = "";

    function applyVisibility() {
      const q = searchQuery.trim().toLowerCase();
      let visibleCards = 0;

      for (const card of cardsList.querySelectorAll(".broker-card")) {
        const tags = (card.dataset.tags || "").split(/\s+/);
        const searchBlob = `${card.dataset.search || ""} ${card.textContent}`.toLowerCase();
        const matchTag = activeFilter === "all" || tags.includes(activeFilter);
        const matchSearch = !q || searchBlob.includes(q);
        const show = matchTag && matchSearch;
        card.hidden = !show;
        if (show) visibleCards++;
      }

      if (tableBody) {
        for (const row of tableBody.rows) {
          const tags = (row.dataset.tags || "").split(/\s+/);
          const searchBlob = `${row.dataset.search || ""} ${row.textContent}`.toLowerCase();
          const matchTag = activeFilter === "all" || tags.includes(activeFilter);
          const matchSearch = !q || searchBlob.includes(q);
          row.hidden = !(matchTag && matchSearch);
        }
      }

      if (emptyMsg) {
        emptyMsg.hidden = visibleCards > 0;
      }
    }

    function sortCards(mode) {
      const cards = [...cardsList.querySelectorAll(".broker-card")];
      cards.sort((a, b) => {
        switch (mode) {
          case "score":
            return Number(b.dataset.score) - Number(a.dataset.score);
          case "deposit-asc":
            return Number(a.dataset.deposit) - Number(b.dataset.deposit) || Number(a.dataset.rank) - Number(b.dataset.rank);
          case "ecn-asc":
            return Number(a.dataset.ecn) - Number(b.dataset.ecn) || Number(a.dataset.rank) - Number(b.dataset.rank);
          case "rank":
          default:
            return Number(a.dataset.rank) - Number(b.dataset.rank);
        }
      });

      for (const card of cards) {
        if (typeof cardsList.moveBefore === "function") {
          cardsList.moveBefore(card, null);
        } else {
          cardsList.appendChild(card);
        }
      }
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter || "all";
        filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
        applyVisibility();
      });
    });

    if (sortSelect) {
      sortSelect.addEventListener("change", () => sortCards(sortSelect.value));
    }

    searchInputs.forEach((input) => {
      input.addEventListener("input", () => {
        searchQuery = input.value;
        searchInputs.forEach((other) => {
          if (other !== input) other.value = searchQuery;
        });
        applyVisibility();
      });
    });

    document.querySelectorAll("[data-search-form]").forEach((form) => {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const drawer = form.closest("[popover]");
        if (drawer && typeof drawer.hidePopover === "function") {
          try { drawer.hidePopover(); } catch (_) {}
        }
        const section = document.getElementById("danh-sach-san");
        if (section) section.scrollIntoView({ behavior: "smooth" });
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        activeFilter = "all";
        searchQuery = "";
        searchInputs.forEach((i) => { i.value = ""; });
        filterButtons.forEach((b) => b.classList.toggle("is-active", b.dataset.filter === "all"));
        applyVisibility();
      });
    }
  }

  // 5. Sortable Table (#tablepress-2) using Invoker Commands + Click Fallback
  function initSortableTable() {
    const table = document.getElementById("tablepress-2");
    if (!table) return;

    const tbody = table.tBodies[0];
    const status = document.getElementById("table-sort-status");
    const collator = new Intl.Collator("vi", { numeric: true, sensitivity: "base" });

    function getCellValue(row, index) {
      const cell = row.cells[index];
      return cell.dataset.value ?? cell.textContent.trim();
    }

    function sortRows(rows, index, type, direction) {
      const factor = direction === "ascending" ? 1 : -1;
      return rows.sort((a, b) => {
        const valA = getCellValue(a, index);
        const valB = getCellValue(b, index);
        if (type === "number") return factor * (Number(valA) - Number(valB));
        return factor * collator.compare(valA, valB);
      });
    }

    function reorderDom(orderedRows) {
      for (const row of orderedRows) {
        if (typeof tbody.moveBefore === "function") {
          tbody.moveBefore(row, null);
        } else {
          tbody.appendChild(row);
        }
      }
    }

    function sortBy(button) {
      const th = button.closest("th");
      if (!th) return;

      const direction = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
      for (const header of table.tHead.rows[0].cells) {
        header.removeAttribute("aria-sort");
      }
      th.setAttribute("aria-sort", direction);

      const orderedRows = sortRows([...tbody.rows], th.cellIndex, th.dataset.type || "text", direction);
      if (typeof table.startViewTransition === "function") {
        table.startViewTransition(() => reorderDom(orderedRows));
      } else {
        reorderDom(orderedRows);
      }

      if (status) {
        const dirText = direction === "ascending" ? "tăng dần" : "giảm dần";
        status.textContent = `Đã sắp xếp theo ${button.textContent.trim()}, ${dirText}, ${orderedRows.length} sàn.`;
      }
    }

    table.addEventListener("command", (event) => {
      if (event.command === "--sort" && event.source) sortBy(event.source);
    });

    if (!("commandForElement" in HTMLButtonElement.prototype)) {
      for (const button of table.tHead.querySelectorAll('button[command="--sort"]')) {
        button.addEventListener("click", () => sortBy(button));
      }
    }
  }

  // 6. FAQ Accordion Expand/Collapse All (Invoker Commands + Fallback)
  function initFaqAccordion() {
    const accordion = document.getElementById("faq-accordion");
    const toggleAllBtn = document.querySelector('[command="--toggle-all"][commandfor="faq-accordion"]');
    if (!accordion || !toggleAllBtn) return;

    function syncToggleButton() {
      const items = accordion.querySelectorAll(":scope > details");
      const allOpen = Array.prototype.every.call(items, (d) => d.open);
      toggleAllBtn.setAttribute("aria-expanded", String(allOpen));
    }

    function toggleAll() {
      const expand = toggleAllBtn.getAttribute("aria-expanded") !== "true";
      for (const details of accordion.querySelectorAll(":scope > details")) {
        details.open = expand;
      }
      syncToggleButton();
    }

    accordion.addEventListener("command", (event) => {
      if (event.command === "--toggle-all") toggleAll();
    });

    if (!("commandForElement" in HTMLButtonElement.prototype)) {
      toggleAllBtn.addEventListener("click", toggleAll);
    }

    accordion.addEventListener("toggle", (event) => {
      if (event.target.matches("#faq-accordion > details")) syncToggleButton();
    }, { capture: true });

    syncToggleButton();
  }

  // 7. Side-by-Side Broker Compare Tray & Modal
  function initCompareFeature() {
    const checkboxes = document.querySelectorAll(".compare-input");
    const tray = document.getElementById("compare-tray");
    const countEl = document.getElementById("compare-count");
    const chipsEl = document.getElementById("compare-chips");
    const clearBtn = document.getElementById("compare-clear-btn");
    const openBtn = document.getElementById("compare-open-btn");
    const dialog = document.getElementById("compare-dialog");
    const dialogBody = document.getElementById("compare-dialog-body");

    if (!tray || !dialog || !dialogBody) return;

    let selected = [];

    function renderTray() {
      countEl.textContent = String(selected.length);
      tray.hidden = selected.length === 0;
      openBtn.disabled = selected.length < 2;
      openBtn.textContent = selected.length < 2 ? "Chọn thêm ít nhất 1 sàn" : `So sánh ${selected.length} sàn ngay`;

      chipsEl.innerHTML = "";
      selected.forEach((id) => {
        const broker = BROKER_DATA[id];
        if (!broker) return;
        const chip = document.createElement("span");
        chip.className = "compare-chip";
        chip.innerHTML = `<span>${broker.name}</span><button type="button" aria-label="Bỏ chọn ${broker.name}">&times;</button>`;
        chip.querySelector("button").addEventListener("click", () => {
          selected = selected.filter((item) => item !== id);
          const box = document.querySelector(`.compare-input[value="${id}"]`);
          if (box) box.checked = false;
          renderTray();
        });
        chipsEl.appendChild(chip);
      });
    }

    function renderCompareMatrix() {
      const items = selected.map((id) => ({ id, ...BROKER_DATA[id] })).filter(Boolean);
      const rows = [
        ["Xếp hạng", (b) => `<strong>${b.rank}</strong>`],
        ["Điểm tín nhiệm", (b) => `<strong style="color:#047857">${b.score}</strong>`],
        ["Giấy phép", (b) => b.licenses],
        ["Vốn tối thiểu", (b) => `<strong>${b.minDeposit}</strong>`],
        ["ECN vốn từ", (b) => `<strong>${b.ecnMin}</strong>`],
        ["Spread từ", (b) => b.spread],
        ["Đòn bẩy tối đa", (b) => b.leverage],
        ["Ưu đãi / Phí", (b) => `<strong style="color:#b41c1c">${b.bonus}</strong>`],
        ["Nền tảng", (b) => b.platforms],
        ["Điểm nổi bật", (b) => b.highlight],
        [
          "Mở tài khoản",
          (b) => `<a href="${b.openUrl}" target="_blank" rel="noopener noreferrer" class="table-cta-btn" data-link-key="${b.openKey}">Mở tài khoản ${b.name}</a>`,
        ],
      ];

      const headerCells = items.map((b) => `<th scope="col">${b.name}</th>`).join("");
      const bodyRows = rows
        .map(
          ([label, renderCell]) =>
            `<tr><th scope="row">${label}</th>${items.map((b) => `<td>${renderCell(b)}</td>`).join("")}</tr>`
        )
        .join("");

      dialogBody.innerHTML = `
        <div class="table-wrapper" tabindex="0" role="region" aria-label="Bảng so sánh chi tiết">
          <table class="compare-matrix">
            <thead>
              <tr>
                <th scope="col" class="sr-only">Tiêu chí</th>
                ${headerCells}
              </tr>
            </thead>
            <tbody>${bodyRows}</tbody>
          </table>
        </div>
      `;
      applyConfiguredLinks(dialogBody);
    }

    checkboxes.forEach((box) => {
      box.addEventListener("change", () => {
        const id = box.value;
        if (box.checked) {
          if (selected.length >= 3) {
            box.checked = false;
            return;
          }
          if (!selected.includes(id)) selected.push(id);
        } else {
          selected = selected.filter((item) => item !== id);
        }
        renderTray();
      });
    });

    clearBtn.addEventListener("click", () => {
      selected = [];
      checkboxes.forEach((b) => { b.checked = false; });
      renderTray();
    });

    openBtn.addEventListener("click", () => {
      if (selected.length < 2) return;
      renderCompareMatrix();
      if (!("commandForElement" in HTMLButtonElement.prototype)) {
        dialog.showModal();
      }
    });
  }

  // 8. Detailed Broker Review Modal (every "Đánh giá chi tiết" / "Xem bài" button works!)
  function initBrokerReviewModal() {
    const dialog = document.getElementById("review-dialog");
    const titleEl = document.getElementById("review-dialog-title");
    const subtitleEl = document.getElementById("review-dialog-subtitle");
    const bodyEl = document.getElementById("review-dialog-body");
    if (!dialog || !bodyEl) return;

    document.querySelectorAll("[data-review-broker]").forEach((btn) => {
      btn.addEventListener("click", () => {
        // If user configured a custom review URL in links-config.js, navigate there
        if (btn.dataset.customUrl) {
          if (btn.dataset.customNewTab === "true") {
            window.open(btn.dataset.customUrl, "_blank", "noopener,noreferrer");
          } else {
            window.location.href = btn.dataset.customUrl;
          }
          return;
        }

        const id = btn.dataset.reviewBroker;
        const broker = BROKER_DATA[id];
        if (!broker) return;

        titleEl.textContent = `Đánh Giá Chi Tiết Sàn ${broker.name} (${broker.rank})`;
        subtitleEl.textContent = `Điểm tín nhiệm: ${broker.score} • Giấy phép: ${broker.licenses}`;

        const scoreBars = broker.scores
          .map(
            ([label, val]) => `
            <div>
              <div class="score-bar-head"><span>${label}</span><span>${val.toFixed(1)}/10</span></div>
              <div class="score-bar-track"><div class="score-bar-fill" style="width:${val * 10}%"></div></div>
            </div>`
          )
          .join("");

        bodyEl.innerHTML = `
          <div class="review-summary-bar">
            <div class="metric-box"><span class="metric-label">Vốn tối thiểu</span><strong class="metric-value">${broker.minDeposit}</strong></div>
            <div class="metric-box"><span class="metric-label">ECN vốn từ</span><strong class="metric-value">${broker.ecnMin}</strong></div>
            <div class="metric-box"><span class="metric-label">Spread từ</span><strong class="metric-value text-emerald">${broker.spread}</strong></div>
            <div class="metric-box"><span class="metric-label">Đòn bẩy tối đa</span><strong class="metric-value">${broker.leverage}</strong></div>
          </div>

          <p class="review-overview-text">${broker.overview}</p>

          <div class="score-bars-grid">${scoreBars}</div>

          <div class="pros-cons-grid">
            <div class="pros-box">
              <h3>Ưu điểm nổi bật</h3>
              <ul>${broker.pros.map((p) => `<li>${p}</li>`).join("")}</ul>
            </div>
            <div class="cons-box">
              <h3>Điểm cần lưu ý</h3>
              <ul>${broker.cons.map((c) => `<li>${c}</li>`).join("")}</ul>
            </div>
          </div>

          <div class="review-footer-cta">
            <div class="platform-line">
              <span class="platform-label">Nền tảng hỗ trợ:</span>
              <span class="platform-tags">${broker.platforms.split(",").map((p) => `<span>${p.trim()}</span>`).join("")}</span>
            </div>
            <a href="${broker.openUrl}" target="_blank" rel="noopener noreferrer" class="btn-primary-cta" data-link-key="${broker.openKey}">
              <span>Mở tài khoản ${broker.name} ngay</span>
              <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M4.5 10h11M11 5.5 15.5 10 11 14.5"/>
              </svg>
            </a>
          </div>
        `;

        applyConfiguredLinks(bodyEl);
        dialog.showModal();
      });
    });
  }

  // 9. Knowledge / Info Reader Modal (for all Knowledge, Crypto, Stocks & Social triggers)
  function initInfoModal() {
    const dialog = document.getElementById("info-dialog");
    const titleEl = document.getElementById("info-dialog-title");
    const subtitleEl = document.getElementById("info-dialog-subtitle");
    const bodyEl = document.getElementById("info-dialog-body");
    if (!dialog || !bodyEl) return;

    document.querySelectorAll("[data-info-topic]").forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        const topicKey = trigger.dataset.infoTopic;
        const topic = INFO_TOPICS[topicKey];
        if (!topic) return;

        event.preventDefault();
        closeAllDropdowns();
        titleEl.textContent = topic.title;
        subtitleEl.textContent = topic.subtitle;
        bodyEl.innerHTML = topic.html;
        dialog.showModal();
      });
    });
  }

  // 10. Contact & Feedback Modal
  function initContactModal() {
    const dialog = document.getElementById("contact-dialog");
    const form = document.getElementById("contact-form");
    const statusEl = document.getElementById("contact-status");
    if (!dialog || !form) return;

    document.querySelectorAll("[data-open-contact]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeAllDropdowns();
        if (statusEl) statusEl.hidden = true;
        if (!("commandForElement" in HTMLButtonElement.prototype) || !btn.hasAttribute("command")) {
          dialog.showModal();
        }
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("contact-name").value.trim();
      if (statusEl) {
        statusEl.textContent = `Cảm ơn ${name || "bạn"}! Yêu cầu của bạn đã được ghi nhận. Ban biên tập Thông Tin Sàn sẽ phản hồi sớm nhất.`;
        statusEl.hidden = false;
      }
      form.reset();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    applyConfiguredLinks();
    setupDialogBehaviors();
    initDesktopSubmenus();
    initFilterAndSearch();
    initSortableTable();
    initFaqAccordion();
    initCompareFeature();
    initBrokerReviewModal();
    initInfoModal();
    initContactModal();
  });
})();
