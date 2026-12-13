const API_URL = "https://script.google.com/macros/s/AKfycbww4Gs8O_GBPFCALtJi0VOLbM1f2b1iN6lnqMP97yjvi9KSF8B82H786lUzyE0xdLpv/exec";

let ADMIN_PASSWORD = "";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function callPublicApi(paramsObj) {
  const qs = new URLSearchParams(paramsObj).toString();
  const res = await fetch(`${API_URL}?${qs}`);
  return await res.json();
}

async function callAdminApi(op, extra = {}) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ op, password: ADMIN_PASSWORD, ...extra })
  });
  return await res.json();
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = err => reject(err);
    reader.readAsDataURL(file);
  });
}

async function uploadPhotoIfSelected(fileInputId, urlInputId) {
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
    if (urlEl) urlEl.value = up.url || up.photoUrl || "";
    return up.url || up.photoUrl || "";
  }
  return urlEl ? urlEl.value.trim() : "";
}

// Navbar toggle
document.getElementById("navToggle")?.addEventListener("click", () => {
  document.getElementById("navLinks")?.classList.toggle("open");
});

// Load portal notices, teachers, gallery
let allNotices = [];
function renderNotices(category = "All") {
  const wrap = document.getElementById("noticesList");
  if (!wrap) return;
  const filtered = category === "All"
    ? allNotices
    : allNotices.filter(n => String(n.Category || "").toLowerCase() === category.toLowerCase());
  if (!filtered.length) {
    wrap.innerHTML = `<div class="card">No notices available in this category.</div>`;
    return;
  }
  wrap.innerHTML = filtered.map(n => `
    <div class="card">
      <span class="badge">${escapeHtml(n.Category || "General")}</span>
      <h3>${escapeHtml(n.Title || "")}</h3>
      <p class="muted">${escapeHtml(n.Date || "")}</p>
      <p>${escapeHtml(n.Details || "")}</p>
    </div>
  `).join("");
}

document.querySelectorAll("#noticeFilters .chip").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("#noticeFilters .chip").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderNotices(btn.getAttribute("data-category"));
  });
});

async function loadPortalData() {
  try {
    const data = await callPublicApi({ action: "portal" });
    if (!data || !data.ok) return;
    allNotices = Array.isArray(data.notices) ? data.notices : [];
    renderNotices("All");

    const tWrap = document.getElementById("teachersList");
    const teachers = Array.isArray(data.teachers) ? data.teachers : [];
    if (tWrap) {
      tWrap.innerHTML = teachers.length ? teachers.map(t => `
        <div class="card">
          ${t.PhotoUrl ? `<img src="${escapeHtml(t.PhotoUrl)}" alt="${escapeHtml(t.Name)}" class="person-photo" onerror="this.style.display='none'" />` : ""}
          <h3>${escapeHtml(t.Name || "")}</h3>
          <p><strong>${escapeHtml(t.Designation || "")}</strong></p>
          ${t.Subject ? `<p class="muted">${escapeHtml(t.Subject)}</p>` : ""}
          ${t.Phone ? `<p class="muted">${escapeHtml(t.Phone)}</p>` : ""}
        </div>
      `).join("") : `<div class="card">No teacher records found.</div>`;
    }

    const gWrap = document.getElementById("galleryList");
    const gallery = Array.isArray(data.gallery) ? data.gallery : [];
    if (gWrap) {
      gWrap.innerHTML = gallery.length ? gallery.map(g => `
        <div class="card">
          ${g.ImageUrl ? `<img src="${escapeHtml(g.ImageUrl)}" alt="${escapeHtml(g.Title)}" class="gallery-img" onerror="this.style.display='none'" />` : ""}
          <h4>${escapeHtml(g.Title || "")}</h4>
          ${g.Caption ? `<p class="muted">${escapeHtml(g.Caption)}</p>` : ""}
        </div>
      `).join("") : `<div class="card">No gallery items found.</div>`;
    }
  } catch (err) {
    console.error(err);
  }
}
loadPortalData();

