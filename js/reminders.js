const Reminders = {
  intervalId: null,

  init() {
    this.requestPermission();
    this.renderToday();
    this.intervalId = setInterval(() => this.checkReminders(), 30000);
  },

  requestPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  },

  checkReminders() {
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    const today = App.formatDate(now);
    const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][now.getDay()];

    const meds = Storage.getMedications();
    const records = Storage.getMedRecordsByDate(today);

    meds.forEach(med => {
      if (!med.days.includes(dayName)) return;
      med.times.forEach(time => {
        if (time !== currentTime) return;
        const alreadyRecorded = records.some(r => r.medId === med.id && r.scheduledTime === time);
        if (!alreadyRecorded) {
          this.sendNotification(med.name, med.dosage, time);
        }
      });
    });
  },

  sendNotification(name, dosage, time) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('MediTrack Reminder', {
        body: `Time to take ${name}${dosage ? ' (' + dosage + ')' : ''}`,
        icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%234f46e5" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>'
      });
    }
  },

  markTaken(medId, date, time) {
    const existing = Storage.getMedRecords().find(
      r => r.medId === medId && r.date === date && r.scheduledTime === time
    );
    if (existing) return;

    Storage.addMedRecord({
      medId,
      scheduledTime: time,
      date,
      status: 'taken',
      takenAt: new Date().toISOString()
    });
    App.showToast('Medication marked as taken');
    this.renderToday();
  },

  markMissed(medId, date, time) {
    const existing = Storage.getMedRecords().find(
      r => r.medId === medId && r.date === date && r.scheduledTime === time
    );
    if (existing) return;

    Storage.addMedRecord({
      medId,
      scheduledTime: time,
      date,
      status: 'missed',
      takenAt: null
    });
    App.showToast('Medication marked as missed');
    this.renderToday();
  },

  renderToday() {
    const today = App.formatDate(new Date());
    const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
    const meds = Storage.getMedications().filter(m => m.days.includes(dayName));
    const records = Storage.getMedRecordsByDate(today);
    const container = document.getElementById('todayMeds');
    const empty = document.getElementById('noMedsToday');

    document.getElementById('todayDate').textContent = new Date().toLocaleDateString('en-US', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });

    if (meds.length === 0) {
      container.innerHTML = '';
      empty.style.display = 'block';
      return;
    }

    empty.style.display = 'none';
    const items = [];

    meds.forEach(med => {
      med.times.forEach(time => {
        const record = records.find(r => r.medId === med.id && r.scheduledTime === time);
        const taken = record && record.status === 'taken';
        const missed = record && record.status === 'missed';

        items.push({
          time,
          html: `
            <div class="med-card">
              <div class="med-info">
                <h3>${Medications.escapeHtml(med.name)}${med.dosage ? ' - ' + Medications.escapeHtml(med.dosage) : ''}</h3>
                <div class="med-times"><span class="time-badge">${time}</span></div>
              </div>
              <div class="med-actions">
                ${taken
                  ? '<button class="btn-take taken">Taken</button>'
                  : missed
                    ? '<button class="btn-missed" style="cursor:default;opacity:0.7">Missed</button>'
                    : `
                      <button class="btn-take" onclick="Reminders.markTaken('${med.id}','${today}','${time}')">Take</button>
                      <button class="btn-missed" onclick="Reminders.markMissed('${med.id}','${today}','${time}')">Skip</button>
                    `
                }
              </div>
            </div>
          `
        });
      });
    });

    items.sort((a, b) => a.time.localeCompare(b.time));
    container.innerHTML = items.map(i => i.html).join('');
  }
};
