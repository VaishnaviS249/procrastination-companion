// State Management
let state = {
  timer: null,
  isRunning: false,
  isPaused: false,
  timeLeft: 25 * 60,
  totalSeconds: 25 * 60,
  focusSessions: 0,
  successfulSessions: 0,
  totalFocusTime: 0,
  tasks: [],
  goal: '',
  goalProgress: 0,
  history: [],
  isDarkMode: true,
  originalTime: 25 * 60  // Store original timer duration
};

// DOM Elements
const elements = {
  timer: document.getElementById('timer'),
  message: document.getElementById('message'),
  sessionsCount: document.getElementById('sessions-count'),
  focusTime: document.getElementById('focus-time'),
  successRate: document.getElementById('success-rate'),
  totalSessions: document.getElementById('total-sessions'),
  taskList: document.getElementById('task-list'),
  taskInput: document.getElementById('task-input'),
  motivationText: document.getElementById('motivation-text'),
  roastText: document.getElementById('roast-text'),
  goalText: document.getElementById('goal-text'),
  goalInput: document.getElementById('goal-input'),
  goalProgress: document.getElementById('goal-progress'),
  historyList: document.getElementById('history-list'),
  startBtn: document.querySelector('[onclick="startFocusTimer()"]'),
  pauseBtn: document.querySelector('[onclick="pauseTimer()"]'),
  resetBtn: document.querySelector('[onclick="resetTimer()"]')
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  updateDisplay();
  renderTasks();
  renderHistory();
  showRandomMotivation();
  updateButtonStates();
});

// Timer Functions - COMPLETELY REWORKED
function startFocusTimer() {
  // If timer is running, do nothing
  if (state.isRunning && !state.isPaused) {
    elements.message.innerHTML = '<i class="fas fa-info-circle"></i> Timer is already running!';
    return;
  }
  
  // If timer was paused, resume it
  if (state.isPaused) {
    resumeTimer();
    return;
  }
  
  // Start new timer
  startNewTimer();
}

function startNewTimer() {
  if (state.timeLeft <= 0) {
    resetTimer();
  }
  
  state.isRunning = true;
  state.isPaused = false;
  
  // Only increment sessions count if this is a fresh start
  if (state.timeLeft === state.totalSeconds) {
    state.focusSessions++;
    updateStats();
    
    elements.message.innerHTML = `
      <i class="fas fa-hourglass-start"></i> Focus started! ${state.totalSeconds/60} minutes on the clock! ⏰
    `;
    elements.message.style.color = '#3b82f6';
    
    addHistory(`Started ${state.totalSeconds/60} min focus session`);
  } else {
    elements.message.innerHTML = `
      <i class="fas fa-play"></i> Timer resumed! Keep going! 🏃‍♂️
    `;
  }
  
  // Clear any existing timer
  if (state.timer) {
    clearInterval(state.timer);
  }
  
  // Start the countdown
  state.timer = setInterval(() => {
    state.timeLeft--;
    updateTimerDisplay();
    
    if (state.timeLeft <= 0) {
      timerComplete();
    }
  }, 1000);
  
  updateButtonStates();
}

function pauseTimer() {
  if (!state.isRunning || state.isPaused) {
    elements.message.textContent = 'Timer is not running or already paused!';
    return;
  }
  
  state.isPaused = true;
  state.isRunning = false;
  
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }
  
  elements.message.innerHTML = `
    <i class="fas fa-pause"></i> Timer paused at ${Math.floor(state.timeLeft/60)}:${(state.timeLeft % 60).toString().padStart(2, '0')}
  `;
  elements.message.style.color = '#f59e0b';
  
  updateButtonStates();
}

function resumeTimer() {
  if (!state.isPaused) {
    elements.message.textContent = 'Timer is not paused!';
    return;
  }
  
  state.isPaused = false;
  state.isRunning = true;
  
  elements.message.innerHTML = `
    <i class="fas fa-play"></i> Timer resumed! ${Math.floor(state.timeLeft/60)}:${(state.timeLeft % 60).toString().padStart(2, '0')} remaining
  `;
  elements.message.style.color = '#3b82f6';
  
  // Restart the timer
  state.timer = setInterval(() => {
    state.timeLeft--;
    updateTimerDisplay();
    
    if (state.timeLeft <= 0) {
      timerComplete();
    }
  }, 1000);
  
  updateButtonStates();
}