// Result Search + Marksheet Display
document.getElementById("resultSearchForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const out = document.getElementById("resultOutput");
  out.innerHTML = `<div class="card">Searching result...</div>`;
  const fd = new FormData(e.target);
  const params = {
    action: "result",
    exam: fd.get("exam"),
    year: fd.get("year"),
    className: fd.get("className"),
    section: fd.get("section") || "",
    groupName: fd.get("groupName") || "",
    roll: fd.get("roll")
  };
  const res = await callPublicApi(params);
  if (!res || !res.ok || !res.result) {
    out.innerHTML = `<div class="card msg-err">${escapeHtml((res && res.error) || "Result not found.")}</div>`;
    return;
  }
  const r = res.result;
  const subs = Array.isArray(r.marksheetSubjects) ? r.marksheetSubjects : [];
  out.innerHTML = `
    <div class="card result-card">
      <h3>${escapeHtml(r.name || "")} (Roll: ${escapeHtml(r.roll || "")})</h3>
      <p class="muted">Student ID: ${escapeHtml(r.studentId || "")} | Class: ${escapeHtml(r.className || "")} | Section: ${escapeHtml(r.section || "")} | Division: ${escapeHtml(r.group || "")} | ${escapeHtml(r.exam)} (${escapeHtml(r.year)})</p>
      <div class="result-grid">
        <div class="result-stat"><span>Result</span><strong>${escapeHtml(r.resultStatus || "")}</strong></div>
        <div class="result-stat"><span>GPA</span><strong>${escapeHtml(r.gpa || "0.00")}</strong></div>
        <div class="result-stat"><span>Grade</span><strong>${escapeHtml(r.grade || "-")}</strong></div>
        <div class="result-stat"><span>Total Marks</span><strong>${escapeHtml(r.total ?? 0)}</strong></div>
        <div class="result-stat"><span>Merit</span><strong>${escapeHtml(r.merit || "-")}</strong></div>
      </div>
      ${subs.length ? `
        <div class="table-wrap" style="margin-top:14px;">
          <table class="data-table">
            <thead>
              <tr><th>Subject</th><th>CQ</th><th>MCQ</th><th>Practical</th><th>Total</th><th>Grade</th></tr>
            </thead>
            <tbody>
              ${subs.map(s => `
                <tr>
                  <td>${escapeHtml(s.name || "")}</td>
                  <td>${escapeHtml(s.cq ?? 0)}</td>
                  <td>${escapeHtml(s.mcq ?? 0)}</td>
                  <td>${escapeHtml(s.practical ?? 0)}</td>
                  <td><strong>${escapeHtml(s.total ?? 0)}</strong></td>
                  <td>${escapeHtml(s.grade || "-")}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : ""}
    </div>
  `;
});

// Contact Form
document.getElementById("contactForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("contactMsg");
  msgEl.textContent = "Sending message...";
  const fd = new FormData(e.target);
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({
      op: "send_message",
      senderName: fd.get("senderName"),
      senderContact: fd.get("senderContact"),
      message: fd.get("message")
    })
  }).then(r => r.json());
  msgEl.className = "form-msg " + (res.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = res.message || res.error || "Submitted.";
  if (res.ok) e.target.reset();
});

// Admin Login & Tabs
document.getElementById("adminLoginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const pass = document.getElementById("adminPasswordInput").value;
  const msg = document.getElementById("adminLoginMsg");
  msg.textContent = "Logging in...";
  ADMIN_PASSWORD = pass;
  const res = await callAdminApi("login");
  if (!res || !res.ok) {
    ADMIN_PASSWORD = "";
    msg.className = "form-msg msg-err";
    msg.textContent = (res && res.error) || "Invalid admin password.";
    return;
  }
  msg.textContent = "";
  document.getElementById("adminLoginBox").classList.add("hidden");
  document.getElementById("adminDashboard").classList.remove("hidden");
});

document.getElementById("adminLogoutBtn")?.addEventListener("click", () => {
  ADMIN_PASSWORD = "";
  document.getElementById("adminDashboard").classList.add("hidden");
  document.getElementById("adminLoginBox").classList.remove("hidden");
  document.getElementById("adminPasswordInput").value = "";
});

