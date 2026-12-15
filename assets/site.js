(function () {
  var SUPPORTED = ["zh", "en", "ja"];
  var SUPPORT_EMAIL = "aomeios.support@gmail.com";

  function detectInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = (params.get("lang") || "").toLowerCase();
      if (q.indexOf("zh") === 0) return "zh";
      if (q.indexOf("ja") === 0) return "ja";
      if (q.indexOf("en") === 0) return "en";
      var saved = localStorage.getItem("passm_site_lang");
      if (SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (_) {}
    var nav = (navigator.language || "en").toLowerCase();
    if (nav.indexOf("zh") === 0) return "zh";
    if (nav.indexOf("ja") === 0) return "ja";
    return "en";
  }

  function buildMailtoHref(lang) {
    var subject, body;
    if (lang === "zh") {
      subject = "[PassM 支援回報] 問題描述標題";
      body = [
        "您好，我需要協助排查以下問題：",
        "",
        "• 平台與系統版本（如 iOS 18.7 / iOS 26 / Android 15）：",
        "• 手機或平板型號（如 iPhone 16 Pro / iPad Pro / Pixel 9）：",
        "• PassM 版本號（預設 1.1.1）：",
        "• 問題發生步驟與畫面提示訊息：",
        "",
        "---",
        "[安全確認] 我已知悉無密回報原則，信中未附帶主密碼、備份密碼、.passmbak 備份檔或未遮罩之機密截圖。"
      ].join("\n");
    } else if (lang === "ja") {
      subject = "[PassM サポート] お問い合わせ件名";
      body = [
        "以下の内容についてサポートをお願いします：",
        "",
        "• OS とバージョン（例：iOS 18.7 / iOS 26 / Android 15）：",
        "• 端末モデル（例：iPhone 16 Pro / iPad Pro / Pixel 9）：",
        "• PassM バージョン（例：1.1.1）：",
        "• 発生手順と表示されたエラーメッセージ：",
        "",
        "---",
        "[セキュリティ確認] マスターパスワード、バックアップパスワード、.passmbak ファイル、未マスクの機密スクリーンショットは添付していません。"
      ].join("\n");
    } else {
      subject = "[PassM Support] Issue Summary";
      body = [
        "Hello PassM Support,",
        "",
        "• OS & Version (e.g., iOS 18.7 / iOS 26 / Android 15):",
        "• Device Model (e.g., iPhone 16 Pro / iPad Pro / Pixel 9):",
        "• PassM App Version (e.g., 1.1.1):",
        "• Steps to Reproduce & Displayed Message:",
        "",
        "---",
        "[Security Check] Confirmed: NO Master Password, Backup Password, .passmbak file, CSV file, or unmasked screenshot is included."
      ].join("\n");
    }
    return "mailto:" + SUPPORT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function applyPageTitleAndLinks(lang) {
    var path = (window.location.pathname || "").toLowerCase();
    var page = "index";
    if (path.indexOf("support") !== -1) page = "support";
    else if (path.indexOf("privacy") !== -1) page = "privacy";

    var titles = {
      index: {
        zh: "PassM — 100% 離線硬體加密密碼庫（免訂閱・一次買斷）",
        en: "PassM — 100% Offline Hardware-Encrypted Password Vault",
        ja: "PassM — 完全オフライン・買い切り型の暗号化パスワード管理・パスワード帳"
      },
      support: {
        zh: "PassM 客戶支援與 FAQ — 安全回報中心",
        en: "PassM Support & FAQ — Help Center",
        ja: "PassM サポート＆よくある質問（FAQ）"
      },
      privacy: {
        zh: "PassM 隱私權政策 — 零資料收集承諾",
        en: "PassM Privacy Policy — Zero Data Collection",
        ja: "PassM プライバシーポリシー — データ収集ゼロ宣言"
      }
    };
    if (titles[page] && titles[page][lang]) {
      document.title = titles[page][lang];
    }

    var appStoreHref = lang === "ja"
      ? "https://apps.apple.com/jp/app/id6835392141"
      : (lang === "zh" ? "https://apps.apple.com/tw/app/id6835392141" : "https://apps.apple.com/app/id6835392141");
    var links = document.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      var raw = links[i].getAttribute("href") || "";
      if (raw.indexOf("apps.apple.com/") !== -1 && raw.indexOf("id6835392141") !== -1) {
        links[i].setAttribute("href", appStoreHref);
      } else if (/^\.\/(index|support|privacy)\.html(\?[^#]*)?(#.*)?$/.test(raw)) {
        var hashIdx = raw.indexOf("#");
        var hash = hashIdx !== -1 ? raw.slice(hashIdx) : "";
        var base = raw.split("?")[0].split("#")[0];
        links[i].setAttribute("href", base + "?lang=" + lang + hash);
      }
    }
  }

  function applyLang(lang) {
    if (SUPPORTED.indexOf(lang) === -1) lang = "en";
    document.documentElement.setAttribute("data-active-lang", lang);
    document.documentElement.setAttribute("lang", lang === "zh" ? "zh-Hant" : lang);
    try {
      localStorage.setItem("passm_site_lang", lang);
    } catch (_) {}

    applyPageTitleAndLinks(lang);

    var btns = document.querySelectorAll(".lang-btn");
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("active", btns[i].getAttribute("data-set-lang") === lang);
    }

    var mailBtns = document.querySelectorAll("[data-mailto-template]");
    var href = buildMailtoHref(lang);
    for (var j = 0; j < mailBtns.length; j++) {
      mailBtns[j].setAttribute("href", href);
    }

    var showcaseVideo = document.getElementById("showcase-video");
    if (showcaseVideo && showcaseVideo.getAttribute("data-current-lang") !== lang) {
      var keepPaused = showcaseVideo.paused && showcaseVideo.hasAttribute("data-current-lang");
      showcaseVideo.setAttribute("data-current-lang", lang);
      showcaseVideo.setAttribute("poster", "./assets/preview-poster-" + lang + ".jpg");
      showcaseVideo.setAttribute("src", "./assets/preview-" + lang + ".mp4");
      showcaseVideo.load();
      if (!keepPaused) {
        var playPromise = showcaseVideo.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(function () {});
        }
      }
    }

    var screenAlts = {
      vault: {
        zh: "PassM 密碼庫總覽與多元機密型別介面",
        en: "PassM Unified Vault Overview & Secret Categories",
        ja: "PassM 保管庫一覧と4種の機密カテゴリ画面"
      },
      card: {
        zh: "PassM 信用卡遮罩與 CVV 15 秒自動隱藏介面",
        en: "PassM Masked Payment Card & 15-Second Auto-Hide CVV",
        ja: "PassM クレジットカードマスク表示と15秒自動非表示画面"
      },
      audit: {
        zh: "PassM 100% 裝置端離線密碼健康度審計介面",
        en: "PassM 100% On-Device Offline Security Audit Score",
        ja: "PassM 完全オフラインのセキュリティ診断スコア画面"
      },
      settings: {
        zh: "PassM 設定、買斷制升級與安全偏好介面",
        en: "PassM Settings, Pro Lifetime Unlock & Auto-Lock Controls",
        ja: "PassM 設定・Pro買い切り解除・自動ロック管理画面"
      }
    };
    var screenImgs = document.querySelectorAll(".showcase-screen-img[data-screen]");
    for (var s = 0; s < screenImgs.length; s++) {
      var key = screenImgs[s].getAttribute("data-screen");
      if (key) {
        screenImgs[s].setAttribute("src", "./assets/screen-" + key + "-" + lang + ".jpg");
        if (screenAlts[key] && screenAlts[key][lang]) {
          screenImgs[s].setAttribute("alt", screenAlts[key][lang]);
        }
      }
    }

    var searchInput = document.getElementById("faq-search");
    if (searchInput) {
      var ph = {
        zh: "搜尋常見問題（例如：恢復購買、100 筆上限、AutoFill、忘記密碼、備份）...",
        en: "Search FAQs (e.g., Restore Purchase, 100-item cap, AutoFill, Master Password, Backup)...",
        ja: "よくある質問を検索（例：購入の復元、100件上限、自動入力、パスワード紛失、バックアップ）..."
      };
      searchInput.setAttribute("placeholder", ph[lang] || ph.en);
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyLang(detectInitialLang());

    var btns = document.querySelectorAll(".lang-btn");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        applyLang(this.getAttribute("data-set-lang"));
      });
    }

    var copyBtns = document.querySelectorAll("[data-copy-email]");
    var toast = document.getElementById("copy-toast");
    for (var c = 0; c < copyBtns.length; c++) {
      copyBtns[c].addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(SUPPORT_EMAIL);
        }
        if (toast) {
          toast.classList.add("show");
          setTimeout(function () {
            toast.classList.remove("show");
          }, 2200);
        }
      });
    }

    var searchInput = document.getElementById("faq-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        var q = this.value.trim().toLowerCase();
        var items = document.querySelectorAll("details.faq-item");
        for (var k = 0; k < items.length; k++) {
          var text = items[k].textContent.toLowerCase();
          items[k].style.display = (!q || text.indexOf(q) !== -1) ? "" : "none";
        }
      });
    }

    if (window.location.hash) {
      var targetFaq = document.querySelector(window.location.hash);
      if (targetFaq && targetFaq.tagName && targetFaq.tagName.toLowerCase() === "details") {
        targetFaq.setAttribute("open", "open");
      }
    }
  });
})();
