
class TaskFlow {
  constructor() {
    this.tasks = [];
    this.currentEditId = null;
    this.filters = {
      priority: 'all-priority',
      category: 'all-category',
      status: 'all-status',
      search: '',
      sort: 'newest'
    };
    this.theme = this.loadTheme();
    this.pomodoro = null;
    
    this.init();
  }

 
  init() {
    this.loadTasks();
    this.cacheDOM();
    this.bindEvents();
    this.setTheme(this.theme);
    this.updateGreeting();
    this.render();
    this.pomodoro = new PomodoroTimer(this);
    this.report = new ProductivityReport(this);
  }

  cacheDOM() {
    
    this.taskForm = document.getElementById('taskForm');
    this.taskInput = document.getElementById('taskInput');
    this.prioritySelect = document.getElementById('prioritySelect');
    this.categorySelect = document.getElementById('categorySelect');
    this.dueDateInput = document.getElementById('dueDateInput');
    this.addBtn = document.getElementById('addBtn');
    
    
    this.taskList = document.getElementById('taskList');
    this.emptyState = document.getElementById('emptyState');
    this.noResultsState = document.getElementById('noResultsState');
    this.tasksContainer = document.getElementById('tasksContainer');
    
    
    this.searchInput = document.getElementById('searchInput');
    this.sortSelect = document.getElementById('sortSelect');
    this.priorityFilterChips = document.querySelectorAll('#priorityFilters .chip');
    this.categoryFilterChips = document.querySelectorAll('#categoryFilters .chip');
    this.statusFilterChips = document.querySelectorAll('#statusFilters .chip');
    
    
    this.totalTasksEl = document.getElementById('totalTasks');
    this.completedTasksEl = document.getElementById('completedTasks');
    this.pendingTasksEl = document.getElementById('pendingTasks');
    
    
    this.taskModal = document.getElementById('taskModal');
    this.modalClose = document.getElementById('modalClose');
    this.modalCancel = document.getElementById('modalCancel');
    this.editForm = document.getElementById('editForm');
    this.editTaskInput = document.getElementById('editTaskInput');
    this.editPrioritySelect = document.getElementById('editPrioritySelect');
    this.editCategorySelect = document.getElementById('editCategorySelect');
    this.editDueDateInput = document.getElementById('editDueDateInput');
    this.deleteTaskBtn = document.getElementById('deleteTaskBtn');
    
    
    this.themeOptions = document.getElementById('themeOptions');
    this.clearCompletedBtn = document.getElementById('clearCompletedBtn');
    
    
    this.greetingEl = document.getElementById('greeting');
    this.dateDisplay = document.getElementById('dateDisplay');
    
    
    this.toastContainer = document.getElementById('toastContainer');
    
    
    this.tabNav = document.getElementById('tabNav');
    this.tasksSection = document.getElementById('tasksSection');
    this.reportSection = document.getElementById('reportSection');
  }