document.querySelectorAll(".admin-tab").forEach(tabBtn => {
  tabBtn.addEventListener("click", () => {
    document.querySelectorAll(".admin-tab").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".admin-tab-panel").forEach(p => p.classList.remove("active"));
    tabBtn.classList.add("active");
    const targetId = tabBtn.getAttribute("data-tab");
    document.getElementById(targetId)?.classList.add("active");
  });
});

// Add / Edit Student & Photo Upload
document.getElementById("loadStudentBtn")?.addEventListener("click", async () => {
  const sid = document.getElementById("lookupStudentId").value.trim();
  const roll = document.getElementById("lookupStudentRoll").value.trim();
  const className = document.getElementById("stClass").value;
  const msgEl = document.getElementById("adminStudentMsg");
  msgEl.textContent = "Loading student...";
  const res = await callAdminApi("get_student", { studentId: sid, roll: roll, className: className });
  if (!res || !res.ok || !res.student) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (res && res.error) || "Student not found.";
    return;
  }
  const s = res.student;
  document.getElementById("stStudentId").value = s.StudentID || "";
  document.getElementById("stRoll").value = s.Roll || "";
  document.getElementById("stName").value = s.Name || "";
  document.getElementById("stFatherName").value = s.FatherName || "";
  document.getElementById("stMotherName").value = s.MotherName || "";
  if (s.Class) document.getElementById("stClass").value = s.Class;
  if (s.Section) document.getElementById("stSection").value = s.Section;
  if (s.Group) document.getElementById("stGroup").value = s.Group;
  document.getElementById("stRegNo").value = s.RegistrationNo || "";
  document.getElementById("stBloodGroup").value = s.BloodGroup || "";
  document.getElementById("stPhone").value = s.GuardianPhone || "";
  if (s.Status) document.getElementById("stStatus").value = s.Status;
  document.getElementById("stPhotoUrl").value = s.PhotoURL || "";
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `Loaded student: ${s.Name} (${s.StudentID}). Edit fields and click Save Student.`;
});

document.getElementById("clearStudentFormBtn")?.addEventListener("click", () => {
  document.getElementById("adminStudentForm")?.reset();
  document.getElementById("adminStudentMsg").textContent = "Form cleared for a new student.";
});

document.getElementById("stUploadPhotoBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminStudentMsg");
  try {
    msgEl.textContent = "Uploading photo...";
    const url = await uploadPhotoIfSelected("stPhotoFile", "stPhotoUrl");
    msgEl.className = "form-msg msg-ok";
    msgEl.textContent = url ? "Photo uploaded to Drive and URL populated." : "Please select a photo file first.";
  } catch (err) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = err.message || "Photo upload failed.";
  }
});

document.getElementById("adminStudentForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("adminStudentMsg");
  try {
    msgEl.textContent = "Saving student...";
    const photoUrl = await uploadPhotoIfSelected("stPhotoFile", "stPhotoUrl");
    const res = await callAdminApi("save_student", {
      studentId: document.getElementById("stStudentId").value.trim(),
      roll: document.getElementById("stRoll").value.trim(),
      name: document.getElementById("stName").value.trim(),
      fatherName: document.getElementById("stFatherName").value.trim(),
      motherName: document.getElementById("stMotherName").value.trim(),
      className: document.getElementById("stClass").value,
      section: document.getElementById("stSection").value,
      groupName: document.getElementById("stGroup").value,
      registrationNo: document.getElementById("stRegNo").value.trim(),
      bloodGroup: document.getElementById("stBloodGroup").value.trim(),
      guardianPhone: document.getElementById("stPhone").value.trim(),
      status: document.getElementById("stStatus").value,
      photoUrl: photoUrl
    });
    msgEl.className = "form-msg " + (res.ok ? "msg-ok" : "msg-err");
    msgEl.textContent = res.message || res.error || "Saved.";
  } catch (err) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = err.message || "Error saving student.";
  }
});

