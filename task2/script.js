// DOM Elements
const currentDateEl = document.getElementById('current-date');
const weekDaysEl = document.getElementById('week-days');
const habitsContainerEl = document.getElementById('habits-container');
const noHabitsMessageEl = document.getElementById('no-habits-message');
const weeklyProgressBarEl = document.getElementById('weekly-progress-bar');
const weeklyProgressTextEl = document.getElementById('weekly-progress-text');
const addHabitBtnEl = document.getElementById('add-habit-btn');
const addHabitModalEl = document.getElementById('add-habit-modal');
const closeModalBtnEl = document.getElementById('close-modal-btn');
const cancelAddHabitBtnEl = document.getElementById('cancel-add-habit');
const submitHabitBtnEl = document.getElementById('submit-habit');
const habitNameInputEl = document.getElementById('habit-name');
const addReminderCheckboxEl = document.getElementById('add-reminder');
const reminderTimeGroupEl = document.getElementById('reminder-time-group');
const reminderTimeInputEl = document.getElementById('reminder-time');

// State
let habits = JSON.parse(localStorage.getItem('habits')) || [];
let selectedDate = new Date();

// Initialize the app
function init() {
    renderCurrentDate();
    renderWeekDays();
    renderHabits();
    calculateWeeklyProgress();
    
    // Set up event listeners
    addHabitBtnEl.addEventListener('click', openAddHabitModal);
    closeModalBtnEl.addEventListener('click', closeAddHabitModal);
    cancelAddHabitBtnEl.addEventListener('click', closeAddHabitModal);
    submitHabitBtnEl.addEventListener('click', addNewHabit);
    addReminderCheckboxEl.addEventListener('change', toggleReminderTime);
    
    // Close modal when clicking outside
    addHabitModalEl.addEventListener('click', (e) => {
        if (e.target === addHabitModalEl) {
            closeAddHabitModal();
        }
    });
    
    // Enable/disable submit button based on input
    habitNameInputEl.addEventListener('input', () => {
        submitHabitBtnEl.disabled = !habitNameInputEl.value.trim();
    });
}

// Date and Calendar Functions
function renderCurrentDate() {
    currentDateEl.textContent = formatDate(selectedDate);
}

function renderWeekDays() {
    weekDaysEl.innerHTML = '';
    
    const weekStart = getStartOfWeek(selectedDate);
    const weekDays = getWeekDays(weekStart);
    
    weekDays.forEach(day => {
        const dayEl = document.createElement('div');
        dayEl.className = `day ${isSameDay(day, selectedDate) ? 'selected' : ''}`;
        dayEl.innerHTML = `
            <div class="day-name">${formatDate(day, 'EEE')}</div>
            <div class="day-number">${formatDate(day, 'd')}</div>
            <div class="progress-bar-bg">
                <div class="progress-bar-fill" style="width: ${getDayCompletionPercentage(day)}%"></div>
            </div>
        `;
        
        dayEl.addEventListener('click', () => {
            selectedDate = day;
            renderCurrentDate();
            renderWeekDays();
            renderHabits();
        });
        
        weekDaysEl.appendChild(dayEl);
    });
}

function getDayCompletionPercentage(date) {
    if (habits.length === 0) return 0;
    
    const dateStr = date.toDateString();
    const completedCount = habits.filter(habit => 
        habit.completedDates.includes(dateStr)
    ).length;
    
    return (completedCount / habits.length) * 100;
}

// Habit Functions
function renderHabits() {
    habitsContainerEl.innerHTML = '';
    
    if (habits.length === 0) {
        noHabitsMessageEl.style.display = 'block';
        return;
    }
    
    noHabitsMessageEl.style.display = 'none';
    
    const dateStr = selectedDate.toDateString();
    
    habits.forEach(habit => {
        const isCompleted = habit.completedDates.includes(dateStr);
        
        const habitEl = document.createElement('div');
        habitEl.className = 'habit-card';
        habitEl.style.backgroundColor = habit.color || getRandomLightColor();
        habitEl.innerHTML = `
            <div class="habit-name">${habit.name}</div>
            <div class="completion-indicator ${isCompleted ? 'completed' : ''}">
                ${isCompleted ? '✓' : ''}
            </div>
        `;
        
        const indicatorEl = habitEl.querySelector('.completion-indicator');
        indicatorEl.addEventListener('click', () => {
            toggleHabitCompletion(habit.id);
        });
        
        habitsContainerEl.appendChild(habitEl);
    });
}

