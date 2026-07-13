const App = {
  _initialized: false,

  init() {
    if (this._initialized) return;
    this._initialized = true;

    Theme.init();
    Medications.init();
    Reminders.init();
    HealthLog.init();
    Dashboard.init();
    this.initNavigation();
    this.initHistory();
  },

  initNavigation() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
        document.getElementById('tab-' + btn.dataset.tab).classList.add('active');

        if (btn.dataset.tab === 'dashboard') Dashboard.render();
        if (btn.dataset.tab === 'history') this.renderHistory();
        if (btn.dataset.tab === 'home') Reminders.renderToday();
      });
    });
  },

  initHistory() {
    const today = App.formatDate(new Date());
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    document.getElementById('historyTo').value = today;
    document.getElementById('historyFrom').value = App.formatDate(weekAgo);

    document.getElementById('historyFrom').addEventListener('change', () => this.renderHistory());
    document.getElementById('historyTo').addEventListener('change', () => this.renderHistory());
  },

  renderHistory() {
    const from = document.getElementById('historyFrom').value;
    const to = document.getElementById('historyTo').value;
    const records = Storage.getMedRecordsByDateRange(from, to);
    const meds = Storage.getMedications();
    const list = document.getElementById('historyList');
    const empty = document.getElementById('noHistory');

    if (records.length === 0) {
      list.innerHTML = '';
      empty.style.display = 'block';
      return;
    }

    empty.style.display = 'none';
    records.sort((a, b) => b.date.localeCompare(a.date) || b.scheduledTime.localeCompare(a.scheduledTime));

    list.innerHTML = records.map(r => {
      const med = meds.find(m => m.id === r.medId);
      const name = med ? med.name : 'Deleted Medication';
      const dosage = med && med.dosage ? med.dosage : '';
      return `
        <div class="history-card">
          <div class="history-status ${r.status}"></div>
          <div class="history-details">
            <h4>${Medications.escapeHtml(name)}${dosage ? ' - ' + Medications.escapeHtml(dosage) : ''}</h4>
            <p>${r.date} at ${r.scheduledTime} &middot; ${r.status === 'taken' ? 'Taken' : 'Missed'}</p>
          </div>
          <span class="history-time">${r.status === 'taken' ? '\u2713' : '\u2717'}</span>
        </div>
      `;
    }).join('');
  },

  formatDate(date) {
    const y = date.getFullYear();
    const m = (date.getMonth() + 1).toString().padStart(2, '0');
    const d = date.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${d}`;
  },

  showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  Theme.init();
  Auth.init();
});