// Marks Entry
document.getElementById("loadMarksBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminMarksMsg");
  const wrap = document.getElementById("marksTableWrap");
  msgEl.textContent = "Loading students for marks entry...";
  const res = await callAdminApi("get_marks_students", {
    exam: document.getElementById("marksExamSelect").value,
    year: document.getElementById("marksYearInput").value.trim(),
    className: document.getElementById("marksClassSelect").value,
    section: document.getElementById("marksSectionInput").value,
    groupName: document.getElementById("marksGroupSelect").value,
    subjectCode: document.getElementById("marksSubjectCodeInput").value.trim()
  });
  if (!res || !res.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (res && res.error) || "Failed to load students.";
    return;
  }
  const rows = res.students || [];
  wrap.innerHTML = `
    <table class="data-table" id="marksEntryTable">
      <thead>
        <tr><th>Roll</th><th>Student ID</th><th>Name</th><th>CQ</th><th>MCQ</th><th>Practical</th></tr>
      </thead>
      <tbody>
        ${rows.map(r => `
          <tr data-sid="${escapeHtml(r.studentId || r.StudentID || "")}">
            <td>${escapeHtml(r.roll || r.Roll || "")}</td>
            <td>${escapeHtml(r.studentId || r.StudentID || "")}</td>
            <td>${escapeHtml(r.name || r.Name || "")}</td>
            <td><input type="number" class="m-cq" value="${escapeHtml(r.cq ?? "")}" style="width:70px;" /></td>
            <td><input type="number" class="m-mcq" value="${escapeHtml(r.mcq ?? "")}" style="width:70px;" /></td>
            <td><input type="number" class="m-prac" value="${escapeHtml(r.practical ?? "")}" style="width:70px;" /></td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `;
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${rows.length} students loaded.`;
});

document.getElementById("saveMarksBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminMarksMsg");
  const items = [];
  document.querySelectorAll("#marksEntryTable tbody tr").forEach(tr => {
    items.push({
      studentId: tr.getAttribute("data-sid"),
      cq: tr.querySelector(".m-cq")?.value ?? "",
      mcq: tr.querySelector(".m-mcq")?.value ?? "",
      practical: tr.querySelector(".m-prac")?.value ?? ""
    });
  });
  const res = await callAdminApi("save_marks", {
    exam: document.getElementById("marksExamSelect").value,
    year: document.getElementById("marksYearInput").value.trim(),
    className: document.getElementById("marksClassSelect").value,
    section: document.getElementById("marksSectionInput").value,
    groupName: document.getElementById("marksGroupSelect").value,
    subjectCode: document.getElementById("marksSubjectCodeInput").value.trim(),
    marks: items
  });
  msgEl.className = "form-msg " + (res.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = res.message || res.error || "Marks saved.";
});

// Tabulation & Marksheet
function renderMarksheetHtml(schoolName, schoolAddr, exam, year, st, logoUrl, fallbackClass, fallbackSection) {
  const subs = Array.isArray(st.marksheetSubjects) ? st.marksheetSubjects : [];
  const clsVal = st.className || fallbackClass || "";
  const secVal = st.section || fallbackSection || "";
  return `
    <div class="marksheet-box a4-sheet">
      <div class="marksheet-head">
        <div class="ms-head-flex">
          ${logoUrl ? `<img src="${escapeHtml(logoUrl)}" alt="Logo" class="ms-school-logo" onerror="this.style.display='none'" />` : ""}
          <div class="ms-head-center">
            <h2 class="ms-school-title">${escapeHtml(schoolName || "Juniadaha Secondary School")}</h2>
            <div class="muted">${escapeHtml(schoolAddr || "Juniadaha, Bheramara, Kushtia")} • ESTD: 1872 | EIIN NO: 117465</div>
            <div style="margin-top:4px;font-weight:700;">ACADEMIC TRANSCRIPT/MARKSHEET</div>
            <div class="muted">${escapeHtml(exam)} - ${escapeHtml(year)}</div>
          </div>
          ${st.photoUrl ? `<img src="${escapeHtml(st.photoUrl)}" alt="Photo" class="ms-student-photo" onerror="this.style.display='none'" />` : `<div class="ms-student-photo-placeholder">PHOTO</div>`}
        </div>
      </div>
      <div class="ms-meta-grid">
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
      <table class="data-table">
        <thead>
          <tr>
            <th>Subject</th><th>Full Marks</th><th>CQ</th><th>MCQ</th><th>Practical</th><th>Total</th><th>Grade</th><th>Result</th>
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
      <div class="muted" style="text-align:center;font-size:11px;margin-top:8px;">This is a computer-generated marksheet. Verify with the school authority.</div>
    </div>
  `;
}