function toggleHabitCompletion(habitId) {
    const dateStr = selectedDate.toDateString();
    
    habits = habits.map(habit => {
        if (habit.id === habitId) {
            const completedDates = habit.completedDates.includes(dateStr)
                ? habit.completedDates.filter(d => d !== dateStr)
                : [...habit.completedDates, dateStr];
            
            return { ...habit, completedDates };
        }
        return habit;
    });
    
    saveHabits();
    renderHabits();
    renderWeekDays();
    calculateWeeklyProgress();
}

function addNewHabit() {
    const name = habitNameInputEl.value.trim();
    if (!name) return;
    
    const newHabit = {
        id: Date.now().toString(),
        name,
        completedDates: [],
        color: getRandomLightColor()
    };
    
    if (addReminderCheckboxEl.checked && reminderTimeInputEl.value) {
        newHabit.reminder = reminderTimeInputEl.value;
        // In a real app, you would set up notifications here
        // This is simplified for the demo
    }
    
    habits.push(newHabit);
    saveHabits();
    
    // Reset form
    habitNameInputEl.value = '';
    addReminderCheckboxEl.checked = false;
    reminderTimeGroupEl.style.display = 'none';
    
    closeAddHabitModal();
    renderHabits();
    renderWeekDays();
    calculateWeeklyProgress();
}

function calculateWeeklyProgress() {
    if (habits.length === 0) {
        weeklyProgressBarEl.style.width = '0%';
        weeklyProgressTextEl.textContent = '0%';
        return;
    }
    
    const weekStart = getStartOfWeek(selectedDate);
    const weekDays = getWeekDays(weekStart);
    
    let totalPossible = habits.length * 7;
    let totalCompleted = 0;
    
    habits.forEach(habit => {
        weekDays.forEach(day => {
            if (habit.completedDates.includes(day.toDateString())) {
                totalCompleted++;
            }
        });
    });
    
    const progressPercentage = (totalCompleted / totalPossible) * 100;
    weeklyProgressBarEl.style.width = `${progressPercentage}%`;
    weeklyProgressTextEl.textContent = `${Math.round(progressPercentage)}%`;
    
    // Change color based on progress
    if (progressPercentage > 0) {
        weeklyProgressBarEl.style.backgroundColor = '#4CAF50';
    } else {
        weeklyProgressBarEl.style.backgroundColor = '#e0e0e0';
    }
}

// Modal Functions
function openAddHabitModal() {
    addHabitModalEl.style.display = 'flex';
    habitNameInputEl.focus();
}

function closeAddHabitModal() {
    addHabitModalEl.style.display = 'none';
    habitNameInputEl.value = '';
    addReminderCheckboxEl.checked = false;
    reminderTimeGroupEl.style.display = 'none';
}

function toggleReminderTime() {
    reminderTimeGroupEl.style.display = addReminderCheckboxEl.checked ? 'block' : 'none';
}

// Helper Functions
function saveHabits() {
    localStorage.setItem('habits', JSON.stringify(habits));
}

function formatDate(date, formatStr = 'MMMM d, yyyy') {
    const options = {
        weekday: 'EEE',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    };
    
    if (formatStr === 'EEE') {
        return date.toLocaleDateString(undefined, { weekday: 'short' });
    } else if (formatStr === 'd') {
        return date.getDate().toString();
    } else if (formatStr === 'MMMM d, yyyy') {
        return date.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
    }
    
    return date.toLocaleDateString(undefined, options);
}

function getStartOfWeek(date) {
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday
    return new Date(date.setDate(diff));
}

function getWeekDays(startDate) {
    const days = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        days.push(date);
    }
    return days;
}

function isSameDay(date1, date2) {
    return date1.toDateString() === date2.toDateString();
}

function getRandomLightColor() {
    return `hsl(${Math.random() * 360}, 70%, 85%)`;
}

// Initialize the app
init();