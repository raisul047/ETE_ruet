// Store all courses for filtering
let allCourses = [];

// --- MODAL FUNCTIONS ---
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add("show");
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove("show");
    // Reset form if it exists
    const form = modal.querySelector("form");
    if (form) form.reset();
    // Clear message
    const message = modal.querySelector(".modal-message");
    if (message) {
      message.textContent = "";
      message.className = "modal-message";
    }
  }
}

// Close modal when clicking outside the modal content
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal")) {
    const modalId = e.target.id;
    closeModal(modalId);
  }
});

// Load series for student modal
async function loadSeriesForModal() {
  try {
    const response = await fetch("/series");
    const seriesArr = await response.json();
    const seriesSelect = document.getElementById("modalStudentSeries");

    seriesArr.forEach((s) => {
      const option = document.createElement("option");
      option.value = s.year;
      option.textContent = `Series ${s.year}`;
      seriesSelect.appendChild(option);
    });
  } catch (error) {
    console.error("Error loading series for modal:", error);
  }
}

// --- MODAL BUTTON EVENT LISTENERS ---
document.addEventListener("DOMContentLoaded", () => {
  const showTeacherBtn = document.getElementById("showCreateTeacherModal");
  const showStudentBtn = document.getElementById("showCreateStudentModal");

  if (showTeacherBtn) {
    showTeacherBtn.addEventListener("click", () => {
      openModal("createTeacherModal");
    });
  }

  if (showStudentBtn) {
    showStudentBtn.addEventListener("click", () => {
      openModal("createStudentModal");
      loadSeriesForModal(); // Ensure series are loaded
    });
  }

  // Load series on page load
  loadSeriesForModal();
});

// --- MODAL FORM SUBMISSIONS ---
document
  .getElementById("createTeacherModalForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = document.getElementById("teacherModalMessage");
    msg.className = "modal-message";
    msg.textContent = "Creating account...";

    try {
      const response = await fetch("/auth/createTeacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacherName: document.getElementById("modalTeacherName").value,
          designation: document.getElementById("modalTeacherDesignation").value,
          teacherId: document.getElementById("modalTeacherId").value,
          mobile: document.getElementById("modalTeacherMobile").value,
          email: document.getElementById("modalTeacherEmail").value,
          password: document.getElementById("modalTeacherPassword").value,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        msg.className = "modal-message success";
        msg.textContent = "✅ Teacher account created successfully!";
        e.target.reset();
        loadTeachers(); // Refresh teachers list
        setTimeout(() => {
          closeModal("createTeacherModal");
        }, 2000);
      } else {
        msg.className = "modal-message error";
        msg.textContent = `❌ ${
          data.error || data.message || "Failed to create teacher"
        }`;
      }
    } catch (error) {
      msg.className = "modal-message error";
      msg.textContent = `❌ Error: ${error.message}`;
    }
  });

document
  .getElementById("createStudentModalForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = document.getElementById("studentModalMessage");
    msg.className = "modal-message";
    msg.textContent = "Creating account...";

    try {
      const response = await fetch("/auth/createStudent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: document.getElementById("modalStudentName").value,
          rollNumber: document.getElementById("modalStudentRoll").value,
          series: document.getElementById("modalStudentSeries").value,
          department: document.getElementById("modalStudentDepartment").value,
          email: document.getElementById("modalStudentEmail").value,
          password: document.getElementById("modalStudentPassword").value,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        msg.className = "modal-message success";
        msg.textContent = "✅ Student account created successfully!";
        e.target.reset();
        setTimeout(() => {
          closeModal("createStudentModal");
        }, 2000);
      } else {
        msg.className = "modal-message error";
        msg.textContent = `❌ ${
          data.error || data.message || "Failed to create student"
        }`;
      }
    } catch (error) {
      msg.className = "modal-message error";
      msg.textContent = `❌ Error: ${error.message}`;
    }
  });

// Fetch and display all teachers
async function loadTeachers() {
  try {
    const response = await fetch("/api/teachers");
    const teachers = await response.json();
    const teacherSelect = document.getElementById("teacher");

    // Clear existing options (except the first one)
    teacherSelect.innerHTML = '<option value="">Select Teacher</option>';

    teachers.forEach((teacher) => {
      const option = document.createElement("option");
      option.value = teacher._id;
      option.textContent = `${teacher.email} (${teacher.teacherId || "No ID"})`;
      teacherSelect.appendChild(option);
    });
  } catch (error) {
    console.error("Error loading teachers:", error);
  }
}

// Fetch all courses for searching
async function loadAllCourses() {
  try {
    const response = await fetch("/api/courses");
    allCourses = await response.json();
  } catch (error) {
    console.error("Error loading courses:", error);
  }
}

