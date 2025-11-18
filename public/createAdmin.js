document.getElementById('createAdminForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const adminEmail = document.getElementById('adminEmail').value;
  const adminPassword = document.getElementById('adminPassword').value;
  const messageEl = document.getElementById('message');
  messageEl.textContent = '';

  try {
    const res = await fetch('/auth/createAdmin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminEmail, adminPassword }),
    });

    const data = await res.json();

    if (res.ok) {
      messageEl.style.color = 'green';
      messageEl.textContent = data.message || 'Admin created successfully';
      // Redirect to home/login after short delay
      setTimeout(() => { window.location.href = '/'; }, 1200);
    } else {
      messageEl.style.color = 'red';
      messageEl.textContent = data.message || data.error || 'Failed to create admin';
    }
  } catch (err) {
    messageEl.style.color = 'red';
    messageEl.textContent = err.message || 'Network error';
  }
});