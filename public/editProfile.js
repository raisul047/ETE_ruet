// editProfile.js - For student profile completion after login
document.getElementById("profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const bio = document.getElementById("bio").value;
  const schoolName = document.getElementById("schoolName").value;
  const collegeName = document.getElementById("collegeName").value;
  const profilePictureFile = document.getElementById("profilePicture").files[0];

  const socialMedia = {
    twitter: document.getElementById("twitter").value,
    linkedin: document.getElementById("linkedin").value,
    instagram: document.getElementById("instagram").value,
    facebook: document.getElementById("facebook").value,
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

    const res = await fetch("/auth/updateStudentProfile", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        bio,
        schoolName,
        collegeName,
        profilePicture: profilePictureUrl,
        socialMedia,
      }),
    });

    const data = await res.json();

    if (res.ok) {
      messageEl.className = "success";
      messageEl.textContent = "Profile updated successfully! Redirecting...";
      setTimeout(() => {
        window.location.href = "/studentDashboard.html";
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
