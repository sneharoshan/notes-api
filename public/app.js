const API = '/api';
let token = localStorage.getItem('token');
let isLogin = true;
let editingId = null;

const $ = (id) => document.getElementById(id);

function setMessage(el, text, isError = true) {
  el.textContent = text;
  el.className = 'message ' + (isError ? 'error' : 'success');
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;

  const res = await fetch(API + path, { ...options, headers });
  const data = res.status === 204 ? null : await res.json();

  if (!res.ok) {
    if (res.status === 401 && token) {
      logout('Session expired. Please log in again.');
    }
    throw new Error((data && data.error) || 'Something went wrong');
  }
  return data;
}

function showAuth() {
  $('auth-section').classList.remove('hidden');
  $('notes-section').classList.add('hidden');
}

function showNotes() {
  $('auth-section').classList.add('hidden');
  $('notes-section').classList.remove('hidden');
  loadNotes();
}

function logout(message) {
  token = null;
  localStorage.removeItem('token');
  resetForm();
  showAuth();
  if (message) setMessage($('auth-message'), message);
}

// Switch between Login and Register
$('switch-link').addEventListener('click', (e) => {
  e.preventDefault();
  isLogin = !isLogin;
  $('auth-title').textContent = isLogin ? 'Login' : 'Register';
  $('auth-btn').textContent = isLogin ? 'Login' : 'Register';
  $('switch-text').textContent = isLogin ? 'No account?' : 'Already have an account?';
  $('switch-link').textContent = isLogin ? 'Register' : 'Login';
  setMessage($('auth-message'), '');
});

// Login or register
$('auth-btn').addEventListener('click', async () => {
  const email = $('email').value.trim();
  const password = $('password').value;

  try {
    if (!isLogin) {
      await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
    }
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    token = data.token;
    localStorage.setItem('token', token);
    $('password').value = '';
    setMessage($('auth-message'), '');
    showNotes();
  } catch (err) {
    setMessage($('auth-message'), err.message);
  }
});

$('logout-btn').addEventListener('click', () => logout());

// Show notes
async function loadNotes() {
  try {
    const notes = await request('/notes');
    const list = $('notes-list');
    list.innerHTML = '';

    if (notes.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = 'No notes yet. Add your first one above.';
      list.appendChild(empty);
      return;
    }

    notes.forEach((note) => {
      const li = document.createElement('li');

      const title = document.createElement('h3');
      title.textContent = note.title;

      const content = document.createElement('p');
      content.textContent = note.content;

      const actions = document.createElement('div');
      actions.className = 'actions';

      const editBtn = document.createElement('button');
      editBtn.textContent = 'Edit';
      editBtn.className = 'secondary';
      editBtn.addEventListener('click', () => startEdit(note));

      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = 'Delete';
      deleteBtn.className = 'danger';
      deleteBtn.addEventListener('click', () => deleteNote(note.id));

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);
      li.appendChild(title);
      li.appendChild(content);
      li.appendChild(actions);
      list.appendChild(li);
    });
  } catch (err) {
    setMessage($('notes-message'), err.message);
  }
}

// Add or update a note
$('save-btn').addEventListener('click', async () => {
  const title = $('note-title').value.trim();
  const content = $('note-content').value.trim();

  if (!title) {
    setMessage($('notes-message'), 'Title is required');
    return;
  }

  try {
    if (editingId) {
      await request('/notes/' + editingId, {
        method: 'PUT',
        body: JSON.stringify({ title, content }),
      });
    } else {
      await request('/notes', {
        method: 'POST',
        body: JSON.stringify({ title, content }),
      });
    }
    resetForm();
    setMessage($('notes-message'), '');
    loadNotes();
  } catch (err) {
    setMessage($('notes-message'), err.message);
  }
});

function startEdit(note) {
  editingId = note.id;
  $('note-title').value = note.title;
  $('note-content').value = note.content;
  $('save-btn').textContent = 'Update Note';
  $('cancel-btn').classList.remove('hidden');
}

function resetForm() {
  editingId = null;
  $('note-title').value = '';
  $('note-content').value = '';
  $('save-btn').textContent = 'Add Note';
  $('cancel-btn').classList.add('hidden');
}

$('cancel-btn').addEventListener('click', resetForm);

async function deleteNote(id) {
  if (!confirm('Delete this note?')) return;
  try {
    await request('/notes/' + id, { method: 'DELETE' });
    loadNotes();
  } catch (err) {
    setMessage($('notes-message'), err.message);
  }
}

// On page load
if (token) {
  showNotes();
} else {
  showAuth();
}