  bindEvents() {
    
    this.taskForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.addTask();
    });

    
    let searchTimeout;
    this.searchInput.addEventListener('input', () => {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(() => {
        this.filters.search = this.searchInput.value.toLowerCase();
        this.render();
      }, 200);
    });

    
    this.sortSelect.addEventListener('change', () => {
      this.filters.sort = this.sortSelect.value;
      this.render();
    });

    
    this.priorityFilterChips.forEach(chip => {
      chip.addEventListener('click', () => {
        this.priorityFilterChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.filters.priority = chip.dataset.filter;
        this.render();
      });
    });

    
    this.categoryFilterChips.forEach(chip => {
      chip.addEventListener('click', () => {
        this.categoryFilterChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.filters.category = chip.dataset.filter;
        this.render();
      });
    });

    
    this.statusFilterChips.forEach(chip => {
      chip.addEventListener('click', () => {
        this.statusFilterChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.filters.status = chip.dataset.filter;
        this.render();
      });
    });

    
    this.modalClose.addEventListener('click', () => this.closeModal());
    this.modalCancel.addEventListener('click', () => this.closeModal());
    this.taskModal.addEventListener('click', (e) => {
      if (e.target === this.taskModal) this.closeModal();
    });

    
    this.editForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.saveEdit();
    });

    
    this.deleteTaskBtn.addEventListener('click', () => {
      if (this.currentEditId !== null) {
        this.deleteTask(this.currentEditId);
        this.closeModal();
      }
    });

    
    this.themeOptions.addEventListener('click', (e) => {
      const btn = e.target.closest('.theme-btn');
      if (!btn) return;
      const theme = btn.dataset.theme;
      this.setTheme(theme);
      this.saveTheme(theme);
      this.updateThemeButtons(btn);
    });

    
    this.clearCompletedBtn.addEventListener('click', () => {
      this.clearCompleted();
    });

    
    this.tabNav.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab-btn');
      if (!btn) return;
      const tab = btn.dataset.tab;
      this.tabNav.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      this.tasksSection.classList.toggle('hidden', tab !== 'tasks');
      this.reportSection.classList.toggle('hidden', tab !== 'report');
      document.querySelector('.pomodoro-section').classList.toggle('hidden', tab !== 'tasks');
      if (tab === 'report' && this.report) {
        this.report.render();
      }
    });

    
    document.querySelector('.report-period')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.period-btn');
      if (!btn) return;
      document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (this.report) {
        this.report.period = btn.dataset.period;
        this.report.render();
      }
    });

    
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeModal();
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        this.searchInput.focus();
      }
    });
  }


  addTask() {
    const text = this.taskInput.value.trim();
    if (!text) return;

    const task = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      text,
      priority: this.prioritySelect.value,
      category: this.categorySelect.value,
      dueDate: this.dueDateInput.value || null,
      completed: false,
      createdAt: new Date().toISOString()
    };

    this.tasks.unshift(task);
    this.saveTasks();
    this.render();
    this.taskForm.reset();
    this.taskInput.focus();
    
    const firstTask = this.taskList.querySelector('.task-item');
    if (firstTask) {
      
      void firstTask.offsetWidth;
      firstTask.classList.add('animate-in');
    }
    this.showToast('Task added successfully', 'success');
  }

  editTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;

    this.currentEditId = id;
    this.editTaskInput.value = task.text;
    this.editPrioritySelect.value = task.priority;
    this.editCategorySelect.value = task.category;
    this.editDueDateInput.value = task.dueDate || '';

    this.taskModal.classList.add('open');
    setTimeout(() => this.editTaskInput.focus(), 100);
  }

  saveEdit() {
    const text = this.editTaskInput.value.trim();
    if (!text) return;

    const task = this.tasks.find(t => t.id === this.currentEditId);
    if (!task) return;

    task.text = text;
    task.priority = this.editPrioritySelect.value;
    task.category = this.editCategorySelect.value;
    task.dueDate = this.editDueDateInput.value || null;

    this.saveTasks();
    this.render();
    this.closeModal();
    this.showToast('Task updated', 'info');
  }

  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.saveTasks();
    this.render();
    this.showToast('Task deleted', 'error');
  }

  toggleTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (!task) return;

    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date().toISOString() : null;
    this.saveTasks();
    this.render();

    if (task.completed) {
      this.showToast('Task completed! 🎉', 'success');
      if (this.report) this.report.render();
    }
  }

  clearCompleted() {
    const completed = this.tasks.filter(t => t.completed);
    if (completed.length === 0) {
      this.showToast('No completed tasks to clear', 'info');
      return;
    }

    this.tasks = this.tasks.filter(t => !t.completed);
    this.saveTasks();
    this.render();
    this.showToast(`Cleared ${completed.length} completed task(s)`, 'info');
  }


  getFilteredTasks() {
    let filtered = [...this.tasks];

    
    if (this.filters.priority !== 'all-priority') {
      filtered = filtered.filter(t => t.priority === this.filters.priority);
    }

    
    if (this.filters.category !== 'all-category') {
      filtered = filtered.filter(t => t.category === this.filters.category);
    }

    
    if (this.filters.status !== 'all-status') {
      filtered = filtered.filter(t => {
        if (this.filters.status === 'completed') return t.completed;
        return !t.completed;
      });
    }

    
    if (this.filters.search) {
      const q = this.filters.search;
      filtered = filtered.filter(t => 
        t.text.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.priority.toLowerCase().includes(q)
      );
    }

    
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    
    switch (this.filters.sort) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'priority':
        filtered.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
        break;
      case 'due-date':
        filtered.sort((a, b) => {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate) - new Date(b.dueDate);
        });
        break;
      case 'alphabetical':
        filtered.sort((a, b) => a.text.localeCompare(b.text));
        break;
    }

    
    filtered.sort((a, b) => {
      if (a.completed === b.completed) return 0;
      return a.completed ? 1 : -1;
    });

    return filtered;
  }

  
  render() {
    const filtered = this.getFilteredTasks();
    const hasTasks = this.tasks.length > 0;
    const hasResults = filtered.length > 0;

    
    this.emptyState.classList.toggle('hidden', hasTasks);
    this.noResultsState.classList.toggle('hidden', hasTasks && hasResults || !hasTasks);

    
    this.taskList.innerHTML = '';
    if (hasResults) {
      filtered.forEach(task => {
        this.taskList.appendChild(this.createTaskElement(task));
      });
    }

    this.updateStats();
    this.updateActiveFilterChips();
    
    
    if (this.pomodoro && this.pomodoro.focusedTaskId) {
      const focusedEl = document.querySelector(`[data-id="${this.pomodoro.focusedTaskId}"]`)?.closest('.task-item');
      if (focusedEl) focusedEl.classList.add('focused-task');
    }
  }

  createTaskElement(task) {
    const item = document.createElement('div');
    item.className = `task-item priority-${task.priority}`;
    if (task.completed) item.classList.add('completed');

    const isDueToday = task.dueDate && this.isToday(task.dueDate);
    const isOverdue = task.dueDate && this.isOverdue(task.dueDate) && !task.completed;

    const priorityLabels = { low: 'Low', medium: 'Medium', high: 'High', critical: 'Critical' };
    const categoryIcons = {
      Work: '💼', Personal: '👤', Health: '❤️',
      Finance: '💰', Education: '🎓', Shopping: '🛒', Other: '📌'
    };

    item.innerHTML = `
      <div class="task-checkbox ${task.completed ? 'checked' : ''}" data-id="${task.id}">
        ${task.completed ? '<i class="fas fa-check"></i>' : ''}
      </div>
      <div class="task-content">
        <div class="task-text">${this.escapeHtml(task.text)}</div>
        <div class="task-meta">
          <span class="task-badge badge-priority-${task.priority}">
            <i class="fas fa-flag"></i> ${priorityLabels[task.priority]}
          </span>
          <span class="task-badge badge-category-${task.category}">
            ${categoryIcons[task.category] || '📌'} ${task.category}
          </span>
          ${task.dueDate ? `
            <span class="task-due-date ${isOverdue ? 'overdue' : isDueToday ? 'due-today' : ''}">
              <i class="fas fa-calendar"></i>
              ${this.formatDate(task.dueDate)}
              ${isOverdue ? '<span class="overdue-label"> (Overdue)</span>' : ''}
              ${isDueToday ? '<span class="due-today-label"> (Today)</span>' : ''}
            </span>
          ` : ''}
        </div>
      </div>
      <div class="task-actions">
        <button class="task-action-btn focus-btn" data-id="${task.id}" title="Focus with Pomodoro">
          <i class="fas fa-clock"></i>
        </button>
        <button class="task-action-btn edit-btn" data-id="${task.id}" title="Edit">
          <i class="fas fa-pen"></i>
        </button>
        <button class="task-action-btn delete-btn" data-id="${task.id}" title="Delete">
          <i class="fas fa-trash-can"></i>
        </button>
      </div>
    `;

    
    const checkbox = item.querySelector('.task-checkbox');
    checkbox.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleTask(task.id);
    });

    const content = item.querySelector('.task-content');
    content.addEventListener('click', () => {
      this.editTask(task.id);
    });

    const focusBtn = item.querySelector('.focus-btn');
    focusBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.pomodoro && this.pomodoro.focusOnTask(task.id);
    });

    const editBtn = item.querySelector('.edit-btn');
    editBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.editTask(task.id);
    });

    const deleteBtn = item.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.deleteTask(task.id);
    });

    return item;
  }

  updateStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(t => t.completed).length;
    const pending = total - completed;

    this.totalTasksEl.textContent = total;
    this.completedTasksEl.textContent = completed;
    this.pendingTasksEl.textContent = pending;
  }

  updateActiveFilterChips() {
    
    this.priorityFilterChips.forEach(chip => {
      chip.classList.toggle('active', chip.dataset.filter === this.filters.priority);
    });

    
    this.categoryFilterChips.forEach(chip => {
      chip.classList.toggle('active', chip.dataset.filter === this.filters.category);
    });

    this.statusFilterChips.forEach(chip => {
      chip.classList.toggle('active', chip.dataset.filter === this.filters.status);
    });
  }


  closeModal() {
    this.taskModal.classList.remove('open');
    this.currentEditId = null;
  }


  setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    this.theme = theme;
  }

  saveTheme(theme) {
    localStorage.setItem('taskflow-theme', theme);
  }

  loadTheme() {
    return localStorage.getItem('taskflow-theme') || 'dark';
  }

  updateThemeButtons(activeBtn) {
    this.themeOptions.querySelectorAll('.theme-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    if (activeBtn) {
      activeBtn.classList.add('active');
    } else {
      const btn = this.themeOptions.querySelector(`[data-theme="${this.theme}"]`);
      if (btn) btn.classList.add('active');
    }
  }


  saveTasks() {
    try {
      localStorage.setItem('taskflow-tasks', JSON.stringify(this.tasks));
    } catch (e) {
      console.error('Failed to save tasks:', e);
    }
  }

  loadTasks() {
    try {
      const data = localStorage.getItem('taskflow-tasks');
      this.tasks = data ? JSON.parse(data) : [];
    } catch (e) {
      this.tasks = [];
    }
  }

  updateGreeting() {
    const now = new Date();
    const hour = now.getHours();
    let greeting;

    if (hour < 12) greeting = 'Good Morning ☀️';
    else if (hour < 17) greeting = 'Good Afternoon 🌤️';
    else if (hour < 21) greeting = 'Good Evening 🌆';
    else greeting = 'Good Night 🌙';

    this.greetingEl.textContent = greeting;

    this.dateDisplay.textContent = now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  }

  formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  isToday(dateStr) {
    const date = new Date(dateStr);
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }

  isOverdue(dateStr) {
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
      success: 'fas fa-check-circle',
      error: 'fas fa-exclamation-circle',
      info: 'fas fa-info-circle'
    };

    toast.innerHTML = `<i class="${icons[type] || icons.info}"></i> ${message}`;
    this.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }
}