function resetTimer() {
  // Clear existing timer
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }
  
  // Reset state
  state.isRunning = false;
  state.isPaused = false;
  state.timeLeft = state.totalSeconds;
  
  // Update display
  updateTimerDisplay();
  
  elements.message.innerHTML = `
    <i class="fas fa-redo"></i> Timer reset to ${state.totalSeconds/60} minutes
  `;
  elements.message.style.color = '#8b5cf6';
  
  updateButtonStates();
}

function timerComplete() {
  // Clear timer
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }
  
  state.isRunning = false;
  state.isPaused = false;
  
  // Play completion sound (if we add audio)
  playCompletionSound();
  
  // Show roast message
  roast();
  
  // Log to history
  addHistory('Timer completed - Session expired');
  
  // Reset button states
  updateButtonStates();
  
  // Auto-start break timer option
  if (confirm('Focus session complete! Take a 5-minute break?')) {
    setTimer(5);
    startFocusTimer();
  }
}

function setTimer(minutes) {
  if (state.isRunning && !confirm('Timer is running. Reset to new time?')) {
    return;
  }
  
  // Clear existing timer
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }
  
  // Reset state for new timer
  state.isRunning = false;
  state.isPaused = false;
  state.timeLeft = minutes * 60;
  state.totalSeconds = minutes * 60;
  state.originalTime = minutes * 60;
  
  // Update display
  updateTimerDisplay();
  
  elements.message.innerHTML = `
    <i class="fas fa-clock"></i> Timer set to ${minutes} minutes. Click "Start Focus" to begin!
  `;
  elements.message.style.color = '#8b5cf6';
  
  updateButtonStates();
}

function updateTimerDisplay() {
  const minutes = Math.floor(state.timeLeft / 60);
  const seconds = state.timeLeft % 60;
  elements.timer.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  
  // Visual feedback as time decreases
  if (state.timeLeft < 60) {
    elements.timer.style.color = '#ef4444';
    elements.timer.style.animation = 'pulse 1s infinite';
  } else if (state.timeLeft < 300) {
    elements.timer.style.color = '#f59e0b';
  } else {
    elements.timer.style.color = '#3b82f6';
    elements.timer.style.animation = 'none';
  }
}

// Update button states based on timer state
function updateButtonStates() {
  const startBtn = elements.startBtn;
  const pauseBtn = elements.pauseBtn;
  const resetBtn = elements.resetBtn;
  
  if (startBtn) {
    if (state.isPaused) {
      startBtn.innerHTML = '<i class="fas fa-play"></i> Resume Timer';
      startBtn.classList.remove('btn-primary');
      startBtn.classList.add('btn-success');
    } else if (state.isRunning) {
      startBtn.innerHTML = '<i class="fas fa-play"></i> Already Running';
      startBtn.disabled = true;
      startBtn.style.opacity = '0.7';
    } else {
      startBtn.innerHTML = '<i class="fas fa-play"></i> Start Focus';
      startBtn.disabled = false;
      startBtn.style.opacity = '1';
      startBtn.classList.remove('btn-success');
      startBtn.classList.add('btn-primary');
    }
  }
  
  if (pauseBtn) {
    if (state.isRunning && !state.isPaused) {
      pauseBtn.disabled = false;
      pauseBtn.style.opacity = '1';
      pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
    } else {
      pauseBtn.disabled = true;
      pauseBtn.style.opacity = '0.5';
      pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
    }
  }
  
  if (resetBtn) {
    resetBtn.disabled = false;
    resetBtn.style.opacity = '1';
  }
}

