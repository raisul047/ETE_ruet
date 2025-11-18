// Teacher Dashboard Script
document.addEventListener("DOMContentLoaded", async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "/";
    return;
  }

  try {
    // First, get teacher's profile to get their ID
    const profileResponse = await fetch("/auth/teacher-profile", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!profileResponse.ok) {
      throw new Error("Failed to fetch teacher profile");
    }

    const profileData = await profileResponse.json();
    const teacherId = profileData._id;

    // Fetch teacher's assigned courses using the endpoint with teacherId
    const coursesResponse = await fetch(`/api/teacher-courses/${teacherId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (coursesResponse.ok) {
      const coursesData = await coursesResponse.json();
      // The response is an array of TeacherCourse assignments
      const courses = coursesData.map(assignment => ({
        _id: assignment._id,
        courseCode: assignment.courseId.courseCode,
        courseName: assignment.courseId.name,
        courseType: assignment.courseId.type,
        credits: assignment.courseId.credits,
        semester: assignment.courseId.semester,
        series: assignment.courseId.series,
        academicYear: assignment.academicYear
      }));
      displayCourses(courses);
      loadTeacherNoticeCourses(courses);
    } else {
      console.error("Failed to fetch courses");
      displayCourses([]);
    }

    // Fetch materials
    const materialsResponse = await fetch("/materials", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (materialsResponse.ok) {
      const materialsData = await materialsResponse.json();
      displayMaterials(materialsData.materials || []);
    }
  } catch (error) {
    console.error("Error loading dashboard:", error);
    displayCourses([]);
  }

  setupFileUpload();
  setupTeacherNoticeForm();
});

function displayCourses(courses) {
  const coursesList = document.getElementById("coursesList");
  const courseCount = document.getElementById("courseCount");

  courseCount.textContent = courses.length;

  if (courses.length === 0) {
    coursesList.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 3rem 1rem; color: #6b7280;">
        <div style="font-size: 2.5rem; margin-bottom: 1rem;">📚</div>
        <p>No courses assigned yet</p>
      </div>
    `;
    return;
  }

  coursesList.innerHTML = courses
    .map(
      (course) => `
    <div class="course-card">
      <div class="course-header">
        <div class="course-code">${course.courseCode || "CSE101"}</div>
        <h3 class="course-name">${course.courseName || "Course Name"}</h3>
      </div>
      <div class="course-body">
        <div class="course-details">
          <div class="detail-item">
            <span class="detail-label">Type</span>
            <span class="detail-value">${course.courseType || "Theory"}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Credits</span>
            <span class="detail-value">${course.credits || "3"}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Semester</span>
            <span class="detail-value">${course.semester || "-"}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Series</span>
            <span class="detail-value">${course.series || "-"}</span>
          </div>
        </div>
        <div class="course-actions">
          <button class="btn-view">View Course</button>
          <button class="btn-view">Manage Students</button>
        </div>
      </div>
    </div>
  `
    )
    .join("");
}

function displayMaterials(materials) {
  const materialsList = document.getElementById("materialsList");
  const emptyMaterials = document.getElementById("emptyMaterials");
  const materialCount = document.getElementById("materialCount");

  materialCount.textContent = materials.length;

  if (materials.length === 0) {
    materialsList.style.display = "none";
    emptyMaterials.style.display = "block";
    return;
  }

  materialsList.style.display = "flex";
  emptyMaterials.style.display = "none";

  materialsList.innerHTML = materials
    .map(
      (material) => `
    <div class="material-item">
      <div class="material-info">
        <h4>📄 ${material.name || "Document"}</h4>
        <div class="material-meta">
          Uploaded: ${new Date(material.uploadedAt).toLocaleDateString()}
        </div>
      </div>
      <div class="material-actions">
        <button class="btn-delete" onclick="deleteMaterial('${
          material._id
        }')">Delete</button>
      </div>
    </div>
  `
    )
    .join("");
}

function setupFileUpload() {
  const uploadArea = document.getElementById("uploadArea");
  const fileInput = document.getElementById("fileInput");

  uploadArea.addEventListener("click", () => fileInput.click());

  uploadArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadArea.style.background =
      "linear-gradient(135deg, #e0e7ff 0%, #dbeafe 100%)";
    uploadArea.style.borderColor = "#1e40af";
  });

  uploadArea.addEventListener("dragleave", () => {
    uploadArea.style.background =
      "linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 100%)";
    uploadArea.style.borderColor = "#3b82f6";
  });

  uploadArea.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadArea.style.background =
      "linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 100%)";
    uploadArea.style.borderColor = "#3b82f6";
    handleFiles(e.dataTransfer.files);
  });

  fileInput.addEventListener("change", (e) => {
    handleFiles(e.target.files);
  });
}

