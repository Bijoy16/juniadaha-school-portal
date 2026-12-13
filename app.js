// আপনার Deployed Google Apps Script Web App URL এখানে বসান
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxYcywBI3GEaehnB5T7rV8Bs4zka58MfUw7h4cI4shineVRXtmo9udCVMfiWDxAGGP_/exec";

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
    outEl.innerHTML = `
      <div class="result-card">
        <h3>${escapeHtml(r.name)} (${escapeHtml(r.exam)} ${escapeHtml(r.year)})</h3>
        <p class="muted">শ্রেণি: ${escapeHtml(r.className)}${r.section ? ` | শাখা: ${escapeHtml(r.section)}` : ""}${r.group ? ` | বিভাগ: ${escapeHtml(r.group)}` : ""} | রোল: ${escapeHtml(r.roll)} | আইডি: ${escapeHtml(r.studentId)}</p>
        <div class="result-grid">
          <div class="result-stat"><span>স্ট্যাটাস</span><strong>${escapeHtml(r.resultStatus)}</strong></div>
          <div class="result-stat"><span>GPA</span><strong>${escapeHtml(r.gpa)}</strong></div>
          <div class="result-stat"><span>গ্রেড</span><strong>${escapeHtml(r.grade)}</strong></div>
          <div class="result-stat"><span>মোট নম্বর</span><strong>${escapeHtml(r.total === 0 || r.total ? r.total : 0)}</strong></div>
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
    msgEl.textContent = "আগে app.js ফাইলে APPS_SCRIPT_URL সেট করুন।";
    return;
  }
  msgEl.className = "form-msg";
  msgEl.textContent = "লগইন যাচাই করা হচ্ছে...";
  ADMIN_PASS = pw;
  try {
    const data = await callAdminApi("login");
    if (data && data.ok) {
      sessionStorage.setItem("JHS_ADMIN_PASS", pw);
      msgEl.className = "form-msg msg-ok";
      msgEl.textContent = data.message || "লগইন সফল হয়েছে।";
      showAdminLoggedInUI();
    } else {
      showAdminLoggedOutUI();
      msgEl.className = "form-msg msg-err";
      msgEl.textContent = (data && data.error) || "লগইন ব্যর্থ হয়েছে।";
    }
  } catch (err) {
    showAdminLoggedOutUI();
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "সার্ভারের সাথে সংযোগ করা যায়নি।";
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
  msgEl.textContent = "শিক্ষার্থী ও বিষয় লোড হচ্ছে...";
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
  wrap.innerHTML = `<p class="muted">লোড হচ্ছে...</p>`;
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
  wrap.innerHTML = `<p class="muted">লোড হচ্ছে...</p>`;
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