function doneFocus() {
  if (state.isRunning || state.isPaused) {
    // Stop any running timer
    if (state.timer) {
      clearInterval(state.timer);
      state.timer = null;
    }
    
    // Calculate how much time was actually focused
    const timeFocused = state.originalTime - state.timeLeft;
    state.totalFocusTime += timeFocused;
    state.successfulSessions++;
    
    // Update UI
    praise();
    updateStats();
    
    // Log successful completion
    addHistory(`Successfully focused for ${Math.floor(timeFocused/60)}:${(timeFocused % 60).toString().padStart(2, '0')}`);
    
    // Reset timer for next session
    state.isRunning = false;
    state.isPaused = false;
    state.timeLeft = state.totalSeconds;
    updateTimerDisplay();
    
    // Auto-advance goal progress
    if (state.goal) {
      updateProgress(15);
    }
    
    updateButtonStates();
  } else {
    elements.message.innerHTML = `
      <i class="fas fa-info-circle"></i> Start a timer first! No free successes here!
    `;
    elements.message.style.color = '#f59e0b';
  }
}

// Motivation & Roasts (keep existing arrays)
const motivations = [
  "The future depends on what you do today. - Gandhi",
  "Don't watch the clock; do what it does. Keep going. - Sam Levenson",
  "You don't have to be great to start, but you have to start to be great. - Zig Ziglar",
  "The secret of getting ahead is getting started. - Mark Twain",
  "Your only limit is you. What are you waiting for?",
  "One day or day one. You decide.",
  "The hard days are what make you stronger. - Aly Raisman",
  "Believe you can and you're halfway there. - Theodore Roosevelt"
];

const roasts = [
  "Wow, distracted again? What a surprise.",
  "Your attention span is shorter than a TikTok video.",
  "Did you really think you'd get work done today?",
  "Another session, another failure. Consistency!",
  "Your phone misses you. Maybe check it again?",
  "Productivity level: Snail on vacation.",
  "That focus session lasted shorter than my patience.",
  "You're not procrastinating, you're just... creatively delaying success."
];

function showRandomMotivation() {
  const random = motivations[Math.floor(Math.random() * motivations.length)];
  elements.motivationText.textContent = random;
}

function newMotivation() {
  showRandomMotivation();
}

function getRoast() {
  const random = roasts[Math.floor(Math.random() * roasts.length)];
  elements.roastText.textContent = random;
  elements.roastText.style.color = '#ef4444';
  setTimeout(() => {
    elements.roastText.style.color = '';
  }, 2000);
}

function praise() {
  const praises = [
    "🎉 Amazing! You actually focused!",
    "🌟 Productivity unlocked! Keep going!",
    "🚀 That's how it's done! Future you is proud.",
    "💪 Willpower level: Legendary!",
    "🔥 You're on fire! Want another round?",
    "🏆 Focus champion detected!",
    "✨ Magic happens when you focus. More please!",
    "✅ Task destroyed! What's next?"
  ];
  
  const random = praises[Math.floor(Math.random() * praises.length)];
  elements.message.innerHTML = random;
  elements.message.style.color = '#10b981';
}

function roast() {
  const random = roasts[Math.floor(Math.random() * roasts.length)];
  elements.message.innerHTML = `<i class="fas fa-skull-crossbones"></i> ${random}`;
  elements.message.style.color = '#ef4444';
}

// Task Management (keep existing)
function addTask() {
  const taskText = elements.taskInput.value.trim();
  if (!taskText) return;
  
  const task = {
    id: Date.now(),
    text: taskText,
    completed: false,
    createdAt: new Date().toLocaleTimeString()
  };
  
  state.tasks.push(task);
  renderTasks();
  elements.taskInput.value = '';
  saveState();
}

function renderTasks() {
  elements.taskList.innerHTML = '';
  
  state.tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = task.completed ? 'completed' : '';
    li.innerHTML = `
      <span>${task.text}</span>
      <small>${task.createdAt}</small>
    `;
    
    li.addEventListener('click', () => toggleTask(task.id));
    li.addEventListener('dblclick', () => removeTask(task.id));
    
    elements.taskList.appendChild(li);
  });
}

function toggleTask(id) {
  const task = state.tasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    renderTasks();
    saveState();
  }
}