function handleFiles(files) {
  const token = localStorage.getItem("token");

  Array.from(files).forEach((file) => {
    const formData = new FormData();
    formData.append("file", file);

    fetch("/materials/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          location.reload();
        }
      })
      .catch((error) => console.error("Upload error:", error));
  });
}

function deleteMaterial(materialId) {
  if (!confirm("Are you sure you want to delete this material?")) return;

  const token = localStorage.getItem("token");

  fetch(`/materials/${materialId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        location.reload();
      }
    })
    .catch((error) => console.error("Delete error:", error));
}

// --- TEACHER NOTICE POSTING ---
function loadTeacherNoticeCourses(courses) {
  const searchInput = document.getElementById("teacherCourseSearch");
  const suggestionsDiv = document.getElementById("teacherCourseSuggestions");
  const hiddenCourseInput = document.getElementById("teacherNoticeCourse");

  // Store courses for filtering
  window.teacherCourses = courses;

  // Input event listener for searching
  searchInput.addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase();

    if (searchTerm.length === 0) {
      suggestionsDiv.style.display = "none";
      return;
    }

    const filtered = courses.filter(
      (course) =>
        course.courseName.toLowerCase().includes(searchTerm) ||
        course.courseCode.toLowerCase().includes(searchTerm)
    );

    if (filtered.length === 0) {
      suggestionsDiv.innerHTML =
        '<div style="padding: 10px; color: #6b7280;">No courses found</div>';
      suggestionsDiv.style.display = "block";
      return;
    }

    suggestionsDiv.innerHTML = filtered
      .map(
        (course) =>
          `<div style="
            padding: 12px;
            cursor: pointer;
            border-bottom: 1px solid #f0f0f0;
            transition: background 0.2s;
          "
          onmouseover="this.style.background='#f9f9f9'"
          onmouseout="this.style.background='white'"
          onclick="selectTeacherCourse('${course._id}', '${
            course.courseCode
          } - ${course.courseName}')">
            <strong>${course.courseCode}</strong> - ${course.courseName}
            <small style="display: block; color: #6b7280;">Type: ${
              course.courseType || "Theory"
            }</small>
          </div>`
      )
      .join("");

    suggestionsDiv.style.display = "block";
  });

  // Hide suggestions when clicking outside
  document.addEventListener("click", (e) => {
    if (
      e.target !== searchInput &&
      e.target !== suggestionsDiv &&
      !suggestionsDiv.contains(e.target)
    ) {
      suggestionsDiv.style.display = "none";
    }
  });
}

function selectTeacherCourse(courseId, courseDisplay) {
  const searchInput = document.getElementById("teacherCourseSearch");
  const suggestionsDiv = document.getElementById("teacherCourseSuggestions");
  const hiddenCourseInput = document.getElementById("teacherNoticeCourse");

  searchInput.value = courseDisplay;
  hiddenCourseInput.value = courseId;
  suggestionsDiv.style.display = "none";
  searchInput.style.borderColor = "#10b981";
}

function setupTeacherNoticeForm() {
  const form = document.getElementById("teacherNoticeForm");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const messageEl = document.getElementById("teacherNoticeMessage");
    messageEl.textContent = "";
    messageEl.className = "";

    try {
      // Validate course selection
      const courseId = document.getElementById("teacherNoticeCourse").value;
      if (!courseId) {
        messageEl.style.background =
          "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)";
        messageEl.style.color = "#be123c";
        messageEl.style.padding = "1rem";
        messageEl.style.borderRadius = "8px";
        messageEl.style.borderLeft = "4px solid #e02424";
        messageEl.textContent =
          "❌ Please select a course from the suggestions";
        return;
      }

      const formData = new FormData();
      formData.append(
        "title",
        document.getElementById("teacherNoticeTitle").value
      );
      formData.append(
        "description",
        document.getElementById("teacherNoticeDescription").value
      );
      formData.append("course", courseId);

      const fileInput = document.getElementById("teacherNoticeFile");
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
        messageEl.style.background =
          "linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)";
        messageEl.style.color = "#15803d";
        messageEl.style.padding = "1rem";
        messageEl.style.borderRadius = "8px";
        messageEl.style.borderLeft = "4px solid #0a8a45";
        messageEl.textContent = "✅ Notice posted successfully!";
        form.reset();
        document.getElementById("teacherCourseSearch").value = "";
        document.getElementById("teacherNoticeCourse").value = "";
        setTimeout(() => {
          messageEl.textContent = "";
          messageEl.className = "";
        }, 3000);
      } else {
        messageEl.style.background =
          "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)";
        messageEl.style.color = "#be123c";
        messageEl.style.padding = "1rem";
        messageEl.style.borderRadius = "8px";
        messageEl.style.borderLeft = "4px solid #e02424";
        messageEl.textContent = `❌ ${data.error || "Failed to post notice"}`;
      }
    } catch (error) {
      messageEl.style.background =
        "linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)";
      messageEl.style.color = "#be123c";
      messageEl.style.padding = "1rem";
      messageEl.style.borderRadius = "8px";
      messageEl.style.borderLeft = "4px solid #e02424";
      messageEl.textContent = `❌ Error: ${error.message}`;
    }
  });
}

function displayCourses(courses) {
  const coursesList = document.getElementById("coursesList");
  const courseCount = document.getElementById("courseCount");

  courseCount.textContent = courses.length;

  if (courses.length === 0) {
    coursesList.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 3rem 1rem; color: #6b7280;">
        <div style="font-size: 2.5rem; margin-bottom: 1rem;">📚</div>
        <p>No courses assigned yet</p>
      </div>
    `;
    return;
  }

  coursesList.innerHTML = courses
    .map(
      (course) => `
    <div class="course-card">
      <div class="course-header">
        <div class="course-code">${course.courseCode || "CSE101"}</div>
        <h3 class="course-name">${course.courseName || "Course Name"}</h3>
      </div>
      <div class="course-body">
        <div class="course-details">
          <div class="detail-item">
            <span class="detail-label">Type</span>
            <span class="detail-value">${course.courseType || "Theory"}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Credits</span>
            <span class="detail-value">${course.credits || "3"}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Semester</span>
            <span class="detail-value">${course.semester || "-"}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">Series</span>
            <span class="detail-value">${course.series || "-"}</span>
          </div>
        </div>
        <div class="course-actions">
          <button class="btn-view">View Course</button>
          <button class="btn-view">Manage Students</button>
        </div>
      </div>
    </div>
  `
    )
    .join("");
}

