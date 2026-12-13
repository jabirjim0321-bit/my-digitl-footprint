/* MY DIGITAL FOOTPRINT — private Contact Inbox for the approved owner.
 * Load AFTER admin-dashboard.js. Uses the existing window.mdfSupabase client.
 * No service-role key, no new database table, and no public read access.
 */
(() => {
  'use strict';

  const TABLE = 'contact_messages';
  const MAX_ROWS = 100;
  let client = null;
  let rows = [];
  let loading = false;

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
  };

  function addStyles() {
    if (document.getElementById('mdf-contact-inbox-styles')) return;
    const style = el('style');
    style.id = 'mdf-contact-inbox-styles';
    style.textContent = `
      #contact-inbox { scroll-margin-top: 28px; margin-top: 34px; }
      #contact-inbox .ci-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:16px; flex-wrap:wrap; margin-bottom:18px; }
      #contact-inbox .ci-heading h2 { margin:4px 0 6px; font-size:clamp(1.35rem,2vw,1.8rem); }
      #contact-inbox .ci-heading p { margin:0; color:var(--muted,#94A3B8); }
      #contact-inbox .ci-toolbar { display:flex; flex-wrap:wrap; align-items:center; gap:10px; margin-bottom:16px; }
      #contact-inbox .ci-toolbar input, #contact-inbox .ci-toolbar select { min-height:42px; border:1px solid var(--line,rgba(148,163,184,.18)); border-radius:10px; padding:9px 12px; background:var(--panel,#101827); color:var(--text,#F8FAFC); font:inherit; }
      #contact-inbox .ci-toolbar input { flex:1 1 230px; }
      #contact-inbox .ci-toolbar select { flex:0 1 170px; }
      #contact-inbox .ci-stats { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; margin-bottom:16px; }
      #contact-inbox .ci-stat, #contact-inbox .ci-message { background:var(--card,#151F30); border:1px solid var(--line,rgba(148,163,184,.18)); border-radius:14px; padding:15px; }
      #contact-inbox .ci-stat strong { display:block; font-size:1.45rem; margin-top:4px; }
      #contact-inbox .ci-muted { color:var(--muted,#94A3B8); font-size:.88rem; }
      #contact-inbox .ci-list { display:grid; gap:12px; }
      #contact-inbox .ci-message-head { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap; }
      #contact-inbox .ci-message h3 { margin:0 0 5px; font-size:1.02rem; overflow-wrap:anywhere; }
      #contact-inbox .ci-from { color:var(--muted,#94A3B8); font-size:.9rem; overflow-wrap:anywhere; }
      #contact-inbox .ci-status { display:inline-flex; border-radius:999px; border:1px solid var(--line,rgba(148,163,184,.18)); padding:4px 9px; font-size:.76rem; text-transform:capitalize; }
      #contact-inbox .ci-status-new { color:#34D399; border-color:rgba(52,211,153,.35); }
      #contact-inbox .ci-body { white-space:pre-wrap; overflow-wrap:anywhere; line-height:1.65; margin:14px 0; }
      #contact-inbox .ci-actions { display:flex; flex-wrap:wrap; gap:8px; }
      #contact-inbox .ci-btn { border:1px solid var(--line,rgba(148,163,184,.18)); border-radius:9px; padding:8px 11px; background:var(--panel,#101827); color:var(--text,#F8FAFC); cursor:pointer; font:inherit; font-size:.86rem; }
      #contact-inbox .ci-btn:disabled { opacity:.55; cursor:wait; }
      #contact-inbox .ci-btn-primary { background:rgba(16,185,129,.14); border-color:rgba(16,185,129,.35); }
      #contact-inbox .ci-note { padding:14px; color:var(--muted,#94A3B8); border:1px dashed var(--line,rgba(148,163,184,.18)); border-radius:12px; }
      #contact-inbox .ci-error { color:#FCA5A5; }
      @media(max-width:700px) { #contact-inbox .ci-stats { grid-template-columns:1fr; } #contact-inbox .ci-toolbar select { flex:1 1 140px; } }
    `;
    document.head.append(style);
  }

  function makeButton(label, action, id, primary = false) {
    const button = el('button', `ci-btn${primary ? ' ci-btn-primary' : ''}`, label);
    button.type = 'button';
    button.dataset.action = action;
    button.dataset.id = id;
    return button;
  }

  function render() {
    const list = document.getElementById('ci-list');
    const count = document.getElementById('ci-count');
    const newCount = document.getElementById('ci-new-count');
    const archivedCount = document.getElementById('ci-archived-count');
    const query = (document.getElementById('ci-search')?.value || '').trim().toLowerCase();
    const filter = document.getElementById('ci-filter')?.value || 'all';
    if (!list) return;

    const visible = rows.filter(row => {
      const matchesStatus = filter === 'all' || row.status === filter;
      const haystack = [row.name, row.email, row.subject, row.message].join(' ').toLowerCase();
      return matchesStatus && (!query || haystack.includes(query));
    });
    if (count) count.textContent = String(rows.length);
    if (newCount) newCount.textContent = String(rows.filter(row => row.status === 'new').length);
    if (archivedCount) archivedCount.textContent = String(rows.filter(row => row.status === 'archived').length);

    list.replaceChildren();
    if (!visible.length) {
      list.append(el('p', 'ci-note', rows.length ? 'No messages match this filter.' : 'No contact messages have been received yet.'));
      return;
    }

    const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
    for (const row of visible) {
      const card = el('article', 'ci-message');
      const head = el('div', 'ci-message-head');
      const identity = el('div');
      identity.append(el('h3', '', row.subject || '(No subject)'));
      const from = el('div', 'ci-from');
      from.append(document.createTextNode(`${row.name || 'Unknown sender'} · `));
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email || '');
      if (validEmail) {
        const mail = el('a', '', row.email);
        mail.href = `mailto:${row.email}`;
        mail.rel = 'nofollow';
        from.append(mail);
      } else {
        from.append(document.createTextNode(row.email || 'No email'));
      }
      identity.append(from);
      let dateText = 'Date unavailable';
      if (row.created_at) {
        const date = new Date(row.created_at);
        if (!Number.isNaN(date.getTime())) dateText = dateFormat.format(date);
      }
      identity.append(el('div', 'ci-muted', dateText));
      const status = el('span', `ci-status ci-status-${row.status || 'new'}`, row.status || 'new');
      head.append(identity, status);
      const body = el('p', 'ci-body', row.message || '');
      const actions = el('div', 'ci-actions');
      if (row.status !== 'read') actions.append(makeButton('Mark as read', 'status-read', row.id, true));
      if (row.status !== 'archived') actions.append(makeButton('Archive', 'status-archived', row.id));
      if (row.status === 'archived') actions.append(makeButton('Restore to new', 'status-new', row.id));
      card.append(head, body, actions);
      list.append(card);
    }
  }

  function setNotice(message, error = false) {
    const node = document.getElementById('ci-notice');
    if (!node) return;
    node.textContent = message;
    node.classList.toggle('ci-error', Boolean(error));
  }

  async function loadMessages() {
    if (!client || loading) return;
    loading = true;
    setNotice('Loading messages…');
    const list = document.getElementById('ci-list');
    if (list) list.replaceChildren(el('p', 'ci-note', 'Loading messages…'));
    try {
      const { data, error } = await client
        .from(TABLE)
        .select('id,name,email,subject,message,status,created_at')
        .order('created_at', { ascending: false })
        .limit(MAX_ROWS);
      if (error) throw error;
      rows = Array.isArray(data) ? data : [];
      render();
      setNotice(rows.length >= MAX_ROWS ? `Showing the latest ${MAX_ROWS} messages.` : `${rows.length} message(s) loaded.`);
    } catch (error) {
      console.error('Contact inbox load failed:', error);
      rows = [];
      render();
      setNotice(`Could not load messages: ${error.message || error}`, true);
    } finally {
      loading = false;
    }
  }

  async function updateStatus(id, status, button) {
    if (!client || !id || !['new', 'read', 'archived'].includes(status)) return;
    button.disabled = true;
    try {
      const { error } = await client.from(TABLE).update({ status }).eq('id', id);
      if (error) throw error;
      const item = rows.find(row => row.id === id);
      if (item) item.status = status;
      render();
      setNotice('Message status updated.');
    } catch (error) {
      console.error('Contact inbox status update failed:', error);
      setNotice(`Could not update status: ${error.message || error}`, true);
      button.disabled = false;
    }
  }

  function mount() {
    if (document.getElementById('contact-inbox')) return true;
    const dashboard = document.getElementById('dashboard');
    const main = dashboard?.querySelector('main.main');
    const nav = dashboard?.querySelector('.side-nav');
    if (!dashboard || dashboard.classList.contains('hidden') || !main || !nav) return false;

    addStyles();
    const navLink = el('a');
    navLink.href = '#contact-inbox';
    navLink.dataset.contactInboxNav = 'true';
    navLink.append(el('span', 'ico', '✉'), document.createTextNode('Messages'));
    nav.append(navLink);

    const section = el('section', 'content-manager');
    section.id = 'contact-inbox';
    const heading = el('div', 'ci-heading');
    const titleWrap = el('div');
    titleWrap.append(el('div', 'eyebrow', 'Private owner inbox'), el('h2', '', 'Contact Messages'), el('p', '', 'Read messages sent through your public website. Only the approved owner can access this inbox.'));
    const refresh = el('button', 'btn btn-secondary', '↻ Refresh messages');
    refresh.type = 'button';
    refresh.id = 'ci-refresh';
    heading.append(titleWrap, refresh);

    const stats = el('div', 'ci-stats');
    for (const [label, id] of [['Total messages', 'ci-count'], ['New messages', 'ci-new-count'], ['Archived messages', 'ci-archived-count']]) {
      const card = el('div', 'ci-stat');
      card.append(el('span', 'ci-muted', label), el('strong', '', '0'));
      card.querySelector('strong').id = id;
      stats.append(card);
    }

    const toolbar = el('div', 'ci-toolbar');
    const search = el('input');
    search.type = 'search';
    search.id = 'ci-search';
    search.placeholder = 'Search name, email, subject or message…';
    search.setAttribute('aria-label', 'Search messages');
    const filter = el('select');
    filter.id = 'ci-filter';
    filter.setAttribute('aria-label', 'Filter messages by status');
    for (const [value, label] of [['all', 'All messages'], ['new', 'New'], ['read', 'Read'], ['archived', 'Archived']]) {
      const option = el('option', '', label);
      option.value = value;
      filter.append(option);
    }
    toolbar.append(search, filter);
    const notice = el('p', 'ci-muted', 'Connecting to your secure inbox…');
    notice.id = 'ci-notice';
    const list = el('div', 'ci-list');
    list.id = 'ci-list';
    section.append(heading, stats, toolbar, notice, list);
    main.append(section);

    refresh.addEventListener('click', loadMessages);
    search.addEventListener('input', render);
    filter.addEventListener('change', render);
    list.addEventListener('click', event => {
      const button = event.target.closest('button[data-action][data-id]');
      if (!button) return;
      const action = button.dataset.action;
      const status = action === 'status-read' ? 'read' : action === 'status-archived' ? 'archived' : action === 'status-new' ? 'new' : '';
      if (status) updateStatus(button.dataset.id, status, button);
    });
    return true;
  }

  async function start() {
    // admin-dashboard.js creates this client only after page initialization starts.
    for (let attempt = 0; attempt < 100; attempt++) {
      client = window.mdfSupabase || null;
      if (client && mount()) break;
      await new Promise(resolve => setTimeout(resolve, 150));
    }
    if (!client || !document.getElementById('contact-inbox')) return;

    const { data: userData, error: userError } = await client.auth.getUser();
    if (userError || !userData?.user) {
      setNotice('Please sign in with the approved owner account to view messages.', true);
      return;
    }
    const { data: grant, error: grantError } = await client
      .from('admin_users')
      .select('user_id')
      .eq('user_id', userData.user.id)
      .maybeSingle();
    if (grantError || !grant) {
      setNotice('Owner permission could not be verified. Contact messages remain protected.', true);
      return;
    }
    await loadMessages();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => start().catch(error => {
      console.error('Contact inbox initialization failed:', error);
    }), { once: true });
  } else {
    start().catch(error => console.error('Contact inbox initialization failed:', error));
  }
})();
