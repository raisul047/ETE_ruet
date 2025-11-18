// Shared routine display functionality

// Load and display weekly class routine
async function loadRoutineGrid() {
  const loadingEl = document.getElementById("routineLoading");
  const containerEl = document.getElementById("routineContainer");
  const errorEl = document.getElementById("routineError");

  if (!loadingEl || !containerEl || !errorEl) {
    console.error("Routine display elements not found");
    return;
  }

  try {
    const response = await fetch("/api/routine/all");
    if (!response.ok) throw new Error("Failed to load routine data");

    const routineData = await response.json();
    displayRoutineGrid(routineData);

    loadingEl.style.display = "none";
    containerEl.style.display = "block";
  } catch (error) {
    console.error("Error loading routine:", error);
    loadingEl.style.display = "none";
    errorEl.style.display = "block";
    errorEl.textContent = "Failed to load routine: " + error.message;
  }
}

function displayRoutineGrid(routineData) {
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
  const periodMap = {
    "1st": 1,
    "2nd": 2,
    "3rd": 3,
    Break: 4,
    "4th": 5,
    "5th": 6,
    "6th": 7,
    "P&LB": 8,
    "7th": 9,
    "8th": 10,
    "9th": 11,
  };

  const series = [20, 21, 22, 23, 24];
  const days = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"];

  // Organize data by series, day and create a grid for each
  const routineBySeriesDay = {};
  routineData.forEach((item) => {
    const key = `${item.series}-${item.day}`;
    routineBySeriesDay[key] = item.classes;
  });

  const table = document.getElementById("routineGridTable");
  if (!table) {
    console.error("Routine grid table element not found");
    return;
  }

  let html = "<thead><tr><th colspan='2'>Series/Day</th>";

  // Period headers
  periodLabels.forEach((period) => {
    html += `<th>${period}</th>`;
  });
  html += "</tr></thead><tbody>";

  // Body - one row per series/day combination
  series.forEach((s) => {
    days.forEach((d) => {
      const classes = routineBySeriesDay[`${s}-${d}`] || [];

      // Create a period grid for this series/day
      const periodGrid = {};
      classes.forEach((classItem) => {
        // Mark all periods from start to end with this class
        for (let p = classItem.periodStart; p <= classItem.periodEnd; p++) {
          if (!periodGrid[p]) {
            periodGrid[p] = classItem;
          }
        }
      });

      html += "<tr>";
      html += `<td class="series-label">Series ${s}</td>`;
      html += `<td class="day-label">${d}</td>`;

      // Display each period
      let lastClassId = null;
      let colspanCount = 0;

      for (let periodNum = 1; periodNum <= 11; periodNum++) {
        const periodLabel = periodLabels[periodNum - 1];
        const classItem = periodGrid[periodNum];

        if (!classItem) {
          if (colspanCount > 0) {
            html = html.slice(0, -5) + ` colspan="${colspanCount}"></td>`;
            colspanCount = 0;
          }
          html += `<td class="empty-cell">-</td>`;
          lastClassId = null;
        } else if (classItem && classItem === periodGrid[periodNum - 1]) {
          // Same class continues from previous period - will be handled with colspan
          colspanCount++;
        } else {
          // New class starts
          if (colspanCount > 0) {
            html = html.slice(0, -5) + ` colspan="${colspanCount}"></td>`;
            colspanCount = 0;
          }

          const spanSize = classItem.periodEnd - classItem.periodStart + 1;

          // Handle both array of strings and array of objects for teachers
          let teacherNames = classItem.teachers;
          if (Array.isArray(teacherNames) && teacherNames.length > 0) {
            if (typeof teacherNames[0] === "object") {
              teacherNames = teacherNames.map(
                (t) => t.fullName || t.initial || "Unknown"
              );
            }
          }

          html += `<td class="class-cell" colspan="${spanSize}">
            <div class="class-code">${classItem.courseCode}</div>
            <div class="class-name">${classItem.courseName}</div>
            <div class="class-teacher">${teacherNames.join(", ")}</div>
          </td>`;

          lastClassId = classItem.courseCode;
        }
      }

      if (colspanCount > 0) {
        html = html.slice(0, -5) + ` colspan="${colspanCount}"></td>`;
      }

      html += "</tr>";
    });
  });

  html += "</tbody>";
  table.innerHTML = html;
}
