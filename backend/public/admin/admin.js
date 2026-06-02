(function () {
  const TOKEN_KEY = 'urca_admin_access';
  const USER_KEY = 'urca_admin_user';
  const RESERVED_TOPIC_ID = 'topic-1';
  const STAFF_ROLES = new Set(['superadmin', 'admin']);
  const apiRoot = '';

  function esc(s) {
    if (s == null) return '';
    const d = document.createElement('div');
    d.textContent = String(s);
    return d.innerHTML;
  }

  function getToken() {
    return sessionStorage.getItem(TOKEN_KEY);
  }
  function setToken(t) {
    sessionStorage.setItem(TOKEN_KEY, t);
  }
  function clearToken() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  }

  function setUser(user) {
    if (user) sessionStorage.setItem(USER_KEY, JSON.stringify(user));
    else sessionStorage.removeItem(USER_KEY);
  }

  function getUser() {
    try {
      const raw = sessionStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function isSuperadmin() {
    return getUser()?.role === 'superadmin';
  }

  function isStaffRole(role) {
    return STAFF_ROLES.has(role);
  }

  function formatApiError(data) {
    if (Array.isArray(data.errors) && data.errors.length) {
      return data.errors.map((e) => e.message).filter(Boolean).join(' ');
    }
    return data.message || 'Request failed';
  }

  async function api(path, opts = {}) {
    const headers = { 'Content-Type': 'application/json', ...opts.headers };
    const t = getToken();
    if (t) headers.Authorization = 'Bearer ' + t;
    const res = await fetch(apiRoot + path, { ...opts, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(formatApiError(data));
      err.status = res.status;
      throw err;
    }
    return data;
  }

  function showFormError(el, message) {
    if (!message) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.textContent = message;
    el.hidden = false;
  }

  const loginPanel = document.getElementById('login-panel');
  const mainPanel = document.getElementById('main-panel');
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');
  const logoutBtn = document.getElementById('logout-btn');
  const feedbackList = document.getElementById('feedback-list');
  const usersList = document.getElementById('users-list');
  let feedbackFilter = 'all';

  let faqTopics = [];
  let faqQuestionFilter = '';

  const topicForm = document.getElementById('topic-form');
  const topicEditId = document.getElementById('topic-edit-id');
  const topicName = document.getElementById('topic-name');
  const topicSlug = document.getElementById('topic-slug');
  const topicOrder = document.getElementById('topic-order');
  const topicSubmit = document.getElementById('topic-submit');
  const topicCancel = document.getElementById('topic-cancel');
  const topicFormError = document.getElementById('topic-form-error');
  const faqTopicsList = document.getElementById('faq-topics-list');

  const questionForm = document.getElementById('question-form');
  const questionEditId = document.getElementById('question-edit-id');
  const questionTopicId = document.getElementById('question-topic-id');
  const questionOrder = document.getElementById('question-order');
  const questionSlug = document.getElementById('question-slug');
  const questionText = document.getElementById('question-text');
  const questionAnswer = document.getElementById('question-answer');
  const questionScriptureRef = document.getElementById('question-scripture-ref');
  const questionScriptureQuote = document.getElementById('question-scripture-quote');
  const questionCatechismRef = document.getElementById('question-catechism-ref');
  const questionCatechismQuote = document.getElementById('question-catechism-quote');
  const questionSubmit = document.getElementById('question-submit');
  const questionCancel = document.getElementById('question-cancel');
  const questionFormError = document.getElementById('question-form-error');
  const faqQuestionsList = document.getElementById('faq-questions-list');
  const faqQuestionFilterEl = document.getElementById('faq-question-filter');

  function showLogin() {
    loginPanel.hidden = false;
    mainPanel.hidden = true;
    clearToken();
  }

  function showMain() {
    loginPanel.hidden = true;
    mainPanel.hidden = false;
    applyRoleUi();
  }

  function applyRoleUi() {
    const user = getUser();
    const superadmin = isSuperadmin();
    document.getElementById('tab-btn-users').hidden = !superadmin;
    document.getElementById('panel-title').textContent = superadmin ? 'Superadmin' : 'Admin';
    const signedIn = document.getElementById('signed-in-as');
    if (user?.email) {
      signedIn.textContent = user.email + ' · ' + (user.role || 'admin');
    } else {
      signedIn.textContent = '';
    }
    if (!superadmin) {
      const usersTab = document.getElementById('tab-users');
      if (!usersTab.hidden && document.querySelector('.tab.active')?.getAttribute('data-tab') === 'users') {
        switchTab('feedback');
      }
    }
  }

  function switchTab(tab) {
    if (tab === 'users' && !isSuperadmin()) return;
    document.querySelectorAll('.tab').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-tab') === tab);
    });
    document.getElementById('tab-feedback').hidden = tab !== 'feedback';
    document.getElementById('tab-users').hidden = tab !== 'users';
    document.getElementById('tab-faq').hidden = tab !== 'faq';
    document.getElementById('tab-profile').hidden = tab !== 'profile';
    if (tab === 'users') loadUsers();
    if (tab === 'faq') loadFaq();
    if (tab === 'profile') loadProfile();
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    try {
      const res = await fetch(apiRoot + '/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        loginError.textContent = body.message || 'Login failed';
        loginError.hidden = false;
        return;
      }
      if (!isStaffRole(body.data?.user?.role)) {
        loginError.textContent = 'This account does not have admin console access.';
        loginError.hidden = false;
        return;
      }
      setToken(body.data.accessToken);
      setUser(body.data.user);
      showMain();
      await loadFeedback();
    } catch (err) {
      loginError.textContent = err.message || 'Network error';
      loginError.hidden = false;
    }
  });

  logoutBtn.addEventListener('click', () => {
    showLogin();
    loginForm.reset();
    resetTopicForm();
    resetQuestionForm();
  });

  document.querySelectorAll('.tab').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });

  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      feedbackFilter = btn.getAttribute('data-filter');
      loadFeedback();
    });
  });

  document.getElementById('reload-feedback').addEventListener('click', () => loadFeedback());
  document.getElementById('reload-users').addEventListener('click', () => loadUsers());
  document.getElementById('create-user-form').addEventListener('submit', onCreateUser);
  document.getElementById('profile-password-form').addEventListener('submit', onChangePassword);
  document.getElementById('reload-faq-topics').addEventListener('click', () => loadFaq());
  document.getElementById('reload-faq-questions').addEventListener('click', () => loadFaqQuestions());

  faqQuestionFilterEl.addEventListener('change', () => {
    faqQuestionFilter = faqQuestionFilterEl.value;
    loadFaqQuestions();
  });

  async function loadFeedback() {
    feedbackList.innerHTML = '<p class="muted">Loading…</p>';
    try {
      const q = feedbackFilter === 'all' ? '' : '?status=' + encodeURIComponent(feedbackFilter);
      const data = await api('/api/admin/feedback' + q);
      const items = data.data?.submissions || [];
      if (!items.length) {
        feedbackList.innerHTML = '<p class="muted">No submissions.</p>';
        return;
      }
      feedbackList.innerHTML = items
        .map(
          (s) => `
        <div class="card" data-id="${esc(s.id)}">
          <div class="card-meta">${esc(s.type)} · ${esc(s.status)} · ${esc(s.email || s.userId || 'anonymous')}</div>
          <div class="card-meta">${esc(s.createdAt)} ${s.appVersion ? '· ' + esc(s.platform) + ' v' + esc(s.appVersion) : ''}</div>
          <div class="card-msg">${esc(s.message)}</div>
          <div class="card-actions">
            ${
              s.status === 'new'
                ? `<button type="button" data-action="reviewed" data-id="${esc(s.id)}">Mark reviewed</button>`
                : `<button type="button" data-action="new" data-id="${esc(s.id)}">Mark new</button>`
            }
          </div>
        </div>`
        )
        .join('');
      feedbackList.querySelectorAll('button[data-action]').forEach((b) => {
        b.addEventListener('click', async () => {
          const id = b.getAttribute('data-id');
          const status = b.getAttribute('data-action');
          try {
            await api('/api/admin/feedback/' + encodeURIComponent(id), {
              method: 'PATCH',
              body: JSON.stringify({ status }),
            });
            await loadFeedback();
          } catch (e) {
            alert(e.message);
          }
        });
      });
    } catch (e) {
      if (e.status === 401 || e.status === 403) {
        showLogin();
        return;
      }
      feedbackList.innerHTML = '<p class="error">' + esc(e.message) + '</p>';
    }
  }

  function showInlineSuccess(el, message) {
    if (!message) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.textContent = message;
    el.hidden = false;
  }

  async function loadProfile() {
    const user = getUser();
    document.getElementById('profile-email').textContent = user?.email || '—';
    document.getElementById('profile-role').textContent = user?.role || '—';
    showFormError(document.getElementById('profile-form-error'), null);
    showInlineSuccess(document.getElementById('profile-form-success'), null);
    try {
      const data = await api('/api/admin/profile/me');
      if (data.data?.user) setUser(data.data.user);
      document.getElementById('profile-email').textContent = data.data.user.email;
      document.getElementById('profile-role').textContent = data.data.user.role;
      applyRoleUi();
    } catch (e) {
      if (e.status === 401 || e.status === 403) showLogin();
    }
  }

  function validateNewPasswordRules(password) {
    if (password.length < 8) return 'New password must be at least 8 characters';
    if (!/\d/.test(password)) return 'New password must contain at least one number';
    if (!/[a-zA-Z]/.test(password)) return 'New password must contain at least one letter';
    return null;
  }

  async function onChangePassword(e) {
    e.preventDefault();
    const errEl = document.getElementById('profile-form-error');
    const okEl = document.getElementById('profile-form-success');
    showFormError(errEl, null);
    showInlineSuccess(okEl, null);
    const currentPassword = document.getElementById('profile-current-password').value;
    const newPassword = document.getElementById('profile-new-password').value;
    const confirm = document.getElementById('profile-confirm-password').value;
    if (!currentPassword) {
      showFormError(errEl, 'Enter your current password');
      return;
    }
    if (newPassword !== confirm) {
      showFormError(errEl, 'New passwords do not match');
      return;
    }
    if (newPassword === currentPassword) {
      showFormError(errEl, 'New password must be different from your current password');
      return;
    }
    const ruleErr = validateNewPasswordRules(newPassword);
    if (ruleErr) {
      showFormError(errEl, ruleErr);
      return;
    }
    try {
      const data = await api('/api/admin/profile/password', {
        method: 'PATCH',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (data.data?.user) setUser(data.data.user);
      document.getElementById('profile-password-form').reset();
      showInlineSuccess(okEl, data.message || 'Password updated');
    } catch (err) {
      showFormError(errEl, err.message);
    }
  }

  async function onCreateUser(e) {
    e.preventDefault();
    const errEl = document.getElementById('create-user-error');
    const okEl = document.getElementById('create-user-success');
    showFormError(errEl, null);
    showInlineSuccess(okEl, null);
    const email = document.getElementById('create-user-email').value.trim();
    const displayName = document.getElementById('create-user-display-name').value.trim();
    const payload = { email };
    if (displayName) payload.displayName = displayName;
    try {
      const data = await api('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      document.getElementById('create-user-form').reset();
      showInlineSuccess(okEl, data.message || 'User created');
      await loadUsers();
    } catch (err) {
      showFormError(errEl, err.message);
    }
  }

  async function loadUsers() {
    usersList.innerHTML = '<p class="muted">Loading…</p>';
    try {
      const data = await api('/api/admin/users?limit=200');
      const users = data.data?.users || [];
      if (!users.length) {
        usersList.innerHTML = '<p class="muted">No users.</p>';
        return;
      }
      usersList.innerHTML = users
        .map((u) => {
          const canReset = u.role === 'admin' || u.role === 'superadmin';
          return `
        <div class="card" data-user-id="${esc(u.id)}">
          <strong>${esc(u.email)}</strong> <span class="badge">${esc(u.role)}</span>
          <div class="card-meta">${esc(u.displayName || '—')}${u.emailVerified ? ' · verified' : ''}</div>
          <div class="card-meta">Joined ${esc(u.createdAt)}</div>
          <div class="card-actions">
            ${
              canReset
                ? `<button type="button" data-reset-password="${esc(u.id)}">Reset to default password</button>`
                : ''
            }
          </div>
        </div>`;
        })
        .join('');
      usersList.querySelectorAll('[data-reset-password]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-reset-password');
          if (
            !confirm(
              'Reset this user’s password to USER_DEFAULT_PASSWORD from the server environment? They will need to use that password on next sign-in.'
            )
          ) {
            return;
          }
          try {
            const data = await api('/api/admin/users/' + encodeURIComponent(id) + '/reset-password', {
              method: 'POST',
            });
            alert(data.message || 'Password reset');
          } catch (err) {
            alert(err.message);
          }
        });
      });
    } catch (e) {
      if (e.status === 401 || e.status === 403) {
        showLogin();
        return;
      }
      usersList.innerHTML = '<p class="error">' + esc(e.message) + '</p>';
    }
  }

  function topicLabel(topicId) {
    const t = faqTopics.find((x) => x.id === topicId);
    return t ? t.name : topicId;
  }

  function assignableTopics() {
    return faqTopics.filter((t) => t.id !== RESERVED_TOPIC_ID && t.slug !== 'all');
  }

  function fillTopicSelects() {
    const assignable = assignableTopics();
    const options = assignable.map((t) => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
    questionTopicId.innerHTML = options;
    const filterOpts =
      '<option value="">All topics</option>' +
      faqTopics.map((t) => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
    const prev = faqQuestionFilterEl.value;
    faqQuestionFilterEl.innerHTML = filterOpts;
    faqQuestionFilterEl.value = faqTopics.some((t) => t.id === prev) ? prev : '';
    faqQuestionFilter = faqQuestionFilterEl.value;
  }

  function resetTopicForm() {
    topicEditId.value = '';
    topicForm.reset();
    topicSubmit.textContent = 'Add topic';
    topicCancel.hidden = true;
    topicSlug.disabled = false;
    showFormError(topicFormError, null);
  }

  function resetQuestionForm() {
    questionEditId.value = '';
    questionForm.reset();
    questionSubmit.textContent = 'Add question';
    questionCancel.hidden = true;
    showFormError(questionFormError, null);
    if (assignableTopics().length) {
      questionTopicId.value = assignableTopics()[0].id;
    }
  }

  function startEditTopic(t) {
    topicEditId.value = t.id;
    topicName.value = t.name;
    topicSlug.value = t.slug;
    topicOrder.value = t.order;
    topicSubmit.textContent = 'Save topic';
    topicCancel.hidden = false;
    topicSlug.disabled = t.id === RESERVED_TOPIC_ID;
    showFormError(topicFormError, null);
    topicName.focus();
  }

  function startEditQuestion(q) {
    questionEditId.value = q.id;
    questionTopicId.value = q.topicId;
    questionText.value = q.question;
    questionAnswer.value = q.answer;
    questionOrder.value = q.order ?? '';
    questionSlug.value = q.slug || '';
    questionScriptureRef.value = q.scriptureRef || '';
    questionScriptureQuote.value = q.scriptureQuote || '';
    questionCatechismRef.value = q.catechismRef || '';
    questionCatechismQuote.value = q.catechismQuote || '';
    questionSubmit.textContent = 'Save question';
    questionCancel.hidden = false;
    showFormError(questionFormError, null);
    questionText.focus();
  }

  async function loadFaq() {
    faqTopicsList.innerHTML = '<p class="muted">Loading…</p>';
    faqQuestionsList.innerHTML = '<p class="muted">Loading…</p>';
    try {
      const data = await api('/api/faq/topics');
      faqTopics = data.data?.topics || [];
      fillTopicSelects();
      renderTopics();
      await loadFaqQuestions();
    } catch (e) {
      if (e.status === 401 || e.status === 403) {
        showLogin();
        return;
      }
      faqTopicsList.innerHTML = '<p class="error">' + esc(e.message) + '</p>';
    }
  }

  function renderTopics() {
    if (!faqTopics.length) {
      faqTopicsList.innerHTML = '<p class="muted">No topics.</p>';
      return;
    }
    faqTopicsList.innerHTML = faqTopics
      .map((t) => {
        const reserved = t.id === RESERVED_TOPIC_ID;
        return `
        <div class="card" data-topic-id="${esc(t.id)}">
          <h3>${esc(t.name)}${reserved ? ' <span class="badge badge-reserved">default</span>' : ''}</h3>
          <div class="card-meta">slug: ${esc(t.slug)} · order: ${esc(t.order)} · id: ${esc(t.id)}</div>
          <div class="card-actions">
            <button type="button" data-topic-edit="${esc(t.id)}">Edit</button>
            ${
              reserved
                ? ''
                : `<button type="button" class="btn-danger" data-topic-delete="${esc(t.id)}">Delete</button>`
            }
          </div>
        </div>`;
      })
      .join('');

    faqTopicsList.querySelectorAll('[data-topic-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = faqTopics.find((x) => x.id === btn.getAttribute('data-topic-edit'));
        if (t) startEditTopic(t);
      });
    });
    faqTopicsList.querySelectorAll('[data-topic-delete]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-topic-delete');
        if (!confirm('Delete this topic? You must remove or reassign its questions first.')) return;
        try {
          await api('/api/admin/faq/topics/' + encodeURIComponent(id), { method: 'DELETE' });
          if (topicEditId.value === id) resetTopicForm();
          await loadFaq();
        } catch (err) {
          alert(err.message);
        }
      });
    });
  }

  async function loadFaqQuestions() {
    faqQuestionsList.innerHTML = '<p class="muted">Loading…</p>';
    try {
      const q = faqQuestionFilter ? '?topicId=' + encodeURIComponent(faqQuestionFilter) : '';
      const data = await api('/api/faq/questions' + q);
      const questions = data.data?.questions || [];
      if (!questions.length) {
        faqQuestionsList.innerHTML = '<p class="muted">No questions for this filter.</p>';
        return;
      }
      faqQuestionsList.innerHTML = questions
        .map(
          (item) => `
        <div class="card" data-question-id="${esc(item.id)}">
          <h3>${esc(item.question)}</h3>
          <div class="card-meta">${esc(topicLabel(item.topicId))} · order ${esc(item.order)} · ${esc(item.slug)}</div>
          <div class="card-preview">${esc(item.answer)}</div>
          <div class="card-actions">
            <button type="button" data-question-edit="${esc(item.id)}">Edit</button>
            <button type="button" class="btn-danger" data-question-delete="${esc(item.id)}">Delete</button>
          </div>
        </div>`
        )
        .join('');

      faqQuestionsList.querySelectorAll('[data-question-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = questions.find((x) => x.id === btn.getAttribute('data-question-edit'));
          if (item) startEditQuestion(item);
        });
      });
      faqQuestionsList.querySelectorAll('[data-question-delete]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-question-delete');
          if (!confirm('Delete this question permanently?')) return;
          try {
            await api('/api/admin/faq/questions/' + encodeURIComponent(id), { method: 'DELETE' });
            if (questionEditId.value === id) resetQuestionForm();
            await loadFaqQuestions();
          } catch (err) {
            alert(err.message);
          }
        });
      });
    } catch (e) {
      if (e.status === 401 || e.status === 403) {
        showLogin();
        return;
      }
      faqQuestionsList.innerHTML = '<p class="error">' + esc(e.message) + '</p>';
    }
  }

  topicCancel.addEventListener('click', resetTopicForm);
  questionCancel.addEventListener('click', resetQuestionForm);

  topicForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showFormError(topicFormError, null);
    const payload = {
      name: topicName.value.trim(),
    };
    const slug = topicSlug.value.trim();
    const orderVal = topicOrder.value.trim();
    if (slug) payload.slug = slug;
    if (orderVal !== '') payload.order = Number(orderVal);

    const editId = topicEditId.value;
    try {
      if (editId) {
        await api('/api/admin/faq/topics/' + encodeURIComponent(editId), {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await api('/api/admin/faq/topics', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      resetTopicForm();
      await loadFaq();
    } catch (err) {
      showFormError(topicFormError, err.message);
    }
  });

  questionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    showFormError(questionFormError, null);
    const payload = {
      topicId: questionTopicId.value,
      question: questionText.value.trim(),
      answer: questionAnswer.value.trim(),
      scriptureRef: questionScriptureRef.value.trim(),
      scriptureQuote: questionScriptureQuote.value.trim(),
      catechismRef: questionCatechismRef.value.trim(),
      catechismQuote: questionCatechismQuote.value.trim(),
    };
    const slug = questionSlug.value.trim();
    const orderVal = questionOrder.value.trim();
    if (slug) payload.slug = slug;
    if (orderVal !== '') payload.order = Number(orderVal);

    const editId = questionEditId.value;
    try {
      if (editId) {
        await api('/api/admin/faq/questions/' + encodeURIComponent(editId), {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await api('/api/admin/faq/questions', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      resetQuestionForm();
      await loadFaqQuestions();
    } catch (err) {
      showFormError(questionFormError, err.message);
    }
  });

  if (getToken() && getUser()) {
    showMain();
    loadFeedback();
  } else if (getToken()) {
    api('/api/admin/profile/me')
      .then((data) => {
        if (data.data?.user && isStaffRole(data.data.user.role)) {
          setUser(data.data.user);
          showMain();
          loadFeedback();
        } else {
          showLogin();
        }
      })
      .catch(() => showLogin());
  }
})();