function renderTabulationHtml(data) {
  const subjects = Array.isArray(data.subjects) ? data.subjects : [];
  const students = Array.isArray(data.students) ? data.students : [];
  return `
    <div class="marksheet-box">
      <div class="marksheet-head">
        <h4 style="margin:0;">${escapeHtml(data.school?.name || "Juniadaha Secondary School")}</h4>
        <div class="muted">${escapeHtml(data.school?.address || "Juniadaha, Bheramara, Kushtia")}</div>
        <div style="margin-top:4px;font-weight:700;">TABULATION SHEET</div>
        <div class="muted">${escapeHtml(data.exam)} - ${escapeHtml(data.year)} | Class: ${escapeHtml(data.className)} | Section: ${escapeHtml(data.section || "All")} | Group: ${escapeHtml(data.groupName || "All")}</div>
      </div>
      <div class="table-wrap">
        <table class="data-table tab-sheet-table">
          <thead>
            <tr>
              <th>Merit</th><th>Roll</th><th>Student Name</th>
              ${subjects.map(sub => `<th>${escapeHtml(sub.name)} (${escapeHtml(sub.full || "")})</th>`).join("")}
              <th>Total</th><th>GPA</th><th>Grade</th><th>Result</th>
            </tr>
          </thead>
          <tbody>
            ${students.map(st => {
              const byCode = {};
              (st.subjects || []).forEach(s => { byCode[s.code] = s; });
              return `
                <tr>
                  <td>${escapeHtml(st.merit || "")}</td>
                  <td>${escapeHtml(st.roll || "")}</td>
                  <td><strong>${escapeHtml(st.name || "")}</strong></td>
                  ${subjects.map(sub => {
                    const item = byCode[sub.code];
                    if (!item || item.selected === false) return `<td></td>`;
                    return `<td>${escapeHtml(item.total ?? 0)}${item.grade ? ` (${escapeHtml(item.grade)})` : ""}</td>`;
                  }).join("")}
                  <td><strong>${escapeHtml(st.total ?? 0)}</strong></td>
                  <td>${escapeHtml(st.gpa || "0.00")}</td>
                  <td>${escapeHtml(st.grade || "-")}</td>
                  <td><strong>${escapeHtml(st.result || "")}</strong></td>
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
  msgEl.textContent = "Loading tabulation sheet...";
  const data = await callAdminApi("get_tabulation_bundle", {
    exam: document.getElementById("sheetExamSelect").value,
    year: document.getElementById("sheetYearInput").value,
    className: document.getElementById("sheetClassSelect").value,
    section: document.getElementById("sheetSectionInput").value,
    groupName: document.getElementById("sheetGroupSelect").value
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to load tabulation.";
    return;
  }
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `Tabulation ready (${(data.students || []).length} students). Press Ctrl+P to print.`;
  area.innerHTML = renderTabulationHtml(data);
});

document.getElementById("downloadTabulationCsvBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminSheetsMsg");
  msgEl.textContent = "Generating CSV...";
  const data = await callAdminApi("get_tabulation_bundle", {
    exam: document.getElementById("sheetExamSelect").value,
    year: document.getElementById("sheetYearInput").value,
    className: document.getElementById("sheetClassSelect").value,
    section: document.getElementById("sheetSectionInput").value,
    groupName: document.getElementById("sheetGroupSelect").value
  });
  if (!data || !data.ok || !data.csv) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "CSV generation failed.";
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
  msgEl.textContent = "Tabulation CSV downloaded.";
});

