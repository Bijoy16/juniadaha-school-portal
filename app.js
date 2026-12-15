// আপনার Deployed Google Apps Script Web App URL এখানে বসান
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby4uWYK489nEVXHEFxM9LEb1-EDYzLcAa4O_-PBEBcOJ9b9SyAFd4R_izm36yO1q6Vy/exec";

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
        if (data.school.logoUrl) {
          const logoEl = document.getElementById("schoolLogo");
          if (logoEl) {
            logoEl.src = data.school.logoUrl;
            logoEl.style.display = "block";
            logoEl.onerror = function() { this.style.display = "none"; };
          }
        }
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

function fileToBase64Obj(fileInputId) {
  return new Promise((resolve) => {
    const el = document.getElementById(fileInputId);
    const f = el && el.files && el.files[0];
    if (!f) return resolve({ base64: "", mime: "", name: "" });
    const reader = new FileReader();
    reader.onload = () => resolve({ base64: String(reader.result || ""), mime: f.type || "", name: f.name || "" });
    reader.onerror = () => resolve({ base64: "", mime: "", name: "" });
    reader.readAsDataURL(f);
  });
}

document.getElementById("admPhotoInput")?.addEventListener("change", (e) => {
  const prevBox = document.getElementById("admPhotoPreviewBox");
  const file = e.target.files && e.target.files[0];
  if (!prevBox) return;
  if (!file) {
    prevBox.innerHTML = `<span>পার্সপোর্ট<br/>সাইজের<br/>ছবি</span>`;
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    prevBox.innerHTML = `<img src="${reader.result}" alt="Passport Photo" />`;
  };
  reader.readAsDataURL(file);
});

document.getElementById("admDobInput")?.addEventListener("change", (e) => {
  const ageEl = document.getElementById("admAgeJan1Input");
  if (!ageEl || !e.target.value) return;
  const dob = new Date(e.target.value + "T00:00:00");
  if (isNaN(dob.getTime())) return;
  const refYear = Number(document.getElementById("admSessionInput")?.value || 2027);
  const jan1 = new Date(refYear, 0, 1);
  let years = jan1.getFullYear() - dob.getFullYear();
  let months = jan1.getMonth() - dob.getMonth();
  if (jan1.getDate() < dob.getDate()) months -= 1;
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years >= 0) {
    ageEl.value = `${years} বছর ${String(Math.max(0, months)).padStart(2, "0")} মাস`;
  }
});

function syncPermanentAddress() {
  const chk = document.getElementById("sameAddressCheckbox");
  if (!chk || !chk.checked) return;
  const pV = document.getElementById("permanentVillage");
  const pP = document.getElementById("permanentPostOffice");
  const pU = document.getElementById("permanentUpazila");
  const pD = document.getElementById("permanentDistrict");
  if (pV) pV.value = document.getElementById("presentVillage")?.value || "";
  if (pP) pP.value = document.getElementById("presentPostOffice")?.value || "";
  if (pU) pU.value = document.getElementById("presentUpazila")?.value || "";
  if (pD) pD.value = document.getElementById("presentDistrict")?.value || "";
}

document.getElementById("sameAddressCheckbox")?.addEventListener("change", syncPermanentAddress);
["presentVillage", "presentPostOffice", "presentUpazila", "presentDistrict"].forEach(id => {
  document.getElementById(id)?.addEventListener("input", syncPermanentAddress);
});