// Filter courses based on search input
function filterCourses(searchTerm) {
  if (!searchTerm.trim()) {
    document.getElementById("courseDropdown").style.display = "none";
    return;
  }

  const filtered = allCourses.filter((course) =>
    course.courseCode.toUpperCase().includes(searchTerm.toUpperCase())
  );

  const dropdown = document.getElementById("courseDropdown");

  if (filtered.length === 0) {
    dropdown.innerHTML =
      '<div style="padding: 10px; color: #999;">No courses found</div>';
    dropdown.style.display = "block";
    return;
  }

  dropdown.innerHTML = filtered
    .map(
      (course) => `
        <div style="padding: 10px; border-bottom: 1px solid #e6e9ee; cursor: pointer; transition: background 0.2s;" 
             onmouseover="this.style.background='#f3f6fa'" 
             onmouseout="this.style.background='white'"
             onclick="selectCourse('${course._id}', '${
        course.courseCode
      }', '${course.name.replace(/'/g, "\\'")}')"
             class="course-option">
          <strong>${course.courseCode}</strong> - ${course.name}
          <div style="font-size: 0.85rem; color: #666; margin-top: 3px;">Sem: ${
            course.semester
          }, Type: ${course.type}</div>
        </div>
      `
    )
    .join("");
  dropdown.style.display = "block";
}

// Select a course from the dropdown
function selectCourse(courseId, courseCode, courseName) {
  document.getElementById("course").value = courseId;
  document.getElementById(
    "courseSearch"
  ).value = `${courseCode} - ${courseName}`;
  document.getElementById("courseDropdown").style.display = "none";
}

// Load current assignments
async function loadAssignments() {
  try {
    const teacherId = document.getElementById("teacher").value;
    if (!teacherId) return;

    const response = await fetch(`/api/teacher-courses/${teacherId}`);
    const assignments = await response.json();
    const assignmentsList = document.getElementById("assignmentsList");

    assignmentsList.innerHTML =
      "<h3>Current Assignments</h3><ul>" +
      assignments
        .map(
          (assignment) => `
                <li>
                    ${assignment.courseId.courseCode} - ${assignment.courseId.name}
                    (${assignment.semester}, Series ${assignment.series}, ${assignment.academicYear})
                    <button onclick="removeAssignment('${assignment._id}')">Remove</button>
                </li>
            `
        )
        .join("") +
      "</ul>";
  } catch (error) {
    console.error("Error loading assignments:", error);
  }
}

// Handle course assignment
document
  .getElementById("assignmentForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();
    const messageEl = document.getElementById("assignmentMessage");

    try {
      const response = await fetch("/api/assign-course", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacherId: document.getElementById("teacher").value,
          courseId: document.getElementById("course").value,
          semester: parseInt(document.getElementById("assignSemester").value),
          series: parseInt(document.getElementById("assignSeries").value),
          academicYear: document.getElementById("academicYear").value,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        messageEl.className = "success";
        messageEl.textContent = "Course assigned successfully";
        loadAssignments();
      } else {
        messageEl.className = "error";
        messageEl.textContent = data.error || "Failed to assign course";
      }
    } catch (error) {
      messageEl.className = "error";
      messageEl.textContent = "Error assigning course";
    }
  });

// Handle assignment removal
async function removeAssignment(assignmentId) {
  if (!confirm("Are you sure you want to remove this assignment?")) return;

  try {
    const response = await fetch(`/api/teacher-courses/${assignmentId}`, {
      method: "DELETE",
    });

    if (response.ok) {
      loadAssignments();
    } else {
      alert("Failed to remove assignment");
    }
  } catch (error) {
    console.error("Error removing assignment:", error);
    alert("Error removing assignment");
  }
}

// Event listener for teacher selection change
document.getElementById("teacher").addEventListener("change", loadAssignments);

// --- SERIES MANAGEMENT ---
async function loadSeries() {
  try {
    const response = await fetch("/series");
    const seriesArr = await response.json();
    const seriesList = document.getElementById("seriesList");
    seriesList.innerHTML = "";
    seriesArr.forEach((s) => {
      const block = document.createElement("div");
      block.textContent = s.year;
      block.className = "dashboard-section";
      block.style.cursor = "pointer";
      block.style.minWidth = "60px";
      block.style.textAlign = "center";
      block.style.fontWeight = "bold";
      block.style.background = "#f3f6fa";
      block.style.border = "2px solid #0366d6";
      block.style.marginBottom = "0";
      block.onclick = () => {
        // Redirect to series feed page
        window.location.href = `/seriesFeed.html?series=${s.year}`;
      };
      seriesList.appendChild(block);
    });
  } catch (error) {
    console.error("Error loading series:", error);
  }
}

document.getElementById("seriesForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("seriesMessage");
  msg.textContent = "";
  try {
    const year = parseInt(document.getElementById("seriesYear").value);
    const res = await fetch("/series", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ year }),
    });
    const data = await res.json();
    if (res.ok) {
      msg.className = "success";
      msg.textContent = "Series added successfully";
      e.target.reset();
      loadSeries();
    } else {
      msg.className = "error";
      msg.textContent = data.error || "Failed to add series";
    }
  } catch (err) {
    msg.className = "error";
    msg.textContent = err.message || "Network error";
  }
});