document.getElementById("previewSingleMarksheetBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminSheetsMsg");
  const area = document.getElementById("printableMarksheetsArea");
  const qVal = document.getElementById("sheetSingleRollInput").value.trim();
  if (!qVal) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = "Enter Roll or Student ID for single marksheet.";
    return;
  }
  msgEl.textContent = "Loading marksheet...";
  const data = await callAdminApi("get_tabulation_bundle", {
    exam: document.getElementById("sheetExamSelect").value,
    year: document.getElementById("sheetYearInput").value,
    className: document.getElementById("sheetClassSelect").value,
    section: document.getElementById("sheetSectionInput").value,
    groupName: document.getElementById("sheetGroupSelect").value,
    roll: qVal,
    studentId: qVal
  });
  if (!data || !data.ok || !data.singleStudent) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Marksheet not found.";
    return;
  }
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = "Single marksheet ready. Press Ctrl+P to print.";
  area.innerHTML = renderMarksheetHtml(data.school?.name, data.school?.address, data.exam, data.year, data.singleStudent, data.school?.logoUrl, data.className, data.section);
});

document.getElementById("previewAllMarksheetsBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminSheetsMsg");
  const area = document.getElementById("printableMarksheetsArea");
  msgEl.textContent = "Loading all marksheets...";
  const data = await callAdminApi("get_tabulation_bundle", {
    exam: document.getElementById("sheetExamSelect").value,
    year: document.getElementById("sheetYearInput").value,
    className: document.getElementById("sheetClassSelect").value,
    section: document.getElementById("sheetSectionInput").value,
    groupName: document.getElementById("sheetGroupSelect").value
  });
  if (!data || !data.ok || !(data.students || []).length) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "No marksheets found.";
    return;
  }
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${data.students.length} marksheets ready. Press Ctrl+P to print or save PDF.`;
  area.innerHTML = data.students.map(st => renderMarksheetHtml(data.school?.name, data.school?.address, data.exam, data.year, st, data.school?.logoUrl, data.className, data.section)).join("");
});

// Admit Card, Exam Attendance & Seat Card
document.getElementById("genAdmitCardBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminAaMsg");
  const area = document.getElementById("printableAaArea");
  msgEl.textContent = "Generating admit cards...";
  const data = await callAdminApi("get_admit_cards", {
    exam: document.getElementById("aaExamSelect").value,
    year: document.getElementById("aaYearInput").value,
    className: document.getElementById("aaClassSelect").value,
    section: document.getElementById("aaSectionInput").value || "A",
    groupName: document.getElementById("aaGroupSelect").value,
    rollFrom: document.getElementById("aaRollFrom").value.trim(),
    rollTo: document.getElementById("aaRollTo").value.trim()
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to generate admit cards.";
    return;
  }
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${(data.students || []).length} admit cards ready.`;
  area.innerHTML = (data.students || []).map(st => `
    <div class="admit-card a4-sheet">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
        <div>
          <h3 style="margin:0;">${escapeHtml(data.school || "Juniadaha Secondary School")} — ADMIT CARD</h3>
          <div class="muted">${escapeHtml(data.exam)} (${escapeHtml(data.year)}) | Class: ${escapeHtml(st.Class)} | Section: ${escapeHtml(st.Section)}</div>
          <p style="margin:6px 0 0;"><strong>Name:</strong> ${escapeHtml(st.Name)} | <strong>Roll:</strong> ${escapeHtml(st.Roll)} | <strong>ID:</strong> ${escapeHtml(st.StudentID)}</p>
        </div>
        ${st.PhotoURL ? `<img src="${escapeHtml(st.PhotoURL)}" alt="Photo" class="id-card-photo" onerror="this.style.display='none'" />` : ""}
      </div>
    </div>
  `).join("");
});