function displayMaterials(materials) {
  const materialsList = document.getElementById("materialsList");
  const emptyMaterials = document.getElementById("emptyMaterials");
  const materialCount = document.getElementById("materialCount");

  materialCount.textContent = materials.length;

  if (materials.length === 0) {
    materialsList.style.display = "none";
    emptyMaterials.style.display = "block";
    return;
  }

  materialsList.style.display = "flex";
  emptyMaterials.style.display = "none";

  materialsList.innerHTML = materials
    .map(
      (material) => `
    <div class="material-item">
      <div class="material-info">
        <h4>📄 ${material.name || "Document"}</h4>
        <div class="material-meta">
          Uploaded: ${new Date(material.uploadedAt).toLocaleDateString()}
        </div>
      </div>
      <div class="material-actions">
        <button class="btn-delete" onclick="deleteMaterial('${
          material._id
        }')">Delete</button>
      </div>
    </div>
  `
    )
    .join("");
}

function setupFileUpload() {
  const uploadArea = document.getElementById("uploadArea");
  const fileInput = document.getElementById("fileInput");

  uploadArea.addEventListener("click", () => fileInput.click());

  uploadArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadArea.style.background =
      "linear-gradient(135deg, #e0e7ff 0%, #dbeafe 100%)";
    uploadArea.style.borderColor = "#1e40af";
  });

  uploadArea.addEventListener("dragleave", () => {
    uploadArea.style.background =
      "linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 100%)";
    uploadArea.style.borderColor = "#3b82f6";
  });

  uploadArea.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadArea.style.background =
      "linear-gradient(135deg, #f8f9ff 0%, #f0f4ff 100%)";
    uploadArea.style.borderColor = "#3b82f6";
    handleFiles(e.dataTransfer.files);
  });

  fileInput.addEventListener("change", (e) => {
    handleFiles(e.target.files);
  });
}

function handleFiles(files) {
  const token = localStorage.getItem("token");

  Array.from(files).forEach((file) => {
    const formData = new FormData();
    formData.append("file", file);

    fetch("/materials/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    })
      .then((response) => response.json())
      .then((data) => {
        if (data.success) {
          location.reload();
        }
      })
      .catch((error) => console.error("Upload error:", error));
  });
}

function deleteMaterial(materialId) {
  if (!confirm("Are you sure you want to delete this material?")) return;

  const token = localStorage.getItem("token");

  fetch(`/materials/${materialId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        location.reload();
      }
    })
    .catch((error) => console.error("Delete error:", error));
}
