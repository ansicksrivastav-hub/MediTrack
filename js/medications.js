const Medications = {
  form: null,
  editingId: null,

  init() {
    this.form = document.getElementById('medForm');
    document.getElementById('addMedBtn').addEventListener('click', () => this.showForm());
    document.getElementById('cancelMedBtn').addEventListener('click', () => this.hideForm());
    document.getElementById('saveMedBtn').addEventListener('click', () => this.save());
    document.getElementById('addTimeBtn').addEventListener('click', () => this.addTimeInput());

    document.querySelectorAll('#daySelector .day-btn').forEach(btn => {
      btn.addEventListener('click', () => btn.classList.toggle('active'));
    });

    document.getElementById('timeInputs').addEventListener('click', (e) => {
      if (e.target.classList.contains('btn-remove-time')) {
        const row = e.target.closest('.time-row');
        if (document.querySelectorAll('.time-row').length > 1) {
          row.remove();
        }
      }
    });

    this.render();
  },

  showForm(medId) {
    this.form.style.display = 'block';
    if (medId) {
      this.editingId = medId;
      const med = Storage.getMedications().find(m => m.id === medId);
      document.getElementById('medFormTitle').textContent = 'Edit Medication';
      document.getElementById('medEditId').value = medId;
      document.getElementById('medName').value = med.name;
      document.getElementById('medDosage').value = med.dosage || '';

      const timeContainer = document.getElementById('timeInputs');
      timeContainer.innerHTML = '';
      med.times.forEach(t => this.addTimeInput(t));

      document.querySelectorAll('#daySelector .day-btn').forEach(btn => {
        btn.classList.toggle('active', med.days.includes(btn.dataset.day));
      });
    } else {
      this.editingId = null;
      document.getElementById('medFormTitle').textContent = 'Add Medication';
      document.getElementById('medEditId').value = '';
      document.getElementById('medName').value = '';
      document.getElementById('medDosage').value = '';
      document.getElementById('timeInputs').innerHTML = '';
      this.addTimeInput('08:00');
      document.querySelectorAll('#daySelector .day-btn').forEach(btn => btn.classList.add('active'));
    }
  },

  hideForm() {
    this.form.style.display = 'none';
    this.editingId = null;
  },

  addTimeInput(value) {
    const container = document.getElementById('timeInputs');
    const row = document.createElement('div');
    row.className = 'time-row';
    row.innerHTML = `
      <input type="time" class="med-time" value="${value || '12:00'}">
      <button class="btn-remove-time" title="Remove time">&times;</button>
    `;
    container.appendChild(row);
  },

  save() {
    const name = document.getElementById('medName').value.trim();
    if (!name) {
      App.showToast('Please enter a medication name');
      return;
    }

    const dosage = document.getElementById('medDosage').value.trim();
    const times = Array.from(document.querySelectorAll('.med-time')).map(i => i.value).filter(Boolean);
    const days = Array.from(document.querySelectorAll('#daySelector .day-btn.active')).map(b => b.dataset.day);

    if (times.length === 0) {
      App.showToast('Please add at least one time');
      return;
    }

    if (days.length === 0) {
      App.showToast('Please select at least one day');
      return;
    }

    const data = { name, dosage, times, days };

    if (this.editingId) {
      Storage.updateMedication(this.editingId, data);
      App.showToast('Medication updated');
    } else {
      Storage.addMedication(data);
      App.showToast('Medication added');
    }

    this.hideForm();
    this.render();
    Reminders.renderToday();
  },

  delete(id) {
    if (confirm('Delete this medication?')) {
      Storage.deleteMedication(id);
      App.showToast('Medication deleted');
      this.render();
      Reminders.renderToday();
    }
  },

  render() {
    const meds = Storage.getMedications();
    const list = document.getElementById('medList');
    const empty = document.getElementById('noMeds');

    if (meds.length === 0) {
      list.innerHTML = '';
      empty.style.display = 'block';
      return;
    }

    empty.style.display = 'none';
    list.innerHTML = meds.map(med => `
      <div class="med-card">
        <div class="med-info">
          <h3>${this.escapeHtml(med.name)}</h3>
          <p>${med.dosage ? this.escapeHtml(med.dosage) : 'No dosage set'}</p>
          <div class="med-times">
            ${med.times.map(t => `<span class="time-badge">${t}</span>`).join('')}
          </div>
          <p style="font-size:0.75rem;color:var(--text-muted);margin-top:4px;">${med.days.join(', ')}</p>
        </div>
        <div class="med-actions">
          <button class="btn-icon" onclick="Medications.showForm('${med.id}')" title="Edit">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="btn-icon danger" onclick="Medications.delete('${med.id}')" title="Delete">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      </div>
    `).join('');
  },

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
};