document.getElementById("genExamAttBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminAaMsg");
  const area = document.getElementById("printableAaArea");
  msgEl.textContent = "Generating exam attendance sheet...";
  const data = await callAdminApi("get_exam_attendance", {
    exam: document.getElementById("aaExamSelect").value,
    year: document.getElementById("aaYearInput").value,
    className: document.getElementById("aaClassSelect").value,
    section: document.getElementById("aaSectionInput").value || "A",
    groupName: document.getElementById("aaGroupSelect").value,
    rollFrom: document.getElementById("aaRollFrom").value.trim(),
    rollTo: document.getElementById("aaRollTo").value.trim()
  });
  if (!data || !data.ok || !data.data) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to generate attendance sheet.";
    return;
  }
  const d = data.data;
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = "Exam attendance sheet ready.";
  area.innerHTML = `
    <div class="marksheet-box a4-sheet">
      <h3 style="margin:0 0 6px;">${escapeHtml(d.school || "Juniadaha Secondary School")} — EXAM ATTENDANCE SHEET</h3>
      <p class="muted">Exam: ${escapeHtml(d.exam || "")} (${escapeHtml(d.year || "")}) | Class: ${escapeHtml(d.className || "")} | Section: ${escapeHtml(d.section || "")}</p>
      <table class="data-table">
        <thead><tr><th>Roll</th><th>Student ID</th><th>Name</th><th>Signature</th></tr></thead>
        <tbody>
          ${(d.students || []).map(s => `
            <tr><td>${escapeHtml(s.Roll)}</td><td>${escapeHtml(s.StudentID)}</td><td>${escapeHtml(s.Name)}</td><td></td></tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
});

document.getElementById("genSeatCardBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminAaMsg");
  const area = document.getElementById("printableAaArea");
  msgEl.textContent = "Generating seat cards...";
  const data = await callAdminApi("get_admit_cards", {
    exam: document.getElementById("aaExamSelect").value,
    year: document.getElementById("aaYearInput").value,
    className: document.getElementById("aaClassSelect").value,
    section: document.getElementById("aaSectionInput").value || "A",
    groupName: document.getElementById("aaGroupSelect").value,
    rollFrom: document.getElementById("aaRollFrom").value.trim(),
    rollTo: document.getElementById("aaRollTo").value.trim()
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to generate seat cards.";
    return;
  }
  const cards = data.students || [];
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${cards.length} seat cards ready.`;
  area.innerHTML = `
    <div class="seat-card-grid">
      ${cards.map(st => `
        <div class="seat-card">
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

document.getElementById("printAaBtn")?.addEventListener("click", () => window.print());

// Regular Daily Attendance
document.getElementById("loadDailyAttBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("adminDailyAttMsg");
  const wrap = document.getElementById("dailyAttTableWrap");
  msgEl.textContent = "Loading students...";
  const data = await callAdminApi("get_daily_attendance", {
    date: document.getElementById("dailyAttDate").value,
    className: document.getElementById("dailyAttClass").value,
    section: document.getElementById("dailyAttSection").value,
    groupName: document.getElementById("dailyAttGroup").value
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to load students.";
    return;
  }
  const list = data.students || [];
  wrap.innerHTML = `
    <table class="data-table" id="dailyAttTable">
      <thead><tr><th>Roll</th><th>Student ID</th><th>Name</th><th>Section</th><th>Status</th></tr></thead>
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
  msgEl.textContent = `${list.length} students loaded.`;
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
    section: document.getElementById("dailyAttSection").value,
    groupName: document.getElementById("dailyAttGroup").value,
    records
  });
  msgEl.className = "form-msg " + (data.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = data.message || data.error || "Saved.";
});

// Photo Upload & ID Cards
document.getElementById("studentPhotoForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("studentPhotoMsg");
  try {
    msgEl.textContent = "Uploading and saving photo...";
    const photoUrl = await uploadPhotoIfSelected("photoFileInput", "photoUrlInput");
    const sid = document.getElementById("photoStudentId").value.trim();
    const data = await callAdminApi("update_student_photo", { studentId: sid, photoUrl });
    msgEl.className = "form-msg " + (data.ok ? "msg-ok" : "msg-err");
    msgEl.textContent = data.message || data.error || "Photo saved.";
    if (data.ok) e.target.reset();
  } catch (err) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = err.message || "Photo upload failed.";
  }
});