document.getElementById("admissionForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("admissionMsg");
  const serialEl = document.getElementById("admGeneratedSerial");
  msgEl.className = "form-msg";

  if (!isConfiguredUrl()) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "Please set APPS_SCRIPT_URL in app.js first.";
    return;
  }

  msgEl.textContent = "আবেদন ও ডকুমেন্ট জমা হচ্ছে...";
  try {
    const fd = new FormData(e.target);
    const payload = {};
    fd.forEach((val, key) => {
      if (!(val instanceof File)) payload[key] = val;
    });
    payload.type = "admission";
    payload.session = document.getElementById("admSessionInput")?.value || "2027";
    payload.studentName = payload.studentNameBn || "";
    payload.fatherName = payload.fatherNameBn || "";
    payload.motherName = payload.motherNameBn || "";
    payload.address = [payload.presentVillage, payload.presentPostOffice, payload.presentUpazila, payload.presentDistrict].filter(Boolean).join(", ");
    payload.sameAddress = Boolean(document.getElementById("sameAddressCheckbox")?.checked);

    const [photoObj, birthObj, nidObj, prevObj] = await Promise.all([
      fileToBase64Obj("admPhotoInput"),
      fileToBase64Obj("admBirthCertInput"),
      fileToBase64Obj("admNidDocInput"),
      fileToBase64Obj("admPrevCertInput")
    ]);
    payload.photoBase64 = photoObj.base64;
    payload.photoMime = photoObj.mime;
    payload.photoName = photoObj.name;
    payload.birthCertBase64 = birthObj.base64;
    payload.birthCertMime = birthObj.mime;
    payload.birthCertName = birthObj.name;
    payload.nidDocBase64 = nidObj.base64;
    payload.nidDocMime = nidObj.mime;
    payload.nidDocName = nidObj.name;
    payload.prevCertBase64 = prevObj.base64;
    payload.prevCertMime = prevObj.mime;
    payload.prevCertName = prevObj.name;

    const res = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (data && data.ok) {
      msgEl.className = "form-msg msg-ok";
      msgEl.textContent = data.message || "আবেদন সফলভাবে জমা হয়েছে।";
      if (serialEl && data.applicationNo) {
        serialEl.textContent = data.applicationNo;
      }
      e.target.reset();
      const prevBox = document.getElementById("admPhotoPreviewBox");
      if (prevBox) prevBox.innerHTML = `<span>পার্সপোর্ট<br/>সাইজের<br/>ছবি</span>`;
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
    outEl.innerHTML = `<p class="msg-err">Please set APPS_SCRIPT_URL in app.js first.</p>`;
    return;
  }

  const fd = new FormData(e.target);
  const className = fd.get("className") || "";
  const section = (fd.get("section") || "").trim();
  const group = (fd.get("group") || "").trim();
  const exam = fd.get("exam") || "Annual Examination";
  const roll = (fd.get("roll") || "").trim();
  const studentId = (fd.get("studentId") || "").trim();

  outEl.innerHTML = `<p class="muted">ফলাফল খোঁজা হচ্ছে...</p>`;
  try {
    const q = new URLSearchParams({
      api: "1",
      action: "result",
      className,
      section,
      group,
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
    const subs = Array.isArray(r.marksheetSubjects) ? r.marksheetSubjects : (Array.isArray(r.subjects) ? r.subjects : []);
    const schoolTitle = document.getElementById("schoolName")?.textContent?.trim() || "জুনিয়াদহ মাধ্যমিক বিদ্যালয় (Juniadaha Secondary School)";
    const schoolAddr = document.getElementById("schoolAddress")?.textContent?.trim() || "জুনিয়াদহ, ভেড়ামারা, কুষ্টিয়া";

    outEl.innerHTML = `
      <div id="publicMarksheetCard" class="marksheet-box a4-sheet bordered-marksheet public-ms-card">
        <div class="public-ms-head">
          <h3>${escapeHtml(schoolTitle)}</h3>
          <div class="muted">${escapeHtml(schoolAddr)}</div>
          <div class="public-ms-badge">ACADEMIC TRANSCRIPT / MARKSHEET — ${escapeHtml(r.exam || exam)} (${escapeHtml(r.year || "2026")})</div>
        </div>

        <div class="public-ms-meta">
          <div><strong>শিক্ষার্থীর নাম:</strong> ${escapeHtml(r.name || "")}</div>
          <div><strong>রোল নম্বর:</strong> ${escapeHtml(r.roll || "")}</div>
          <div><strong>স্টুডেন্ট আইডি:</strong> ${escapeHtml(r.studentId || "")}</div>
          <div><strong>শ্রেণি:</strong> ${escapeHtml(r.className || className)}</div>
          <div><strong>শাখা:</strong> ${escapeHtml(r.section || section || "-")}</div>
          <div><strong>বিভাগ:</strong> ${escapeHtml(r.group || group || "General")}</div>
          ${r.fatherName ? `<div><strong>পিতার নাম:</strong> ${escapeHtml(r.fatherName)}</div>` : ""}
          ${r.motherName ? `<div><strong>মাতার নাম:</strong> ${escapeHtml(r.motherName)}</div>` : ""}
        </div>

        <div class="result-grid" style="margin-top:12px;">
          <div class="result-stat"><span>স্ট্যাটাস</span><strong>${escapeHtml(r.resultStatus || r.result || "-")}</strong></div>
          <div class="result-stat"><span>GPA</span><strong>${escapeHtml(r.gpa ?? "0.00")}</strong></div>
          <div class="result-stat"><span>গ্রেড</span><strong>${escapeHtml(r.grade || "-")}</strong></div>
          <div class="result-stat"><span>মোট নম্বর</span><strong>${escapeHtml(r.total === 0 || r.total ? r.total : 0)}</strong></div>
          <div class="result-stat"><span>মেরিট</span><strong>${escapeHtml(r.merit || "-")}</strong></div>
        </div>

        ${subs.length ? `
          <div class="table-wrap" style="margin-top:14px;">
            <table class="data-table pdf-tab-table">
              <thead>
                <tr>
                  <th>বিষয়</th>
                  <th>CQ</th>
                  <th>MCQ</th>
                  <th>Practical</th>
                  <th>Total</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                ${subs.map(sub => `
                  <tr>
                    <td style="text-align:left;"><strong>${escapeHtml(sub.name || sub.subjectName || "")}</strong></td>
                    <td>${escapeHtml(sub.cq ?? 0)}</td>
                    <td>${escapeHtml(sub.mcq ?? 0)}</td>
                    <td>${escapeHtml(sub.practical ?? 0)}</td>
                    <td><strong>${escapeHtml(sub.total ?? 0)}</strong></td>
                    <td><strong>${escapeHtml(sub.grade || "-")}</strong></td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
        ` : `<p class="muted" style="margin-top:10px;">বিষয়ভিত্তিক নম্বর তালিকায় পাওয়া যায়নি।</p>`}

        <div class="public-ms-actions">
          <button type="button" id="printPublicMarksheetBtn" class="btn btn-primary">মার্কশিট প্রিন্ট / PDF (A4)</button>
        </div>
      </div>
    `;

    document.getElementById("printPublicMarksheetBtn")?.addEventListener("click", () => {
      document.body.classList.add("ms-print-mode");
      window.print();
      setTimeout(() => {
        document.body.classList.remove("ms-print-mode");
      }, 500);
    });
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
    msgEl.textContent = "Please set APPS_SCRIPT_URL in app.js first.";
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


let ADMIN_PASS = sessionStorage.getItem("JHS_ADMIN_PASS") || "";

async function callAdminApi(op, extra = {}) {
  const body = JSON.stringify({
    type: "admin",
    op,
    password: ADMIN_PASS,
    ...extra
  });
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body
  });
  return await res.json();
}

function showAdminLoggedInUI() {
  const loginBox = document.getElementById("adminLoginBox");
  const panelBox = document.getElementById("adminPanelBox");
  if (loginBox) loginBox.style.display = "none";
  if (panelBox) panelBox.style.display = "block";
}

function showAdminLoggedOutUI() {
  ADMIN_PASS = "";
  sessionStorage.removeItem("JHS_ADMIN_PASS");
  const loginBox = document.getElementById("adminLoginBox");
  const panelBox = document.getElementById("adminPanelBox");
  if (loginBox) loginBox.style.display = "block";
  if (panelBox) panelBox.style.display = "none";
}

if (ADMIN_PASS) {
  showAdminLoggedInUI();
}

document.getElementById("adminLoginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("adminLoginMsg");
  const pw = document.getElementById("adminPasswordInput").value.trim();
  if (!isConfiguredUrl()) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "Please set APPS_SCRIPT_URL in app.js first.";
    return;
  }
  msgEl.className = "form-msg";
  msgEl.textContent = "Verifying login...";
  ADMIN_PASS = pw;
  try {
    const data = await callAdminApi("login");
    if (data && data.ok) {
      sessionStorage.setItem("JHS_ADMIN_PASS", pw);
      msgEl.className = "form-msg msg-ok";
      msgEl.textContent = data.message || "Login successful.";
      showAdminLoggedInUI();
    } else {
      showAdminLoggedOutUI();
      msgEl.className = "form-msg msg-err";
      msgEl.textContent = (data && data.error) || "Login failed.";
    }
  } catch (err) {
    showAdminLoggedOutUI();
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "Could not connect to server.";
  }
});

document.getElementById("adminLogoutBtn")?.addEventListener("click", () => {
  showAdminLoggedOutUI();
});

document.querySelectorAll(".admin-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".admin-tab").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".admin-tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    const targetId = btn.getAttribute("data-tab");
    document.getElementById(targetId)?.classList.add("active");
  });
});

document.getElementById("adminNoticeForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("adminNoticeMsg");
  const fd = new FormData(e.target);
  msgEl.textContent = "সেভ হচ্ছে...";
  const data = await callAdminApi("add_notice", {
    category: fd.get("category"),
    date: fd.get("date"),
    title: fd.get("title"),
    details: fd.get("details"),
    published: "YES"
  });
  msgEl.className = "form-msg " + (data.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = data.message || data.error || "সম্পন্ন হয়েছে।";
  if (data.ok) {
    e.target.reset();
    loadPortalData();
  }
});

document.getElementById("adminStudentForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("adminStudentMsg");
  const fd = new FormData(e.target);
  msgEl.textContent = "শিক্ষার্থী যুক্ত হচ্ছে...";
  const data = await callAdminApi("add_student", {
    name: fd.get("name"),
    className: fd.get("className"),
    section: fd.get("section"),
    group: fd.get("group"),
    roll: fd.get("roll"),
    studentId: fd.get("studentId"),
    fatherName: fd.get("fatherName"),
    motherName: fd.get("motherName"),
    guardianPhone: fd.get("guardianPhone"),
    registrationNo: fd.get("registrationNo"),
    status: "Active"
  });
  msgEl.className = "form-msg " + (data.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = data.message || data.error || "সম্পন্ন হয়েছে।";
  if (data.ok) e.target.reset();
});

document.getElementById("loadMarksBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminMarksMsg");
  const wrap = document.getElementById("marksTableWrap");
  const subSel = document.getElementById("marksSubjectSelect");
  const exam = document.getElementById("marksExamSelect").value;
  const year = document.getElementById("marksYearInput").value;
  const className = document.getElementById("marksClassSelect").value;
  const section = document.getElementById("marksSectionInput").value.trim();
  const groupName = document.getElementById("marksGroupInput").value.trim();
  const subjectCode = subSel.value;

  msgEl.className = "form-msg";
  msgEl.textContent = "শিক্ষার্থী ও বিষয় Loading...";
  const data = await callAdminApi("load_marks_sheet", {
    exam, year, className, section, groupName, subjectCode
  });

  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "লোড করা যায়নি।";
    return;
  }

  const prevSelectedSub = subjectCode;
  subSel.innerHTML = `<option value="">বিষয় নির্বাচন করুন</option>` + (data.subjects || []).map((s) =>
    `<option value="${escapeHtml(s.code)}" ${s.code === prevSelectedSub ? "selected" : ""}>${escapeHtml(s.code)} - ${escapeHtml(s.name)}</option>`
  ).join("");

  const students = data.students || [];
  if (!students.length) {
    wrap.innerHTML = `<p class="muted">এই শ্রেণি/শাখা/বিভাগে কোনো সক্রিয় শিক্ষার্থী পাওয়া যায়নি।</p>`;
    msgEl.textContent = "";
    return;
  }

  wrap.innerHTML = `
    <table class="data-table" id="marksEntryTable">
      <thead>
        <tr>
          <th>ID</th>
          <th>Roll</th>
          <th>Name</th>
          <th>Section</th>
          <th>CQ</th>
          <th>MCQ</th>
          <th>Practical</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        ${students.map((st) => `
          <tr data-sid="${escapeHtml(st.studentId)}">
            <td>${escapeHtml(st.studentId)}</td>
            <td>${escapeHtml(st.roll)}</td>
            <td>${escapeHtml(st.name)}</td>
            <td>${escapeHtml(st.section)}</td>
            <td><input type="number" step="any" class="m-cq" value="${escapeHtml(st.cq)}" /></td>
            <td><input type="number" step="any" class="m-mcq" value="${escapeHtml(st.mcq)}" /></td>
            <td><input type="number" step="any" class="m-prac" value="${escapeHtml(st.practical)}" /></td>
            <td><input type="number" step="any" class="m-tot" value="${escapeHtml(st.total)}" /></td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${students.length} জন শিক্ষার্থী লোড হয়েছে। বিষয় সিলেক্ট করে নম্বর লিখে "সকল নম্বর সেভ করুন" চাপুন।`;
});

document.getElementById("saveMarksBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminMarksMsg");
  const subjectCode = document.getElementById("marksSubjectSelect").value;
  if (!subjectCode) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "আগে একটি বিষয় (Subject) নির্বাচন করুন।";
    return;
  }
  const rows = [];
  document.querySelectorAll("#marksEntryTable tbody tr").forEach((tr) => {
    rows.push({
      studentId: tr.getAttribute("data-sid"),
      cq: tr.querySelector(".m-cq")?.value ?? "",
      mcq: tr.querySelector(".m-mcq")?.value ?? "",
      practical: tr.querySelector(".m-prac")?.value ?? "",
      total: tr.querySelector(".m-tot")?.value ?? ""
    });
  });

  msgEl.className = "form-msg";
  msgEl.textContent = "নম্বর সেভ হচ্ছে...";
  const data = await callAdminApi("save_marks", {
    exam: document.getElementById("marksExamSelect").value,
    year: document.getElementById("marksYearInput").value,
    className: document.getElementById("marksClassSelect").value,
    section: document.getElementById("marksSectionInput").value.trim() || "A",
    groupName: document.getElementById("marksGroupInput").value.trim(),
    subjectCode,
    rows
  });
  msgEl.className = "form-msg " + (data.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = data.message || data.error || "সম্পন্ন হয়েছে।";
});

document.getElementById("adminTeacherForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("adminTeacherMsg");
  const fd = new FormData(e.target);
  const data = await callAdminApi("add_teacher", {
    name: fd.get("name"),
    designation: fd.get("designation"),
    subject: fd.get("subject"),
    phone: fd.get("phone"),
    photoUrl: fd.get("photoUrl"),
    published: "YES"
  });
  msgEl.className = "form-msg " + (data.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = data.message || data.error || "সম্পন্ন হয়েছে।";
  if (data.ok) {
    e.target.reset();
    loadPortalData();
  }
});

document.getElementById("adminGalleryForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("adminGalleryMsg");
  const fd = new FormData(e.target);
  const data = await callAdminApi("add_gallery", {
    title: fd.get("title"),
    category: fd.get("category"),
    imageUrl: fd.get("imageUrl"),
    caption: fd.get("caption"),
    published: "YES"
  });
  msgEl.className = "form-msg " + (data.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = data.message || data.error || "সম্পন্ন হয়েছে।";
  if (data.ok) {
    e.target.reset();
    loadPortalData();
  }
});

document.getElementById("adminConfigForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("adminConfigMsg");
  const fd = new FormData(e.target);
  const config = {};
  ["school_name", "address", "phone", "email", "publish_result", "default_exam"].forEach((k) => {
    const v = fd.get(k);
    if (v !== null && String(v).trim() !== "") config[k] = String(v).trim();
  });
  const data = await callAdminApi("save_config", { config });
  msgEl.className = "form-msg " + (data.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = data.message || data.error || "সম্পন্ন হয়েছে।";
  if (data.ok) loadPortalData();
});

document.getElementById("loadAdmissionsBtn")?.addEventListener("click", async () => {
  const wrap = document.getElementById("adminInboxWrap");
  wrap.innerHTML = `<p class="muted">Loading...</p>`;
  const data = await callAdminApi("list_admissions");
  const rows = (data && data.rows) || [];
  if (!rows.length) {
    wrap.innerHTML = `<p class="muted">কোনো ভর্তি আবেদন পাওয়া যায়নি।</p>`;
    return;
  }
  wrap.innerHTML = `
    <table class="data-table">
      <thead><tr><th>নাম</th><th>শ্রেণি</th><th>বিভাগ</th><th>মোবাইল</th><th>ঠিকানা</th></tr></thead>
      <tbody>
        ${rows.map((r) => `<tr><td>${escapeHtml(r.StudentName || "")}</td><td>${escapeHtml(r.ClassApplying || "")}</td><td>${escapeHtml(r.Group || "")}</td><td>${escapeHtml(r.Mobile || "")}</td><td>${escapeHtml(r.Address || "")}</td></tr>`).join("")}
      </tbody>
    </table>
  `;
});

document.getElementById("loadMessagesBtn")?.addEventListener("click", async () => {
  const wrap = document.getElementById("adminInboxWrap");
  wrap.innerHTML = `<p class="muted">Loading...</p>`;
  const data = await callAdminApi("list_messages");
  const rows = (data && data.rows) || [];
  if (!rows.length) {
    wrap.innerHTML = `<p class="muted">কোনো যোগাযোগ বার্তা পাওয়া যায়নি।</p>`;
    return;
  }
  wrap.innerHTML = `
    <table class="data-table">
      <thead><tr><th>নাম</th><th>মোবাইল</th><th>বিষয়</th><th>বার্তা</th></tr></thead>
      <tbody>
        ${rows.map((r) => `<tr><td>${escapeHtml(r.SenderName || "")}</td><td>${escapeHtml(r.Phone || "")}</td><td>${escapeHtml(r.Subject || "")}</td><td>${escapeHtml(r.Message || "")}</td></tr>`).join("")}
      </tbody>
    </table>
  `;
});


function renderMarksheetHtml(schoolName, schoolAddr, exam, year, st, logoUrl, fallbackClass, fallbackSection) {
  const subs = Array.isArray(st.marksheetSubjects) ? st.marksheetSubjects : [];
  const clsVal = st.className || fallbackClass || "";
  const secVal = st.section || fallbackSection || "";
  return `
    <div class="marksheet-box a4-sheet bordered-marksheet">
      <div class="marksheet-head">
        <div class="ms-head-flex">
          ${logoUrl ? `<img src="${escapeHtml(logoUrl)}" alt="Logo" class="ms-school-logo" onerror="this.style.display='none'" />` : `<div class="ms-logo-spacer"></div>`}
          <div class="ms-head-center">
            <h2 class="ms-school-title">${escapeHtml(schoolName || "Juniadaha Secondary School")}</h2>
            <div class="muted">${escapeHtml(schoolAddr || "Juniadaha, Bheramara, Kushtia")} • ESTD: 1872 | EIIN NO: 117465</div>
            <div style="margin-top:4px;font-weight:800;font-size:15px;letter-spacing:0.4px;">ACADEMIC TRANSCRIPT / MARKSHEET</div>
            <div class="muted" style="font-weight:600;">${escapeHtml(exam)} - ${escapeHtml(year)}</div>
          </div>
          <table class="gpa-scale-table">
            <thead>
              <tr><th>Range</th><th>Grade</th><th>GPA</th></tr>
            </thead>
            <tbody>
              <tr><td>80-100</td><td>A+</td><td>5.00</td></tr>
              <tr><td>70-79</td><td>A</td><td>4.00</td></tr>
              <tr><td>60-69</td><td>A-</td><td>3.50</td></tr>
              <tr><td>50-59</td><td>B</td><td>3.00</td></tr>
              <tr><td>40-49</td><td>C</td><td>2.00</td></tr>
              <tr><td>33-39</td><td>D</td><td>1.00</td></tr>
              <tr><td>00-32</td><td>F</td><td>0.00</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="ms-student-info-wrap">
        <div class="ms-meta-grid ms-meta-flex">
          <div><strong>Student Name:</strong> ${escapeHtml(st.name || "")}</div>
          <div><strong>Class:</strong> ${escapeHtml(clsVal)}</div>
          <div><strong>Father Name:</strong> ${escapeHtml(st.fatherName || "")}</div>
          <div><strong>Section:</strong> ${escapeHtml(secVal)}</div>
          <div><strong>Mother Name:</strong> ${escapeHtml(st.motherName || "")}</div>
          <div><strong>Group:</strong> ${escapeHtml(st.group || "")}</div>
          <div><strong>Student ID:</strong> ${escapeHtml(st.studentId || "")}</div>
          <div><strong>Roll:</strong> ${escapeHtml(st.roll || "")}</div>
          <div><strong>Registration No:</strong> ${escapeHtml(st.registrationNo || "")}</div>
          <div><strong>Merit:</strong> ${escapeHtml(st.merit ? "Merit " + st.merit : "See class tabulation")}</div>
        </div>
        <div class="ms-photo-side">
          ${st.photoUrl ? `<img src="${escapeHtml(st.photoUrl)}" alt="Photo" class="ms-student-photo" onerror="this.style.display='none'" />` : `<div class="ms-student-photo-placeholder">PHOTO</div>`}
        </div>
      </div>

      <table class="data-table ms-marks-table">
        <thead>
          <tr>
            <th>Subject</th>
            <th>Full Marks</th>
            <th>CQ</th>
            <th>MCQ</th>
            <th>Practical</th>
            <th>Total</th>
            <th>Grade</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          ${subs.map(s => `
            <tr>
              <td>${escapeHtml(s.name || "")}</td>
              <td>${escapeHtml(s.full ?? 0)}</td>
              <td>${escapeHtml(s.cq ?? 0)}</td>
              <td>${escapeHtml(s.mcq ?? 0)}</td>
              <td>${escapeHtml(s.practical ?? 0)}</td>
              <td><strong>${escapeHtml(s.total ?? 0)}</strong></td>
              <td>${escapeHtml(s.grade || "-")}</td>
              <td>${escapeHtml(s.displayPass || (s.passStatus === false ? "FAIL" : "PASS"))}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="ms-summary-row">
        <div><strong>Total:</strong> ${escapeHtml(st.total ?? 0)}/${escapeHtml(st.full ?? 0)}</div>
        <div><strong>Percentage:</strong> ${escapeHtml(st.percentage || "0.00")}%</div>
        <div><strong>GPA:</strong> ${escapeHtml(st.gpa || "0.00")}</div>
        <div><strong>Grade:</strong> ${escapeHtml(st.grade || "-")}</div>
        <div><strong>Final Result:</strong> <strong>${escapeHtml(st.result || "")}</strong></div>
      </div>

      <div class="ms-sign-row">
        <span>Class Teacher</span>
        <span>Head Teacher</span>
      </div>
      <div class="muted" style="text-align:center;font-size:10.5px;margin-top:6px;">This is a computer-generated marksheet. Verify with the school authority.</div>
    </div>
  `;
}

function renderTabulationHtml(data) {
  const subjects = Array.isArray(data.subjects) ? data.subjects : [];
  const students = Array.isArray(data.students) ? data.students : [];
  return `
    <div class="marksheet-box a4-tabulation-sheet">
      <div class="marksheet-head" style="text-align:center;border-bottom:none;padding-bottom:4px;">
        <h2 style="margin:0;font-size:20px;font-weight:800;">${escapeHtml(data.school?.name || "Juniadaha Secondary School")}</h2>
        <div class="muted">${escapeHtml(data.school?.address || "Juniadaha, Bheramara, Kushtia")}</div>
        <div style="margin-top:4px;font-weight:800;font-size:14px;">TABULATION SHEET</div>
        <div class="muted" style="font-size:12px;">${escapeHtml(data.exam)} - ${escapeHtml(data.year)} | Class: ${escapeHtml(data.className)} | Section: ${escapeHtml(data.section || "All")} | Group: ${escapeHtml(data.groupName || "All")}</div>
      </div>
      <div class="table-wrap">
        <table class="data-table tab-sheet-table pdf-tab-table">
          <thead>
            <tr>
              <th>Merit</th>
              <th>Roll</th>
              <th>Student Name</th>
              ${subjects.map(sub => `<th>${escapeHtml(sub.name)}<br/>(${escapeHtml(sub.full || "")})</th>`).join("")}
              <th>Total</th>
              <th>GPA</th>
              <th>Grade</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            ${students.map(st => {
              const byCode = {};
              (st.subjects || []).forEach(s => { byCode[s.code] = s; });
              return `
                <tr>
                  <td style="text-align:center;">${escapeHtml(st.merit || "")}</td>
                  <td style="text-align:center;">${escapeHtml(st.roll || "")}</td>
                  <td><strong>${escapeHtml(st.name || "")}</strong></td>
                  ${subjects.map(sub => {
                    const item = byCode[sub.code];
                    if (!item || item.selected === false) return `<td></td>`;
                    return `<td style="text-align:center;">${escapeHtml(item.total ?? 0)}${item.grade ? `<br/>(${escapeHtml(item.grade)})` : ""}</td>`;
                  }).join("")}
                  <td style="text-align:center;"><strong>${escapeHtml(st.total ?? 0)}</strong></td>
                  <td style="text-align:center;">${escapeHtml(st.gpa || "0.00")}</td>
                  <td style="text-align:center;">${escapeHtml(st.grade || "-")}</td>
                  <td style="text-align:center;"><strong>${escapeHtml(st.result || "")}</strong></td>
                </tr>
              `;
            }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

document.getElementById("previewTabulationBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminSheetsMsg");
  const area = document.getElementById("printableMarksheetsArea");
  msgEl.className = "form-msg";
  msgEl.textContent = "Tabulation Sheet Loading...";
  const data = await callAdminApi("get_tabulation_bundle", {
    exam: document.getElementById("sheetExamSelect").value,
    year: document.getElementById("sheetYearInput").value,
    className: document.getElementById("sheetClassSelect").value,
    section: document.getElementById("sheetSectionInput").value.trim(),
    groupName: document.getElementById("sheetGroupSelect").value.trim()
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Tabulation Sheet লোড করা যায়নি।";
    return;
  }
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${(data.students || []).length} জন শিক্ষার্থীর Tabulation Sheet প্রস্তুত।`;
  area.innerHTML = renderTabulationHtml(data);
});

document.getElementById("downloadTabulationCsvBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminSheetsMsg");
  msgEl.className = "form-msg";
  msgEl.textContent = "Tabulation Sheet তৈরি হচ্ছে...";
  const data = await callAdminApi("get_tabulation_bundle", {
    exam: document.getElementById("sheetExamSelect").value,
    year: document.getElementById("sheetYearInput").value,
    className: document.getElementById("sheetClassSelect").value,
    section: document.getElementById("sheetSectionInput").value.trim(),
    groupName: document.getElementById("sheetGroupSelect").value.trim()
  });
  if (!data || !data.ok || !data.csv) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "CSV তৈরি করা যায়নি।";
    return;
  }
  const blob = new Blob(["\uFEFF" + data.csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Tabulation_Class_${data.className}_${data.year}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = "Tabulation Sheet CSV ডাউনলোড হয়েছে।";
});

document.getElementById("previewSingleMarksheetBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminSheetsMsg");
  const area = document.getElementById("printableMarksheetsArea");
  const queryVal = document.getElementById("sheetSingleRollInput").value.trim();
  if (!queryVal) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "একক মার্কশিটের জন্য রোল নম্বর বা Student ID লিখুন।";
    return;
  }
  msgEl.textContent = "মার্কশিট Loading...";
  const data = await callAdminApi("get_tabulation_bundle", {
    exam: document.getElementById("sheetExamSelect").value,
    year: document.getElementById("sheetYearInput").value,
    className: document.getElementById("sheetClassSelect").value,
    section: document.getElementById("sheetSectionInput").value.trim(),
    groupName: document.getElementById("sheetGroupSelect").value.trim(),
    roll: queryVal,
    studentId: queryVal
  });
  if (!data || !data.ok || !data.singleStudent) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "এই রোল/ID-এর মার্কশিট পাওয়া যায়নি।";
    return;
  }
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = "Single marksheet ready. Press Ctrl+P to print.";
  area.innerHTML = renderMarksheetHtml(data.school?.name, data.school?.address, data.exam, data.year, data.singleStudent, data.school?.logoUrl, data.className, data.section);
});

document.getElementById("previewAllMarksheetsBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminSheetsMsg");
  const area = document.getElementById("printableMarksheetsArea");
  msgEl.textContent = "সকল মার্কশিট Loading...";
  const data = await callAdminApi("get_tabulation_bundle", {
    exam: document.getElementById("sheetExamSelect").value,
    year: document.getElementById("sheetYearInput").value,
    className: document.getElementById("sheetClassSelect").value,
    section: document.getElementById("sheetSectionInput").value.trim(),
    groupName: document.getElementById("sheetGroupSelect").value.trim()
  });
  if (!data || !data.ok || !(data.students || []).length) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "কোনো মার্কশিট পাওয়া যায়নি।";
    return;
  }
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${data.students.length} জনের মার্কশিট প্রস্তুত। প্রিন্ট বা PDF সেভ করতে Ctrl+P চাপুন।`;
  area.innerHTML = data.students.map(st => renderMarksheetHtml(data.school?.name, data.school?.address, data.exam, data.year, st, data.school?.logoUrl, data.className, data.section)).join("");
});

document.getElementById("genAdmitCardBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminAaMsg");
  const area = document.getElementById("printableAaArea");
  msgEl.className = "form-msg";
  msgEl.textContent = "Generating Admit Card & Exam Routine...";
  const data = await callAdminApi("get_admit_cards", {
    exam: document.getElementById("aaExamSelect").value,
    year: document.getElementById("aaYearInput").value,
    className: document.getElementById("aaClassSelect").value,
    section: document.getElementById("aaSectionInput").value.trim() || "A",
    groupName: document.getElementById("aaGroupSelect").value.trim(),
    rollFrom: document.getElementById("aaRollFrom").value.trim(),
    rollTo: document.getElementById("aaRollTo").value.trim()
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to generate Admit Card.";
    return;
  }
  const students = data.students || [];
  const routine = Array.isArray(data.routine) ? data.routine : [];
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${students.length} Admit Cards with Exam Routine ready for A4 print.`;
  area.innerHTML = students.map(st => `
    <div class="marksheet-box a4-sheet bordered-marksheet admit-routine-sheet">
      <div class="admit-top-header">
        ${data.logo ? `<img src="${escapeHtml(data.logo)}" alt="Logo" class="ms-school-logo" onerror="this.style.display='none'" />` : ""}
        <div style="text-align:center;flex:1;">
          <h2 style="margin:0;font-size:19px;font-weight:800;">${escapeHtml(data.school || "Juniadaha Secondary School")}</h2>
          <div class="muted">${escapeHtml(data.address || "Juniadaha, Bheramara, Kushtia")}</div>
          <div class="admit-badge-title">ADMIT CARD &amp; EXAMINATION ROUTINE</div>
          <div style="font-size:12.5px;font-weight:600;">${escapeHtml(data.exam)} — ${escapeHtml(data.year)}</div>
        </div>
        ${st.PhotoURL ? `<img src="${escapeHtml(st.PhotoURL)}" alt="Photo" class="ms-student-photo" onerror="this.style.display='none'" />` : `<div class="ms-student-photo-placeholder">PHOTO</div>`}
      </div>
      <div class="ms-meta-grid" style="margin-top:8px;">
        <div><strong>Student Name:</strong> ${escapeHtml(st.Name || "")}</div>
        <div><strong>Roll No:</strong> ${escapeHtml(st.Roll || "")}</div>
        <div><strong>Father Name:</strong> ${escapeHtml(st.FatherName || "")}</div>
        <div><strong>Student ID:</strong> ${escapeHtml(st.StudentID || "")}</div>
        <div><strong>Mother Name:</strong> ${escapeHtml(st.MotherName || "")}</div>
        <div><strong>Class / Sec:</strong> ${escapeHtml(st.Class || "")} (${escapeHtml(st.Section || "")})</div>
        <div><strong>Group:</strong> ${escapeHtml(st.Group || "")}</div>
        <div><strong>Regi No:</strong> ${escapeHtml(st.RegistrationNo || "")}</div>
      </div>
      <div style="margin-top:10px;font-weight:700;font-size:13px;">EXAMINATION ROUTINE</div>
      <table class="data-table pdf-tab-table" style="margin-top:4px;">
        <thead>
          <tr>
            <th>Exam Date</th>
            <th>Subject Code</th>
            <th>Subject Name</th>
            <th>Time / Room</th>
          </tr>
        </thead>
        <tbody>
          ${routine.length ? routine.map(r => `
            <tr>
              <td>${escapeHtml(r.Date || r.date || "")}</td>
              <td>${escapeHtml(r.SubjectCode || r.subjectCode || "")}</td>
              <td>${escapeHtml(r.SubjectName || r.subjectName || "")}</td>
              <td>${escapeHtml([r.Time || r.time || "", r.Room || r.room || ""].filter(Boolean).join(" / "))}</td>
            </tr>
          `).join("") : `<tr><td colspan="4" style="text-align:center;">Routine schedule will be updated in ExamRoutine sheet.</td></tr>`}
        </tbody>
      </table>
      <div class="ms-sign-row" style="margin-top:26px;">
        <span>Examinee Signature</span>
        <span>Head Teacher Signature</span>
      </div>
    </div>
  `).join("");
});

document.getElementById("genExamAttBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminAaMsg");
  const area = document.getElementById("printableAaArea");
  msgEl.className = "form-msg";
  msgEl.textContent = "Generating Exam Attendance Sheet...";
  const data = await callAdminApi("get_exam_attendance", {
    exam: document.getElementById("aaExamSelect").value,
    year: document.getElementById("aaYearInput").value,
    className: document.getElementById("aaClassSelect").value,
    section: document.getElementById("aaSectionInput").value.trim() || "A",
    groupName: document.getElementById("aaGroupSelect").value.trim(),
    rollFrom: document.getElementById("aaRollFrom").value.trim(),
    rollTo: document.getElementById("aaRollTo").value.trim()
  });
  if (!data || !data.ok || !data.data) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to generate Exam Attendance Sheet.";
    return;
  }
  const d = data.data;
  const cols = Array.isArray(d.examColumns) ? d.examColumns : [];
  const sts = Array.isArray(d.students) ? d.students : [];
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `Exam Attendance Sheet ready (${sts.length} students, ${cols.length} exam dates/subjects).`;
  area.innerHTML = `
    <div class="marksheet-box a4-sheet bordered-marksheet">
      <div class="marksheet-head" style="text-align:center;">
        <h2 style="margin:0;font-size:19px;font-weight:800;">${escapeHtml(d.school || "Juniadaha Secondary School")}</h2>
        <div class="muted">${escapeHtml(d.address || "Juniadaha, Bheramara, Kushtia")}</div>
        <div style="margin-top:4px;font-weight:800;font-size:14px;">EXAMINATION ATTENDANCE SHEET</div>
        <div style="font-size:12px;">Exam: <strong>${escapeHtml(d.exam || "")} (${escapeHtml(d.year || "")})</strong> | Class: <strong>${escapeHtml(d.className || "")}</strong> | Section: <strong>${escapeHtml(d.section || "")}</strong> | Group: <strong>${escapeHtml(d.groupName || "")}</strong></div>
      </div>
      <div class="table-wrap">
        <table class="data-table pdf-tab-table">
          <thead>
            <tr>
              <th>Roll</th>
              <th>ID</th>
              <th>Student Name</th>
              ${cols.map(c => `<th>Code: ${escapeHtml(c.subjectCode || "")}<br/><span style="font-weight:500;font-size:10px;">${escapeHtml(c.date || "")}</span></th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${sts.map(s => `
              <tr>
                <td style="text-align:center;">${escapeHtml(s.Roll || "")}</td>
                <td style="text-align:center;">${escapeHtml(s.StudentID || "")}</td>
                <td><strong>${escapeHtml(s.Name || "")}</strong></td>
                ${cols.map(() => `<td style="height:28px;"></td>`).join("")}
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      <div class="ms-sign-row" style="margin-top:24px;">
        <span>Invigilator Signature</span>
        <span>Center / Exam Controller</span>
      </div>
    </div>
  `;
});

document.getElementById("printAaBtn")?.addEventListener("click", () => window.print());

document.getElementById("loadDailyAttBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminDailyAttMsg");
  const wrap = document.getElementById("dailyAttTableWrap");
  msgEl.textContent = "হাজিরা তালিকা Loading...";
  const data = await callAdminApi("get_daily_attendance", {
    date: document.getElementById("dailyAttDate").value,
    className: document.getElementById("dailyAttClass").value,
    section: document.getElementById("dailyAttSection").value.trim(),
    groupName: document.getElementById("dailyAttGroup").value.trim()
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "লোড করা যায়নি।";
    return;
  }
  const list = data.students || [];
  wrap.innerHTML = `
    <table class="data-table" id="dailyAttTable">
      <thead><tr><th>Roll</th><th>ID</th><th>Name</th><th>Section</th><th>Status</th></tr></thead>
      <tbody>
        ${list.map(st => `
          <tr data-sid="${escapeHtml(st.studentId)}" data-roll="${escapeHtml(st.roll)}" data-name="${escapeHtml(st.name)}" data-sec="${escapeHtml(st.section)}" data-grp="${escapeHtml(st.group)}">
            <td>${escapeHtml(st.roll)}</td>
            <td>${escapeHtml(st.studentId)}</td>
            <td>${escapeHtml(st.name)}</td>
            <td>${escapeHtml(st.section)}</td>
            <td>
              <select class="att-status">
                <option value="Present" ${st.status === "Present" ? "selected" : ""}>Present</option>
                <option value="Absent" ${st.status === "Absent" ? "selected" : ""}>Absent</option>
                <option value="Late" ${st.status === "Late" ? "selected" : ""}>Late</option>
              </select>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${list.length} জন শিক্ষার্থী লোড হয়েছে।`;
});

document.getElementById("saveDailyAttBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminDailyAttMsg");
  const records = [];
  document.querySelectorAll("#dailyAttTable tbody tr").forEach(tr => {
    records.push({
      studentId: tr.getAttribute("data-sid"),
      roll: tr.getAttribute("data-roll"),
      name: tr.getAttribute("data-name"),
      section: tr.getAttribute("data-sec"),
      group: tr.getAttribute("data-grp"),
      status: tr.querySelector(".att-status")?.value || "Present"
    });
  });
  const data = await callAdminApi("save_daily_attendance", {
    date: document.getElementById("dailyAttDate").value,
    className: document.getElementById("dailyAttClass").value,
    section: document.getElementById("dailyAttSection").value.trim(),
    groupName: document.getElementById("dailyAttGroup").value.trim(),
    records
  });
  msgEl.className = "form-msg " + (data.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = data.message || data.error || "সম্পন্ন হয়েছে।";
});

document.getElementById("studentPhotoForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("studentPhotoMsg");
  const fd = new FormData(e.target);
  const data = await callAdminApi("update_student_photo", {
    studentId: fd.get("studentId"),
    photoUrl: fd.get("photoUrl")
  });
  msgEl.className = "form-msg " + (data.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = data.message || data.error || "সম্পন্ন হয়েছে।";
  if (data.ok) e.target.reset();
});

document.getElementById("genIdCardsBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("idCardMsg");
  const area = document.getElementById("idCardsPreviewArea");
  msgEl.className = "form-msg";
  msgEl.textContent = "Generating Student ID Cards...";
  const qVal = document.getElementById("idCardQuery").value.trim();
  const data = await callAdminApi("get_id_cards", {
    className: document.getElementById("idCardClass").value,
    section: document.getElementById("idCardSection").value.trim(),
    groupName: document.getElementById("idCardGroup").value.trim(),
    query: qVal
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to generate Student ID Cards.";
    return;
  }
  const cards = data.students || [];
  const schoolName = data.school?.name || "Juniadaha Secondary School";
  const schoolAddr = data.school?.address || "Juniadaha, Bheramara, Kushtia";
  const logoUrl = data.school?.logoUrl || "";
  const sigUrl = data.school?.headTeacherSignature || "";
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${cards.length} Student ID Cards ready. Press Print or Ctrl+P for A4 paper.`;
  area.innerHTML = cards.map(c => `
    <div class="wave-id-card a4-id-item">
      <div class="wave-id-top">
        <div class="wave-id-brand">
          ${logoUrl ? `<img src="${escapeHtml(logoUrl)}" alt="Logo" class="wave-id-logo" onerror="this.style.display='none'" />` : `<div class="wave-id-logo-circle">JSS</div>`}
          <div>
            <div class="wave-id-school">${escapeHtml(schoolName)}</div>
            <div class="wave-id-tagline">STUDENT IDENTITY CARD • ${escapeHtml(schoolAddr)}</div>
          </div>
        </div>
      </div>
      <div class="wave-id-photo-wrap">
        ${c.photoUrl ? `<img src="${escapeHtml(c.photoUrl)}" alt="${escapeHtml(c.name)}" class="wave-id-photo" onerror="this.style.display='none'" />` : `<div class="wave-id-photo-empty">PHOTO</div>`}
      </div>
      <div class="wave-id-name">${escapeHtml(c.name || "")}</div>
      <div class="wave-id-subrole">ID: ${escapeHtml(c.studentId || "")}</div>
      <div class="wave-id-fields">
        <div class="wave-row"><span>Father</span><strong>: ${escapeHtml(c.fatherName || "-")}</strong></div>
        <div class="wave-row"><span>Mother</span><strong>: ${escapeHtml(c.motherName || "-")}</strong></div>
        <div class="wave-row"><span>Class</span><strong>: ${escapeHtml(c.className || "-")}</strong></div>
        <div class="wave-row"><span>Section</span><strong>: ${escapeHtml(c.section || "-")}</strong></div>
        <div class="wave-row"><span>Division</span><strong>: ${escapeHtml(c.group || "-")}</strong></div>
        <div class="wave-row"><span>Roll No</span><strong>: ${escapeHtml(c.roll || "-")}</strong></div>
        <div class="wave-row"><span>Regi No</span><strong>: ${escapeHtml(c.registrationNo || "-")}</strong></div>
        <div class="wave-row"><span>Blood Group</span><strong>: ${escapeHtml(c.bloodGroup || "-")}</strong></div>
        <div class="wave-row"><span>Mobile</span><strong>: ${escapeHtml(c.phone || "-")}</strong></div>
      </div>
      <div class="wave-id-footer">
        <div class="wave-sig-box">
          ${sigUrl ? `<img src="${escapeHtml(sigUrl)}" alt="Head Teacher Sign" class="wave-sig-img" onerror="this.style.display='none'" />` : `<div class="wave-sig-space"></div>`}
          <div class="wave-sig-line">Head Teacher Sign</div>
        </div>
      </div>
    </div>
  `).join("");
});

document.getElementById("printIdCardsBtn")?.addEventListener("click", () => window.print());

document.getElementById("genTeacherIdCardsBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("teacherIdCardMsg");
  const area = document.getElementById("teacherIdCardsPreviewArea");
  msgEl.className = "form-msg";
  msgEl.textContent = "Generating Teacher ID Cards...";
  const qVal = document.getElementById("teacherIdQuery")?.value?.trim() || "";
  const data = await callAdminApi("get_teacher_id_cards", { query: qVal });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to generate Teacher ID Cards.";
    return;
  }
  const teachers = data.teachers || [];
  const schoolName = data.school?.name || "Juniadaha Secondary School";
  const schoolAddr = data.school?.address || "Juniadaha, Bheramara, Kushtia";
  const logoUrl = data.school?.logoUrl || "";
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${teachers.length} Teacher ID Cards ready. Press Print or Ctrl+P for A4 paper.`;
  area.innerHTML = teachers.map(t => `
    <div class="wave-id-card a4-id-item teacher-theme">
      <div class="wave-id-top">
        <div class="wave-id-brand">
          ${logoUrl ? `<img src="${escapeHtml(logoUrl)}" alt="Logo" class="wave-id-logo" onerror="this.style.display='none'" />` : `<div class="wave-id-logo-circle">JSS</div>`}
          <div>
            <div class="wave-id-school">${escapeHtml(schoolName)}</div>
            <div class="wave-id-tagline">TEACHER IDENTITY CARD • ${escapeHtml(schoolAddr)}</div>
          </div>
        </div>
      </div>
      <div class="wave-id-photo-wrap">
        ${t.photoUrl ? `<img src="${escapeHtml(t.photoUrl)}" alt="${escapeHtml(t.name)}" class="wave-id-photo" onerror="this.style.display='none'" />` : `<div class="wave-id-photo-empty">PHOTO</div>`}
      </div>
      <div class="wave-id-name">${escapeHtml(t.name || "")}</div>
      <div class="wave-id-subrole">${escapeHtml(t.designation || "Teacher")}</div>
      <div class="wave-id-fields">
        <div class="wave-row"><span>Name</span><strong>: ${escapeHtml(t.name || "-")}</strong></div>
        <div class="wave-row"><span>Index No</span><strong>: ${escapeHtml(t.indexNo || "-")}</strong></div>
        <div class="wave-row"><span>Designation</span><strong>: ${escapeHtml(t.designation || "-")}</strong></div>
        <div class="wave-row"><span>Mobile No</span><strong>: ${escapeHtml(t.mobile || "-")}</strong></div>
        ${t.subject ? `<div class="wave-row"><span>Subject</span><strong>: ${escapeHtml(t.subject)}</strong></div>` : ""}
      </div>
      <div class="wave-id-footer">
        <div class="wave-sig-box">
          <div class="wave-sig-space"></div>
          <div class="wave-sig-line">Principal / Head Teacher</div>
        </div>
      </div>
    </div>
  `).join("");
});

document.getElementById("printTeacherIdCardsBtn")?.addEventListener("click", () => window.print());

document.getElementById("genSeatCardBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminAaMsg");
  const area = document.getElementById("printableAaArea");
  msgEl.textContent = "Generating Seat Cards...";
  const data = await callAdminApi("get_admit_cards", {
    exam: document.getElementById("aaExamSelect").value,
    year: document.getElementById("aaYearInput").value,
    className: document.getElementById("aaClassSelect").value,
    section: document.getElementById("aaSectionInput").value.trim() || "A",
    groupName: document.getElementById("aaGroupSelect").value.trim(),
    rollFrom: document.getElementById("aaRollFrom").value.trim(),
    rollTo: document.getElementById("aaRollTo").value.trim()
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to generate Seat Cards.";
    return;
  }
  const cards = data.students || [];
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${cards.length} Seat Cards ready. Click Print to print on A4 paper.`;
  area.innerHTML = `<div class="seat-cards-grid">` + `
    <div class="seat-card-grid">
      ${cards.map(st => `
        <div class="seat-card seat-card-item">
          <div class="seat-card-school">${escapeHtml(data.school || "Juniadaha Secondary School")}</div>
          <div class="seat-card-sub">${escapeHtml(data.exam)} (${escapeHtml(data.year)}) • SEAT CARD</div>
          <div class="seat-card-roll">ROLL: ${escapeHtml(st.Roll)}</div>
          <div class="seat-card-info">
            <div><strong>Name:</strong> ${escapeHtml(st.Name)}</div>
            <div><strong>Class:</strong> ${escapeHtml(st.Class)} | <strong>Sec:</strong> ${escapeHtml(st.Section)} | <strong>Grp:</strong> ${escapeHtml(st.Group || "")}</div>
            <div><strong>ID:</strong> ${escapeHtml(st.StudentID)}</div>
          </div>
        </div>
      `).join("")}
    </div>
  `;
});


function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = err => reject(err);
    reader.readAsDataURL(file);
  });
}

async function resolvePhotoUrlFromInput(fileInputId, urlInputId) {
  const fileEl = document.getElementById(fileInputId);
  const urlEl = document.getElementById(urlInputId);
  const file = fileEl && fileEl.files && fileEl.files[0];
  if (file) {
    const dataUrl = await readFileAsBase64(file);
    const up = await callAdminApi("upload_photo_drive", {
      base64Data: dataUrl,
      mimeType: file.type || "image/jpeg",
      fileName: file.name || ("photo_" + Date.now() + ".jpg")
    });
    if (!up || !up.ok) throw new Error((up && up.error) || "Photo upload failed.");
    const finalUrl = up.url || up.photoUrl || "";
    if (urlEl) urlEl.value = finalUrl;
    return finalUrl;
  }
  return urlEl ? urlEl.value.trim() : "";
}

document.getElementById("viewNumberSheetBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminSheetsMsg");
  const area = document.getElementById("printableMarksheetsArea");
  msgEl.className = "form-msg";
  msgEl.textContent = "Generating Teacher Number Sheet...";
  const data = await callAdminApi("get_number_sheet", {
    exam: document.getElementById("sheetExamSelect").value,
    year: document.getElementById("sheetYearInput").value,
    className: document.getElementById("sheetClassSelect").value,
    section: document.getElementById("sheetSectionInput").value,
    groupName: document.getElementById("sheetGroupSelect").value,
    subjectCode: (document.getElementById("sheetSubjectFilterInput")?.value?.trim() || document.getElementById("marksSubjectCodeInput")?.value?.trim() || "")
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to load Number Sheet.";
    return;
  }
  const rows = data.students || [];
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `Teacher Number Sheet ready (${rows.length} students). Print or press Ctrl+P for A4 paper.`;
  area.innerHTML = `
    <div class="marksheet-box a4-sheet bordered-marksheet">
      <div class="marksheet-head" style="text-align:center;">
        <h2 style="margin:0;font-size:19px;font-weight:800;">${escapeHtml(data.school?.name || "Juniadaha Secondary School")}</h2>
        <div class="muted">${escapeHtml(data.school?.address || "Juniadaha, Bheramara, Kushtia")}</div>
        <div style="margin-top:4px;font-weight:800;font-size:14px;">NUMBER SHEET (MARKS SUBMISSION SHEET)</div>
        <div style="font-size:12px;">Exam: <strong>${escapeHtml(data.exam)} (${escapeHtml(data.year)})</strong> | Class: <strong>${escapeHtml(data.className)}</strong> | Section: <strong>${escapeHtml(data.section)}</strong> | Group: <strong>${escapeHtml(data.groupName)}</strong>${data.subjectCode ? ` | Subject Code: <strong>${escapeHtml(data.subjectCode)}</strong>` : ""}</div>
      </div>
      <div class="table-wrap">
        <table class="data-table pdf-tab-table">
          <thead>
            <tr>
              <th>Roll</th>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Sec</th>
              <th>CQ</th>
              <th>MCQ</th>
              <th>Practical</th>
              <th>Total Marks</th>
              <th>Remarks / Sign</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td style="text-align:center;">${escapeHtml(r.roll)}</td>
                <td style="text-align:center;">${escapeHtml(r.studentId)}</td>
                <td><strong>${escapeHtml(r.name)}</strong></td>
                <td style="text-align:center;">${escapeHtml(r.section)}</td>
                <td style="text-align:center;">${r.cq ? escapeHtml(r.cq) : ""}</td>
                <td style="text-align:center;">${r.mcq ? escapeHtml(r.mcq) : ""}</td>
                <td style="text-align:center;">${r.practical ? escapeHtml(r.practical) : ""}</td>
                <td style="text-align:center;"><strong>${r.total ? escapeHtml(r.total) : ""}</strong></td>
                <td></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      <div class="ms-sign-row" style="margin-top:26px;">
        <span>Subject Teacher Signature &amp; Date</span>
        <span>Head Teacher Signature</span>
      </div>
    </div>
  `;
});

document.getElementById("downloadNumberSheetCsvBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminSheetsMsg");
  msgEl.textContent = "Generating Number Sheet CSV...";
  const data = await callAdminApi("get_number_sheet", {
    exam: document.getElementById("sheetExamSelect").value,
    year: document.getElementById("sheetYearInput").value,
    className: document.getElementById("sheetClassSelect").value,
    section: document.getElementById("sheetSectionInput").value,
    groupName: document.getElementById("sheetGroupSelect").value,
    subjectCode: (document.getElementById("sheetSubjectFilterInput")?.value?.trim() || document.getElementById("marksSubjectCodeInput")?.value?.trim() || "")
  });
  if (!data || !data.ok || !data.csv) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to generate CSV.";
    return;
  }
  const blob = new Blob(["\uFEFF" + data.csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `NumberSheet_Class_${data.className}_${data.year}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = "Number Sheet CSV downloaded.";
});

document.getElementById("studentPhotoForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("studentPhotoMsg");
  try {
    msgEl.className = "form-msg";
    msgEl.textContent = "Uploading & saving photo...";
    const sid = document.getElementById("photoStudentId").value.trim();
    const photoUrl = await resolvePhotoUrlFromInput("photoFileInput", "photoUrlInput");
    const data = await callAdminApi("update_student_photo", { studentId: sid, photoUrl });
    msgEl.className = "form-msg " + (data.ok ? "msg-ok" : "msg-err");
    msgEl.textContent = data.message || data.error || "Photo saved.";
    if (data.ok) e.target.reset();
  } catch (err) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = err.message || "Photo upload failed.";
  }
});

document.getElementById("loadStudentBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminStudentEditMsg");
  msgEl.className = "form-msg";
  msgEl.textContent = "Loading student...";
  const res = await callAdminApi("get_student", {
    studentId: document.getElementById("lookupStudentId").value.trim(),
    roll: document.getElementById("lookupStudentRoll").value.trim(),
    className: document.getElementById("stClass").value
  });
  if (!res || !res.ok || !res.student) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (res && res.error) || "Student not found.";
    return;
  }
  const s = res.student;
  document.getElementById("stStudentId").value = s.StudentID || "";
  document.getElementById("stRoll").value = s.Roll || "";
  document.getElementById("stName").value = s.Name || "";
  if (s.Class) document.getElementById("stClass").value = s.Class;
  if (s.Section) document.getElementById("stSection").value = s.Section;
  if (s.Group) document.getElementById("stGroup").value = s.Group;
  document.getElementById("stFatherName").value = s.FatherName || "";
  document.getElementById("stMotherName").value = s.MotherName || "";
  document.getElementById("stRegNo").value = s.RegistrationNo || "";
  document.getElementById("stBloodGroup").value = s.BloodGroup || "";
  document.getElementById("stPhone").value = s.GuardianPhone || "";
  if (s.Status) document.getElementById("stStatus").value = s.Status;
  document.getElementById("stPhotoUrl").value = s.PhotoURL || "";
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `Loaded ${s.Name} (${s.StudentID}).`;
});

document.getElementById("clearStudentFormBtn")?.addEventListener("click", () => {
  document.getElementById("adminStudentEditForm")?.reset();
  document.getElementById("adminStudentEditMsg").textContent = "Cleared for new student.";
});

document.getElementById("adminStudentEditForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("adminStudentEditMsg");
  msgEl.className = "form-msg";
  msgEl.textContent = "Saving student...";
  const res = await callAdminApi("save_student", {
    studentId: document.getElementById("stStudentId").value.trim(),
    roll: document.getElementById("stRoll").value.trim(),
    name: document.getElementById("stName").value.trim(),
    className: document.getElementById("stClass").value,
    section: document.getElementById("stSection").value,
    groupName: document.getElementById("stGroup").value,
    fatherName: document.getElementById("stFatherName").value.trim(),
    motherName: document.getElementById("stMotherName").value.trim(),
    registrationNo: document.getElementById("stRegNo").value.trim(),
    bloodGroup: document.getElementById("stBloodGroup").value.trim(),
    guardianPhone: document.getElementById("stPhone").value.trim(),
    status: document.getElementById("stStatus").value,
    photoUrl: document.getElementById("stPhotoUrl").value.trim()
  });
  msgEl.className = "form-msg " + (res.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = res.message || res.error || "Saved.";
});


document.getElementById("aaNumberSheetBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminAaMsg");
  const area = document.getElementById("printableAaArea");
  msgEl.className = "form-msg";
  msgEl.textContent = "Generating Number Sheet in Admit Card section...";
  const selSub = document.getElementById("aaSubjectSelect")?.value || "";
  const data = await callAdminApi("get_number_sheet", {
    exam: document.getElementById("aaExamSelect").value,
    year: document.getElementById("aaYearInput").value,
    className: document.getElementById("aaClassSelect").value,
    section: document.getElementById("aaSectionInput").value,
    groupName: document.getElementById("aaGroupSelect").value,
    subjectCode: selSub
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to generate Number Sheet.";
    return;
  }
  const rows = data.students || [];
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `Number Sheet ready (${rows.length} students). Press Print (A4) or Ctrl+P.`;
  area.innerHTML = `
    <div class="marksheet-box a4-sheet bordered-marksheet">
      <div class="marksheet-head" style="text-align:center;">
        <h2 style="margin:0;font-size:19px;font-weight:800;">${escapeHtml(data.school?.name || "Juniadaha Secondary School")}</h2>
        <div class="muted">${escapeHtml(data.school?.address || "Juniadaha, Bheramara, Kushtia")}</div>
        <div style="margin-top:4px;font-weight:800;font-size:14px;">NUMBER SHEET (TEACHER MARK COLLECTION SHEET)</div>
        <div style="font-size:12px;">Exam: <strong>${escapeHtml(data.exam)} (${escapeHtml(data.year)})</strong> | Class: <strong>${escapeHtml(data.className)}</strong> | Section: <strong>${escapeHtml(data.section)}</strong> | Group: <strong>${escapeHtml(data.groupName)}</strong></div>
      </div>
      <div class="table-wrap">
        <table class="data-table pdf-tab-table">
          <thead>
            <tr>
              <th>Roll</th>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Sec</th>
              <th>CQ</th>
              <th>MCQ</th>
              <th>Practical</th>
              <th>Total Marks</th>
              <th>Teacher Sign</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td style="text-align:center;">${escapeHtml(r.roll)}</td>
                <td style="text-align:center;">${escapeHtml(r.studentId)}</td>
                <td><strong>${escapeHtml(r.name)}</strong></td>
                <td style="text-align:center;">${escapeHtml(r.section)}</td>
                <td style="text-align:center;">${r.cq ? escapeHtml(r.cq) : ""}</td>
                <td style="text-align:center;">${r.mcq ? escapeHtml(r.mcq) : ""}</td>
                <td style="text-align:center;">${r.practical ? escapeHtml(r.practical) : ""}</td>
                <td style="text-align:center;"><strong>${r.total ? escapeHtml(r.total) : ""}</strong></td>
                <td></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      <div class="ms-sign-row" style="margin-top:26px;">
        <span>Subject Teacher Signature</span>
        <span>Head Teacher Signature</span>
      </div>
    </div>
  `;
});

