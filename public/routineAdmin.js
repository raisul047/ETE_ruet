let classFieldCount = 0;

document.addEventListener("DOMContentLoaded", () => {
  checkAdminAccess();
  setupQuickEntryForm();
});

function checkAdminAccess() {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("userRole");

  if (!token || userRole !== "admin") {
    alert("Admin access required");
    window.location.href = "/";
  }
}

function switchTab(tabName) {
  // Hide all tabs
  document.querySelectorAll(".tab-content").forEach((tab) => {
    tab.classList.remove("active");
  });

  // Remove active class from all buttons
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.remove("active");
  });

  // Show selected tab
  document.getElementById(tabName).classList.add("active");

  // Add active class to clicked button
  event.target.classList.add("active");
}

function handleFileDrop(event) {
  event.preventDefault();
  event.stopPropagation();

  const files = event.dataTransfer.files;
  if (files.length > 0) {
    document.getElementById("routineFile").files = files;
    uploadRoutineFile(files[0]);
  }
}

function uploadRoutineFile(file) {
  const reader = new FileReader();
  const messageEl = document.getElementById("uploadMessage");

  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target.result);

      if (!Array.isArray(data)) {
        throw new Error("File must contain a JSON array of routines");
      }

      messageEl.innerHTML = '<div class="message loading">Uploading...</div>';

      const token = localStorage.getItem("token");
      const response = await fetch("/api/routine/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ routines: data }),
      });

      const result = await response.json();

      if (response.ok) {
        messageEl.innerHTML = `<div class="message success">✅ ${result.message}</div>`;
        document.getElementById("routineFile").value = "";
      } else {
        throw new Error(result.error || "Upload failed");
      }
    } catch (error) {
      messageEl.innerHTML = `<div class="message error">❌ Error: ${error.message}</div>`;
    }
  };

  reader.readAsText(file);
}

function setupQuickEntryForm() {
  const form = document.getElementById("quickEntryForm");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const series = parseInt(document.getElementById("quickSeries").value);
    const day = document.getElementById("quickDay").value;
    const classes = [];

    // Collect all class entries
    document.querySelectorAll(".class-field").forEach((classDiv) => {
      const courseCode = classDiv.querySelector(
        "input[name='courseCode']"
      ).value;
      const courseName = classDiv.querySelector(
        "input[name='courseName']"
      ).value;
      const period = classDiv.querySelector("input[name='period']").value;
      const teachers = classDiv.querySelector("input[name='teachers']").value;
      const room = classDiv.querySelector("input[name='room']").value;
      const type = classDiv.querySelector("select[name='type']").value;

      if (courseCode && courseName && period) {
        const teacherArray = teachers
          .split(",")
          .map((t) => {
            const [initial, fullName] = t.split("-").map((s) => s.trim());
            return { initial, fullName };
          })
          .filter((t) => t.initial && t.fullName);

        classes.push({
          courseCode,
          courseName,
          period,
          teachers: teacherArray,
          room,
          type,
        });
      }
    });

    if (classes.length === 0) {
      showMessage(
        "quickEntryMessage",
        "❌ Please add at least one class",
        "error"
      );
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch("/api/routine", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          series,
          day,
          classes,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        showMessage(
          "quickEntryMessage",
          "✅ Routine saved successfully",
          "success"
        );
        form.reset();
        document.getElementById("classesContainer").innerHTML = "";
        classFieldCount = 0;
      } else {
        throw new Error(result.error || "Failed to save routine");
      }
    } catch (error) {
      showMessage("quickEntryMessage", `❌ Error: ${error.message}`, "error");
    }
  });
}

function addClassField() {
  const container = document.getElementById("classesContainer");
  classFieldCount++;

  const classField = document.createElement("div");
  classField.className = "class-field";
  classField.style.cssText =
    "background: var(--light); padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border-left: 4px solid var(--primary-color);";

  classField.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
      <h4 style="margin: 0;">Class ${classFieldCount}</h4>
      <button type="button" class="btn btn-danger btn-small" onclick="this.parentElement.parentElement.remove()">
        🗑️ Remove
      </button>
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Period (e.g., "1st (8:00-8:50)") *</label>
        <input type="text" name="period" placeholder="1st (8:00-8:50)" required />
      </div>
      <div class="form-group">
        <label>Course Code (e.g., "ETE 3200") *</label>
        <input type="text" name="courseCode" placeholder="ETE 3200" required />
      </div>
    </div>

    <div class="form-group">
      <label>Course Name *</label>
      <input type="text" name="courseName" placeholder="Course Name" required />
    </div>

    <div class="form-row">
      <div class="form-group">
        <label>Room</label>
        <input type="text" name="room" placeholder="Room 301" />
      </div>
      <div class="form-group">
        <label>Type</label>
        <select name="type">
          <option value="Theory">Theory</option>
          <option value="Lab">Lab</option>
          <option value="Seminar">Seminar</option>
          <option value="Project">Project</option>
        </select>
      </div>
    </div>

    <div class="form-group">
      <label>Teachers (comma-separated, format: "Initial - Full Name") *</label>
      <input type="text" name="teachers" placeholder="MKH - Dr. Md. Kamal Hossain, AM - Md. Aslam Mollah" required />
      <small style="color: #6b7280; display: block; margin-top: 0.25rem;">
        Format each teacher as: Initial - Full Name
      </small>
    </div>
  `;

  container.appendChild(classField);
}

async function loadRoutineForView() {
  const series = document.getElementById("viewSeries").value;
  const viewContainer = document.getElementById("viewContainer");

  if (!series) {
    viewContainer.innerHTML = "";
    return;
  }

  viewContainer.innerHTML = '<div class="loading">Loading...</div>';

  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`/api/routine/series/${series}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error("Failed to load routine");
    }

    const data = await response.json();
    displayRoutineForView(data);
  } catch (error) {
    viewContainer.innerHTML = `<div class="message error">❌ Error: ${error.message}</div>`;
  }
}

