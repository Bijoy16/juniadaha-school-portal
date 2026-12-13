// আপনার Deployed Google Apps Script Web App URL এখানে বসান
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbylYxaR96scY4ZYdMjizIJl9Emzz5AEs2n7RQi5kTy-b3_-OtbDlXrHyRlSALoGma3E/exec";

const FALLBACK_NOTICES = [
  {
    date: "১৩ ডিসেম্বর ২০২৬",
    category: "ভর্তি",
    title: "২০২৭ শিক্ষাবর্ষে ভর্তি বিজ্ঞপ্তি ও অনলাইন আবেদন",
    details: "আগামী ১৫ ডিসেম্বর ২০২৬ তারিখের মধ্যে ষষ্ঠ থেকে নবম শ্রেণিতে ভর্তির আবেদন সম্পন্ন করার জন্য অনুরোধ করা যাচ্ছে। ভর্তি পরীক্ষা ২২ ডিসেম্বর ২০২৬ অনুষ্ঠিত হবে।"
  },
  {
    date: "০৫ ডিসেম্বর ২০২৬",
    category: "পরীক্ষা",
    title: "বার্ষিক পরীক্ষার ফলাফল ও মার্কশিট সংগ্রহ প্রসঙ্গে",
    details: "সংশ্লিষ্ট শ্রেণির ফলাফল প্রকাশের পর রোল বা আইডি দিয়ে অনলাইনে যাচাই করা যাবে।"
  }
];

const FALLBACK_TEACHERS = [
  { name: "প্রধান শিক্ষক (সংযুক্ত)", designation: "প্রধান শিক্ষক", subject: "প্রশাসন ও একাডেমিক", phone: "" },
  { name: "সহকারী শিক্ষকবৃন্দ", designation: "সহকারী শিক্ষক", subject: "বাংলা, ইংরেজি, গণিত ও বিজ্ঞান", phone: "" },
  { name: "অফিস সহকারী / কর্মচারী", designation: "কর্মচারী", subject: "অফিস ও ক্যাম্পাস পরিচালনা", phone: "" }
];

const FALLBACK_GALLERY = [
  { title: "বিদ্যালয় ভবন ও প্রাঙ্গণ", category: "ক্যাম্পাস", caption: "জুনিয়াদহ মাধ্যমিক বিদ্যালয়ের মূল ক্যাম্পাস", imageUrl: "" },
  { title: "বার্ষিক ক্রীড়া ও সাংস্কৃতিক অনুষ্ঠান", category: "অনুষ্ঠান", caption: "শিক্ষার্থীদের অংশগ্রহণে নিয়মিত সহশিক্ষা কার্যক্রম", imageUrl: "" },
  { title: "ডিজিটাল শ্রেণিকক্ষ ও ল্যাব", category: "সুবিধা", caption: "আধুনিক শিক্ষা ও তথ্যপ্রযুক্তি ব্যবহার", imageUrl: "" }
];

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderNotices(notices) {
  const listEl = document.getElementById("noticeList");
  const statusEl = document.getElementById("noticeStatus");
  const items = (notices && notices.length) ? notices : FALLBACK_NOTICES;

  listEl.innerHTML = items.map(n => `
    <div class="notice-item">
      <div class="notice-meta">
        <span class="notice-tag">${escapeHtml(n.category || "নোটিশ")}</span>
        <span>${escapeHtml(n.date || "")}</span>
      </div>
      <h3>${escapeHtml(n.title || "")}</h3>
      <p class="muted">${escapeHtml(n.details || "")}</p>
    </div>
  `).join("");

  statusEl.textContent = `মোট ${items.length}টি বিজ্ঞপ্তি`;
}

