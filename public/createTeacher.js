document
  .getElementById("createTeacherForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const teacherName = document.getElementById("teacherName").value;
    const designation = document.getElementById("designation").value;
    const teacherId = document.getElementById("teacherId").value;
    const mobileNumber = document.getElementById("mobileNumber").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const messageEl = document.getElementById("message");
    messageEl.textContent = "";

    try {
      const res = await fetch("/auth/createTeacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          teacherName,
          designation,
          teacherId,
          mobileNumber,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        messageEl.className = "success";
        messageEl.textContent =
          "Teacher account created successfully! Redirecting...";
        setTimeout(() => {
          window.location.href = "/adminDashboard.html";
        }, 1500);
      } else {
        messageEl.className = "error";
        messageEl.textContent =
          data.message || data.error || "Failed to create teacher";
      }
    } catch (err) {
      messageEl.className = "error";
      messageEl.textContent = err.message || "Network error";
    }
  });