document.getElementById("genIdCardsBtn")?.addEventListener("click", async () => {
  const msgEl = document.getElementById("idCardMsg");
  const area = document.getElementById("idCardsPreviewArea");
  msgEl.textContent = "Generating ID cards...";
  const qVal = document.getElementById("idCardQuery").value.trim();
  const data = await callAdminApi("get_id_cards", {
    className: document.getElementById("idCardClass").value,
    section: document.getElementById("idCardSection").value,
    groupName: document.getElementById("idCardGroup").value,
    roll: qVal,
    studentId: qVal
  });
  if (!data || !data.ok) {
    msgEl.className = "form-msg msg-err";
    msgEl.textContent = (data && data.error) || "Failed to generate ID cards.";
    return;
  }
  const cards = data.students || [];
  msgEl.className = "form-msg msg-ok";
  msgEl.textContent = `${cards.length} ID cards ready.`;
  area.innerHTML = cards.map(c => `
    <div class="id-card">
      <div class="id-card-top">
        ${data.school?.logoUrl ? `<img src="${escapeHtml(data.school.logoUrl)}" alt="Logo" class="id-card-logo" onerror="this.style.display='none'" />` : ""}
        <div>
          <div style="font-weight:700;font-size:13px;">${escapeHtml(data.school?.name || "Juniadaha Secondary School")}</div>
          <div style="font-size:11px;opacity:.9;">STUDENT ID CARD • EIIN: ${escapeHtml(data.school?.eiin || "117465")}</div>
        </div>
      </div>
      <div class="id-card-body">
        <img src="${escapeHtml(c.photoUrl || "")}" alt="${escapeHtml(c.name)}" class="id-card-photo" onerror="this.style.display='none'" />
        <div class="id-card-meta">
          <div style="font-weight:700;font-size:14px;">${escapeHtml(c.name)}</div>
          <div>ID: <strong>${escapeHtml(c.studentId)}</strong> | Roll: <strong>${escapeHtml(c.roll)}</strong></div>
          <div>Class: ${escapeHtml(c.className)} | Sec: ${escapeHtml(c.section)} | Grp: ${escapeHtml(c.group)}</div>
          ${c.phone ? `<div>Phone: ${escapeHtml(c.phone)}</div>` : ""}
        </div>
      </div>
    </div>
  `).join("");
});

document.getElementById("printIdCardsBtn")?.addEventListener("click", () => window.print());

// Notices, Teachers & Gallery
document.getElementById("adminNoticeForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("adminNoticeMsg");
  const fd = new FormData(e.target);
  const res = await callAdminApi("add_notice", {
    category: fd.get("category"),
    published: fd.get("published"),
    title: fd.get("title"),
    details: fd.get("details")
  });
  msgEl.className = "form-msg " + (res.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = res.message || res.error || "Notice published.";
  if (res.ok) { e.target.reset(); loadPortalData(); }
});

document.getElementById("adminTeacherForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("adminTeacherMsg");
  const fd = new FormData(e.target);
  const res = await callAdminApi("add_teacher", {
    name: fd.get("name"),
    designation: fd.get("designation"),
    subject: fd.get("subject"),
    phone: fd.get("phone"),
    photoUrl: fd.get("photoUrl")
  });
  msgEl.className = "form-msg " + (res.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = res.message || res.error || "Teacher added.";
  if (res.ok) { e.target.reset(); loadPortalData(); }
});

document.getElementById("adminGalleryForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const msgEl = document.getElementById("adminGalleryMsg");
  const fd = new FormData(e.target);
  const res = await callAdminApi("add_gallery", {
    title: fd.get("title"),
    category: fd.get("category"),
    imageUrl: fd.get("imageUrl"),
    caption: fd.get("caption")
  });
  msgEl.className = "form-msg " + (res.ok ? "msg-ok" : "msg-err");
  msgEl.textContent = res.message || res.error || "Gallery photo added.";
  if (res.ok) { e.target.reset(); loadPortalData(); }
});