class PomodoroTimer {
  constructor(app) {
    this.app = app;
    this.minutes = 25;
    this.seconds = 0;
    this.totalSeconds = 25 * 60;
    this.initialTotal = 25 * 60;
    this.isRunning = false;
    this.isBreak = false;
    this.interval = null;
    this.focusedTaskId = null;
    this.sessionsCompleted = this.loadSessions();
    this.totalFocusMinutes = this.loadFocusMinutes();
    this.currentCycle = 0; 
    this.audioCtx = null;

    this.cacheDOM();
    this.bindEvents();
    this.updateUI();
  }

  cacheDOM() {
    this.timerDisplay = document.getElementById('timerDisplay');
    this.phaseDisplay = document.getElementById('phaseDisplay');
    this.sessionCount = document.getElementById('sessionCount');
    this.pomodoroTaskName = document.getElementById('pomodoroTaskName');
    this.ringProgress = document.getElementById('ringProgress');
    this.ringSvg = document.querySelector('.pomodoro-ring');
    this.startBtn = document.getElementById('pomodoroStartBtn');
    this.pauseBtn = document.getElementById('pomodoroPauseBtn');
    this.resetBtn = document.getElementById('pomodoroResetBtn');
    this.skipBtn = document.getElementById('pomodoroSkipBtn');
    this.completedSessionsEl = document.getElementById('completedSessions');
    this.totalFocusMinutesEl = document.getElementById('totalFocusMinutes');
    this.presetBtns = document.querySelectorAll('.preset-btn');
  }