// Initial load
loadTeachers();
loadAllCourses();
loadSeries();
loadNoticeSeriesDropdown();

// Add event listener for course search input
document.addEventListener("DOMContentLoaded", function () {
  const courseSearchInput = document.getElementById("courseSearch");
  if (courseSearchInput) {
    courseSearchInput.addEventListener("input", (e) => {
      filterCourses(e.target.value);
    });

    // Close dropdown when clicking outside
    document.addEventListener("click", (e) => {
      if (
        e.target !== courseSearchInput &&
        !e.target.closest(".course-option")
      ) {
        document.getElementById("courseDropdown").style.display = "none";
      }
    });
  }

  // Notice form course search
  const noticeCoursesearch = document.getElementById("noticeCoursesearch");
  if (noticeCoursesearch) {
    noticeCoursesearch.addEventListener("input", (e) => {
      filterNoticeCourses(e.target.value);
    });

    // Close dropdown when clicking outside
    document.addEventListener("click", (e) => {
      if (
        e.target !== noticeCoursesearch &&
        !e.target.closest(".notice-course-option")
      ) {
        document.getElementById("noticeCourseDropdown").style.display = "none";
      }
    });
  }
});

// --- NOTICE POSTING ---
async function loadNoticeSeriesDropdown() {
  try {
    const response = await fetch("/series");
    const seriesArr = await response.json();
    const seriesSelect = document.getElementById("noticeSeries");

    // Add existing options
    seriesArr.forEach((s) => {
      const option = document.createElement("option");
      option.value = s.year;
      option.textContent = `Series ${s.year}`;
      seriesSelect.appendChild(option);
    });
  } catch (error) {
    console.error("Error loading series for notice:", error);
  }
}

// Filter courses for notice form
function filterNoticeCourses(searchTerm) {
  if (!searchTerm.trim()) {
    document.getElementById("noticeCourseDropdown").style.display = "none";
    return;
  }

  const filtered = allCourses.filter((course) =>
    course.courseCode.toUpperCase().includes(searchTerm.toUpperCase())
  );

  const dropdown = document.getElementById("noticeCourseDropdown");

  if (filtered.length === 0) {
    dropdown.innerHTML =
      '<div style="padding: 10px; color: #999;">No courses found</div>';
    dropdown.style.display = "block";
    return;
  }

  dropdown.innerHTML = filtered
    .map(
      (course) => `
        <div style="padding: 10px; border-bottom: 1px solid #e6e9ee; cursor: pointer; transition: background 0.2s;" 
             onmouseover="this.style.background='#f3f6fa'" 
             onmouseout="this.style.background='white'"
             onclick="selectNoticeCourse('${course._id}', '${
        course.courseCode
      }', '${course.name.replace(/'/g, "\\'")}')"
             class="notice-course-option">
          <strong>${course.courseCode}</strong> - ${course.name}
        </div>
      `
    )
    .join("");
  dropdown.style.display = "block";
}

// Select course for notice
function selectNoticeCourse(courseId, courseCode, courseName) {
  document.getElementById("noticeCourse").value = courseId;
  document.getElementById(
    "noticeCoursesearch"
  ).value = `${courseCode} - ${courseName}`;
  document.getElementById("noticeCourseDropdown").style.display = "none";
}

// Handle notice posting
document.getElementById("noticeForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const messageEl = document.getElementById("noticeMessage");
  messageEl.textContent = "";
  messageEl.className = "";

  try {
    const formData = new FormData();
    formData.append("title", document.getElementById("noticeTitle").value);
    formData.append(
      "description",
      document.getElementById("noticeDescription").value
    );

    const seriesValue = document.getElementById("noticeSeries").value;
    const isGlobal = seriesValue === "global";

    if (!isGlobal) {
      formData.append("series", seriesValue);
    }
    formData.append("isGlobal", isGlobal);

    const courseId = document.getElementById("noticeCourse").value;
    if (courseId) {
      formData.append("course", courseId);
    }

    const fileInput = document.getElementById("noticeFile");
    if (fileInput.files.length > 0) {
      formData.append("file", fileInput.files[0]);
    }

    const token = localStorage.getItem("token");
    const response = await fetch("/api/notices", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const data = await response.json();

    if (response.ok) {
      messageEl.classList.add("success-message");
      messageEl.textContent = "✅ Notice posted successfully!";
      e.target.reset();
      setTimeout(() => {
        messageEl.textContent = "";
        messageEl.className = "";
      }, 3000);
    } else {
      messageEl.classList.add("error-message");
      messageEl.textContent = `❌ ${data.error || "Failed to post notice"}`;
    }
  } catch (error) {
    messageEl.classList.add("error-message");
    messageEl.textContent = `❌ Error: ${error.message}`;
  }
});

// Initialize page
document.addEventListener("DOMContentLoaded", () => {
  loadTeachers();
  loadAllCourses();
  loadSeries();
  loadRoutineGrid();
});
