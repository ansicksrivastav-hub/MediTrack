const Dashboard = {
  charts: {},

  init() {
    this.render();
  },

  render() {
    this.renderStats();
    this.renderAdherenceChart();
    this.renderHealthTrends();
  },

  renderStats() {
    const meds = Storage.getMedications();
    const records = Storage.getMedRecords();
    const logs = Storage.getHealthLogs();

    document.getElementById('statTotalMeds').textContent = meds.length;

    const taken = records.filter(r => r.status === 'taken').length;
    const total = records.length;
    const adherence = total > 0 ? Math.round((taken / total) * 100) : 0;
    document.getElementById('statAdherence').textContent = adherence + '%';

    const streak = this.calculateStreak();
    document.getElementById('statStreak').textContent = streak;

    const recentLogs = logs.slice(-7);
    const avgMood = recentLogs.length > 0
      ? (recentLogs.reduce((s, l) => s + (l.mood || 0), 0) / recentLogs.length).toFixed(1)
      : '-';
    document.getElementById('statAvgMood').textContent = avgMood;
  },

  calculateStreak() {
    const records = Storage.getMedRecords();
    if (records.length === 0) return 0;

    let streak = 0;
    const today = new Date();

    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = App.formatDate(d);
      const dayRecords = records.filter(r => r.date === dateStr);

      if (dayRecords.length === 0) {
        if (i === 0) continue;
        break;
      }

      const allTaken = dayRecords.every(r => r.status === 'taken');
      if (allTaken) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  },

  renderAdherenceChart() {
    const records = Storage.getMedRecords();
    const taken = records.filter(r => r.status === 'taken').length;
    const missed = records.filter(r => r.status === 'missed').length;
    const noData = document.getElementById('noChartData');

    if (records.length === 0) {
      noData.style.display = 'block';
      return;
    }
    noData.style.display = 'none';

    const ctx = document.getElementById('adherenceChart').getContext('2d');
    if (this.charts.adherence) this.charts.adherence.destroy();

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    this.charts.adherence = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Taken', 'Missed'],
        datasets: [{
          data: [taken, missed],
          backgroundColor: ['#10b981', '#ef4444'],
          borderWidth: 0,
          borderRadius: 4,
          spacing: 2
        }]
      },
      options: {
        responsive: true,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: isDark ? '#a0a0b8' : '#555770', padding: 16 }
          }
        }
      }
    });
  },

  renderHealthTrends() {
    const logs = Storage.getHealthLogs();
    const last7 = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = App.formatDate(d);
      const log = logs.find(l => l.date === dateStr);
      last7.push({
        label: d.toLocaleDateString('en-US', { weekday: 'short' }),
        water: log ? log.water || 0 : 0,
        exercise: log ? log.exercise || 0 : 0,
        sleep: log ? log.sleep || 0 : 0
      });
    }

    const ctx = document.getElementById('healthTrendsChart').getContext('2d');
    if (this.charts.healthTrends) this.charts.healthTrends.destroy();

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const gridColor = isDark ? '#2d2d4a' : '#e5e7eb';
    const textColor = isDark ? '#a0a0b8' : '#555770';

    this.charts.healthTrends = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: last7.map(d => d.label),
        datasets: [
          {
            label: 'Water (glasses)',
            data: last7.map(d => d.water),
            backgroundColor: '#818cf8',
            borderRadius: 4
          },
          {
            label: 'Exercise (min)',
            data: last7.map(d => d.exercise),
            backgroundColor: '#34d399',
            borderRadius: 4
          },
          {
            label: 'Sleep (hrs)',
            data: last7.map(d => d.sleep),
            backgroundColor: '#fbbf24',
            borderRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        scales: {
          x: {
            ticks: { color: textColor },
            grid: { color: gridColor }
          },
          y: {
            ticks: { color: textColor },
            grid: { color: gridColor },
            beginAtZero: true
          }
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: textColor, padding: 12 }
          }
        }
      }
    });
  }
};
