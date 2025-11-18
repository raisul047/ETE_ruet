// Get series from URL parameter
const urlParams = new URLSearchParams(window.location.search);
const series = urlParams.get("series");

// Set page title
document.getElementById("seriesTitle").textContent = `Series ${series} - Feed`;
document.getElementById(
  "seriesSubtitle"
).textContent = `Connect and stay updated with Series ${series}`;

// Load and display feed
async function loadFeed() {
  try {
    const response = await fetch(`/api/notices/feed/series/${series}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to load feed");
    }

    const notices = await response.json();
    displayFeed(notices);
  } catch (error) {
    console.error("Error loading feed:", error);
    document.getElementById(
      "feedPosts"
    ).innerHTML = `<div class="no-posts"><p>Error loading notices. Please try again.</p></div>`;
  }
}

// Display feed posts
function displayFeed(notices) {
  const feedPosts = document.getElementById("feedPosts");

  if (notices.length === 0) {
    feedPosts.innerHTML =
      '<div class="no-posts"><p>No notices yet. Check back soon!</p></div>';
    return;
  }

  feedPosts.innerHTML = notices
    .map((notice) => createPostCard(notice))
    .join("");
  attachEventListeners();
}

// Create a post card
function createPostCard(notice) {
  const createdBy = notice.createdBy;
  const initials = createdBy ? createdBy.email.charAt(0).toUpperCase() : "?";
  const formattedDate = new Date(notice.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const courseInfo = notice.course
    ? `<div class="meta-item">📚 ${notice.course.name}</div>`
    : "";
  const globalBadge = notice.isGlobal
    ? '<span class="global-badge">📢 Global Post</span>'
    : "";

  let fileContent = "";
  if (notice.fileUrl) {
    fileContent = createFilePreview(notice);
  }

  const likedByUser = notice.likes.some(
    (like) => like._id === localStorage.getItem("userId")
  );
  const likeButtonClass = likedByUser ? "liked" : "";
  const likeButtonText = likedByUser ? "❤️ Liked" : "🤍 Like";

  return `
        <div class="post-card" data-notice-id="${notice._id}">
            <div class="post-header">
                <div class="post-creator">
                    <div class="creator-avatar">${initials}</div>
                    <div class="creator-info">
                        <h3>${createdBy ? createdBy.email : "Unknown"} 
                            ${
                              createdBy.role === "admin"
                                ? '<span style="color: #e74c3c; font-size: 0.8em;">(Admin)</span>'
                                : ""
                            }
                        </h3>
                        <p>${formattedDate}</p>
                    </div>
                    ${globalBadge}
                </div>
            </div>

            <div class="post-content">
                <h2 class="post-title">${escapeHtml(notice.title)}</h2>
                <p class="post-description">${escapeHtml(
                  notice.description
                )}</p>
                
                <div class="post-meta">
                    ${courseInfo}
                </div>

                ${fileContent}
            </div>

            <div class="post-actions">
                <button class="action-button like-btn ${likeButtonClass}" data-notice-id="${
    notice._id
  }">
                    ${likeButtonText}
                </button>
                <button class="action-button comment-toggle-btn" data-notice-id="${
                  notice._id
                }">
                    💬 Comment (${notice.comments.length})
                </button>
            </div>

            <div class="comments-section" data-notice-id="${notice._id}">
                <div class="comments-list">
                    ${notice.comments
                      .map((comment) => createCommentHTML(comment))
                      .join("")}
                </div>
                <div class="comment-form">
                    <input type="text" placeholder="Write a comment..." class="comment-input" data-notice-id="${
                      notice._id
                    }">
                    <button class="submit-comment-btn" data-notice-id="${
                      notice._id
                    }">Send</button>
                </div>
            </div>
        </div>
    `;
}

// Create file preview HTML
function createFilePreview(notice) {
  const fileName = notice.fileName || "Attachment";
  let fileIcon = "📎";
  let preview = "";

  if (notice.fileType === "image") {
    fileIcon = "🖼️";
    preview = `<img src="${notice.fileUrl}" alt="${fileName}" class="file-image">`;
  } else if (notice.fileType === "pdf") {
    fileIcon = "📄";
  } else if (notice.fileType === "zip") {
    fileIcon = "🗜️";
  } else if (notice.fileType === "docx") {
    fileIcon = "📝";
  } else if (notice.fileType === "pptx") {
    fileIcon = "🎯";
  }

  return `
        <div class="file-attachment">
            <div class="file-icon">${fileIcon}</div>
            <div class="file-info">
                <h4>${fileName}</h4>
                <p><a href="${notice.fileUrl}" target="_blank" style="color: #667eea; text-decoration: none;">Download</a></p>
            </div>
        </div>
        ${preview}
    `;
}

// Create comment HTML
function createCommentHTML(comment) {
  const initials = comment.user
    ? comment.user.email.charAt(0).toUpperCase()
    : "?";
  const formattedDate = new Date(comment.createdAt).toLocaleDateString(
    "en-US",
    {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  return `
        <div class="comment" data-comment-id="${comment._id}">
            <div class="comment-header">
                <div class="comment-avatar">${initials}</div>
                <span class="comment-author">${comment.user.email}</span>
                <span class="comment-time">${formattedDate}</span>
            </div>
            <div class="comment-text">${escapeHtml(comment.text)}</div>
            <div class="comment-actions">
                <button class="delete-comment-btn" data-comment-id="${
                  comment._id
                }" data-notice-id="${comment._id}">Delete</button>
            </div>
        </div>
    `;
}

// Attach event listeners
function attachEventListeners() {
  // Like button
  document.querySelectorAll(".like-btn").forEach((btn) => {
    btn.addEventListener("click", toggleLike);
  });

  // Comment toggle
  document.querySelectorAll(".comment-toggle-btn").forEach((btn) => {
    btn.addEventListener("click", toggleComments);
  });

  // Submit comment
  document.querySelectorAll(".submit-comment-btn").forEach((btn) => {
    btn.addEventListener("click", submitComment);
  });

  // Delete comment
  document.querySelectorAll(".delete-comment-btn").forEach((btn) => {
    btn.addEventListener("click", deleteComment);
  });

  // Enter key to submit comment
  document.querySelectorAll(".comment-input").forEach((input) => {
    input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        submitComment.call(input.nextElementSibling);
      }
    });
  });
}

// Toggle like
async function toggleLike(e) {
  const noticeId = e.target.dataset.noticeId;
  const isLiked = e.target.classList.contains("liked");

  try {
    const endpoint = isLiked
      ? `/api/notices/${noticeId}/like`
      : `/api/notices/${noticeId}/like`;
    const method = isLiked ? "DELETE" : "POST";

    const response = await fetch(endpoint, {
      method,
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    });

    if (!response.ok) {
      throw new Error("Failed to update like");
    }

    // Toggle button state
    e.target.classList.toggle("liked");
    e.target.textContent = isLiked ? "🤍 Like" : "❤️ Liked";
  } catch (error) {
    console.error("Error toggling like:", error);
    alert("Failed to update like");
  }
}

// Toggle comments section
function toggleComments(e) {
  const noticeId = e.target.dataset.noticeId;
  const commentsSection = document.querySelector(
    `.comments-section[data-notice-id="${noticeId}"]`
  );
  commentsSection.classList.toggle("show");

  // Focus on input
  if (commentsSection.classList.contains("show")) {
    commentsSection.querySelector(".comment-input").focus();
  }
}

// Submit comment
async function submitComment(e) {
  const noticeId = e.target.dataset.noticeId;
  const input = document.querySelector(
    `.comment-input[data-notice-id="${noticeId}"]`
  );
  const text = input.value.trim();

  if (!text) {
    alert("Please enter a comment");
    return;
  }

  try {
    const response = await fetch(`/api/notices/${noticeId}/comment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      throw new Error("Failed to post comment");
    }

    // Clear input and reload
    input.value = "";
    loadFeed();
  } catch (error) {
    console.error("Error posting comment:", error);
    alert("Failed to post comment");
  }
}

// Delete comment
async function deleteComment(e) {
  if (!confirm("Delete this comment?")) return;

  const noticeId = e.target.dataset.noticeId;
  const commentId = e.target.dataset.commentId;

  try {
    const response = await fetch(
      `/api/notices/${noticeId}/comment/${commentId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Failed to delete comment");
    }

    loadFeed();
  } catch (error) {
    console.error("Error deleting comment:", error);
    alert("Failed to delete comment");
  }
}

// Escape HTML
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Logout
document.getElementById("logoutBtn").addEventListener("click", (e) => {
  e.preventDefault();
  localStorage.removeItem("token");
  localStorage.removeItem("userId");
  window.location.href = "index.html";
});

// Load feed on page load
loadFeed();
