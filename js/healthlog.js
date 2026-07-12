const HealthLog = {
  currentDate: null,
  currentLog: {},

  init() {
    const today = App.formatDate(new Date());
    document.getElementById('logDate').value = today;
    this.currentDate = today;

    document.getElementById('logDate').addEventListener('change', (e) => {
      this.currentDate = e.target.value;
      this.loadLog();
    });

    document.getElementById('logWater').addEventListener('input', (e) => {
      document.getElementById('logWaterVal').textContent = e.target.value + ' glasses';
    });

    document.getElementById('logExercise').addEventListener('input', (e) => {
      document.getElementById('logExerciseVal').textContent = e.target.value + ' minutes';
    });

    document.getElementById('logSleep').addEventListener('input', (e) => {
      document.getElementById('logSleepVal').textContent = e.target.value + ' hours';
    });

    document.querySelectorAll('#logMoodSelector .mood-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#logMoodSelector .mood-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const moodLabels = { '1': 'Terrible', '2': 'Bad', '3': 'Okay', '4': 'Good', '5': 'Great' };
        document.getElementById('logMoodVal').textContent = moodLabels[btn.dataset.mood];
        this.currentLog.mood = parseInt(btn.dataset.mood);
      });
    });

    document.getElementById('saveLogBtn').addEventListener('click', () => this.saveLog());

    this.initQuickLog();
    this.loadLog();
  },

  initQuickLog() {
    document.querySelectorAll('.quick-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.action;
        const today = App.formatDate(new Date());
        const log = Storage.getHealthLog(today) || { water: 0, exercise: 0, sleep: 0, mood: 0 };

        if (action === 'water') log.water = (log.water || 0) + 1;
        if (action === 'exercise') log.exercise = (log.exercise || 0) + 10;
        if (action === 'sleep') log.sleep = (log.sleep || 0) + 1;

        Storage.saveHealthLog(today, log);
        this.updateQuickDisplay(today);
        App.showToast('Health log updated');
      });
    });

    document.querySelectorAll('#moodSelector .mood-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#moodSelector .mood-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const today = App.formatDate(new Date());
        const log = Storage.getHealthLog(today) || { water: 0, exercise: 0, sleep: 0, mood: 0 };
        log.mood = parseInt(btn.dataset.mood);
        Storage.saveHealthLog(today, log);
        App.showToast('Mood updated');
      });
    });

    this.updateQuickDisplay(App.formatDate(new Date()));
  },

  updateQuickDisplay(date) {
    const log = Storage.getHealthLog(date) || {};
    document.getElementById('quickWater').textContent = (log.water || 0);
    document.getElementById('quickExercise').textContent = (log.exercise || 0) + ' min';
    document.getElementById('quickSleep').textContent = (log.sleep || 0) + ' hrs';

    const moodLabels = { 1: '\u{1F622}', 2: '\u{1F61E}', 3: '\u{1F610}', 4: '\u{1F60A}', 5: '\u{1F604}' };
    document.getElementById('quickSleep').previousElementSibling;

    document.querySelectorAll('#moodSelector .mood-btn').forEach(b => {
      b.classList.toggle('active', parseInt(b.dataset.mood) === log.mood);
    });
  },

  loadLog() {
    const log = Storage.getHealthLog(this.currentDate) || { water: 0, exercise: 0, sleep: 0, mood: 0 };
    this.currentLog = { ...log };

    document.getElementById('logWater').value = log.water || 0;
    document.getElementById('logWaterVal').textContent = (log.water || 0) + ' glasses';
    document.getElementById('logExercise').value = log.exercise || 0;
    document.getElementById('logExerciseVal').textContent = (log.exercise || 0) + ' minutes';
    document.getElementById('logSleep').value = log.sleep || 0;
    document.getElementById('logSleepVal').textContent = (log.sleep || 0) + ' hours';

    document.querySelectorAll('#logMoodSelector .mood-btn').forEach(b => {
      b.classList.toggle('active', parseInt(b.dataset.mood) === (log.mood || 0));
    });
    const moodLabels = { '1': 'Terrible', '2': 'Bad', '3': 'Okay', '4': 'Good', '5': 'Great' };
    document.getElementById('logMoodVal').textContent = log.mood ? moodLabels[log.mood] : '-';
  },

  saveLog() {
    const data = {
      water: parseInt(document.getElementById('logWater').value),
      exercise: parseInt(document.getElementById('logExercise').value),
      sleep: parseFloat(document.getElementById('logSleep').value),
      mood: this.currentLog.mood || 0
    };

    Storage.saveHealthLog(this.currentDate, data);
    App.showToast('Health log saved');
    this.updateQuickDisplay(this.currentDate);
  }
};
