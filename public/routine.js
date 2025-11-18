let currentSeries = null;

document.addEventListener("DOMContentLoaded", () => {
  checkUserRole();
});

function checkUserRole() {
  const token = localStorage.getItem("token");
  const userRole = localStorage.getItem("userRole");
  const email = localStorage.getItem("userEmail");

  if (email) {
    document.getElementById("userRole").textContent = email;
  } else {
    document.getElementById("userRole").textContent = "Guest";
  }
}

function goHome() {
  if (localStorage.getItem("token")) {
    const userRole = localStorage.getItem("userRole");
    if (userRole === "admin") {
      window.location.href = "/adminDashboard.html";
    } else if (userRole === "teacher") {
      window.location.href = "/teacherDashboard.html";
    } else {
      window.location.href = "/studentDashboard.html";
    }
  } else {
    window.location.href = "/index.html";
  }
}

async function loadRoutine(series) {
  const container = document.getElementById("routineContainer");

  // Update active button
  document.querySelectorAll(".series-btn").forEach((btn) => {
    btn.classList.remove("active");
  });
  event.target.classList.add("active");

  currentSeries = series;

  // Show loading state
  container.innerHTML = '<div class="loading">Loading routine...</div>';

  try {
    const response = await fetch(`/api/routine/series/${series}`);

    if (!response.ok) {
      if (response.status === 404) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-icon">📭</div>
            <div class="empty-text">No routine data available for Series ${series}</div>
            <p style="color: #6b7280; margin-top: 1rem; font-size: 0.95rem;">
              Please check back later or contact administration.
            </p>
          </div>
        `;
        return;
      }
      throw new Error("Failed to load routine");
    }

    const data = await response.json();
    displayRoutine(data);
  } catch (error) {
    console.error("Error loading routine:", error);
    container.innerHTML = `
      <div class="error-message">
        ❌ Error loading routine: ${error.message}
      </div>
      <div class="empty-state">
        <div class="empty-icon">⚠️</div>
        <div class="empty-text">Unable to load the routine. Please try again.</div>
      </div>
    `;
  }
}

function displayRoutine(data) {
  const container = document.getElementById("routineContainer");

  if (!data.routine || data.routine.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📭</div>
        <div class="empty-text">No classes scheduled for this series</div>
      </div>
    `;
    return;
  }

  // Sort routine by day order
  const dayOrder = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"];
  const sortedRoutine = data.routine.sort(
    (a, b) => dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day)
  );

  const daysDaysHTML = sortedRoutine
    .map((daySchedule) => renderDaySchedule(daySchedule))
    .join("");

  container.innerHTML = `
    <div class="routine-title">📚 Series ${data.series} - Weekly Schedule</div>
    <div class="days-grid">
      ${daysDaysHTML}
    </div>
  `;
}

function renderDaySchedule(dayData) {
  const dayEmojis = {
    Saturday: "🟡",
    Sunday: "🔴",
    Monday: "🟢",
    Tuesday: "🔵",
    Wednesday: "🟣",
  };

  if (!dayData.classes || dayData.classes.length === 0) {
    return `
      <div class="day-schedule">
        <div class="day-header">${dayEmojis[dayData.day] || "📅"} ${
      dayData.day
    }</div>
        <div class="no-classes">No classes scheduled</div>
      </div>
    `;
  }

  const classesHTML = dayData.classes
    .map((classItem) => renderClassItem(classItem))
    .join("");

  return `
    <div class="day-schedule">
      <div class="day-header">${dayEmojis[dayData.day] || "📅"} ${
    dayData.day
  }</div>
      <div class="classes-list">
        ${classesHTML}
      </div>
    </div>
  `;
}

function renderClassItem(classItem) {
  const typeColors = {
    Theory: "theory",
    Lab: "lab",
    Seminar: "seminar",
    Project: "project",
  };

  const badgeClass = typeColors[classItem.type] || "theory";
  const teacherNames = classItem.teachers
    ? classItem.teachers.map((t) => `${t.initial} (${t.fullName})`).join(", ")
    : "TBD";

  // Format period display - handle both old format (string) and new format (periodStart, periodEnd)
  let periodDisplay = "";
  if (classItem.period) {
    // Old format
    periodDisplay = classItem.period;
  } else if (
    classItem.periodStart !== undefined &&
    classItem.periodEnd !== undefined
  ) {
    // New format with period ranges
    const periodLabels = [
      "1st",
      "2nd",
      "3rd",
      "Break",
      "4th",
      "5th",
      "6th",
      "P&LB",
      "7th",
      "8th",
      "9th",
    ];
    const startLabel = periodLabels[classItem.periodStart - 1];
    const endLabel = periodLabels[classItem.periodEnd - 1];

    if (classItem.periodStart === classItem.periodEnd) {
      periodDisplay = startLabel;
    } else {
      periodDisplay = `${startLabel} - ${endLabel}`;
    }
  }

  return `
    <div class="class-item">
      <div class="class-time">
        ${periodDisplay}
      </div>
      <div class="class-details">
        <div class="class-name">
          ${classItem.courseName}
          <span class="badge badge-${badgeClass}">${classItem.type}</span>
        </div>
        <div class="class-meta">
          <div class="meta-item">
            <span>📌</span>
            <span>${classItem.courseCode}</span>
          </div>
          ${
            classItem.room
              ? `<div class="meta-item"><span>🏢</span><span>Room ${classItem.room}</span></div>`
              : ""
          }
          <div class="meta-item">
            <span>👨‍🏫</span>
            <span>${teacherNames}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}
