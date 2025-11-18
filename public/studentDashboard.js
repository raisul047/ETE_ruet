// Student Dashboard Script
document.addEventListener("DOMContentLoaded", async () => {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.href = "/";
    return;
  }

  try {
    // First, get student profile to get their series
    const profileResponse = await fetch("/auth/student-profile", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!profileResponse.ok) {
      throw new Error("Failed to fetch student profile");
    }

    const profileData = await profileResponse.json();
    const studentSeries = profileData.series;

    // Fetch student courses
    const coursesResponse = await fetch("/courses/my-courses", {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (coursesResponse.ok) {
      const coursesData = await coursesResponse.json();
      displayCourses(coursesData.courses || []);
    }

    // Fetch notices for the student's series
    if (studentSeries) {
      const noticesResponse = await fetch(`/api/notices/feed/series/${studentSeries}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (noticesResponse.ok) {
        const noticesData = await noticesResponse.json();
        displayNotices(noticesData || []);
      } else {
        console.error("Failed to fetch notices");
        displayNotices([]);
      }
    } else {
      console.warn("No series found for student");
      displayNotices([]);
    }
  } catch (error) {
    console.error("Error loading dashboard:", error);
    displayNotices([]);
  }
});

function displayCourses(courses) {
  const coursesList = document.getElementById("coursesList");
  const courseCountInfo = document.getElementById("courseCountInfo");

  courseCountInfo.textContent = courses.length;

  if (courses.length === 0) {
    coursesList.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 3rem 1rem; color: #6b7280;">
        <div style="font-size: 2.5rem; margin-bottom: 1rem;">📚</div>
        <p>No courses enrolled yet</p>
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
        <div class="course-info">
          <div class="course-info-item">
            <span class="course-info-label">Type</span>
            <span class="course-info-value">${
              course.courseType || "Theory"
            }</span>
          </div>
          <div class="course-info-item">
            <span class="course-info-label">Credits</span>
            <span class="course-info-value">${course.credits || "3"}</span>
          </div>
        </div>
        ${
          course.teacherName
            ? `
          <div class="course-teacher">
            <div class="course-teacher-label">Instructor</div>
            <div class="course-teacher-name">${course.teacherName}</div>
          </div>
        `
            : ""
        }
        <div class="course-actions">
          <button class="btn-primary">View Details</button>
          <button class="btn-secondary">Materials</button>
        </div>
      </div>
    </div>
  `
    )
    .join("");
}

function displayNotices(notices) {
  const noticesList = document.getElementById("noticesList");

  if (!notices || notices.length === 0) {
    noticesList.innerHTML = `
      <div style="text-align: center; padding: 2rem 1rem; color: #6b7280;">
        <div style="font-size: 2.5rem; margin-bottom: 1rem;">📢</div>
        <p>No notices available</p>
      </div>
    `;
    return;
  }

  noticesList.innerHTML = notices
    .map(
      (notice) => `
    <div class="notice-item">
      <h3 class="notice-title">${notice.title || "Notice"}</h3>
      <div class="notice-meta">
        <span>📅 ${new Date(notice.createdAt).toLocaleDateString()}</span>
        ${notice.isGlobal ? '<span style="color: #3b82f6;">🌍 Global Notice</span>' : ''}
      </div>
      <div class="notice-content">${notice.description || ""}</div>
      ${notice.fileUrl ? `<div style="margin-top: 1rem;"><a href="${notice.fileUrl}" target="_blank" style="color: #3b82f6; text-decoration: none; font-weight: 600;">📎 Attached File</a></div>` : ""}
    </div>
  `
    )
    .join("");
}