document.getElementById("loadFeeSheetBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminFeeMsg");
  const wrap = document.getElementById("feeSheetTableWrap");
  msgEl.className = "form-msg";
  msgEl.textContent = "Loading Fee Sheet...";
  const data = await callAdminApi("get_fee_collection", {
    className: document.getElementById("feeClassSelect").value,
    section: document.getElementById("feeSectionSelect").value,
    groupName: document.getElementById("feeGroupSelect").value,
    feeType: document.getElementById("feeTypeSelect").value,
    year: document.getElementById("feeYearInput").value
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to load Fee Sheet.";
    return;
  }
  const list = data.students || [];
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `Loaded ${list.length} students for ${data.feeType} (${data.year}).`;
  wrap.innerHTML = `
    <div class="marksheet-box a4-sheet bordered-marksheet">
      <div class="marksheet-head" style="text-align:center;">
        <h3 style="margin:0;">Student Fee Sheet — Class ${escapeHtml(data.className)} (${escapeHtml(data.year)})</h3>
        <div class="muted">Fee Head: ${escapeHtml(data.feeType)}</div>
      </div>
      <table class="data-table pdf-tab-table">
        <thead>
          <tr>
            <th>Roll</th>
            <th>Student ID</th>
            <th>Name</th>
            <th>Section</th>
            <th>Fee Due</th>
            <th>Paid</th>
            <th>Balance</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${list.map(st => `
            <tr>
              <td style="text-align:center;">${escapeHtml(st.roll)}</td>
              <td style="text-align:center;">${escapeHtml(st.studentId)}</td>
              <td><strong>${escapeHtml(st.name)}</strong></td>
              <td style="text-align:center;">${escapeHtml(st.section)}</td>
              <td style="text-align:right;">${escapeHtml(st.feeDue)}</td>
              <td style="text-align:right;">${escapeHtml(st.paidAmount)}</td>
              <td style="text-align:right;"><strong>${escapeHtml(st.dueBalance)}</strong></td>
              <td style="text-align:center;">${escapeHtml(st.status)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
});

