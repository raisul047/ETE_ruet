document
  .getElementById("createStudentForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const studentName = document.getElementById("studentName").value;
    const rollNumber = document.getElementById("rollNumber").value;
    const series = document.getElementById("series").value;
    const department = document.getElementById("department").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const messageEl = document.getElementById("message");
    messageEl.textContent = "";

    try {
      const res = await fetch("/auth/createStudent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          studentName,
          rollNumber,
          series,
          department,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        messageEl.className = "success";
        messageEl.textContent =
          "Student account created successfully! Redirecting...";
        setTimeout(() => {
          window.location.href = "/adminDashboard.html";
        }, 1500);
      } else {
        messageEl.className = "error";
        messageEl.textContent =
          data.message || data.error || "Failed to create student";
      }
    } catch (err) {
      messageEl.className = "error";
      messageEl.textContent = err.message || "Network error";
    }
  });