  bindEvents() {
    
    this.startBtn.addEventListener('click', () => this.start());
    
    this.pauseBtn.addEventListener('click', () => this.pause());
    
    this.resetBtn.addEventListener('click', () => this.reset());
   
    this.skipBtn.addEventListener('click', () => this.skip());
    
    this.presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (this.isRunning) return;
        const mins = parseInt(btn.dataset.minutes);
        this.presetBtns.forEach(b => b.classList.remove('active', 'break-preset'));
        btn.classList.add('active');
        if (btn.dataset.minutes !== '25') btn.classList.add('break-preset');
        
        this.isBreak = btn.dataset.minutes !== '25';
        this.minutes = mins;
        this.seconds = 0;
        this.totalSeconds = mins * 60;
        this.initialTotal = mins * 60;
        this.updateUI();
      });
    });
  }

  focusOnTask(taskId) {
    const task = this.app.tasks.find(t => t.id === taskId);
    if (!task) return;

    this.focusedTaskId = taskId;
    this.pomodoroTaskName.textContent = task.text;
    
    
    document.querySelectorAll('.task-item').forEach(el => el.classList.remove('focused-task'));
    const taskEl = document.querySelector(`[data-id="${taskId}"]`)?.closest('.task-item');
    if (taskEl) taskEl.classList.add('focused-task');

    this.app.showToast(`Focused on: "${task.text}"`, 'info');
  }

  clearFocusedTask() {
    this.focusedTaskId = null;
    this.pomodoroTaskName.textContent = 'No task selected';
    document.querySelectorAll('.task-item').forEach(el => el.classList.remove('focused-task'));
  }

  start() {
    if (this.isRunning) return;
    if (this.totalSeconds <= 0) {
      this.reset();
      return;
    }
    this.isRunning = true;
    this.startBtn.style.display = 'none';
    this.pauseBtn.style.display = '';

    this.interval = setInterval(() => this.tick(), 1000);
  }

  pause() {
    if (!this.isRunning) return;
    this.isRunning = false;
    clearInterval(this.interval);
    this.startBtn.style.display = '';
    this.pauseBtn.style.display = 'none';
  }

  reset() {
    this.pause();
    this.minutes = Math.floor(this.initialTotal / 60);
    this.seconds = 0;
    this.totalSeconds = this.initialTotal;
    this.updateUI();
  }

  skip() {
    this.pause();
    this.handleSessionEnd(true);
  }

  tick() {
    if (this.totalSeconds <= 0) {
      this.pause();
      this.handleSessionEnd(false);
      return;
    }
    this.totalSeconds--;
    this.minutes = Math.floor(this.totalSeconds / 60);
    this.seconds = this.totalSeconds % 60;
    this.updateUI();
  }

  handleSessionEnd(skipped) {
    if (!this.isBreak) {
      
      this.sessionsCompleted++;
      const focusMins = Math.floor((this.initialTotal - this.totalSeconds) / 60) || Math.floor(this.initialTotal / 60);
      this.totalFocusMinutes += focusMins;
      this.saveSessions();
      this.saveFocusMinutes();
      this.saveSessionHistory(new Date().toISOString(), focusMins, this.focusedTaskId);
      
      if (this.focusedTaskId && !skipped) {
        this.app.showToast('Focus session complete! 🎉 Great work!', 'success');
      }
      
      this.playNotification();

      
      const isLongBreak = this.sessionsCompleted % 4 === 0;
      const breakMinutes = isLongBreak ? 15 : 5;
      
      this.isBreak = true;
      this.minutes = breakMinutes;
      this.seconds = 0;
      this.totalSeconds = breakMinutes * 60;
      this.initialTotal = breakMinutes * 60;
      
      if (!skipped) {
        this.app.showToast(isLongBreak ? '☕ Long break time! Take 15 minutes.' : '☕ Short break! Take 5 minutes.', 'info');
      }
      
      
      this.presetBtns.forEach(b => b.classList.remove('active', 'break-preset'));
      this.presetBtns.forEach(b => {
        if (parseInt(b.dataset.minutes) === breakMinutes) {
          b.classList.add('active', 'break-preset');
        }
      });
    } else {
      
      this.isBreak = false;
      this.minutes = 25;
      this.seconds = 0;
      this.totalSeconds = 25 * 60;
      this.initialTotal = 25 * 60;
      
      if (!skipped) {
        this.playNotification();
        this.app.showToast('Break is over! Time to focus 🔥', 'info');
      }
      
      this.presetBtns.forEach(b => b.classList.remove('active', 'break-preset'));
      this.presetBtns.forEach(b => {
        if (parseInt(b.dataset.minutes) === 25) {
          b.classList.add('active');
        }
      });
    }
    
    this.updateUI();
    
    
    if (!skipped) {
      this.start();
    }
  }

  updateUI() {
    
    const m = String(this.minutes).padStart(2, '0');
    const s = String(this.seconds).padStart(2, '0');
    this.timerDisplay.textContent = `${m}:${s}`;
    
    
    this.phaseDisplay.textContent = this.isBreak ? 'Break' : 'Focus';
    
    
    const circumference = 2 * Math.PI * 88; 
    const offset = this.initialTotal > 0 
      ? circumference * (1 - this.totalSeconds / this.initialTotal)
      : 0;
    this.ringProgress.style.strokeDashoffset = offset;
    
    
    if (this.isBreak) {
      this.ringSvg.classList.add('break');
    } else {
      this.ringSvg.classList.remove('break');
    }
    
    
    this.sessionCount.textContent = `#${this.sessionsCompleted}`;
    
    
    this.completedSessionsEl.textContent = this.sessionsCompleted;
    this.totalFocusMinutesEl.textContent = this.totalFocusMinutes;
    
    
    document.title = this.isRunning 
      ? `${m}:${s} - ${this.isBreak ? 'Break' : 'Focus'} | TaskFlow`
      : 'TaskFlow';
  }

  playNotification() {
    try {
      if (!this.audioCtx) {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      
      
      const oscillator = this.audioCtx.createOscillator();
      const gainNode = this.audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(this.audioCtx.destination);
      
      oscillator.frequency.setValueAtTime(523.25, this.audioCtx.currentTime); // C5
      oscillator.frequency.setValueAtTime(659.25, this.audioCtx.currentTime + 0.15); // E5
      oscillator.frequency.setValueAtTime(783.99, this.audioCtx.currentTime + 0.3); // G5
      
      gainNode.gain.setValueAtTime(0.3, this.audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.8);
      
      oscillator.start(this.audioCtx.currentTime);
      oscillator.stop(this.audioCtx.currentTime + 0.8);
    } catch (e) {
      
    }

    
    try {
      if (Notification.permission === 'granted') {
        new Notification('TaskFlow Pomodoro', {
          body: this.isBreak ? 'Break time! ☕' : 'Focus session complete! 🎉',
          icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y="80" font-size="80">⏰</text></svg>'
        });
      } else if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
    } catch (e) {
      
    }
  }

  
  loadSessions() {
    try {
      return parseInt(localStorage.getItem('taskflow-pomodoro-sessions')) || 0;
    } catch { return 0; }
  }

  saveSessions() {
    try {
      localStorage.setItem('taskflow-pomodoro-sessions', this.sessionsCompleted);
    } catch {}
  }

  loadFocusMinutes() {
    try {
      return parseInt(localStorage.getItem('taskflow-pomodoro-minutes')) || 0;
    } catch { return 0; }
  }

  saveFocusMinutes() {
    try {
      localStorage.setItem('taskflow-pomodoro-minutes', this.totalFocusMinutes);
    } catch {}
  }

  saveSessionHistory(timestamp, minutes, taskId) {
    try {
      const history = JSON.parse(localStorage.getItem('taskflow-pomodoro-history') || '[]');
      history.push({ timestamp, minutes, taskId });
      
      if (history.length > 500) history.splice(0, history.length - 500);
      localStorage.setItem('taskflow-pomodoro-history', JSON.stringify(history));
    } catch {}
  }

  static loadSessionHistory() {
    try {
      return JSON.parse(localStorage.getItem('taskflow-pomodoro-history') || '[]');
    } catch { return []; }
  }
}


