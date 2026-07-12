const Storage = {
  KEYS: {
    MEDICATIONS: 'meditrack_medications',
    HEALTH_LOGS: 'meditrack_health_logs',
    MED_RECORDS: 'meditrack_med_records',
    THEME: 'meditrack_theme'
  },

  _get(key) {
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  },

  _set(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  },

  getMedications() {
    return this._get(this.KEYS.MEDICATIONS);
  },

  saveMedications(meds) {
    this._set(this.KEYS.MEDICATIONS, meds);
  },

  addMedication(med) {
    const meds = this.getMedications();
    med.id = this.generateId();
    med.createdAt = new Date().toISOString();
    meds.push(med);
    this.saveMedications(meds);
    return med;
  },

  updateMedication(id, updates) {
    const meds = this.getMedications();
    const idx = meds.findIndex(m => m.id === id);
    if (idx !== -1) {
      meds[idx] = { ...meds[idx], ...updates };
      this.saveMedications(meds);
      return meds[idx];
    }
    return null;
  },

  deleteMedication(id) {
    const meds = this.getMedications().filter(m => m.id !== id);
    this.saveMedications(meds);
  },

  getHealthLogs() {
    return this._get(this.KEYS.HEALTH_LOGS);
  },

  saveHealthLogs(logs) {
    this._set(this.KEYS.HEALTH_LOGS, logs);
  },

  getHealthLog(date) {
    return this.getHealthLogs().find(l => l.date === date) || null;
  },

  saveHealthLog(date, data) {
    const logs = this.getHealthLogs();
    const idx = logs.findIndex(l => l.date === date);
    const entry = { date, ...data };
    if (idx !== -1) {
      logs[idx] = entry;
    } else {
      logs.push(entry);
    }
    this.saveHealthLogs(logs);
    return entry;
  },

  getMedRecords() {
    return this._get(this.KEYS.MED_RECORDS);
  },

  saveMedRecords(records) {
    this._set(this.KEYS.MED_RECORDS, records);
  },

  addMedRecord(record) {
    const records = this.getMedRecords();
    record.id = this.generateId();
    records.push(record);
    this.saveMedRecords(records);
    return record;
  },

  getMedRecordsByDate(date) {
    return this.getMedRecords().filter(r => r.date === date);
  },

  getMedRecordsByDateRange(from, to) {
    return this.getMedRecords().filter(r => r.date >= from && r.date <= to);
  },

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
  },

  getTheme() {
    return localStorage.getItem(this.KEYS.THEME) || null;
  },

  setTheme(theme) {
    localStorage.setItem(this.KEYS.THEME, theme);
  }
};
