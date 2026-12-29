document.addEventListener("DOMContentLoaded", () => {
  // ===== Storage Keys & Default Data =====
  const STORAGE_KEY = "school_site_data_v2";
  const AUTH_PASS_KEY = "school_admin_pass_v1";
  const SESSION_KEY = "school_admin_session_v1";
  const ADMIN_USER = "admin";
  const DEFAULT_PASS = "1234";
  const FIRESTORE_DOC_PATH = ["site", "data"];

  // ===== Firebase Initialization (Firestore + Auth) =====
  function isFirebaseConfigured() {
    const cfg = window.FIREBASE_CONFIG;
    if (!cfg || typeof cfg !== "object") return false;
    const key = String(cfg.apiKey || "").trim();
    const pid = String(cfg.projectId || "").trim();
    return (
      Boolean(key) &&
      Boolean(pid) &&
      !key.startsWith("YOUR_") &&
      !pid.startsWith("YOUR_") &&
      typeof firebase !== "undefined"
    );
  }

  let fbEnabled = false;
  let fbAuth = null;
  let fbDb = null;
  let fbUser = null;
  let fbSyncState = "local"; // "local" | "connecting" | "online" | "error"
  let fbLastError = "";

  if (isFirebaseConfigured()) {
    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(window.FIREBASE_CONFIG);
      }
      fbAuth = firebase.auth();
      fbDb = firebase.firestore();
      fbEnabled = true;
      fbSyncState = "connecting";
    } catch (err) {
      console.error("Firebase init failed:", err);
      fbEnabled = false;
      fbSyncState = "error";
      fbLastError = err && err.message ? err.message : "init error";
    }
  }

  const EVENT_LABELS = {
    holiday: "วันหยุด",
    academic: "วิชาการ",
    exam: "สอบ",
    activity: "กิจกรรม",
    special: "งานพิเศษ",
    meeting: "ประชุม",
  };

  const STAT_ICONS = [
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>`,
  ];

  const DEFAULT_DATA = {
    general: {
      brand: "โรงเรียนนารีนุกูล",
      chip: "ยินดีต้อนรับสู่โรงเรียนนารีนุกูล · อำเภอเมือง จังหวัดอุบลราชธานี",
      title: "โรงเรียนนารีนุกูล",
      desc: "“เรียนดี มีวินัย ใฝ่คุณธรรม นำเทคโนโลยี”",
      calYear: "ปีการศึกษา 2569",
      footerLeft:
        "© 2026 โรงเรียนนารีนุกูล · 102 ถ.แจ้งสนิท ต.ในเมือง อ.เมืองอุบลราชธานี จ.อุบลราชธานี 34000",
      footerRight: "โทร. 0-4524-5800 · email@narinukun.ac.th",
    },
    stats: [
      { value: "2,400+", label: "นักเรียน" },
      { value: "120", label: "ครูและบุคลากร" },
      { value: "6", label: "ระดับชั้น ม.1–ม.6" },
      { value: "80+", label: "ปีแห่งการศึกษา" },
    ],
    identity: [
      {
        title: "เอกลักษณ์",
        text: "“มุ่งสู่ความเป็นเลิศทางวิชาการและเทคโนโลยี”",
      },
      {
        title: "อัตลักษณ์",
        text: "“ยิ้มไหว้ ทักทาย แต่งกายดี”",
      },
      {
        title: "ค่านิยม",
        text: "“กรมท่า – ชมพู คู่คุณธรรม”",
      },
    ],
    banners: [
      {
        tag: "ระบบแจ้งปัญหาการใช้งานการศึกษาทางไกลและ ICT",
        date: "",
        title: "ระบบแจ้งปัญหาการใช้งาน งานการศึกษาทางไกลและ ICT",
        desc: "Projector / TV / ระบบอินเทอร์เน็ต แจ้งซ่อมผ่านระบบออนไลน์ได้ทันที",
        g1: "#0f1c33",
        g2: "#1f3a6e",
        img: "images/ict1.jpg",
        url: "https://docs.google.com/forms/d/e/1FAIpQLSc7oarv33MNeTkChM7E2Qe4cJqOPTQwMstwVgJPcZUiPRel-w/viewform",
        newTab: true,
      },
      {
        tag: "ประกาศผลสอบ MATH TEST 2026",
        date: "",
        title: "ประกาศผลสอบ Narinukun Math Test 2026",
        desc: "ตรวจสอบผลการสอบได้ที่นี่",
        g1: "#1f3a6e",
        g2: "#e8689b",
        img: "images/math1.jpg",
        url: "https://drive.google.com/drive/folders/1f51RmJSN-k6ONPZhxH8SARXjA5Pvn8yA",
        newTab: true,
      },
      {
        tag: "เกียรติบัตร MATH TEST 2026",
        date: "",
        title: "ดาวน์โหลดเกียรติบัตร Narinukun Math Test 2026",
        desc: "สำหรับผู้เข้าสอบทุกระดับชั้น",
        g1: "#1f3a6e",
        g2: "#e8689b",
        img: "images/maht3.jpg",
        url: "https://drive.google.com/drive/folders/1f51RmJSN-k6ONPZhxH8SARXjA5Pvn8yA",
        newTab: true,
      },
      {
        tag: "ดูคะแนน MATH TEST 2026",
        date: "",
        title: "ดูคะแนนรายบุคคล Narinukun Math Test 2026",
        desc: "สำหรับนักเรียนทุกระดับชั้น ตรวจสอบคะแนนได้ที่นี่",
        g1: "#1f3a6e",
        g2: "#e8689b",
        img: "images/maht2.jpg",
        url: "https://script.google.com/macros/s/AKfycbxXEkpOXnk_9u8Lmnq-usnehHb55pIZTYIrh9uZt6rpiC1iwFRVB0vr0D2KlBX_dlIl/exec",
        newTab: true,
      },
    ],
    staff: [
      {
        name: "ผู้อำนวยการโรงเรียน",
        position: "ผู้อำนวยการโรงเรียนนารีนุกูล",
        role: "director",
        img: "images/mm1.jpg",
      },
      {
        name: "นางระฑิยา อังคุระษี",
        position:
          "รองผู้อำนวยการกลุ่มบริหารวิชาการและรักษาราชการรองผู้อำนวยการกลุ่มบริหารทั่วไป",
        role: "deputy",
        img: "images/mm3.jpg",
      },
      {
        name: "นางสาวพชิรา บุญปัญญา",
        position:
          "รองผู้อำนวยการกลุ่มบริหารบุคคลและงบประมาณ และ รักษาราชการรองผู้อำนวยการกลุ่มบริหารกิจการนักเรียน",
        role: "deputy",
        img: "images/mm2.png",
      },
    ],
    news: [
      {
        day: "22",
        month: "ธ.ค. 69",
        tag: "ใหม่",
        text: "ประกาศผู้ผ่านการสอบคัดเลือกบุคคลทั่วไปเพื่อคัดเลือกเป็นลูกจ้างชั่วคราวรายเดือน ตำแหน่ง ครูอัตราจ้าง และพนักงานสถานที่",
        url: "http://narinukun.ac.th/news-detail_2355_218719",
      },
      {
        day: "18",
        month: "ธ.ค. 69",
        tag: "",
        text: "ประกาศรายชื่อผู้มีสิทธิเข้ารับการสอบคัดเลือกบุคคลทั่วไปเพื่อคัดเลือกเป็นลูกจ้างชั่วคราวรายเดือน ตำแหน่ง ครูอัตราจ้าง และพนักงานสถานที่",
        url: "http://narinukun.ac.th/news-detail_2355_218538",
      },
      {
        day: "08",
        month: "ธ.ค. 69",
        tag: "",
        text: "ประกาศรับสมัครบุคคลทั่วไปเพื่อคัดเลือกเป็นลูกจ้างชั่วคราวรายเดือน ตำแหน่ง ครูอัตราจ้าง และพนักงานสถานที่",
        url: "http://narinukun.ac.th/news-detail_2355_218057",
      },
      {
        day: "19",
        month: "พ.ย. 69",
        tag: "",
        text: "ประกาศผู้ผ่านการสอบคัดเลือกบุคคลทั่วไปเพื่อคัดเลือกเป็นลูกจ้างชั่วคราวรายเดือน ตำแหน่ง ครูอัตราจ้าง",
        url: "http://narinukun.ac.th/news-detail_2355_216803",
      },
      {
        day: "18",
        month: "พ.ย. 69",
        tag: "",
        text: "กำหนดการประชุมผู้ปกครองชั้นเรียน (Classroom Meeting) ภาคเรียนที่ 2 ปีการศึกษา 2569",
        url: "http://narinukun.ac.th/news-detail_2355_216713",
      },
      {
        day: "17",
        month: "พ.ย. 69",
        tag: "",
        text: "ประกาศรายชื่อผู้มีสิทธิเข้ารับการสอบคัดเลือกบุคคลทั่วไปเพื่อคัดเลือกเป็นลูกจ้างชั่วคราวรายเดือน ตำแหน่งครูอัตราจ้าง",
        url: "http://narinukun.ac.th/news-detail_2355_216533",
      },
      {
        day: "12",
        month: "พ.ย. 69",
        tag: "",
        text: "ประกาศโรงเรียนนารีนุกูล เรื่อง ขายทอดตลาดพัสดุที่ชำรุดหรือเสื่อมคุณภาพ ประจำปีงบประมาณ 2569",
        url: "http://narinukun.ac.th/news-detail_2355_216315",
      },
      {
        day: "09",
        month: "พ.ย. 69",
        tag: "",
        text: "ประกาศรับสมัครบุคคลทั่วไปเพื่อคัดเลือกเป็นลูกจ้างชั่วคราวรายเดือน ตำแหน่ง ครูอัตราจ้าง และพนักงานสถานที่",
        url: "http://narinukun.ac.th/news-detail_2355_216022",
      },
    ],
    events: [
      {
        date: "2026-11-02",
        title: "ปิดภาคเรียนที่ 1/2569",
        type: "academic",
        time: "ตลอดวัน",
        desc: "สิ้นสุดการเรียนการสอนภาคเรียนที่ 1 ประจำปีการศึกษา 2569",
      },
      {
        date: "2026-11-09",
        title: "เปิดภาคเรียนที่ 2/2569",
        type: "academic",
        time: "08:00 - 16:00",
        desc: "เปิดภาคเรียนที่ 2 ปีการศึกษา 2569 รูปแบบปกติ (On-site)",
      },
      {
        date: "2026-11-24",
        title: "กิจกรรมวันลอยกระทง",
        type: "activity",
        time: "08:30 - 15:30",
        desc: "กิจกรรมสืบสานประเพณีวันลอยกระทง ณ ลานอเนกประสงค์",
      },
      {
        date: "2026-11-25",
        title: "ประชุมผู้ปกครองนักเรียน",
        type: "meeting",
        time: "09:00 - 12:00",
        desc: "ประชุมผู้ปกครองนักเรียนทุกระดับชั้น ม.1 - ม.6",
      },
      {
        date: "2026-12-05",
        title: "วันคล้ายวันพระบรมราชสมภพ ร.9",
        type: "holiday",
        time: "ตลอดวัน",
        desc: "วันพ่อแห่งชาติและวันหยุดราชการ",
      },
      {
        date: "2026-12-10",
        title: "วันรัฐธรรมนูญ",
        type: "holiday",
        time: "ตลอดวัน",
        desc: "วันหยุดราชการ",
      },
      {
        date: "2026-12-25",
        title: "กิจกรรมวันคริสต์มาส",
        type: "activity",
        time: "09:00 - 15:00",
        desc: "กิจกรรมกลุ่มสาระภาษาต่างประเทศ",
      },
      {
        date: "2027-01-16",
        title: "วันครูแห่งชาติ",
        type: "special",
        time: "08:00 - 12:00",
        desc: "พิธีคารวะครูและกิจกรรมวันครู",
      },
    ],
    gallery: [
      {
        date: "21 ต.ค. 69",
        count: "50 รูป",
        title: "กิจกรรม Symposium แลกเปลี่ยนเรียนรู้ (PLC) กับผู้เชี่ยวชาญภายนอก",
        img: "images/gallery/1.jpg",
        url: "http://narinukun.ac.th/gallery-detail_52280",
      },
      {
        date: "22 ต.ค. 69",
        count: "45 รูป",
        title: "พิธีวางพวงมาลาถวายราชสักการะ ร.5",
        img: "images/gallery/2.jpg",
        url: "http://narinukun.ac.th/gallery-detail_52279",
      },
      {
        date: "28 ส.ค. 69",
        count: "25 รูป",
        title: "อบรมความปลอดภัยในการใช้รถใช้ถนน ม.5",
        img: "images/gallery/3.jpg",
        url: "http://narinukun.ac.th/gallery-detail_52273",
      },
      {
        date: "27 ก.ค. 69",
        count: "55 รูป",
        title: "พิธีลงนามถวายพระพร วันเฉลิมพระชนมพรรษา",
        img: "images/gallery/4.jpg",
        url: "http://narinukun.ac.th/gallery-detail_52263",
      },
      {
        date: "2569",
        count: "19 รูป",
        title: "กิจกรรมวันสุนทรภู่และวันภาษาไทยแห่งชาติ",
        img: "images/gallery/5.jpg",
        url: "http://narinukun.ac.th/gallery-detail_52258",
      },
      {
        date: "2 มิ.ย. 69",
        count: "41 รูป",
        title: "พิธีถวายพระพร สมเด็จพระนางเจ้าสุทิดาฯ",
        img: "images/gallery/6.jpg",
        url: "http://narinukun.ac.th/gallery-detail_52250",
      },
      {
        date: "8 พ.ค. 69",
        count: "25 รูป",
        title: "ปฐมนิเทศนักเรียน ม.4 ปีการศึกษา 2569",
        img: "images/gallery/7.jpg",
        url: "http://narinukun.ac.th/gallery-detail_52246",
      },
      {
        date: "7 พ.ค. 69",
        count: "25 รูป",
        title: "ปฐมนิเทศนักเรียน ม.1 ปีการศึกษา 2569",
        img: "images/gallery/8.jpg",
        url: "http://narinukun.ac.th/gallery-detail_52245",
      },
    ],
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function normalizeSiteData(parsed) {
    if (!parsed || typeof parsed !== "object") return clone(DEFAULT_DATA);
    return {
      general: { ...DEFAULT_DATA.general, ...(parsed.general || {}) },
      stats: Array.isArray(parsed.stats)
        ? parsed.stats
        : clone(DEFAULT_DATA.stats),
      identity:
        Array.isArray(parsed.identity) && parsed.identity.length > 0
          ? parsed.identity
          : clone(DEFAULT_DATA.identity),
      banners: Array.isArray(parsed.banners)
        ? parsed.banners
        : clone(DEFAULT_DATA.banners),
      staff: Array.isArray(parsed.staff)
        ? parsed.staff
        : clone(DEFAULT_DATA.staff),
      news: Array.isArray(parsed.news)
        ? parsed.news
        : clone(DEFAULT_DATA.news),
      events: Array.isArray(parsed.events)
        ? parsed.events
        : clone(DEFAULT_DATA.events),
      gallery: Array.isArray(parsed.gallery)
        ? parsed.gallery
        : clone(DEFAULT_DATA.gallery),
    };
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(DEFAULT_DATA);
      return normalizeSiteData(JSON.parse(raw));
    } catch {
      return clone(DEFAULT_DATA);
    }
  }

  let siteData = loadData();
  let currentStaffFilter = "all";

  function getByteLength(str) {
    try {
      return new TextEncoder().encode(str).length;
    } catch {
      return str.length;
    }
  }

  function updateStorageStatusUI() {
    const statusEl = document.getElementById("admin-storage-status");
    const noteEl = document.getElementById("account-storage-note");
    const sizeKB = Math.round(getByteLength(JSON.stringify(siteData)) / 1024);
    const sizeNote = sizeKB > 0 ? ` · ขนาดข้อมูล ${sizeKB}/1024 KB` : "";
    if (statusEl) {
      statusEl.classList.toggle("admin-size-warn", fbEnabled && sizeKB >= 700);
      if (!fbEnabled) {
        statusEl.textContent =
          "โหมดบันทึกเฉพาะเครื่อง (LocalStorage) — ใส่ค่าใน firebase-config.js เพื่อให้ทุกคนเห็นตรงกัน";
      } else if (fbSyncState === "online") {
        statusEl.textContent =
          `เชื่อมต่อ Firebase แล้ว · บันทึกออนไลน์${sizeNote}`;
      } else if (fbSyncState === "connecting") {
        statusEl.textContent = "กำลังเชื่อมต่อ Firebase Firestore...";
      } else {
        statusEl.textContent = `เชื่อมต่อ Firebase มีปัญหา: ${
          fbLastError || "ตรวจสอบการตั้งค่าและ Firestore Rules"
        }`;
      }
    }
    if (noteEl) {
      noteEl.textContent = fbEnabled
        ? `เชื่อมต่อ Firebase Firestore แล้ว (ขนาดข้อมูลปัจจุบันประมาณ ${sizeKB} KB จากลิมิต 1,024 KB) ข้อมูลที่แก้ไขจะอัปเดตให้ทุกคนเห็นตรงกันทันที แนะนำใช้ลิงก์รูปภาพแทนการอัปโหลดรูปใหญ่ เพื่อไม่ให้เกินโควต้าเอกสารเดียว`
        : "ตอนนี้ยังไม่ได้ตั้งค่า Firebase ข้อมูลที่แก้ไขจะถูกเก็บไว้ในเบราว์เซอร์เครื่องนี้เท่านั้น ดูวิธีตั้งค่าได้ในไฟล์ FIREBASE-SETUP.md";
    }
  }

  function saveLocalCache() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(siteData));
    } catch {
      // ignore quota error when caching locally
    }
  }

  function saveData() {
    saveLocalCache();
    if (fbEnabled && fbDb) {
      if (!fbUser) {
        showToast("กรุณาเข้าสู่ระบบผู้ดูแลก่อนบันทึกขึ้นออนไลน์", "err");
        return;
      }
      const payload = JSON.parse(JSON.stringify(siteData));
      payload.updatedAt = new Date().toISOString();
      payload.updatedBy = fbUser.email || ADMIN_USER;
      const payloadBytes = getByteLength(JSON.stringify(payload));
      const payloadKB = Math.round(payloadBytes / 1024);
      if (payloadBytes > 980 * 1024) {
        showToast(
          `ข้อมูลใหญ่เกินกำหนด (${payloadKB} KB / 1,024 KB) กรุณาลดขนาดรูปหรือใช้ลิงก์รูปภาพแทน`,
          "err"
        );
        updateStorageStatusUI();
        return;
      }
      if (payloadBytes > 700 * 1024) {
        showToast(
          `แจ้งเตือน: ขนาดข้อมูลใกล้เต็มลิมิต Firestore (${payloadKB}/1,024 KB)`,
          "ok"
        );
      }

      fbDb
        .collection(FIRESTORE_DOC_PATH[0])
        .doc(FIRESTORE_DOC_PATH[1])
        .set(payload)
        .then(() => {
          fbSyncState = "online";
          fbLastError = "";
          updateStorageStatusUI();
        })
        .catch((err) => {
          console.error("Firestore save error:", err);
          fbSyncState = "error";
          fbLastError = err && err.code ? err.code : "save failed";
          updateStorageStatusUI();
          if (err && /size|exceeds/i.test(String(err.message || ""))) {
            showToast(
              "ขนาดข้อมูลเกินกำหนด (แนะนำใช้ลิงก์รูปภาพแทนการอัปโหลดรูปใหญ่)",
              "err"
            );
          } else {
            showToast("บันทึกขึ้น Firebase ไม่สำเร็จ ตรวจสอบสิทธิ์ผู้ใช้", "err");
          }
        });
    }
  }

  function getStoredPassword() {
    return localStorage.getItem(AUTH_PASS_KEY) || DEFAULT_PASS;
  }

  function getAdminDisplayName() {
    if (fbEnabled && fbUser) {
      return fbUser.email || ADMIN_USER;
    }
    return ADMIN_USER;
  }

  function isLoggedIn() {
    if (fbEnabled) return Boolean(fbUser);
    return sessionStorage.getItem(SESSION_KEY) === "1";
  }

  // ===== Toast Notification =====
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(text, kind = "ok") {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.className = `toast ${kind}`;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  // ===== 1. Banner Carousel (แบนเนอร์ข่าวสาร) =====
  const banner = document.getElementById("banner");
  let bannerCurrent = 0;
  let bannerTimer = null;

  function stopBannerAuto() {
    if (bannerTimer) {
      clearInterval(bannerTimer);
      bannerTimer = null;
    }
  }

  function startBannerAuto() {
    stopBannerAuto();
    const total = Array.isArray(siteData.banners) ? siteData.banners.length : 0;
    if (total <= 1) return;
    bannerTimer = setInterval(() => goToBanner(bannerCurrent + 1), 5000);
  }

  function goToBanner(idx) {
    if (!banner) return;
    const slides = banner.querySelectorAll(".slide");
    const dots = banner.querySelectorAll(".dot");
    const total = slides.length;
    if (total === 0) return;
    bannerCurrent = (idx + total) % total;
    slides.forEach((s) => s.style.setProperty("--i", bannerCurrent));
    dots.forEach((d, i) => d.classList.toggle("on", i === bannerCurrent));
  }

  function renderBanner() {
    if (!banner) return;
    const track = banner.querySelector(".bn-track");
    const dotsWrap = banner.querySelector(".dots");
    const prevBtn = banner.querySelector(".bn-btn.prev");
    const nextBtn = banner.querySelector(".bn-btn.next");
    if (!track || !dotsWrap) return;

    const list = Array.isArray(siteData.banners) ? siteData.banners : [];
    if (list.length === 0) {
      stopBannerAuto();
      bannerCurrent = 0;
      track.innerHTML =
        '<div class="banner-empty">ยังไม่มีป้ายประชาสัมพันธ์ — เข้าสู่ระบบผู้ดูแลเพื่อเพิ่มป้ายใหม่</div>';
      dotsWrap.innerHTML = "";
      if (prevBtn) prevBtn.hidden = true;
      if (nextBtn) nextBtn.hidden = true;
      return;
    }

    if (bannerCurrent >= list.length) bannerCurrent = 0;

    const sanitizeUrl = (u) => {
      const s = String(u || "").trim();
      if (!s) return "";
      if (/^javascript:/i.test(s) || /^data:/i.test(s)) return "";
      return s;
    };

    const navigateBanner = (url, newTab) => {
      const target = sanitizeUrl(url);
      if (!target) return;
      if (target.startsWith("#")) {
        const el = document.querySelector(target);
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
          return;
        }
      }
      if (newTab) {
        window.open(target, "_blank", "noopener,noreferrer");
      } else {
        window.location.href = target;
      }
    };

    track.innerHTML = list
      .map((b, i) => {
        const g1 = escapeHtml(b.g1 || "#1f3a6e");
        const g2 = escapeHtml(b.g2 || "#e8689b");
        const imgTag = b.img
          ? `<img class="slide-blur" src="${escapeHtml(
              b.img
            )}" alt="" aria-hidden="true" onerror="this.remove()" /><img src="${escapeHtml(
              b.img
            )}" alt="" onerror="this.remove()" />`
          : "";
        const tagChip = b.tag
          ? `<span class="chip2">${escapeHtml(b.tag)}</span>`
          : "";
        const dateChip = b.date
          ? `<span class="chip2 d">${escapeHtml(b.date)}</span>`
          : "";
        const descTag = b.desc ? `<p>${escapeHtml(b.desc)}</p>` : "";
        const link = sanitizeUrl(b.url);
        const linkAttrs = link
          ? ` role="link" tabindex="0" data-url="${escapeHtml(link)}" data-newtab="${
              b.newTab ? "1" : "0"
            }"`
          : "";
        const ctaTag = link
          ? `<span class="slide-cta">ดูรายละเอียด <span aria-hidden="true">→</span></span>`
          : "";
        return `
          <div class="slide${link ? " is-link" : ""}" style="--g1: ${g1}; --g2: ${g2}; --i: ${bannerCurrent}" data-idx="${i}"${linkAttrs}>
            ${imgTag}
            <div class="cap">
              <div>${tagChip}${dateChip}</div>
              <h3>${escapeHtml(b.title || "")}</h3>
              ${descTag}
              ${ctaTag}
            </div>
          </div>`;
      })
      .join("");

    track.querySelectorAll(".slide.is-link").forEach((slide) => {
      slide.addEventListener("click", () => {
        if (banner.dataset.swiped === "1") {
          banner.dataset.swiped = "0";
          return;
        }
        navigateBanner(slide.dataset.url, slide.dataset.newtab === "1");
      });
      slide.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          navigateBanner(slide.dataset.url, slide.dataset.newtab === "1");
        }
      });
    });

    const showNav = list.length > 1;
    if (prevBtn) prevBtn.hidden = !showNav;
    if (nextBtn) nextBtn.hidden = !showNav;

    dotsWrap.innerHTML = showNav
      ? list
          .map(
            (_, i) =>
              `<button type="button" class="dot${
                i === bannerCurrent ? " on" : ""
              }" data-dot="${i}" aria-label="สไลด์ที่ ${i + 1}"></button>`
          )
          .join("")
      : "";

    dotsWrap.querySelectorAll(".dot").forEach((d) => {
      d.addEventListener("click", () => {
        goToBanner(Number(d.dataset.dot));
        startBannerAuto();
      });
    });

    startBannerAuto();
  }

  if (banner) {
    const track = banner.querySelector(".bn-track");
    const prevBtn = banner.querySelector(".bn-btn.prev");
    const nextBtn = banner.querySelector(".bn-btn.next");

    if (prevBtn)
      prevBtn.addEventListener("click", () => {
        goToBanner(bannerCurrent - 1);
        startBannerAuto();
      });
    if (nextBtn)
      nextBtn.addEventListener("click", () => {
        goToBanner(bannerCurrent + 1);
        startBannerAuto();
      });

    let startX = 0;
    let currentX = 0;
    let isDragging = false;

    if (track) {
      track.addEventListener(
        "touchstart",
        (e) => {
          if (banner.querySelectorAll(".slide").length <= 1) return;
          stopBannerAuto();
          startX = e.touches[0].clientX;
          currentX = startX;
          isDragging = true;
        },
        { passive: true }
      );
      track.addEventListener(
        "touchmove",
        (e) => {
          if (!isDragging) return;
          currentX = e.touches[0].clientX;
          const dx = currentX - startX;
          banner
            .querySelectorAll(".slide")
            .forEach((s) => s.style.setProperty("--dx", `${dx}px`));
        },
        { passive: true }
      );
      track.addEventListener("touchend", () => {
        if (!isDragging) return;
        isDragging = false;
        const dx = currentX - startX;
        banner
          .querySelectorAll(".slide")
          .forEach((s) => s.style.removeProperty("--dx"));
        if (Math.abs(dx) > 12) {
          banner.dataset.swiped = "1";
          setTimeout(() => {
            banner.dataset.swiped = "0";
          }, 80);
        }
        if (dx < -50) goToBanner(bannerCurrent + 1);
        else if (dx > 50) goToBanner(bannerCurrent - 1);
        startBannerAuto();
      });
    }

    banner.addEventListener("mouseenter", stopBannerAuto);
    banner.addEventListener("mouseleave", startBannerAuto);
  }

  // ===== Render Dynamic Site Content =====
  function renderGeneral() {
    const g = siteData.general;
    const brandText = document.getElementById("site-brand-text");
    const heroChip = document.getElementById("hero-chip");
    const heroTitle = document.getElementById("hero-title");
    const heroDesc = document.getElementById("hero-desc");
    const calYearLabel = document.getElementById("cal-year-label");
    const footerLeft = document.getElementById("footer-left");
    const footerRight = document.getElementById("footer-right");
    const stSub = document.querySelector("#staff .sthead p");

    if (brandText) brandText.textContent = g.brand;
    if (stSub) stSub.textContent = g.brand;
    document.title = `${g.brand} – หน้าหลัก`;
    if (heroChip) heroChip.textContent = g.chip;
    if (heroTitle) {
      heroTitle.innerHTML = escapeHtml(g.title).replace(/\n/g, "<br />");
    }
    if (heroDesc) heroDesc.textContent = g.desc;
    if (calYearLabel) calYearLabel.textContent = g.calYear;
    if (footerLeft) footerLeft.textContent = g.footerLeft;
    if (footerRight) footerRight.textContent = g.footerRight;

    const statsGrid = document.getElementById("stats-grid");
    if (statsGrid) {
      statsGrid.innerHTML = siteData.stats
        .map(
          (s, i) =>
            `<div class="stat"><span class="stat-ico" aria-hidden="true">${
              STAT_ICONS[i % STAT_ICONS.length]
            }</span><b>${escapeHtml(s.value)}</b><span>${escapeHtml(
              s.label
            )}</span></div>`
        )
        .join("");
    }

    const identityGrid = document.getElementById("services");
    if (identityGrid && Array.isArray(siteData.identity)) {
      const cards = identityGrid.querySelectorAll(".id-card");
      siteData.identity.forEach((item, i) => {
        const card = cards[i];
        if (!card || !item) return;
        const h3 = card.querySelector("h3");
        const p = card.querySelector("p");
        if (h3 && item.title) h3.textContent = item.title;
        if (p) p.textContent = item.text || "";
      });
    }
  }

  let newsExpanded = false;
  const NEWS_INITIAL_LIMIT = 5;
  const newsSearchInput = document.getElementById("news-search");
  const newsCountEl = document.getElementById("news-count");
  const newsMoreWrap = document.getElementById("news-more-wrap");
  const newsMoreBtn = document.getElementById("news-more-btn");

  function renderNews() {
    const newsBox = document.querySelector("#news .news");
    if (!newsBox) return;
    const q = newsSearchInput ? newsSearchInput.value.trim().toLowerCase() : "";
    const filtered = siteData.news.filter((n) => {
      if (!q) return true;
      return (
        String(n.text || "").toLowerCase().includes(q) ||
        String(n.tag || "").toLowerCase().includes(q) ||
        String(n.month || "").toLowerCase().includes(q) ||
        String(n.day || "").toLowerCase().includes(q)
      );
    });

    if (newsCountEl) {
      newsCountEl.textContent = q
        ? `พบ ${filtered.length} จาก ${siteData.news.length} ข่าว`
        : `${siteData.news.length} ข่าว`;
    }

    if (filtered.length === 0) {
      newsBox.innerHTML = q
        ? '<p class="cal-empty">ไม่พบข่าวที่ตรงกับคำค้นหา</p>'
        : '<p class="cal-empty">ยังไม่มีข่าวประชาสัมพันธ์</p>';
      if (newsMoreWrap) newsMoreWrap.hidden = true;
      return;
    }

    const showAll = newsExpanded || Boolean(q);
    const visible = showAll ? filtered : filtered.slice(0, NEWS_INITIAL_LIMIT);

    newsBox.innerHTML = visible
      .map(
        (n) => `
        <a class="item" href="${escapeHtml(n.url || "#")}"${
          n.url && /^https?:\/\//.test(n.url)
            ? ' target="_blank" rel="noopener"'
            : ""
        }>
          <div class="date"><b>${escapeHtml(n.day)}</b><span>${escapeHtml(
          n.month
        )}</span></div>
          <p>${
            n.tag ? `<span class="tag">${escapeHtml(n.tag)}</span>` : ""
          }${escapeHtml(n.text)}</p>
        </a>`
      )
      .join("");

    if (newsMoreWrap && newsMoreBtn) {
      const hasMore = !q && filtered.length > NEWS_INITIAL_LIMIT;
      newsMoreWrap.hidden = !hasMore;
      if (hasMore) {
        newsMoreBtn.textContent = newsExpanded
          ? "ย่อรายการข่าว"
          : `ดูข่าวเพิ่มเติม (อีก ${filtered.length - NEWS_INITIAL_LIMIT} ข่าว)`;
      }
    }
  }

  if (newsSearchInput) {
    newsSearchInput.addEventListener("input", () => renderNews());
  }
  if (newsMoreBtn) {
    newsMoreBtn.addEventListener("click", () => {
      newsExpanded = !newsExpanded;
      renderNews();
    });
  }

  function renderGallery() {
    const grid = document.getElementById("gallery-grid");
    if (!grid) return;
    const list = Array.isArray(siteData.gallery) ? siteData.gallery : [];
    if (list.length === 0) {
      grid.innerHTML =
        '<p class="cal-empty" style="grid-column: 1 / -1">ยังไม่มีภาพกิจกรรม — เข้าสู่ระบบผู้ดูแลเพื่อเพิ่มภาพกิจกรรม</p>';
      return;
    }
    grid.innerHTML = list
      .map((g) => {
        const href = g.url ? escapeHtml(g.url) : "#gallery";
        const isExt = g.url && /^https?:\/\//.test(g.url);
        const imgTag = g.img
          ? `<img src="${escapeHtml(g.img)}" alt="${escapeHtml(
              g.title || ""
            )}" loading="lazy" onerror="this.remove()" />`
          : "";
        return `
        <a class="gcard" href="${href}"${
          isExt ? ' target="_blank" rel="noopener"' : ""
        }>
          ${imgTag}
          <div class="gmeta">
            ${g.date ? `<span class="gchip">${escapeHtml(g.date)}</span>` : ""}
            ${g.count ? `<span class="gcnt">${escapeHtml(g.count)}</span>` : ""}
          </div>
          <b>${escapeHtml(g.title || "")}</b>
        </a>`;
      })
      .join("");
  }

  function applyStaffFilter(filter) {
    currentStaffFilter = filter;
    const staffSec = document.getElementById("staff");
    if (!staffSec) return;
    const pills = staffSec.querySelectorAll(".pill");
    const cards = staffSec.querySelectorAll(".pcard");
    const countEl = document.getElementById("count");

    pills.forEach((p) => p.classList.toggle("on", p.dataset.filter === filter));
    let visibleCount = 0;
    cards.forEach((card) => {
      const match = filter === "all" || card.dataset.role === filter;
      card.hidden = !match;
      if (match) visibleCount++;
    });
    if (countEl) countEl.textContent = `แสดง ${visibleCount} รายการ`;
  }

  function renderStaff() {
    const stTop = document.querySelector("#staff .sttop");
    const stRow = document.querySelector("#staff .strow");
    if (!stTop || !stRow) return;

    const directors = siteData.staff.filter((s) => s.role === "director");
    const deputies = siteData.staff.filter((s) => s.role !== "director");

    const buildCard = (s, isTop) => {
      const tint = isTop
        ? "rgba(110, 150, 230, 0.42)"
        : "rgba(240, 125, 140, 0.32)";
      const imgTag = s.img
        ? `<img src="${escapeHtml(s.img)}" alt="${escapeHtml(
            s.name
          )}" onerror="this.remove()" />`
        : "";
      return `
        <article class="pcard${isTop ? " top" : ""}" data-role="${escapeHtml(
        s.role
      )}" style="--tint: ${tint}">
          <div class="photo">
            <svg class="sil" viewBox="0 0 100 125"><use href="#sil" /></svg>${imgTag}
          </div>
          <div class="info">
            <b>${escapeHtml(s.name)}</b><span>${escapeHtml(s.position)}</span>
          </div>
        </article>`;
    };

    stTop.innerHTML = directors.map((s) => buildCard(s, true)).join("");
    stRow.innerHTML = deputies.map((s) => buildCard(s, false)).join("");
    applyStaffFilter(currentStaffFilter);
  }

  // ===== 2. Staff Filter (ตัวกรองคณะผู้บริหาร) =====
  const staffSec = document.getElementById("staff");
  if (staffSec) {
    staffSec.querySelectorAll(".pill").forEach((pill) => {
      pill.addEventListener("click", () => applyStaffFilter(pill.dataset.filter));
    });
  }

  // ===== 3. Academic Calendar (ปฏิทินวิชาการ) =====
  const calGrid = document.getElementById("cal-grid");
  const calMonth = document.getElementById("cal-month");
  const calPrev = document.getElementById("cal-prev");
  const calNext = document.getElementById("cal-next");
  const calToday = document.getElementById("cal-today");
  const calSearch = document.getElementById("cal-q");
  const calCount = document.getElementById("cal-count");
  const calModal = document.getElementById("cal-modal");
  const calMt = document.getElementById("cal-mt");
  const calMb = document.getElementById("cal-mb");
  const calClose = document.getElementById("cal-close");
  const calAddBtn = document.getElementById("cal-add-btn");

  const thaiMonths = [
    "มกราคม",
    "กุมภาพันธ์",
    "มีนาคม",
    "เมษายน",
    "พฤษภาคม",
    "มิถุนายน",
    "กรกฎาคม",
    "สิงหาคม",
    "กันยายน",
    "ตุลาคม",
    "พฤศจิกายน",
    "ธันวาคม",
  ];

  // ใช้วันที่ปัจจุบันจากระบบจริง (อัปเดตอัตโนมัติตามปฏิทินไทย)
  const calNowEl = document.getElementById("cal-now");
  let todayDate = new Date();
  let viewYear = todayDate.getFullYear();
  let viewMonth = todayDate.getMonth(); // 0-indexed (0 = ม.ค., 11 = ธ.ค.)

  function formatDateKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  let todayStr = formatDateKey(todayDate);

  function updateCurrentDateLabel() {
    todayDate = new Date();
    todayStr = formatDateKey(todayDate);
    if (calNowEl) {
      calNowEl.textContent = `วันปัจจุบัน: ${todayDate.getDate()} ${
        thaiMonths[todayDate.getMonth()]
      } ${todayDate.getFullYear() + 543}`;
    }
  }

  // ซิงก์วันที่อัตโนมัติเมื่อขึ้นวันใหม่ (เช็กทุก 60 วินาที และตอนกลับมาเปิดแท็บ)
  setInterval(() => {
    const latest = formatDateKey(new Date());
    if (latest !== todayStr) {
      const wasViewingCurrentMonth =
        viewYear === todayDate.getFullYear() &&
        viewMonth === todayDate.getMonth();
      updateCurrentDateLabel();
      if (wasViewingCurrentMonth) {
        viewYear = todayDate.getFullYear();
        viewMonth = todayDate.getMonth();
      }
      renderCalendar();
    }
  }, 60000);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      const latest = formatDateKey(new Date());
      if (latest !== todayStr) {
        updateCurrentDateLabel();
        renderCalendar();
      }
    }
  });

  // ตรวจสอบวันหยุดตามปฏิทินไทยอัตโนมัติ (วันคงที่ทุกปี + วันสำคัญทางจันทรคติปี 2569–2570)
  const thaiPublicHolidays = {
    "01-01": "วันขึ้นปีใหม่",
    "04-06": "วันจักรี",
    "04-13": "วันสงกรานต์",
    "04-14": "วันสงกรานต์",
    "04-15": "วันสงกรานต์",
    "05-01": "วันแรงงานแห่งชาติ",
    "05-04": "วันฉัตรมงคล",
    "06-03": "วันเฉลิมพระชนมพรรษา พระบรมราชินี",
    "07-28": "วันเฉลิมพระชนมพรรษา ร.10",
    "08-12": "วันแม่แห่งชาติ",
    "10-13": "วันนวมินทรมหาราช",
    "10-23": "วันปิยมหาราช",
    "12-05": "วันพ่อแห่งชาติ",
    "12-10": "วันรัฐธรรมนูญ",
    "12-31": "วันสิ้นปี",
  };
  const thaiLunarHolidays = {
    // พ.ศ. 2569 (2026)
    "2026-03-03": "วันมาฆบูชา",
    "2026-05-31": "วันวิสาขบูชา",
    "2026-06-01": "วันหยุดชดเชยวันวิสาขบูชา",
    "2026-07-29": "วันอาสาฬหบูชา",
    "2026-07-30": "วันเข้าพรรษา",
    // พ.ศ. 2570 (2027)
    "2027-02-21": "วันมาฆบูชา",
    "2027-02-22": "วันหยุดชดเชยวันมาฆบูชา",
    "2027-05-20": "วันวิสาขบูชา",
    "2027-07-18": "วันอาสาฬหบูชา",
    "2027-07-19": "วันเข้าพรรษา / ชดเชย",
  };
  function getAutoThaiHoliday(dateStr) {
    return thaiLunarHolidays[dateStr] || thaiPublicHolidays[dateStr.slice(5)] || "";
  }

  function renderCalendar() {
    if (!calGrid) return;
    updateCurrentDateLabel();
    const yearBE = viewYear + 543;
    if (calMonth) calMonth.textContent = `${thaiMonths[viewMonth]} ${yearBE}`;

    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    calGrid.innerHTML = "";

    for (let i = 0; i < firstDay; i++) {
      const blank = document.createElement("div");
      blank.className = "day blank";
      calGrid.appendChild(blank);
    }

    let monthEventCount = 0;
    const q = calSearch ? calSearch.value.trim().toLowerCase() : "";

    for (let day = 1; day <= totalDays; day++) {
      const dayOfWeek = (firstDay + day - 1) % 7;
      const mm = String(viewMonth + 1).padStart(2, "0");
      const dd = String(day).padStart(2, "0");
      const dateStr = `${viewYear}-${mm}-${dd}`;
      const mmdd = `${mm}-${dd}`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `day d${dayOfWeek}`;
      btn.dataset.d = dateStr;

      if (dateStr === todayStr) btn.classList.add("today");

      const dayEvs = siteData.events
        .map((ev, idx) => ({ ev, idx }))
        .filter((x) => x.ev.date === dateStr);

      const autoHolidayTitle = getAutoThaiHoliday(dateStr);
      const hasHolidayEvent = dayEvs.some((x) => x.ev.type === "holiday");
      if (autoHolidayTitle || hasHolidayEvent) {
        btn.classList.add("hol");
      }

      if (dayEvs.length > 0) monthEventCount += dayEvs.length;

      const matchCustom =
        q &&
        dayEvs.some(
          (x) =>
            x.ev.title.toLowerCase().includes(q) ||
            (x.ev.desc || "").toLowerCase().includes(q)
        );
      const matchAutoHol =
        q &&
        autoHolidayTitle &&
        !hasHolidayEvent &&
        autoHolidayTitle.toLowerCase().includes(q);
      if (matchCustom || matchAutoHol) {
        btn.classList.add("hit");
      }

      const numSpan = document.createElement("span");
      numSpan.className = "num";
      numSpan.innerHTML = `${day}${
        dateStr === todayStr ? '<i class="nowb">วันนี้</i>' : ""
      }`;
      btn.appendChild(numSpan);

      const evsSpan = document.createElement("span");
      evsSpan.className = "evs";
      const dtsSpan = document.createElement("span");
      dtsSpan.className = "dts";

      if (autoHolidayTitle && !hasHolidayEvent) {
        const holItem = document.createElement("span");
        holItem.className = "ev holiday";
        holItem.textContent = autoHolidayTitle;
        evsSpan.appendChild(holItem);

        const dot = document.createElement("i");
        dot.className = "holiday";
        dtsSpan.appendChild(dot);
        monthEventCount++;
      }

      dayEvs.forEach(({ ev }) => {
        const evItem = document.createElement("span");
        evItem.className = `ev ${ev.type}`;
        evItem.textContent = ev.title;
        evsSpan.appendChild(evItem);

        const dot = document.createElement("i");
        dot.className = ev.type;
        dtsSpan.appendChild(dot);
      });

      btn.appendChild(evsSpan);
      btn.appendChild(dtsSpan);

      btn.addEventListener("click", () =>
        showDayModal(dateStr, day, viewMonth, yearBE)
      );
      calGrid.appendChild(btn);
    }

    const remainder = (firstDay + totalDays) % 7;
    if (remainder !== 0) {
      for (let i = 0; i < 7 - remainder; i++) {
        const blank = document.createElement("div");
        blank.className = "day blank";
        calGrid.appendChild(blank);
      }
    }

    if (calCount) {
      calCount.textContent = `แสดง ${monthEventCount} รายการในเดือนนี้`;
    }
  }

  function showDayModal(dateStr, day, month, yearBE) {
    if (!calModal || !calMt || !calMb) return;
    calMt.textContent = `กิจกรรมวันที่ ${day} ${thaiMonths[month]} ${yearBE}`;
    const logged = isLoggedIn();
    const dayEvents = siteData.events
      .map((ev, idx) => ({ ev, idx }))
      .filter((x) => x.ev.date === dateStr);

    const mmdd = dateStr.slice(5);
    const autoHolidayTitle = getAutoThaiHoliday(dateStr);
    const hasHolidayEvent = dayEvents.some((x) => x.ev.type === "holiday");

    let html = "";
    if (autoHolidayTitle && !hasHolidayEvent) {
      html += `
        <div class="cal-item">
          <span class="ev holiday">วันหยุด</span>
          <b>${escapeHtml(autoHolidayTitle)}</b>
          <p>วันหยุดราชการตามปฏิทินไทย</p>
        </div>`;
    }

    if (dayEvents.length === 0 && !(autoHolidayTitle && !hasHolidayEvent)) {
      html += '<p class="cal-empty">ไม่มีกิจกรรมหรือกำหนดการในวันนี้</p>';
    } else {
      html += dayEvents
        .map(
          ({ ev, idx }) => `
          <div class="cal-item">
            <span class="ev ${escapeHtml(ev.type)}">${escapeHtml(
            EVENT_LABELS[ev.type] || ev.type
          )}</span>
            <b>${escapeHtml(ev.title)}</b>
            <p>เวลา: ${escapeHtml(ev.time || "ตลอดวัน")}</p>
            ${ev.desc ? `<p>${escapeHtml(ev.desc)}</p>` : ""}
            ${
              logged
                ? `<div class="cal-item-actions">
                    <button type="button" class="abtn sm" data-cal-edit="${idx}">แก้ไข</button>
                    <button type="button" class="abtn sm danger" data-cal-del="${idx}">ลบ</button>
                  </div>`
                : ""
            }
          </div>`
        )
        .join("");
    }

    if (logged) {
      html += `<button type="button" class="abtn p" style="width:100%;margin-top:6px" id="modal-add-ev">+ เพิ่มกิจกรรมในวันนี้</button>`;
    }

    calMb.innerHTML = html;

    if (logged) {
      const addTodayBtn = document.getElementById("modal-add-ev");
      if (addTodayBtn) {
        addTodayBtn.addEventListener("click", () => {
          calModal.setAttribute("hidden", "");
          openAdminModal("calendar");
          resetCalForm();
          document.getElementById("ev-date").value = dateStr;
          document.getElementById("ev-title").focus();
        });
      }
      calMb.querySelectorAll("[data-cal-edit]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.calEdit);
          calModal.setAttribute("hidden", "");
          openAdminModal("calendar");
          startEditEvent(idx);
        });
      });
      calMb.querySelectorAll("[data-cal-del]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.calDel);
          if (confirm("ต้องการลบกิจกรรมนี้หรือไม่?")) {
            siteData.events.splice(idx, 1);
            saveData();
            renderCalendar();
            renderAdminCalendarList();
            showDayModal(dateStr, day, month, yearBE);
            showToast("ลบกิจกรรมเรียบร้อยแล้ว");
          }
        });
      });
    }

    calModal.removeAttribute("hidden");
  }

  if (calClose) {
    calClose.addEventListener("click", () =>
      calModal.setAttribute("hidden", "")
    );
  }
  if (calModal) {
    calModal.addEventListener("click", (e) => {
      if (e.target === calModal) calModal.setAttribute("hidden", "");
    });
  }
  if (calPrev) {
    calPrev.addEventListener("click", () => {
      viewMonth--;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear--;
      }
      renderCalendar();
    });
  }
  if (calNext) {
    calNext.addEventListener("click", () => {
      viewMonth++;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear++;
      }
      renderCalendar();
    });
  }
  if (calToday) {
    calToday.addEventListener("click", () => {
      updateCurrentDateLabel();
      viewYear = todayDate.getFullYear();
      viewMonth = todayDate.getMonth();
      renderCalendar();
    });
  }
  if (calSearch) {
    calSearch.addEventListener("input", () => renderCalendar());
  }
  if (calAddBtn) {
    calAddBtn.addEventListener("click", () => {
      openAdminModal("calendar");
      resetCalForm();
    });
  }

  // ===== 4. Admin Auth & Dashboard =====
  const loginBtn = document.getElementById("go");
  const userIn = document.getElementById("u");
  const passIn = document.getElementById("p");
  const msgEl = document.getElementById("msg");
  const forgotLink = document.getElementById("forgot-link");

  const adminBar = document.getElementById("admin-bar");
  const adminBarUser = document.getElementById("admin-bar-user");
  const navLoginBtn = document.getElementById("nav-login-btn");
  const loginView = document.getElementById("admin-login-view");
  const loggedView = document.getElementById("admin-logged-view");
  const adminUserLabel = document.getElementById("admin-user-label");

  const adminModal = document.getElementById("admin-modal");
  const adminClose = document.getElementById("admin-close");

  function syncAuthUI() {
    const logged = isLoggedIn();
    const displayName = getAdminDisplayName();
    const bannerEditBtn = document.getElementById("banner-edit-btn");
    const galleryEditBtn = document.getElementById("gallery-edit-btn");
    if (adminBar) adminBar.hidden = !logged;
    if (calAddBtn) calAddBtn.hidden = !logged;
    if (bannerEditBtn) bannerEditBtn.hidden = !logged;
    if (galleryEditBtn) galleryEditBtn.hidden = !logged;
    if (loginView) loginView.hidden = logged;
    if (loggedView) loggedView.hidden = !logged;
    if (adminBarUser) adminBarUser.textContent = displayName;
    if (adminUserLabel) adminUserLabel.textContent = displayName;
    if (navLoginBtn) {
      navLoginBtn.textContent = logged ? "จัดการเว็บ" : "เข้าสู่ระบบ";
    }
    if (
      userIn &&
      !userIn.value &&
      fbEnabled &&
      typeof window.FIREBASE_ADMIN_EMAIL === "string" &&
      window.FIREBASE_ADMIN_EMAIL.trim()
    ) {
      userIn.value = window.FIREBASE_ADMIN_EMAIL.trim();
    }
    updateStorageStatusUI();
  }

  async function handleLogin() {
    if (!userIn || !passIn || !msgEl) return;
    const u = userIn.value.trim();
    const p = passIn.value.trim();
    if (!u || !p) {
      msgEl.style.color = "#d23a3a";
      msgEl.textContent = fbEnabled
        ? "กรุณากรอกอีเมลผู้ดูแลและรหัสผ่าน"
        : "กรุณากรอกชื่อผู้ใช้และรหัสผ่าน";
      return;
    }

    if (fbEnabled && fbAuth) {
      loginBtn.disabled = true;
      msgEl.style.color = "var(--primary)";
      msgEl.textContent = "กำลังตรวจสอบบัญชี...";
      try {
        const cred = await fbAuth.signInWithEmailAndPassword(u, p);
        fbUser = cred.user;
        passIn.value = "";
        msgEl.textContent = "";
        syncAuthUI();
        showToast("เข้าสู่ระบบผู้ดูแล (Firebase) เรียบร้อยแล้ว");
        openAdminModal("general");
      } catch (err) {
        const code = err && err.code ? err.code : "";
        msgEl.style.color = "#d23a3a";
        if (
          code === "auth/invalid-credential" ||
          code === "auth/wrong-password" ||
          code === "auth/user-not-found"
        ) {
          msgEl.textContent = "อีเมลหรือรหัสผ่านไม่ถูกต้อง";
        } else if (code === "auth/invalid-email") {
          msgEl.textContent = "รูปแบบอีเมลไม่ถูกต้อง";
        } else if (code === "auth/too-many-requests") {
          msgEl.textContent = "ลองผิดหลายครั้งเกินไป กรุณารอสักครู่";
        } else {
          msgEl.textContent = `เข้าสู่ระบบไม่สำเร็จ (${code || "error"})`;
        }
      } finally {
        loginBtn.disabled = false;
      }
      return;
    }

    if (u === ADMIN_USER && p === getStoredPassword()) {
      sessionStorage.setItem(SESSION_KEY, "1");
      passIn.value = "";
      msgEl.textContent = "";
      syncAuthUI();
      showToast("เข้าสู่ระบบผู้ดูแลเรียบร้อยแล้ว");
      openAdminModal("general");
    } else {
      msgEl.style.color = "#d23a3a";
      msgEl.textContent =
        "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง (เริ่มต้น: admin / 1234)";
    }
  }

  async function handleLogout() {
    if (fbEnabled && fbAuth) {
      try {
        await fbAuth.signOut();
      } catch {
        // ignore signOut error
      }
      fbUser = null;
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
    if (adminModal) adminModal.setAttribute("hidden", "");
    syncAuthUI();
    showToast("ออกจากระบบเรียบร้อยแล้ว");
  }

  if (loginBtn) loginBtn.addEventListener("click", handleLogin);
  [userIn, passIn].forEach((input) => {
    if (!input) return;
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") handleLogin();
    });
  });
  if (forgotLink) {
    forgotLink.addEventListener("click", async (e) => {
      e.preventDefault();
      if (!msgEl) return;
      if (fbEnabled && fbAuth) {
        const email = userIn ? userIn.value.trim() : "";
        if (!email) {
          msgEl.style.color = "#d23a3a";
          msgEl.textContent = "กรอกอีเมลผู้ดูแลก่อน แล้วกดลืมรหัสผ่านอีกครั้ง";
          return;
        }
        try {
          await fbAuth.sendPasswordResetEmail(email);
          msgEl.style.color = "var(--primary)";
          msgEl.textContent = "ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลแล้ว";
        } catch (err) {
          msgEl.style.color = "#d23a3a";
          msgEl.textContent = `ส่งอีเมลไม่สำเร็จ (${err.code || "error"})`;
        }
        return;
      }
      msgEl.style.color = "var(--primary)";
      msgEl.textContent = `บัญชีเริ่มต้น: ${ADMIN_USER} / ${DEFAULT_PASS}`;
    });
  }

  if (navLoginBtn) {
    navLoginBtn.addEventListener("click", (e) => {
      if (isLoggedIn()) {
        e.preventDefault();
        openAdminModal("general");
      }
    });
  }

  ["logout-btn", "logout-bar"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("click", handleLogout);
  });

  const openPanelBtn = document.getElementById("open-admin-panel");
  const openPanelBar = document.getElementById("open-admin-bar");
  const openCalTabBtn = document.getElementById("open-cal-tab");
  const openCalBar = document.getElementById("open-cal-admin-bar");
  const openNewsTabBtn = document.getElementById("open-news-tab");
  const openBannerTabBtn = document.getElementById("open-banner-tab");
  const bannerEditBtn = document.getElementById("banner-edit-btn");
  const galleryEditBtn = document.getElementById("gallery-edit-btn");

  if (openPanelBtn)
    openPanelBtn.addEventListener("click", () => openAdminModal("general"));
  if (openPanelBar)
    openPanelBar.addEventListener("click", () => openAdminModal("general"));
  if (openCalTabBtn)
    openCalTabBtn.addEventListener("click", () => openAdminModal("calendar"));
  if (openCalBar)
    openCalBar.addEventListener("click", () => {
      openAdminModal("calendar");
      resetCalForm();
    });
  if (openNewsTabBtn)
    openNewsTabBtn.addEventListener("click", () => openAdminModal("news"));
  if (openBannerTabBtn)
    openBannerTabBtn.addEventListener("click", () => openAdminModal("banners"));
  if (bannerEditBtn)
    bannerEditBtn.addEventListener("click", () => openAdminModal("banners"));
  if (galleryEditBtn)
    galleryEditBtn.addEventListener("click", () => openAdminModal("gallery"));

  // Tabs inside Admin Modal
  const tabBtns = adminModal ? adminModal.querySelectorAll(".atab") : [];
  const tabPanes = adminModal ? adminModal.querySelectorAll(".apane") : [];

  function switchTab(name) {
    tabBtns.forEach((b) => {
      const active = b.dataset.tab === name;
      b.classList.toggle("on", active);
      b.setAttribute("aria-selected", String(active));
    });
    tabPanes.forEach((p) => {
      p.classList.toggle("on", p.dataset.pane === name);
    });
  }

  tabBtns.forEach((b) => {
    b.addEventListener("click", () => switchTab(b.dataset.tab));
  });

  function openAdminModal(tabName = "general") {
    if (!isLoggedIn()) {
      showToast("กรุณาเข้าสู่ระบบก่อนแก้ไขข้อมูล", "err");
      return;
    }
    fillGeneralForm();
    renderAdminBannerList();
    renderAdminNewsList();
    renderAdminStaffList();
    renderAdminCalendarList();
    renderAdminGalleryList();
    switchTab(tabName);
    if (adminModal) adminModal.removeAttribute("hidden");
  }

  if (adminClose) {
    adminClose.addEventListener("click", () =>
      adminModal.setAttribute("hidden", "")
    );
  }
  if (adminModal) {
    adminModal.addEventListener("click", (e) => {
      if (e.target === adminModal) adminModal.setAttribute("hidden", "");
    });
  }

  // --- Tab 1: General & Stats ---
  function fillGeneralForm() {
    const g = siteData.general;
    const set = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.value = v || "";
    };
    set("ed-brand", g.brand);
    set("ed-chip", g.chip);
    set("ed-title", g.title);
    set("ed-desc", g.desc);
    set("ed-cal-year", g.calYear);
    set("ed-footer-l", g.footerLeft);
    set("ed-footer-r", g.footerRight);

    const statsList = document.getElementById("ed-stats-list");
    if (statsList) {
      statsList.innerHTML = siteData.stats
        .map(
          (s, i) => `
          <div class="astat-row">
            <input type="text" data-stat-val="${i}" value="${escapeHtml(
            s.value
          )}" placeholder="ตัวเลข" />
            <input type="text" data-stat-lbl="${i}" value="${escapeHtml(
            s.label
          )}" placeholder="คำอธิบาย" />
          </div>`
        )
        .join("");
    }

    const identityList = document.getElementById("ed-identity-list");
    if (identityList) {
      const idItems = Array.isArray(siteData.identity)
        ? siteData.identity
        : clone(DEFAULT_DATA.identity);
      identityList.innerHTML = idItems
        .map(
          (item, i) => `
          <div class="aidentity-row">
            <input type="text" data-id-title="${i}" value="${escapeHtml(
            item.title || ""
          )}" placeholder="หัวข้อ" />
            <input type="text" data-id-text="${i}" value="${escapeHtml(
            item.text || ""
          )}" placeholder="ข้อความ" />
          </div>`
        )
        .join("");
    }
  }

  const formGeneral = document.getElementById("form-general");
  if (formGeneral) {
    formGeneral.addEventListener("submit", (e) => {
      e.preventDefault();
      siteData.general = {
        brand: document.getElementById("ed-brand").value.trim() || DEFAULT_DATA.general.brand,
        chip: document.getElementById("ed-chip").value.trim(),
        title: document.getElementById("ed-title").value,
        desc: document.getElementById("ed-desc").value.trim(),
        calYear: document.getElementById("ed-cal-year").value.trim(),
        footerLeft: document.getElementById("ed-footer-l").value.trim(),
        footerRight: document.getElementById("ed-footer-r").value.trim(),
      };
      siteData.stats = siteData.stats.map((_, i) => {
        const val = formGeneral.querySelector(`[data-stat-val="${i}"]`);
        const lbl = formGeneral.querySelector(`[data-stat-lbl="${i}"]`);
        return {
          value: val ? val.value.trim() : "",
          label: lbl ? lbl.value.trim() : "",
        };
      });
      const idBase = Array.isArray(siteData.identity)
        ? siteData.identity
        : clone(DEFAULT_DATA.identity);
      siteData.identity = idBase.map((item, i) => {
        const t = formGeneral.querySelector(`[data-id-title="${i}"]`);
        const tx = formGeneral.querySelector(`[data-id-text="${i}"]`);
        return {
          title: t ? t.value.trim() : item.title,
          text: tx ? tx.value.trim() : item.text,
        };
      });
      saveData();
      renderGeneral();
      showToast("บันทึกข้อมูลทั่วไปเรียบร้อยแล้ว");
    });
  }

  // --- Tab 2: News ---
  const formNews = document.getElementById("form-news");
  const newsCancelBtn = document.getElementById("news-cancel-btn");

  function resetNewsForm() {
    document.getElementById("news-edit-idx").value = "-1";
    document.getElementById("news-form-title").textContent =
      "เพิ่มข่าวประชาสัมพันธ์";
    document.getElementById("news-save-btn").textContent = "เพิ่มข่าว";
    if (newsCancelBtn) newsCancelBtn.hidden = true;
    if (formNews) formNews.reset();
  }

  function startEditNews(idx) {
    const n = siteData.news[idx];
    if (!n) return;
    document.getElementById("news-edit-idx").value = String(idx);
    document.getElementById("news-day").value = n.day;
    document.getElementById("news-month").value = n.month;
    document.getElementById("news-tag").value = n.tag || "";
    document.getElementById("news-text").value = n.text;
    document.getElementById("news-url").value = n.url || "#";
    document.getElementById("news-form-title").textContent =
      "แก้ไขข่าวประชาสัมพันธ์";
    document.getElementById("news-save-btn").textContent = "บันทึกการแก้ไข";
    if (newsCancelBtn) newsCancelBtn.hidden = false;
  }

  function renderAdminNewsList() {
    const box = document.getElementById("admin-news-list");
    if (!box) return;
    if (siteData.news.length === 0) {
      box.innerHTML = '<p class="cal-empty">ยังไม่มีข่าวประชาสัมพันธ์</p>';
      return;
    }
    box.innerHTML = siteData.news
      .map(
        (n, i) => `
        <div class="alist-item">
          <div class="alist-info">
            <b>${
              n.tag ? `<span class="tag">${escapeHtml(n.tag)}</span>` : ""
            }${escapeHtml(n.text)}</b>
            <small>${escapeHtml(n.day)} ${escapeHtml(n.month)}</small>
          </div>
          <div class="alist-acts">
            <button type="button" class="abtn sm" data-n-edit="${i}">แก้ไข</button>
            <button type="button" class="abtn sm danger" data-n-del="${i}">ลบ</button>
          </div>
        </div>`
      )
      .join("");

    box.querySelectorAll("[data-n-edit]").forEach((b) => {
      b.addEventListener("click", () => startEditNews(Number(b.dataset.nEdit)));
    });
    box.querySelectorAll("[data-n-del]").forEach((b) => {
      b.addEventListener("click", () => {
        if (confirm("ต้องการลบข่าวนี้หรือไม่?")) {
          siteData.news.splice(Number(b.dataset.nDel), 1);
          saveData();
          renderNews();
          renderAdminNewsList();
          showToast("ลบข่าวเรียบร้อยแล้ว");
        }
      });
    });
  }

  if (formNews) {
    formNews.addEventListener("submit", (e) => {
      e.preventDefault();
      const idx = Number(document.getElementById("news-edit-idx").value);
      const item = {
        day: document.getElementById("news-day").value.trim(),
        month: document.getElementById("news-month").value.trim(),
        tag: document.getElementById("news-tag").value.trim(),
        text: document.getElementById("news-text").value.trim(),
        url: document.getElementById("news-url").value.trim() || "#",
      };
      if (idx >= 0) {
        siteData.news[idx] = item;
        showToast("แก้ไขข่าวเรียบร้อยแล้ว");
      } else {
        siteData.news.unshift(item);
        showToast("เพิ่มข่าวใหม่เรียบร้อยแล้ว");
      }
      saveData();
      renderNews();
      renderAdminNewsList();
      resetNewsForm();
    });
  }
  if (newsCancelBtn) newsCancelBtn.addEventListener("click", resetNewsForm);

  // --- Tab 3: Staff ---
  const formStaff = document.getElementById("form-staff");
  const staffCancelBtn = document.getElementById("staff-cancel-btn");

  function resetStaffForm() {
    document.getElementById("staff-edit-idx").value = "-1";
    document.getElementById("staff-form-title").textContent = "เพิ่มผู้บริหาร";
    document.getElementById("staff-save-btn").textContent = "เพิ่มรายชื่อ";
    if (staffCancelBtn) staffCancelBtn.hidden = true;
    if (formStaff) formStaff.reset();
  }

  function startEditStaff(idx) {
    const s = siteData.staff[idx];
    if (!s) return;
    document.getElementById("staff-edit-idx").value = String(idx);
    document.getElementById("staff-name").value = s.name;
    document.getElementById("staff-role").value = s.role;
    document.getElementById("staff-pos").value = s.position;
    document.getElementById("staff-img").value = s.img || "";
    document.getElementById("staff-form-title").textContent = "แก้ไขผู้บริหาร";
    document.getElementById("staff-save-btn").textContent = "บันทึกการแก้ไข";
    if (staffCancelBtn) staffCancelBtn.hidden = false;
  }

  function renderAdminStaffList() {
    const box = document.getElementById("admin-staff-list");
    if (!box) return;
    if (siteData.staff.length === 0) {
      box.innerHTML = '<p class="cal-empty">ยังไม่มีรายชื่อผู้บริหาร</p>';
      return;
    }
    box.innerHTML = siteData.staff
      .map(
        (s, i) => `
        <div class="alist-item">
          <div class="alist-info">
            <b>${escapeHtml(s.name)}</b>
            <small>${escapeHtml(s.position)} · ${
          s.role === "director" ? "ผู้อำนวยการ" : "รองผู้อำนวยการ"
        }</small>
          </div>
          <div class="alist-acts">
            <button type="button" class="abtn sm" data-s-edit="${i}">แก้ไข</button>
            <button type="button" class="abtn sm danger" data-s-del="${i}">ลบ</button>
          </div>
        </div>`
      )
      .join("");

    box.querySelectorAll("[data-s-edit]").forEach((b) => {
      b.addEventListener("click", () => startEditStaff(Number(b.dataset.sEdit)));
    });
    box.querySelectorAll("[data-s-del]").forEach((b) => {
      b.addEventListener("click", () => {
        if (confirm("ต้องการลบรายชื่อนี้หรือไม่?")) {
          siteData.staff.splice(Number(b.dataset.sDel), 1);
          saveData();
          renderStaff();
          renderAdminStaffList();
          showToast("ลบรายชื่อเรียบร้อยแล้ว");
        }
      });
    });
  }

  if (formStaff) {
    formStaff.addEventListener("submit", (e) => {
      e.preventDefault();
      const idx = Number(document.getElementById("staff-edit-idx").value);
      const item = {
        name: document.getElementById("staff-name").value.trim(),
        role: document.getElementById("staff-role").value,
        position: document.getElementById("staff-pos").value.trim(),
        img: document.getElementById("staff-img").value.trim(),
      };
      if (idx >= 0) {
        siteData.staff[idx] = item;
        showToast("แก้ไขข้อมูลผู้บริหารเรียบร้อยแล้ว");
      } else {
        siteData.staff.push(item);
        showToast("เพิ่มรายชื่อผู้บริหารเรียบร้อยแล้ว");
      }
      saveData();
      renderStaff();
      renderAdminStaffList();
      resetStaffForm();
    });
  }
  if (staffCancelBtn) staffCancelBtn.addEventListener("click", resetStaffForm);

  // --- Tab: Banners (ป้ายประชาสัมพันธ์) ---
  const formBanner = document.getElementById("form-banner");
  const bnCancelBtn = document.getElementById("bn-cancel-btn");
  const bnFileInput = document.getElementById("bn-file");
  const bnImgInput = document.getElementById("bn-img");
  const bnPreview = document.getElementById("bn-preview");
  const bnPreviewImg = document.getElementById("bn-preview-img");
  const bnClearImgBtn = document.getElementById("bn-clear-img");
  let pendingBannerImg = "";

  function updateBannerPreview(src) {
    if (!bnPreview || !bnPreviewImg || !bnClearImgBtn) return;
    if (src) {
      bnPreviewImg.src = src;
      bnPreview.hidden = false;
      bnClearImgBtn.hidden = false;
    } else {
      bnPreviewImg.src = "";
      bnPreview.hidden = true;
      bnClearImgBtn.hidden = true;
    }
  }

  function compressImageFile(file, maxWidth = 960, quality = 0.72) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const w = Math.round(img.width * scale);
          const h = Math.round(img.height * scale);
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          try {
            resolve(canvas.toDataURL("image/jpeg", quality));
          } catch (err) {
            reject(err);
          }
        };
        img.onerror = () => reject(new Error("ไม่สามารถอ่านไฟล์รูปภาพได้"));
        img.src = reader.result;
      };
      reader.onerror = () => reject(new Error("ไม่สามารถโหลดไฟล์ได้"));
      reader.readAsDataURL(file);
    });
  }

  if (bnFileInput) {
    bnFileInput.addEventListener("change", async () => {
      const file = bnFileInput.files && bnFileInput.files[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        showToast("กรุณาเลือกไฟล์รูปภาพเท่านั้น", "err");
        bnFileInput.value = "";
        return;
      }
      try {
        const dataUrl = await compressImageFile(file);
        pendingBannerImg = dataUrl;
        if (bnImgInput) bnImgInput.value = "(อัปโหลดรูปภาพแล้ว)";
        updateBannerPreview(dataUrl);
        showToast("โหลดรูปภาพพร้อมบันทึกแล้ว");
      } catch {
        showToast("ไม่สามารถประมวลผลรูปภาพนี้ได้", "err");
      }
    });
  }

  if (bnImgInput) {
    bnImgInput.addEventListener("input", () => {
      const val = bnImgInput.value.trim();
      if (val !== "(อัปโหลดรูปภาพแล้ว)") {
        pendingBannerImg = "";
        if (bnFileInput) bnFileInput.value = "";
        updateBannerPreview(val);
      }
    });
  }

  if (bnClearImgBtn) {
    bnClearImgBtn.addEventListener("click", () => {
      pendingBannerImg = "";
      if (bnImgInput) bnImgInput.value = "";
      if (bnFileInput) bnFileInput.value = "";
      updateBannerPreview("");
    });
  }

  function resetBannerForm() {
    document.getElementById("banner-edit-idx").value = "-1";
    if (formBanner) formBanner.reset();
    document.getElementById("bn-g1").value = "#1f3a6e";
    document.getElementById("bn-g2").value = "#e8689b";
    pendingBannerImg = "";
    if (bnFileInput) bnFileInput.value = "";
    updateBannerPreview("");
    document.getElementById("banner-form-title").textContent =
      "เพิ่มป้ายประชาสัมพันธ์";
    document.getElementById("bn-save-btn").textContent =
      "เพิ่มป้ายประชาสัมพันธ์";
    if (bnCancelBtn) bnCancelBtn.hidden = true;
  }

  function startEditBanner(idx) {
    const b = siteData.banners[idx];
    if (!b) return;
    document.getElementById("banner-edit-idx").value = String(idx);
    document.getElementById("bn-tag").value = b.tag || "";
    document.getElementById("bn-date").value = b.date || "";
    document.getElementById("bn-title").value = b.title || "";
    document.getElementById("bn-desc").value = b.desc || "";
    document.getElementById("bn-url").value = b.url || "";
    document.getElementById("bn-newtab").checked = Boolean(b.newTab);
    document.getElementById("bn-g1").value = b.g1 || "#1f3a6e";
    document.getElementById("bn-g2").value = b.g2 || "#e8689b";
    if (b.img && b.img.startsWith("data:")) {
      pendingBannerImg = b.img;
      if (bnImgInput) bnImgInput.value = "(อัปโหลดรูปภาพแล้ว)";
      updateBannerPreview(b.img);
    } else {
      pendingBannerImg = "";
      if (bnImgInput) bnImgInput.value = b.img || "";
      updateBannerPreview(b.img || "");
    }
    if (bnFileInput) bnFileInput.value = "";
    document.getElementById("banner-form-title").textContent =
      "แก้ไขป้ายประชาสัมพันธ์";
    document.getElementById("bn-save-btn").textContent = "บันทึกการแก้ไข";
    if (bnCancelBtn) bnCancelBtn.hidden = false;
    formBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function renderAdminBannerList() {
    const box = document.getElementById("admin-banner-list");
    if (!box) return;
    const list = Array.isArray(siteData.banners) ? siteData.banners : [];
    if (list.length === 0) {
      box.innerHTML = '<p class="cal-empty">ยังไม่มีป้ายประชาสัมพันธ์</p>';
      return;
    }
    box.innerHTML = list
      .map((b, i) => {
        const g1 = escapeHtml(b.g1 || "#1f3a6e");
        const g2 = escapeHtml(b.g2 || "#e8689b");
        const thumbImg = b.img
          ? `<img src="${escapeHtml(b.img)}" alt="" onerror="this.remove()" />`
          : "";
        return `
        <div class="alist-item">
          <div class="alist-thumb" style="--g1: ${g1}; --g2: ${g2}">${thumbImg}</div>
          <div class="alist-info">
            <b>${escapeHtml(b.title || "(ไม่มีหัวข้อ)")}</b>
            <small>${escapeHtml(b.tag || "ทั่วไป")}${
          b.date ? " · " + escapeHtml(b.date) : ""
        }${b.url ? " · ลิงก์: " + escapeHtml(b.url) : ""}</small>
          </div>
          <div class="alist-acts">
            <button type="button" class="abtn sm" data-bn-edit="${i}">แก้ไข</button>
            <button type="button" class="abtn sm danger" data-bn-del="${i}">ลบ</button>
          </div>
        </div>`;
      })
      .join("");

    box.querySelectorAll("[data-bn-edit]").forEach((btn) => {
      btn.addEventListener("click", () =>
        startEditBanner(Number(btn.dataset.bnEdit))
      );
    });
    box.querySelectorAll("[data-bn-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (confirm("ต้องการลบป้ายประชาสัมพันธ์นี้หรือไม่?")) {
          siteData.banners.splice(Number(btn.dataset.bnDel), 1);
          saveData();
          renderBanner();
          renderAdminBannerList();
          showToast("ลบป้ายประชาสัมพันธ์เรียบร้อยแล้ว");
        }
      });
    });
  }

  if (formBanner) {
    formBanner.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!Array.isArray(siteData.banners)) siteData.banners = [];
      const idx = Number(document.getElementById("banner-edit-idx").value);
      const rawImgVal = bnImgInput ? bnImgInput.value.trim() : "";
      const img =
        pendingBannerImg ||
        (rawImgVal === "(อัปโหลดรูปภาพแล้ว)" ? "" : rawImgVal);

      const item = {
        tag: document.getElementById("bn-tag").value.trim(),
        date: document.getElementById("bn-date").value.trim(),
        title: document.getElementById("bn-title").value.trim(),
        desc: document.getElementById("bn-desc").value.trim(),
        url: document.getElementById("bn-url").value.trim(),
        newTab: document.getElementById("bn-newtab").checked,
        g1: document.getElementById("bn-g1").value || "#1f3a6e",
        g2: document.getElementById("bn-g2").value || "#e8689b",
        img,
      };

      if (idx >= 0) {
        siteData.banners[idx] = item;
        bannerCurrent = idx;
        showToast("แก้ไขป้ายประชาสัมพันธ์เรียบร้อยแล้ว");
      } else {
        siteData.banners.push(item);
        bannerCurrent = siteData.banners.length - 1;
        showToast("เพิ่มป้ายประชาสัมพันธ์เรียบร้อยแล้ว");
      }
      saveData();
      renderBanner();
      renderAdminBannerList();
      resetBannerForm();
    });
  }
  if (bnCancelBtn) bnCancelBtn.addEventListener("click", resetBannerForm);

  // --- Tab 4: Academic Calendar ---
  const formCal = document.getElementById("form-cal");
  const calCancelBtn = document.getElementById("cal-cancel-btn");
  const adminCalFilter = document.getElementById("admin-cal-filter");

  function resetCalForm() {
    document.getElementById("cal-edit-idx").value = "-1";
    document.getElementById("cal-form-title").textContent =
      "เพิ่มกิจกรรมในปฏิทินวิชาการ";
    document.getElementById("cal-save-btn").textContent = "เพิ่มกิจกรรม";
    if (calCancelBtn) calCancelBtn.hidden = true;
    if (formCal) formCal.reset();
    const mm = String(viewMonth + 1).padStart(2, "0");
    const dateInput = document.getElementById("ev-date");
    if (dateInput) dateInput.value = `${viewYear}-${mm}-01`;
  }

  function startEditEvent(idx) {
    const ev = siteData.events[idx];
    if (!ev) return;
    document.getElementById("cal-edit-idx").value = String(idx);
    document.getElementById("ev-date").value = ev.date;
    document.getElementById("ev-type").value = ev.type;
    document.getElementById("ev-time").value = ev.time || "";
    document.getElementById("ev-title").value = ev.title;
    document.getElementById("ev-desc").value = ev.desc || "";
    document.getElementById("cal-form-title").textContent =
      "แก้ไขกิจกรรมในปฏิทินวิชาการ";
    document.getElementById("cal-save-btn").textContent = "บันทึกการแก้ไข";
    if (calCancelBtn) calCancelBtn.hidden = false;
  }

  function renderAdminCalendarList() {
    const box = document.getElementById("admin-cal-list");
    if (!box) return;
    const q = adminCalFilter ? adminCalFilter.value.trim().toLowerCase() : "";
    const rows = siteData.events
      .map((ev, idx) => ({ ev, idx }))
      .filter(
        ({ ev }) =>
          !q ||
          ev.title.toLowerCase().includes(q) ||
          ev.date.includes(q) ||
          (ev.desc || "").toLowerCase().includes(q)
      )
      .sort((a, b) => a.ev.date.localeCompare(b.ev.date));

    if (rows.length === 0) {
      box.innerHTML = '<p class="cal-empty">ไม่พบรายการกิจกรรม</p>';
      return;
    }

    box.innerHTML = rows
      .map(
        ({ ev, idx }) => `
        <div class="alist-item">
          <div class="alist-info">
            <b><span class="ev ${escapeHtml(ev.type)}" style="display:inline-block;margin-right:6px">${escapeHtml(
          EVENT_LABELS[ev.type] || ev.type
        )}</span>${escapeHtml(ev.title)}</b>
            <small>${escapeHtml(ev.date)} · ${escapeHtml(
          ev.time || "ตลอดวัน"
        )}</small>
          </div>
          <div class="alist-acts">
            <button type="button" class="abtn sm" data-c-edit="${idx}">แก้ไข</button>
            <button type="button" class="abtn sm danger" data-c-del="${idx}">ลบ</button>
          </div>
        </div>`
      )
      .join("");

    box.querySelectorAll("[data-c-edit]").forEach((b) => {
      b.addEventListener("click", () => startEditEvent(Number(b.dataset.cEdit)));
    });
    box.querySelectorAll("[data-c-del]").forEach((b) => {
      b.addEventListener("click", () => {
        if (confirm("ต้องการลบกิจกรรมนี้หรือไม่?")) {
          siteData.events.splice(Number(b.dataset.cDel), 1);
          saveData();
          renderCalendar();
          renderAdminCalendarList();
          showToast("ลบกิจกรรมเรียบร้อยแล้ว");
        }
      });
    });
  }

  if (formCal) {
    formCal.addEventListener("submit", (e) => {
      e.preventDefault();
      const idx = Number(document.getElementById("cal-edit-idx").value);
      const item = {
        date: document.getElementById("ev-date").value,
        type: document.getElementById("ev-type").value,
        time: document.getElementById("ev-time").value.trim() || "ตลอดวัน",
        title: document.getElementById("ev-title").value.trim(),
        desc: document.getElementById("ev-desc").value.trim(),
      };
      if (idx >= 0) {
        siteData.events[idx] = item;
        showToast("แก้ไขกิจกรรมเรียบร้อยแล้ว");
      } else {
        siteData.events.push(item);
        showToast("เพิ่มกิจกรรมใหม่เรียบร้อยแล้ว");
      }
      // Jump calendar view to the saved event's month
      const parts = item.date.split("-");
      if (parts.length === 3) {
        viewYear = Number(parts[0]);
        viewMonth = Number(parts[1]) - 1;
      }
      saveData();
      renderCalendar();
      renderAdminCalendarList();
      resetCalForm();
    });
  }
  if (calCancelBtn) calCancelBtn.addEventListener("click", resetCalForm);
  if (adminCalFilter)
    adminCalFilter.addEventListener("input", renderAdminCalendarList);

  // --- Tab: Gallery (ภาพกิจกรรม) ---
  const formGallery = document.getElementById("form-gallery");
  const galCancelBtn = document.getElementById("gal-cancel-btn");

  function resetGalleryForm() {
    const idxEl = document.getElementById("gallery-edit-idx");
    if (idxEl) idxEl.value = "-1";
    const titleEl = document.getElementById("gallery-form-title");
    if (titleEl) titleEl.textContent = "เพิ่มภาพกิจกรรม";
    const saveEl = document.getElementById("gal-save-btn");
    if (saveEl) saveEl.textContent = "เพิ่มภาพกิจกรรม";
    if (galCancelBtn) galCancelBtn.hidden = true;
    if (formGallery) formGallery.reset();
  }

  function startEditGallery(idx) {
    const g = siteData.gallery[idx];
    if (!g) return;
    document.getElementById("gallery-edit-idx").value = String(idx);
    document.getElementById("gal-date").value = g.date || "";
    document.getElementById("gal-count").value = g.count || "";
    document.getElementById("gal-title").value = g.title || "";
    document.getElementById("gal-img").value = g.img || "";
    document.getElementById("gal-url").value = g.url || "";
    document.getElementById("gallery-form-title").textContent =
      "แก้ไขภาพกิจกรรม";
    document.getElementById("gal-save-btn").textContent = "บันทึกการแก้ไข";
    if (galCancelBtn) galCancelBtn.hidden = false;
    formGallery.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function renderAdminGalleryList() {
    const box = document.getElementById("admin-gallery-list");
    if (!box) return;
    const list = Array.isArray(siteData.gallery) ? siteData.gallery : [];
    if (list.length === 0) {
      box.innerHTML = '<p class="cal-empty">ยังไม่มีภาพกิจกรรม</p>';
      return;
    }
    box.innerHTML = list
      .map(
        (g, i) => `
        <div class="alist-item">
          <div class="alist-thumb">${
            g.img
              ? `<img src="${escapeHtml(g.img)}" alt="" onerror="this.remove()" />`
              : ""
          }</div>
          <div class="alist-info">
            <b>${escapeHtml(g.title || "(ไม่มีชื่อกิจกรรม)")}</b>
            <small>${escapeHtml(g.date || "-")}${
          g.count ? " · " + escapeHtml(g.count) : ""
        }</small>
          </div>
          <div class="alist-acts">
            <button type="button" class="abtn sm" data-g-edit="${i}">แก้ไข</button>
            <button type="button" class="abtn sm danger" data-g-del="${i}">ลบ</button>
          </div>
        </div>`
      )
      .join("");

    box.querySelectorAll("[data-g-edit]").forEach((btn) => {
      btn.addEventListener("click", () =>
        startEditGallery(Number(btn.dataset.gEdit))
      );
    });
    box.querySelectorAll("[data-g-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (confirm("ต้องการลบอัลบั้มภาพกิจกรรมนี้หรือไม่?")) {
          siteData.gallery.splice(Number(btn.dataset.gDel), 1);
          saveData();
          renderGallery();
          renderAdminGalleryList();
          showToast("ลบภาพกิจกรรมเรียบร้อยแล้ว");
        }
      });
    });
  }

  if (formGallery) {
    formGallery.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!Array.isArray(siteData.gallery)) siteData.gallery = [];
      const idx = Number(document.getElementById("gallery-edit-idx").value);
      const item = {
        date: document.getElementById("gal-date").value.trim(),
        count: document.getElementById("gal-count").value.trim(),
        title: document.getElementById("gal-title").value.trim(),
        img: document.getElementById("gal-img").value.trim(),
        url: document.getElementById("gal-url").value.trim(),
      };
      if (idx >= 0) {
        siteData.gallery[idx] = item;
        showToast("แก้ไขภาพกิจกรรมเรียบร้อยแล้ว");
      } else {
        siteData.gallery.unshift(item);
        showToast("เพิ่มภาพกิจกรรมเรียบร้อยแล้ว");
      }
      saveData();
      renderGallery();
      renderAdminGalleryList();
      resetGalleryForm();
    });
  }
  if (galCancelBtn) galCancelBtn.addEventListener("click", resetGalleryForm);

  // --- Tab 5: Account & Backup ---
  const formPass = document.getElementById("form-pass");
  if (formPass) {
    formPass.addEventListener("submit", async (e) => {
      e.preventDefault();
      const oldPw = document.getElementById("pw-old").value;
      const newPw = document.getElementById("pw-new").value;

      if (fbEnabled && fbAuth && fbUser) {
        if (newPw.length < 6) {
          showToast("รหัสผ่านใหม่สำหรับ Firebase ต้องมีอย่างน้อย 6 ตัวอักษร", "err");
          return;
        }
        try {
          const cred = firebase.auth.EmailAuthProvider.credential(
            fbUser.email,
            oldPw
          );
          await fbUser.reauthenticateWithCredential(cred);
          await fbUser.updatePassword(newPw);
          formPass.reset();
          showToast("เปลี่ยนรหัสผ่าน Firebase เรียบร้อยแล้ว");
        } catch (err) {
          const code = err && err.code ? err.code : "";
          if (
            code === "auth/wrong-password" ||
            code === "auth/invalid-credential"
          ) {
            showToast("รหัสผ่านเดิมไม่ถูกต้อง", "err");
          } else {
            showToast(`เปลี่ยนรหัสผ่านไม่สำเร็จ (${code || "error"})`, "err");
          }
        }
        return;
      }

      if (oldPw !== getStoredPassword()) {
        showToast("รหัสผ่านเดิมไม่ถูกต้อง", "err");
        return;
      }
      if (newPw.length < 4) {
        showToast("รหัสผ่านใหม่ต้องมีอย่างน้อย 4 ตัวอักษร", "err");
        return;
      }
      localStorage.setItem(AUTH_PASS_KEY, newPw);
      formPass.reset();
      showToast("เปลี่ยนรหัสผ่านเรียบร้อยแล้ว");
    });
  }

  const btnExport = document.getElementById("btn-export");
  if (btnExport) {
    btnExport.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(siteData, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "school-site-data.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("ส่งออกไฟล์ข้อมูลเรียบร้อยแล้ว");
    });
  }

  const btnImport = document.getElementById("btn-import");
  if (btnImport) {
    btnImport.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          siteData = normalizeSiteData(parsed);
          saveData();
          renderAll();
          fillGeneralForm();
          renderAdminBannerList();
          renderAdminNewsList();
          renderAdminStaffList();
          renderAdminCalendarList();
          renderAdminGalleryList();
          showToast("นำเข้าข้อมูลเรียบร้อยแล้ว");
        } catch {
          showToast("ไฟล์ JSON ไม่ถูกต้อง", "err");
        }
        btnImport.value = "";
      };
      reader.readAsText(file);
    });
  }

  const btnReset = document.getElementById("btn-reset");
  if (btnReset) {
    btnReset.addEventListener("click", () => {
      if (
        confirm(
          "ต้องการรีเซ็ตข้อมูลเว็บไซต์ทั้งหมดกลับเป็นค่าเริ่มต้นหรือไม่?"
        )
      ) {
        siteData = clone(DEFAULT_DATA);
        saveData();
        renderAll();
        fillGeneralForm();
        renderAdminBannerList();
        renderAdminNewsList();
        renderAdminStaffList();
        renderAdminCalendarList();
        renderAdminGalleryList();
        showToast("รีเซ็ตข้อมูลเป็นค่าเริ่มต้นแล้ว");
      }
    });
  }

  // ===== 5. Nav Dropdowns & Mobile Menu Toggle =====
  const dropdowns = Array.from(document.querySelectorAll(".nav-dd"));
  function closeAllDropdowns(except = null) {
    dropdowns.forEach((dd) => {
      if (dd === except) return;
      dd.classList.remove("open");
      const btn = dd.querySelector(".nav-dd-btn");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }
  dropdowns.forEach((dd) => {
    const btn = dd.querySelector(".nav-dd-btn");
    if (!btn) return;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !dd.classList.contains("open");
      closeAllDropdowns(willOpen ? dd : null);
      dd.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
    });
    dd.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        closeAllDropdowns();
      });
    });
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".nav-dd")) closeAllDropdowns();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllDropdowns();
  });

  const menuBtn = document.getElementById("menu-btn");
  const navLinks = document.getElementById("nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      menuBtn.textContent = isOpen ? "✕" : "☰";
      if (!isOpen) closeAllDropdowns();
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.textContent = "☰";
        closeAllDropdowns();
      });
    });
  }

  // ===== 6. Theme Toggle (สลับโหมดสว่าง / มืด) =====
  const themeBtn = document.getElementById("theme-btn");
  const root = document.documentElement;
  function updateThemeIcon() {
    if (!themeBtn) return;
    const isDark =
      root.dataset.theme === "dark" ||
      (!root.dataset.theme &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    themeBtn.textContent = isDark ? "☀️" : "🌙";
    themeBtn.setAttribute(
      "aria-label",
      isDark ? "สลับเป็นโหมดสีสว่าง" : "สลับเป็นโหมดสีมืด"
    );
  }
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    root.dataset.theme = savedTheme;
  }
  updateThemeIcon();
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const currentlyDark =
        root.dataset.theme === "dark" ||
        (!root.dataset.theme &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);
      const nextTheme = currentlyDark ? "light" : "dark";
      root.dataset.theme = nextTheme;
      localStorage.setItem("theme", nextTheme);
      updateThemeIcon();
    });
  }

  // ===== 7. Back to Top, Progress Bar, Scrolled Nav & Active Section =====
  const toTopBtn = document.getElementById("to-top");
  const navEl = document.querySelector("nav");
  const progressBar = document.getElementById("scroll-progress");
  const sections = ["staff", "news", "calendar", "gallery", "services", "systems"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const navAnchors = navLinks
    ? Array.from(navLinks.querySelectorAll(":scope > a"))
    : [];

  const heroBgWrap = document.querySelector(".hero-bg-wrap");
  const heroBgSlide2 = document.querySelector(".hero-bg-slide.slide-2");
  const heroBgSlides = Array.from(document.querySelectorAll(".hero-bg-slide"));

  // เปิดสไลด์พื้นหลังสลับภาพอัตโนมัติเมื่อพบไฟล์ images/school2.jpg (หรือ school2.jpg.jpg)
  if (heroBgSlide2 && heroBgSlides.length >= 2) {
    const candidates = ["images/school2.jpg", "images/school2.jpg.jpg"];
    const startHeroBgCycle = (validUrl) => {
      heroBgSlide2.style.backgroundImage = `url("${validUrl}")`;
      let bgIdx = 0;
      setInterval(() => {
        if (document.hidden) return;
        bgIdx = (bgIdx + 1) % heroBgSlides.length;
        heroBgSlides.forEach((el, i) => el.classList.toggle("active", i === bgIdx));
      }, 7000);
    };
    const tryLoad = (idx) => {
      if (idx >= candidates.length) return;
      const img = new Image();
      img.onload = () => startHeroBgCycle(candidates[idx]);
      img.onerror = () => tryLoad(idx + 1);
      img.src = candidates[idx];
    };
    tryLoad(0);
  }
  let scrollTicking = false;
  let sectionMetrics = [];
  let maxScroll = 0;

  function measureLayout() {
    sectionMetrics = sections.map((sec) => ({
      id: sec.id,
      top: sec.offsetTop,
    }));
    maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
  }

  function updateScrollUI() {
    scrollTicking = false;
    const y = window.scrollY;
    if (toTopBtn) toTopBtn.hidden = y < 400;
    if (navEl) navEl.classList.toggle("scrolled", y > 40);
    if (heroBgWrap && y < window.innerHeight * 1.3) {
      heroBgWrap.style.transform = `translate3d(0, ${(y * 0.18).toFixed(1)}px, 0)`;
    }
    if (progressBar) {
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    let activeId = "";
    const scrollPos = y + 120;
    for (const sec of sectionMetrics) {
      if (sec.top <= scrollPos) activeId = sec.id;
    }
    navAnchors.forEach((a) => {
      const href = a.getAttribute("href");
      a.classList.toggle("active", Boolean(activeId && href === `#${activeId}`));
    });
  }

  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener(
    "resize",
    () => {
      measureLayout();
      onScroll();
    },
    { passive: true }
  );
  window.addEventListener("load", () => {
    measureLayout();
    onScroll();
  });
  measureLayout();
  updateScrollUI();

  if (toTopBtn) {
    toTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ===== 7.1 Scroll Reveal (การ์ดค่อยๆ เลื่อนขึ้นมาตอนเลื่อน) =====
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const REVEAL_SELECTOR = [
    ".stat",
    ".tile",
    ".id-card",
    ".banner",
    ".sthead",
    ".pcard",
    "#news .item",
    ".sys",
    ".smenu",
    ".panel",
    ".cal",
    ".gcard",
  ].join(",");

  let revealObserver = null;
  if (!reduceMotion && "IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
  }

  function observeReveals(rootEl = document) {
    const nodes = rootEl.querySelectorAll(REVEAL_SELECTOR);
    const groupCounts = new Map();
    nodes.forEach((el) => {
      if (el.classList.contains("reveal")) return;
      el.classList.add("reveal");
      const parent = el.parentElement;
      const idx = groupCounts.get(parent) || 0;
      groupCounts.set(parent, idx + 1);
      el.style.setProperty("--rdelay", `${Math.min(idx * 65, 360)}ms`);

      if (!revealObserver) {
        el.classList.add("in");
        return;
      }
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        requestAnimationFrame(() => el.classList.add("in"));
      } else {
        revealObserver.observe(el);
      }
    });
  }

  // ===== 8. Close Modals with Escape Key =====
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (adminModal && !adminModal.hasAttribute("hidden")) {
        adminModal.setAttribute("hidden", "");
      } else if (calModal && !calModal.hasAttribute("hidden")) {
        calModal.setAttribute("hidden", "");
      }
    }
  });

  function renderAll() {
    renderGeneral();
    renderBanner();
    renderNews();
    renderStaff();
    renderCalendar();
    renderGallery();
    observeReveals();
    onScroll();
  }

  function startFirebaseSync() {
    if (!fbEnabled || !fbAuth || !fbDb) return;

    fbAuth.onAuthStateChanged((user) => {
      fbUser = user || null;
      syncAuthUI();
    });

    fbDb
      .collection(FIRESTORE_DOC_PATH[0])
      .doc(FIRESTORE_DOC_PATH[1])
      .onSnapshot(
        (doc) => {
          fbSyncState = "online";
          fbLastError = "";
          if (doc.exists) {
            siteData = normalizeSiteData(doc.data());
            saveLocalCache();
            renderAll();
            if (adminModal && !adminModal.hasAttribute("hidden")) {
              fillGeneralForm();
              renderAdminBannerList();
              renderAdminNewsList();
              renderAdminStaffList();
              renderAdminCalendarList();
              renderAdminGalleryList();
            }
          }
          updateStorageStatusUI();
        },
        (err) => {
          console.error("Firestore listen error:", err);
          fbSyncState = "error";
          fbLastError = err && err.code ? err.code : "read failed";
          updateStorageStatusUI();
        }
      );
  }

  syncAuthUI();
  renderAll();
  startFirebaseSync();
});
