// editTeacherProfile.js - For teacher profile completion after login
document.getElementById("profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const bio = document.getElementById("bio").value;
  const profilePictureFile = document.getElementById("profilePicture").files[0];

  const fieldsOfInterestInput =
    document.getElementById("fieldsOfInterest").value;
  const fieldsOfResearchInput =
    document.getElementById("fieldsOfResearch").value;
  const fieldsOfInterest = fieldsOfInterestInput
    ? fieldsOfInterestInput.split(",").map((f) => f.trim())
    : [];
  const fieldsOfResearch = fieldsOfResearchInput
    ? fieldsOfResearchInput.split(",").map((f) => f.trim())
    : [];

  const scholarProfiles = {
    googleScholar: document.getElementById("googleScholar").value,
    researchGate: document.getElementById("researchGate").value,
    linkedin: document.getElementById("linkedin").value,
    orcid: document.getElementById("orcid").value,
  };

  const messageEl = document.getElementById("message");
  messageEl.textContent = "";

  try {
    // Get token from localStorage
    const token = localStorage.getItem("authToken");
    if (!token) {
      window.location.href = "/index.html";
      return;
    }

    let profilePictureUrl = "";
    if (profilePictureFile) {
      const formData = new FormData();
      formData.append("file", profilePictureFile);
      const uploadRes = await fetch("/upload", {
        method: "POST",
        body: formData,
      });

      if (uploadRes.ok) {
        const uploadData = await uploadRes.json();
        profilePictureUrl = uploadData.filePath || "";
      }
    }

    const res = await fetch("/auth/updateTeacherProfile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        bio,
        profilePicture: profilePictureUrl,
        fieldsOfInterest,
        fieldsOfResearch,
        scholarProfiles,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      messageEl.className = "success";
      messageEl.textContent = "Profile updated successfully! Redirecting...";
      setTimeout(() => {
        window.location.href = "/teacherDashboard.html";
      }, 1500);
    } else {
      messageEl.className = "error";
      messageEl.textContent = data.message || "Failed to update profile";
    }
  } catch (err) {
    messageEl.className = "error";
    messageEl.textContent = err.message || "Network error";
  }
});