function displayRoutineForView(data) {
  const viewContainer = document.getElementById("viewContainer");

  if (!data.routine || data.routine.length === 0) {
    viewContainer.innerHTML =
      '<div class="message" style="border-color: var(--warning-color); background: rgba(245, 158, 11, 0.1); color: var(--warning-color);">No routine data available</div>';
    return;
  }

  const dayOrder = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"];
  const sortedRoutine = data.routine.sort(
    (a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day)
  );

  const html = sortedRoutine
    .map((dayData) => {
      const dayEmojis = {
        Saturday: "🟡",
        Sunday: "🔴",
        Monday: "🟢",
        Tuesday: "🔵",
        Wednesday: "🟣",
      };

      const classesHtml = (dayData.classes || [])
        .map((classItem) => {
          const teachers = classItem.teachers
            .map((t) => `${t.initial} (${t.fullName})`)
            .join(", ");
          return `
            <div class="class-entry">
              <div class="class-entry-header">
                <div>
                  <div class="class-entry-title">${classItem.courseName}</div>
                  <div style="color: #6b7280; font-size: 0.9rem;">
                    ${classItem.courseCode} • ${classItem.period}
                    ${classItem.room ? `• Room ${classItem.room}` : ""}
                  </div>
                  <div style="color: #6b7280; font-size: 0.85rem; margin-top: 0.25rem;">
                    👨‍🏫 ${teachers}
                  </div>
                </div>
                <span class="badge">${classItem.type}</span>
              </div>
              <div class="class-entry-actions">
                <button class="btn btn-secondary btn-small" onclick="editClass('${
                  dayData._id
                }', this)">
                  ✏️ Edit
                </button>
                <button class="btn btn-danger btn-small" onclick="deleteClass('${
                  dayData._id
                }')">
                  🗑️ Delete
                </button>
              </div>
            </div>
          `;
        })
        .join("");

      return `
        <div style="margin-bottom: 2rem;">
          <h3 style="margin-bottom: 1rem; color: var(--dark);">
            ${dayEmojis[dayData.day]} ${dayData.day}
          </h3>
          ${
            classesHtml ||
            '<div style="color: #6b7280;">No classes scheduled</div>'
          }
        </div>
      `;
    })
    .join("");

  viewContainer.innerHTML = html;
}

async function deleteClass(routineId) {
  if (!confirm("Are you sure you want to delete this routine entry?")) {
    return;
  }

  try {
    const token = localStorage.getItem("token");
    const response = await fetch(`/api/routine/${routineId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.ok) {
      loadRoutineForView();
    } else {
      throw new Error("Failed to delete routine");
    }
  } catch (error) {
    alert(`Error: ${error.message}`);
  }
}

async function loadStats() {
  const statsContainer = document.getElementById("statsContainer");
  statsContainer.innerHTML = '<div class="loading">Loading statistics...</div>';

  try {
    const token = localStorage.getItem("token");
    const response = await fetch("/api/routine/stats", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error("Failed to load statistics");
    }

    const data = await response.json();
    displayStats(data);
  } catch (error) {
    statsContainer.innerHTML = `<div class="message error">❌ Error: ${error.message}</div>`;
  }
}

function displayStats(data) {
  const statsContainer = document.getElementById("statsContainer");

  const html = `
    <div class="stats-grid">
      ${data.stats
        .map(
          (stat) => `
        <div class="stat-card">
          <div class="stat-label">Series ${stat._id}</div>
          <div class="stat-value">${stat.totalClasses}</div>
          <small style="color: #6b7280;">Classes across ${stat.days} days</small>
        </div>
      `
        )
        .join("")}
    </div>
    <table class="table">
      <thead>
        <tr>
          <th>Series</th>
          <th>Days</th>
          <th>Total Classes</th>
        </tr>
      </thead>
      <tbody>
        ${data.stats
          .map(
            (stat) => `
          <tr>
            <td>Series ${stat._id}</td>
            <td>${stat.days}</td>
            <td>${stat.totalClasses}</td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
  `;

  statsContainer.innerHTML = html;
}

function showMessage(elementId, message, type) {
  const messageEl = document.getElementById(elementId);
  const className = type === "success" ? "success" : "error";
  messageEl.innerHTML = `<div class="message ${className}">${message}</div>`;

  if (type === "success") {
    setTimeout(() => {
      messageEl.innerHTML = "";
    }, 5000);
  }
}

function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("userRole");
  localStorage.removeItem("userEmail");
  window.location.href = "/";
}