function renderTeachers(teachers) {
  const gridEl = document.getElementById("teacherGrid");
  const statusEl = document.getElementById("teacherStatus");
  const items = (teachers && teachers.length) ? teachers : FALLBACK_TEACHERS;

  gridEl.innerHTML = items.map(t => {
    const initial = escapeHtml((t.name || "শি").trim().charAt(0) || "শি");
    const avatarHtml = t.photoUrl
      ? `<img src="${escapeHtml(t.photoUrl)}" alt="${escapeHtml(t.name)}" class="teacher-avatar" />`
      : `<div class="teacher-avatar">${initial}</div>`;
    return `
      <div class="teacher-card">
        ${avatarHtml}
        <h3>${escapeHtml(t.name)}</h3>
        <div class="teacher-role">${escapeHtml(t.designation || "শিক্ষক")}</div>
        <p class="muted">${escapeHtml(t.subject || "")}</p>
        ${t.phone ? `<p class="muted">মোবাইল: ${escapeHtml(t.phone)}</p>` : ""}
      </div>
    `;
  }).join("");

  statusEl.textContent = `মোট ${items.length} জন`;
}

function renderGallery(gallery) {
  const gridEl = document.getElementById("galleryGrid");
  const statusEl = document.getElementById("galleryStatus");
  const items = (gallery && gallery.length) ? gallery : FALLBACK_GALLERY;

  gridEl.innerHTML = items.map(g => {
    const mediaHtml = g.imageUrl
      ? `<img src="${escapeHtml(g.imageUrl)}" alt="${escapeHtml(g.title)}" class="gallery-thumb" />`
      : `<div class="gallery-placeholder">${escapeHtml(g.category || "ক্যাম্পাস")} • ${escapeHtml(g.title || "")}</div>`;
    return `
      <div class="gallery-card">
        ${mediaHtml}
        <div class="gallery-body">
          <h3>${escapeHtml(g.title || "ক্যাম্পাস ছবি")}</h3>
          <p class="muted">${escapeHtml(g.caption || "")}</p>
        </div>
      </div>
    `;
  }).join("");

  statusEl.textContent = `মোট ${items.length}টি ছবি/আইটেম`;
}

function applyPublishControl(ctrl) {
  const badge = document.getElementById("publishBadge");
  if (!ctrl) return;
  if (ctrl.allowPublicResult === false) {
    badge.textContent = "রেজাল্ট প্রকাশ সাময়িক বন্ধ";
    badge.className = "publish-badge paused";
  } else {
    badge.textContent = "পাবলিশড রেজাল্ট সক্রিয়";
    badge.className = "publish-badge";
  }
  if (ctrl.defaultExam) {
    const sel = document.getElementById("examSelect");
    const exists = Array.from(sel.options).some(o => o.value === ctrl.defaultExam);
    if (exists) sel.value = ctrl.defaultExam;
  }
}

function isConfiguredUrl() {
  return APPS_SCRIPT_URL && !APPS_SCRIPT_URL.includes("PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE");
}

async function loadPortalData() {
  renderNotices(FALLBACK_NOTICES);
  renderTeachers(FALLBACK_TEACHERS);
  renderGallery(FALLBACK_GALLERY);

  if (!isConfiguredUrl()) return;

  try {
    const res = await fetch(`${APPS_SCRIPT_URL}?api=1&action=portal`);
    const data = await res.json();
    if (data && data.ok) {
      if (data.school) {
        if (data.school.name) document.getElementById("schoolTitle").textContent = data.school.name;
        if (data.school.address) {
          document.getElementById("schoolAddress").textContent = data.school.address;
          const subEl = document.getElementById("schoolSubtitle");
          if (subEl) subEl.textContent = `${data.school.address} • প্রতিষ্ঠিত: ১৮৭২`;
        }
        if (data.school.phone) document.getElementById("schoolPhone").textContent = data.school.phone;
        if (data.school.email) document.getElementById("schoolEmail").textContent = data.school.email;
      }
      if (data.admission) {
        if (data.admission.title) document.getElementById("admissionTitle").textContent = data.admission.title;
        if (data.admission.applicationDeadline) document.getElementById("deadlineText").textContent = data.admission.applicationDeadline;
        if (data.admission.admissionTestDate) document.getElementById("testDateText").textContent = data.admission.admissionTestDate;
      }
      applyPublishControl(data.publishControl);
      renderNotices(data.notices || []);
      renderTeachers(data.teachers || []);
      renderGallery(data.gallery || []);
    }
  } catch (err) {
    // Keep fallback data on network error
  }
}