document.getElementById("printFeeSheetBtn")?.addEventListener("click", () => window.print());

document.getElementById("collectFeeForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("collectFeeMsg");
  msgEl.className = "form-msg";
  msgEl.textContent = "Recording fee payment...";
  const data = await callAdminApi("collect_fee", {
    studentId: document.getElementById("collectFeeStudentId").value.trim(),
    amount: document.getElementById("collectFeeAmount").value,
    className: document.getElementById("feeClassSelect").value,
    section: document.getElementById("feeSectionSelect").value,
    groupName: document.getElementById("feeGroupSelect").value,
    feeType: document.getElementById("feeTypeSelect").value,
    year: document.getElementById("feeYearInput").value,
    paymentMode: document.getElementById("collectFeeMode").value,
    remarks: document.getElementById("collectFeeRemarks").value.trim()
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to record fee payment.";
    return;
  }
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${data.message || "Fee recorded."} Receipt: ${data.receiptId || ""}`;
  document.getElementById("collectFeeAmount").value = "";
  document.getElementById("collectFeeRemarks").value = "";
});

document.getElementById("genCombinedMeritBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminUmMsg");
  const area = document.getElementById("printableUmArea");
  msgEl.className = "form-msg";
  msgEl.textContent = "Generating Combined Merit List...";
  const data = await callAdminApi("get_combined_merit_list", {
    exam: document.getElementById("umExamSelect").value,
    year: document.getElementById("umYearInput").value,
    className: document.getElementById("umFromClassSelect").value,
    groupName: document.getElementById("umGroupSelect").value
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to load Combined Merit List.";
    return;
  }
  const rows = data.students || [];
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `Combined Merit List ready (${rows.length} students) for Class ${data.className}.`;
  area.innerHTML = `
    <div class="marksheet-box a4-sheet bordered-marksheet">
      <div class="marksheet-head" style="text-align:center;">
        <h2 style="margin:0;font-size:19px;font-weight:800;">${escapeHtml(data.school?.name || "Juniadaha Secondary School")}</h2>
        <div class="muted">${escapeHtml(data.school?.address || "Juniadaha, Bheramara, Kushtia")}</div>
        <div style="margin-top:4px;font-weight:800;font-size:14px;">COMBINED MERIT LIST — CLASS ${escapeHtml(data.className)}</div>
        <div style="font-size:12px;">Exam: <strong>${escapeHtml(data.exam)} (${escapeHtml(data.year)})</strong> | Division: <strong>${escapeHtml(data.groupName)}</strong></div>
      </div>
      <div class="table-wrap">
        <table class="data-table pdf-tab-table">
          <thead>
            <tr>
              <th>Combined Merit</th>
              <th>Section</th>
              <th>Roll</th>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Total Marks</th>
              <th>GPA</th>
              <th>Grade</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td style="text-align:center;"><strong>${escapeHtml(r.combinedMerit)}</strong></td>
                <td style="text-align:center;">${escapeHtml(r.section || "")}</td>
                <td style="text-align:center;">${escapeHtml(r.roll || "")}</td>
                <td style="text-align:center;">${escapeHtml(r.studentId || "")}</td>
                <td><strong>${escapeHtml(r.name || "")}</strong></td>
                <td style="text-align:center;">${escapeHtml(r.total || "")}</td>
                <td style="text-align:center;">${escapeHtml(r.gpa || "")}</td>
                <td style="text-align:center;">${escapeHtml(r.grade || "")}</td>
                <td style="text-align:center;">${escapeHtml(r.status || r.result || "")}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      <div class="ms-sign-row" style="margin-top:24px;">
        <span>Academic Committee</span>
        <span>Head Teacher Signature</span>
      </div>
    </div>
  `;
});

document.getElementById("runClassUpgrade2027Btn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminUmMsg");
  msgEl.className = "form-msg";
  msgEl.textContent = "Upgrading students to Class 2027...";
  const data = await callAdminApi("class_upgrade_2027", {
    fromClass: document.getElementById("umFromClassSelect").value,
    toClass: document.getElementById("umToClassSelect").value,
    section: document.getElementById("umSectionSelect").value,
    groupName: document.getElementById("umGroupSelect").value,
    exam: document.getElementById("umExamSelect").value,
    year: document.getElementById("umYearInput").value,
    targetYear: document.getElementById("umTargetYearInput").value,
    promoteAll: document.getElementById("umPromoteAllCheckbox").checked
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Class upgrade failed.";
    return;
  }
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `Successfully upgraded ${data.upgradedCount} students from Class ${data.fromClass} to Class ${data.toClass} (${data.targetYear}).`;
});

document.getElementById("printUmAreaBtn")?.addEventListener("click", () => window.print());


document.getElementById("umFromClassSelect")?.addEventListener("change", (e) => {
  const nextCls = String((Number(e.target.value) || 0) + 1);
  const toEl = document.getElementById("umToClassSelect");
  if (toEl && ["7", "8", "9", "10"].includes(nextCls)) {
    toEl.value = nextCls;
  }
});


document.getElementById("admDownloadFormBtn")?.addEventListener("click", () => {
  const admSec = document.getElementById("admission");
  if (!admSec) {
    window.print();
    return;
  }
  document.body.classList.add("adm-print-mode");
  window.print();
  setTimeout(() => {
    document.body.classList.remove("adm-print-mode");
  }, 500);
});


document.getElementById("admLookupBtn")?.addEventListener("click", async () => {
  const inputEl = document.getElementById("admLookupInput");
  const msgEl = document.getElementById("admLookupMsg");
  const outEl = document.getElementById("admLookupResult");
  const printBtn = document.getElementById("admPrintLookupBtn");
  if (!inputEl || !msgEl || !outEl) return;

  const q = inputEl.value.trim();
  msgEl.className = "form-msg";
  outEl.innerHTML = "";
  if (printBtn) printBtn.style.display = "none";

  if (!q) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "অনুগ্রহ করে আবেদন ক্রমিক নম্বর বা জন্ম নিবন্ধন নম্বর লিখুন।";
    return;
  }

  if (!isConfiguredUrl()) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "Please set APPS_SCRIPT_URL in app.js first.";
    return;
  }

  msgEl.textContent = "আবেদন খোঁজা হচ্ছে...";
  try {
    const url = `${APPS_SCRIPT_URL}?action=lookup_admission&appNo=${encodeURIComponent(q)}`;
    const res = await fetch(url);
    const data = await res.json();
    if (!data || !data.ok || !data.application) {
      msgEl.className = "form-msg msg-err";
      msgEl.textContent = (data && data.error) || "আবেদন খুঁজে পাওয়া যায়নি।";
      return;
    }

    const app = data.application;
    msgEl.className = "form-msg msg-ok";
    msgEl.textContent = `আবেদন পাওয়া গেছে! ক্রমিক নং: ${app.ApplicationNo || q}`;
    if (printBtn) printBtn.style.display = "inline-block";

    const presentAddr = [app.PresentVillage, app.PresentPostOffice, app.PresentUpazila, app.PresentDistrict].filter(Boolean).join(", ");
    const permAddr = app.SameAsPresentAddress === "YES"
      ? `${presentAddr} (অস্থায়ী ঠিকানার অনুরূপ)`
      : [app.PermanentVillage, app.PermanentPostOffice, app.PermanentUpazila, app.PermanentDistrict].filter(Boolean).join(", ");

    outEl.innerHTML = `
      <div class="marksheet-box a4-sheet bordered-marksheet adm-found-sheet">
        <div class="adm-bismillah">বিসমিল্লাহির রহমানির রাহিম</div>
        <div class="adm-school-banner" style="margin-bottom:12px;padding-bottom:8px;">
          <h2 style="font-size:20px;">জুনিয়াদহ মাধ্যমিক বিদ্যালয়</h2>
          <div class="adm-submeta">স্থাপিতঃ ১৮৭২ খ্রি. | EIIN: 117465 | শিক্ষাবর্ষ: ${escapeHtml(app.Session || "2027")}</div>
          <div class="adm-form-badge">ভর্তির আবেদন কপি ও স্ট্যাটাস</div>
        </div>

        <div class="adm-found-top">
          <div>
            <div><strong>ক্রমিক নং:</strong> ${escapeHtml(app.ApplicationNo || "")}</div>
            <div><strong>আবেদনের স্ট্যাটাস:</strong> <span class="badge badge-soft">${escapeHtml(data.status || "Submitted / Pending Review")}</span></div>
            <div><strong>ভর্তিচ্ছু শ্রেণি:</strong> ${escapeHtml(app.ClassApplying || "")} ${app.Group ? `(${escapeHtml(app.Group)})` : ""}</div>
          </div>
          ${app.PhotoUrl ? `<img src="${escapeHtml(app.PhotoUrl)}" alt="Student Photo" class="adm-found-photo" />` : ""}
        </div>

        <table class="data-table pdf-tab-table" style="margin-top:10px;">
          <tbody>
            <tr><th>ছাত্র/ছাত্রীর নাম (বাংলায়)</th><td><strong>${escapeHtml(app.StudentNameBn || app.StudentName || "")}</strong></td><th>নাম (ইংরেজীতে)</th><td>${escapeHtml(app.StudentNameEn || "")}</td></tr>
            <tr><th>পিতার নাম (বাংলায়)</th><td>${escapeHtml(app.FatherNameBn || app.FatherName || "")}</td><th>পিতার নাম (ইংরেজীতে)</th><td>${escapeHtml(app.FatherNameEn || "")}</td></tr>
            <tr><th>পিতার পেশা ও আয়</th><td>${escapeHtml(app.FatherOccupation || "")} ${app.FatherIncome ? `(${escapeHtml(app.FatherIncome)})` : ""}</td><th>পিতার NID</th><td>${escapeHtml(app.FatherNID || "")}</td></tr>
            <tr><th>মাতার নাম (বাংলায়)</th><td>${escapeHtml(app.MotherNameBn || app.MotherName || "")}</td><th>মাতার নাম (ইংরেজীতে)</th><td>${escapeHtml(app.MotherNameEn || "")}</td></tr>
            <tr><th>মাতার পেশা</th><td>${escapeHtml(app.MotherOccupation || "")}</td><th>মাতার NID</th><td>${escapeHtml(app.MotherNID || "")}</td></tr>
            <tr><th>জন্ম তারিখ</th><td>${escapeHtml(app.DOB || "")}</td><th>বয়স (০১ জানুয়ারি)</th><td>${escapeHtml(app.AgeAsOfJan1 || "")}</td></tr>
            <tr><th>জন্ম নিবন্ধন নং</th><td>${escapeHtml(app.BirthRegNo || "")}</td><th>রক্তের গ্রুপ / ধর্ম</th><td>${escapeHtml(app.BloodGroup || "-")} / ${escapeHtml(app.Religion || "")}</td></tr>
            <tr><th>মোবাইল নং</th><td>${escapeHtml(app.Mobile || "")}</td><th>পূর্ববর্তী বিদ্যালয়</th><td>${escapeHtml(app.PrevSchool || "")}</td></tr>
            <tr><th>অস্থায়ী ঠিকানা</th><td colspan="3">${escapeHtml(presentAddr)}</td></tr>
            <tr><th>স্থায়ী ঠিকানা</th><td colspan="3">${escapeHtml(permAddr)}</td></tr>
          </tbody>
        </table>
      </div>
    `;
  } catch (err) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "আবেদন খুঁজতে সমস্যা হয়েছে। আবার চেষ্টা করুন।";
  }
});

document.getElementById("admPrintLookupBtn")?.addEventListener("click", () => {
  document.body.classList.add("adm-print-mode");
  window.print();
  setTimeout(() => {
    document.body.classList.remove("adm-print-mode");
  }, 500);
});


function setPortalElementsHiddenForAdmission(hideOthers) {
  const selectorsToHide = [
    "header.topbar",
    "section.hero",
    "#notices",
    "#result",
    "#teachers",
    "#gallery",
    "#contact",
    "#admin",
    "footer.footer"
  ];
  selectorsToHide.forEach((sel) => {
    document.querySelectorAll(sel).forEach((el) => {
      el.style.display = hideOthers ? "none" : "";
    });
  });
  document.body.classList.toggle("admission-only-view", Boolean(hideOthers));
}

function openAdmission2027Section(scrollToSec = true) {
  const sec = document.getElementById("admission");
  if (!sec) return;
  setPortalElementsHiddenForAdmission(true);
  sec.style.display = "block";
  if (scrollToSec) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function closeAdmission2027Section() {
  const sec = document.getElementById("admission");
  if (sec) sec.style.display = "none";
  setPortalElementsHiddenForAdmission(false);
}

document.getElementById("openAdmission2027Btn")?.addEventListener("click", (e) => {
  e.preventDefault();
  openAdmission2027Section(true);
});

document.querySelectorAll('a[href="#admission"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault();
    openAdmission2027Section(true);
  });
});

document.getElementById("closeAdmission2027Btn")?.addEventListener("click", () => {
  closeAdmission2027Section();
});

if (window.location.hash === "#admission") {
  openAdmission2027Section(false);
}


let cachedStudentListRows = [];

function renderStudentListTable(data) {
  const area = document.getElementById("printableStudentListArea");
  if (!area) return;
  const rows = data.students || [];
  area.innerHTML = `
    <div id="studentListA4Card" class="marksheet-box a4-sheet bordered-marksheet">
      <div class="marksheet-head" style="text-align:center;">
        <h2 style="margin:0;font-size:19px;font-weight:800;">${escapeHtml(data.school?.name || "Juniadaha Secondary School")}</h2>
        <div class="muted">${escapeHtml(data.school?.address || "Juniadaha, Bheramara, Kushtia")}</div>
        <div style="margin-top:4px;font-weight:800;font-size:14px;">STUDENT LIST</div>
        <div style="font-size:12px;">Class: <strong>${escapeHtml(data.className || "All")}</strong> | Section: <strong>${escapeHtml(data.section || "All")}</strong> | Division: <strong>${escapeHtml(data.groupName || "All")}</strong> | Total: <strong>${rows.length}</strong></div>
      </div>
      <div class="table-wrap">
        <table class="data-table pdf-tab-table">
          <thead>
            <tr>
              <th>SL</th>
              <th>Name</th>
              <th>Father Name</th>
              <th>Mother Name</th>
              <th>Class</th>
              <th>Roll</th>
              <th>Section</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map((st, idx) => `
              <tr>
                <td style="text-align:center;">${idx + 1}</td>
                <td style="text-align:left;"><strong>${escapeHtml(st.name || "")}</strong></td>
                <td style="text-align:left;">${escapeHtml(st.fatherName || "")}</td>
                <td style="text-align:left;">${escapeHtml(st.motherName || "")}</td>
                <td style="text-align:center;">${escapeHtml(st.className || "")}</td>
                <td style="text-align:center;">${escapeHtml(st.roll || "")}</td>
                <td style="text-align:center;">${escapeHtml(st.section || "")}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      <div class="ms-sign-row" style="margin-top:26px;">
        <span>Class Teacher / Office Assistant</span>
        <span>Head Teacher Signature</span>
      </div>
    </div>
  `;
}

async function fetchStudentListData() {
  const msgEl = document.getElementById("studentListMsg");
  msgEl.className = "form-msg";
  msgEl.textContent = "শিক্ষার্থী তালিকা লোড হচ্ছে...";
  const data = await callAdminApi("get_student_list", {
    className: document.getElementById("stListClassSelect")?.value || "",
    section: document.getElementById("stListSectionSelect")?.value || "",
    groupName: document.getElementById("stListGroupSelect")?.value || ""
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "শিক্ষার্থী তালিকা লোড করা যায়নি।";
    return null;
  }
  cachedStudentListRows = data.students || [];
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `মোট ${cachedStudentListRows.length} জন শিক্ষার্থীর তালিকা প্রস্তুত।`;
  renderStudentListTable(data);
  return data;
}

document.getElementById("loadStudentListBtn")?.addEventListener("click", async () => {
  await fetchStudentListData();
});

document.getElementById("downloadStudentListCsvBtn")?.addEventListener("click", async () => {
  const data = await fetchStudentListData();
  if (!data) return;
  const rows = data.students || [];
  const headers = ["SL", "Name", "Father Name", "Mother Name", "Class", "Roll", "Section"];
  const csvLines = [headers.join(",")];
  rows.forEach((st, idx) => {
    const vals = [
      idx + 1,
      st.name || "",
      st.fatherName || "",
      st.motherName || "",
      st.className || "",
      st.roll || "",
      st.section || ""
    ].map(v => `"${String(v).replace(/"/g, '""')}"`);
    csvLines.push(vals.join(","));
  });
  const blob = new Blob(["﻿" + csvLines.join("
")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const clsTag = (document.getElementById("stListClassSelect")?.value || "All");
  const secTag = (document.getElementById("stListSectionSelect")?.value || "All").replace(/\s+/g, "_");
  a.href = url;
  a.download = `Student_List_Class_${clsTag}_${secTag}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

document.getElementById("printStudentListBtn")?.addEventListener("click", async () => {
  if (!cachedStudentListRows.length) {
    const data = await fetchStudentListData();
    if (!data) return;
  }
  document.body.classList.add("stlist-print-mode");
  window.print();
  setTimeout(() => {
    document.body.classList.remove("stlist-print-mode");
  }, 500);
});