function removeTask(id) {
  state.tasks = state.tasks.filter(t => t.id !== id);
  renderTasks();
  saveState();
}

// Goal Tracking (keep existing)
function setGoal() {
  const goal = elements.goalInput.value.trim();
  if (!goal) return;
  
  state.goal = goal;
  state.goalProgress = 0;
  updateGoalDisplay();
  elements.goalInput.value = '';
  elements.message.textContent = `Goal set: "${goal}" Let's get it!`;
  saveState();
}

function updateProgress(amount) {
  if (!state.goal) {
    elements.message.textContent = "Set a goal first!";
    return;
  }
  
  state.goalProgress = Math.min(100, state.goalProgress + amount);
  updateGoalDisplay();
  
  if (state.goalProgress >= 100) {
    elements.message.innerHTML = `
      <i class="fas fa-trophy"></i> GOAL COMPLETED! You're amazing! 🎉
    `;
    addHistory(`Completed goal: "${state.goal}"`);
  }
  
  saveState();
}

function updateGoalDisplay() {
  elements.goalText.textContent = state.goal || 'Not set yet';
  elements.goalProgress.style.width = `${state.goalProgress}%`;
}

// History Management (keep existing)
function addHistory(text) {
  const historyItem = {
    id: Date.now(),
    text: text,
    time: new Date().toLocaleTimeString(),
    date: new Date().toLocaleDateString()
  };
  
  state.history.unshift(historyItem);
  if (state.history.length > 10) {
    state.history.pop();
  }
  
  renderHistory();
  saveState();
}

function renderHistory() {
  if (state.history.length === 0) {
    elements.historyList.innerHTML = '<p>No focus sessions yet. Start your first one!</p>';
    return;
  }
  
  elements.historyList.innerHTML = state.history.map(item => `
    <div class="history-item">
      <strong>${item.time}</strong> - ${item.text}
      <small>${item.date}</small>
    </div>
  `).join('');
}

function clearHistory() {
  if (confirm('Clear all history? This cannot be undone.')) {
    state.history = [];
    renderHistory();
    saveState();
  }
}

// Stats Management
function updateStats() {
  elements.sessionsCount.textContent = state.focusSessions;
  elements.totalSessions.textContent = state.focusSessions;
  
  const focusMinutes = Math.floor(state.totalFocusTime / 60);
  elements.focusTime.textContent = `${focusMinutes}m`;
  
  const successRate = state.focusSessions > 0 
    ? Math.round((state.successfulSessions / state.focusSessions) * 100)
    : 0;
  elements.successRate.textContent = `${successRate}%`;
}

// Theme Management
function toggleDarkMode() {
  state.isDarkMode = !state.isDarkMode;
  
  if (state.isDarkMode) {
    document.body.classList.remove('light-mode');
    document.body.classList.add('dark-mode');
  } else {
    document.body.classList.remove('dark-mode');
    document.body.classList.add('light-mode');
  }
  
  saveState();
}

// Sound effects
function playCompletionSound() {
  // Create a simple beep sound
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1);
  } catch (e) {
    console.log("Audio not supported");
  }
}

// Local Storage
function saveState() {
  const data = {
    ...state,
    timer: null,
    isRunning: false,
    isPaused: false
  };
  localStorage.setItem('procrastinationCompanion', JSON.stringify(data));
}

function loadState() {
  const saved = localStorage.getItem('procrastinationCompanion');
  if (saved) {
    const data = JSON.parse(saved);
    Object.assign(state, data);
    state.isRunning = false;
    state.isPaused = false;
    state.timer = null;
    
    if (state.isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.add('light-mode');
    }
  }
}

// Utility Functions
function updateDisplay() {
  updateTimerDisplay();
  updateGoalDisplay();
  updateStats();
}

// Animation for timer
const style = document.createElement('style');
style.textContent = `
  @keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.7; }
    100% { opacity: 1; }
  }
  
  button:disabled {
    cursor: not-allowed !important;
  }
  
  button:disabled:hover {
    transform: none !important;
    box-shadow: none !important;
  }
`;
document.head.appendChild(style);