class ProductivityReport {
  constructor(app) {
    this.app = app;
    this.period = 'week';
    this.categoryColors = {
      Work: '#6c5ce7', Personal: '#00b4d8', Health: '#00d2a0',
      Finance: '#f0a500', Education: '#ff6b35', Shopping: '#ff3366', Other: '#a0a0c0'
    };
    this.priorityColors = {
      low: '#00d2a0', medium: '#f0a500', high: '#ff6b35', critical: '#ff3366'
    };
  }

  css(name, fallback) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
  }

  render() {
    
    this.themeColors = {
      muted: this.css('--text-muted', '#6b6b8d'),
      secondary: this.css('--text-secondary', '#a0a0c0'),
      primary: this.css('--text-primary', '#f0f0f5'),
      tertiary: this.css('--bg-tertiary', '#232341'),
      card: this.css('--bg-card', '#1e1e36'),
      border: this.css('--border-color', '#2a2a4a'),
      accent: this.css('--accent', '#6c5ce7'),
      accent30: this.hexToRgba(this.css('--accent', '#6c5ce7'), 0.3),
    };
    this.drawTasksTrend();
    this.drawCategoryChart();
    this.drawPriorityChart();
    this.drawPomodoroChart();
    this.updateSummaryCards();
  }

  hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }


  getPeriodStart() {
    const now = new Date();
    now.setHours(23, 59, 59, 999);
    const d = new Date(now);
    if (this.period === 'week') {
      d.setDate(d.getDate() - 6);
    } else if (this.period === 'month') {
      d.setMonth(d.getMonth() - 1);
    } else {
      d.setFullYear(2020); 
    }
    d.setHours(0, 0, 0, 0);
    return d;
  }

  getCompletedTasks() {
    const start = this.getPeriodStart();
    return this.app.tasks.filter(t => t.completed && t.completedAt && new Date(t.completedAt) >= start);
  }

  getAllTasks() {
    const start = this.getPeriodStart();
    return this.app.tasks.filter(t => new Date(t.createdAt) >= start);
  }

  getPomodoroHistory() {
    const start = this.getPeriodStart();
    return PomodoroTimer.loadSessionHistory().filter(h => new Date(h.timestamp) >= start);
  }

  updateSummaryCards() {
    const completed = this.getCompletedTasks().length;
    const history = this.getPomodoroHistory();
    const totalFocusMin = history.reduce((sum, h) => sum + h.minutes, 0);
    const totalTasks = this.getCompletedTasks().length + this.app.tasks.filter(t => !t.completed).filter(t => new Date(t.createdAt) >= this.getPeriodStart()).length;
    const rate = totalTasks > 0 ? Math.round((completed / totalTasks) * 100) : 0;

    document.getElementById('rptTasksCompleted').textContent = completed;
    document.getElementById('rptPomodoros').textContent = history.length;
    document.getElementById('rptFocusMinutes').textContent = totalFocusMin;
    document.getElementById('rptCompletionRate').textContent = `${rate}%`;
  }

  drawTasksTrend() {
    const canvas = document.getElementById('tasksTrendChart');
    const empty = document.getElementById('tasksTrendEmpty');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const days = this.getDaysInPeriod();
    const dayLabels = days.map(d => d.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' }));
    const data = days.map(d => {
      const dayStart = new Date(d);
      const dayEnd = new Date(d);
      dayEnd.setHours(23, 59, 59, 999);
      return this.app.tasks.filter(t => t.completed && t.completedAt && new Date(t.completedAt) >= dayStart && new Date(t.completedAt) <= dayEnd).length;
    });

    const hasData = data.some(v => v > 0);
    empty.style.display = hasData ? 'none' : '';
    if (!hasData && dayLabels.length <= 1) return;

    const maxVal = Math.max(...data, 1);
    const pad = { top: 20, right: 16, bottom: 36, left: 36 };
    const chartW = W - pad.left - pad.right;
    const chartH = H - pad.top - pad.bottom;

    
    ctx.strokeStyle = this.themeColors.border;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(W - pad.right, y);
      ctx.stroke();
   
      ctx.fillStyle = this.themeColors.muted;
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(Math.round(maxVal - (maxVal / 4) * i), pad.left - 8, y + 4);
    }

    const barW = Math.min(28, (chartW / data.length) * 0.6);
    const gap = (chartW - barW * data.length) / (data.length + 1);
    const baseY = pad.top + chartH;

    data.forEach((v, i) => {
      const x = pad.left + gap + i * (barW + gap);
      const h = (v / maxVal) * chartH;
      const y = baseY - h;

      const grad = ctx.createLinearGradient(x, y, x, baseY);
      grad.addColorStop(0, this.themeColors.accent);
      grad.addColorStop(1, this.hexToRgba(this.themeColors.accent, 0.3));
      ctx.fillStyle = grad;

      const r = 3;
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.lineTo(x + barW - r, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
      ctx.lineTo(x + barW, baseY);
      ctx.closePath();
      ctx.fill();

      if (v > 0) {
        ctx.fillStyle = this.themeColors.secondary;
        ctx.font = '9px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(v, x + barW / 2, y - 6);
      }

      if (data.length <= 12 || i % 2 === 0 || i === data.length - 1) {
        ctx.fillStyle = this.themeColors.muted;
        ctx.font = '9px Inter, sans-serif';
        ctx.textAlign = 'center';
        const label = data.length <= 7 ? dayLabels[i].split(',')[0] : dayLabels[i].split(' ')[0];
        ctx.fillText(label, x + barW / 2, baseY + 16);
      }
    });
  }

  drawCategoryChart() {
    const canvas = document.getElementById('categoryChart');
    const empty = document.getElementById('categoryChartEmpty');
    const legend = document.getElementById('categoryLegend');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const completed = this.getCompletedTasks();
    const counts = {};
    completed.forEach(t => { counts[t.category] = (counts[t.category] || 0) + 1; });
    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);

    empty.style.display = entries.length > 0 ? 'none' : '';
    legend.innerHTML = '';
    if (entries.length === 0) return;

    const total = entries.reduce((s, [, c]) => s + c, 0);
    const cx = W / 2, cy = H / 2, radius = 80, innerR = 50;
    let startAngle = -Math.PI / 2;

    entries.forEach(([cat, count]) => {
      const sliceAngle = (count / total) * Math.PI * 2;
      const color = this.categoryColors[cat] || '#a0a0c0';

      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAngle, startAngle + sliceAngle);
      ctx.arc(cx, cy, innerR, startAngle + sliceAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();

      const li = document.createElement('div');
      li.className = 'legend-item';
      li.innerHTML = `<span class="legend-dot" style="background:${color}"></span>${cat} <span class="legend-value">${count}</span>`;
      legend.appendChild(li);

      startAngle += sliceAngle;
    });

    ctx.fillStyle = this.themeColors.primary;
    ctx.font = 'bold 22px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(total, cx, cy - 6);
    ctx.fillStyle = this.themeColors.muted;
    ctx.font = '9px Inter, sans-serif';
    ctx.fillText('done', cx, cy + 14);
  }

  drawPriorityChart() {
    const canvas = document.getElementById('priorityChart');
    const empty = document.getElementById('priorityChartEmpty');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const completed = this.getCompletedTasks();
    const order = ['critical', 'high', 'medium', 'low'];
    const labels = { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' };
    const data = order.map(p => completed.filter(t => t.priority === p).length);

    const hasData = data.some(v => v > 0);
    empty.style.display = hasData ? 'none' : '';
    if (!hasData) return;

    const maxVal = Math.max(...data, 1);
    const pad = { top: 16, right: 16, bottom: 16, left: 80 };
    const chartW = W - pad.left - pad.right;
    const barH = 32;
    const gap = 10;
    const totalH = order.length * (barH + gap) - gap;

    order.forEach((p, i) => {
      const x = pad.left;
      const y = pad.top + i * (barH + gap);
      const bw = (data[i] / maxVal) * chartW;
      const color = this.priorityColors[p];

      ctx.fillStyle = this.themeColors.tertiary;
      this.roundRect(ctx, x, y, chartW, barH, 4);
      ctx.fill();

      if (bw > 0) {
        const grad = ctx.createLinearGradient(x, y, x + bw, y);
        grad.addColorStop(0, color);
        grad.addColorStop(1, this.hexToRgba(color, 0.4));
        ctx.fillStyle = grad;
        this.roundRect(ctx, x, y, Math.max(bw, 4), barH, 4);
        ctx.fill();
      }

      ctx.fillStyle = this.themeColors.secondary;
      ctx.font = '12px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(labels[p], x - 10, y + barH / 2);

      if (data[i] > 0) {
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(data[i], x + Math.max(bw, 4) + 8, y + barH / 2);
      }
    });
  }

  drawPomodoroChart() {
    const canvas = document.getElementById('pomodoroChart');
    const empty = document.getElementById('pomodoroChartEmpty');
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const days = this.getDaysInPeriod();
    const history = this.getPomodoroHistory();
    const dayLabels = days.map(d => d.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' }));
    const data = days.map(d => {
      const dayStart = new Date(d);
      const dayEnd = new Date(d);
      dayEnd.setHours(23, 59, 59, 999);
      return history.filter(h => new Date(h.timestamp) >= dayStart && new Date(h.timestamp) <= dayEnd).length;
    });

    const hasData = data.some(v => v > 0);
    empty.style.display = hasData ? 'none' : '';
    if (!hasData && dayLabels.length <= 1) return;

    const maxVal = Math.max(...data, 1);
    const pad = { top: 20, right: 16, bottom: 36, left: 36 };
    const chartW = W - pad.left - pad.right;
    const chartH = H - pad.top - pad.bottom;

    ctx.strokeStyle = this.themeColors.border;
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(W - pad.right, y);
      ctx.stroke();
      ctx.fillStyle = this.themeColors.muted;
      ctx.font = '10px Inter, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(Math.round(maxVal - (maxVal / 4) * i), pad.left - 8, y + 4);
    }

    if (data.length > 0) {
      const stepX = chartW / (data.length - 1 || 1);
      const baseY = pad.top + chartH;

      ctx.beginPath();
      ctx.moveTo(pad.left, baseY);
      data.forEach((v, i) => {
        const x = pad.left + i * stepX;
        const y = baseY - (v / maxVal) * chartH;
        ctx.lineTo(x, y);
      });
      ctx.lineTo(pad.left + (data.length - 1) * stepX, baseY);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, pad.top, 0, baseY);
      grad.addColorStop(0, 'rgba(0, 210, 160, 0.25)');
      grad.addColorStop(1, 'rgba(0, 210, 160, 0.01)');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      data.forEach((v, i) => {
        const x = pad.left + i * stepX;
        const y = baseY - (v / maxVal) * chartH;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.strokeStyle = '#00d2a0';
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.stroke();

      data.forEach((v, i) => {
        const x = pad.left + i * stepX;
        const y = baseY - (v / maxVal) * chartH;
        ctx.beginPath();
        ctx.arc(x, y, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#00d2a0';
        ctx.fill();
        ctx.strokeStyle = this.themeColors.card;
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      data.forEach((v, i) => {
        if (dayLabels.length <= 12 || i % 2 === 0 || i === dayLabels.length - 1) {
          ctx.fillStyle = this.themeColors.muted;
          ctx.font = '9px Inter, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(dayLabels[i].split(' ')[0], pad.left + i * stepX, baseY + 16);
        }
      });
    }
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  getDaysInPeriod() {
    const end = new Date();
    end.setHours(0, 0, 0, 0);
    
    if (this.period === 'week') {
      const days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(end);
        d.setDate(d.getDate() - i);
        days.push(d);
      }
      return days;
    }
    
    if (this.period === 'month') {
      const days = [];
      for (let i = 29; i >= 0; i--) {
        const d = new Date(end);
        d.setDate(d.getDate() - i);
        days.push(d);
      }
      return days;
    }
    
    const weeks = [];
    const weekStart = new Date(end);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay()); 
    const earliest = new Date(end);
    earliest.setFullYear(earliest.getFullYear() - 2);
    
    let cursor = new Date(weekStart);
    while (cursor >= earliest) {
      weeks.push(new Date(cursor));
      cursor.setDate(cursor.getDate() - 7);
    }
    weeks.reverse();
    return weeks;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new TaskFlow();
});