document.getElementById("admissionForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("admissionMsg");
  msgEl.className = "form-msg";

  if (!isConfiguredUrl()) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "আগে app.js ফাইলে APPS_SCRIPT_URL সেট করুন।";
    return;
  }

  const payload = Object.fromEntries(new FormData(e.target).entries());
  payload.type = "admission";
  payload.session = "2027";

  msgEl.textContent = "আবেদন পাঠানো হচ্ছে...";
  try {
    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data && data.ok) {
      msgEl.className = "form-msg msg-ok";
      msgEl.textContent = data.message || "আবেদন সফলভাবে জমা হয়েছে।";
      e.target.reset();
    } else {
      msgEl.className = "form-msg msg-err";
      msgEl.textContent = (data && data.error) || "আবেদন জমা দেওয়া যায়নি।";
    }
  } catch (err) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "নেটওয়ার্ক ত্রুটি হয়েছে। আবার চেষ্টা করুন।";
  }
});

document.getElementById("resultForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const outEl = document.getElementById("resultOutput");

  if (!isConfiguredUrl()) {
    outEl.innerHTML = `<p class="msg-err">আগে app.js ফাইলে APPS_SCRIPT_URL সেট করুন।</p>`;
    return;
  }

  const fd = new FormData(e.target);
  const className = fd.get("className") || "";
  const exam = fd.get("exam") || "Annual Examination";
  const roll = (fd.get("roll") || "").trim();
  const studentId = (fd.get("studentId") || "").trim();

  outEl.innerHTML = `<p class="muted">ফলাফল খোঁজা হচ্ছে...</p>`;
  try {
    const q = new URLSearchParams({
      api: "1",
      action: "result",
      className,
      exam,
      roll,
      studentId
    });
    const res = await fetch(`${APPS_SCRIPT_URL}?${q.toString()}`);
    const data = await res.json();

    if (!data || !data.ok || !data.result) {
      outEl.innerHTML = `<p class="msg-err">${escapeHtml((data && data.error) || "ফলাফল পাওয়া যায়নি।")}</p>`;
      return;
    }

    const r = data.result;
    outEl.innerHTML = `
      <div class="result-card">
        <h3>${escapeHtml(r.name)} (${escapeHtml(r.exam)} ${escapeHtml(r.year)})</h3>
        <p class="muted">শ্রেণি: ${escapeHtml(r.className)} | রোল: ${escapeHtml(r.roll)} | আইডি: ${escapeHtml(r.studentId)}</p>
        <div class="result-grid">
          <div class="result-stat"><span>স্ট্যাটাস</span><strong>${escapeHtml(r.resultStatus)}</strong></div>
          <div class="result-stat"><span>GPA</span><strong>${escapeHtml(r.gpa)}</strong></div>
          <div class="result-stat"><span>গ্রেড</span><strong>${escapeHtml(r.grade)}</strong></div>
          <div class="result-stat"><span>মোট নম্বর</span><strong>${escapeHtml(r.total)}</strong></div>
          <div class="result-stat"><span>মেরিট</span><strong>${escapeHtml(r.merit || "-")}</strong></div>
        </div>
      </div>
    `;
  } catch (err) {
    outEl.innerHTML = `<p class="msg-err">ফলাফল আনতে সমস্যা হয়েছে।</p>`;
  }
});

document.getElementById("contactForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("contactMsg");
  msgEl.className = "form-msg";

  if (!isConfiguredUrl()) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "আগে app.js ফাইলে APPS_SCRIPT_URL সেট করুন।";
    return;
  }

  const payload = Object.fromEntries(new FormData(e.target).entries());
  payload.type = "contact";

  msgEl.textContent = "বার্তা পাঠানো হচ্ছে...";
  try {
    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data && data.ok) {
      msgEl.className = "form-msg msg-ok";
      msgEl.textContent = data.message || "বার্তা পাঠানো হয়েছে।";
      e.target.reset();
    } else {
      msgEl.className = "form-msg msg-err";
      msgEl.textContent = (data && data.error) || "বার্তা পাঠানো যায়নি।";
    }
  } catch (err) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "নেটওয়ার্ক ত্রুটি হয়েছে।";
  }
});

loadPortalData();
