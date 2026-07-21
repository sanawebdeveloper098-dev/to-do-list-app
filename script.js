/**
 * NexusTask - Premium Minimalist To-Do List Application
 * Handles task management, local storage synchronization, theme switching,
 * inline editing, completion toggles, confetti celebrations, and motivational toasts.
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Application State & LocalStorage Synchronization ---
    let tasks = JSON.parse(localStorage.getItem('nexustask_tasks')) || [];
    let currentTheme = localStorage.getItem('nexustask_theme') || 'dark';

    // --- Motivational Quotes Pool ---
    const motivationalQuotes = [
        "✨ Great job! Keep going.",
        "🚀 One step closer to your goals!",
        "🎉 Nice work! Progress beats perfection.",
        "💜 You're doing amazing!",
        "🌟 Every completed task is a small victory.",
        "💪 Keep the momentum going!",
        "🔥 Consistency creates success.",
        "🏆 Another task conquered!"
    ];

    // --- DOM Elements ---
    const htmlRoot = document.documentElement;
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeIcon = document.getElementById('themeIcon');
    const taskForm = document.getElementById('taskForm');
    const taskInput = document.getElementById('taskInput');
    const tasksList = document.getElementById('tasksList');
    const toastContainer = document.getElementById('toastContainer');
    const confettiCanvas = document.getElementById('confettiCanvas');
    const ctx = confettiCanvas.getContext('2d');

    // --- Initialization ---
    function init() {
        setTheme(currentTheme);
        renderTasks();
        setupEventListeners();
    }

    // --- Theme Management ---
    function setTheme(theme) {
        currentTheme = theme;
        htmlRoot.setAttribute('data-theme', theme);
        localStorage.setItem('nexustask_theme', theme);
        
        if (theme === 'light') {
            themeIcon.className = 'fa-solid fa-sun';
        } else {
            themeIcon.className = 'fa-solid fa-moon';
        }
    }

    function toggleTheme() {
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    }

    // --- Event Listeners ---
    function setupEventListeners() {
        themeToggleBtn.addEventListener('click', toggleTheme);

        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            addTask();
        });
    }

    // --- Task CRUD & Completion Operations ---
    function addTask() {
        const text = taskInput.value.trim();
        if (!text) return;

        const newTask = {
            id: 'task_' + Date.now() + Math.random().toString(36).substr(2, 5),
            text: text,
            completed: false,
            createdAt: Date.now()
        };

        tasks.unshift(newTask);
        saveAndRender();
        taskInput.value = '';
        taskInput.focus();
    }

    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== id);
        saveAndRender();
    }

    function toggleTaskComplete(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveAndRender();

            if (task.completed) {
                triggerConfetti();
                const randomQuote = motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)];
                showToast(randomQuote);
            }
        }
    }

    function editTaskText(id, newText) {
        const task = tasks.find(t => t.id === id);
        if (task && newText.trim() !== '') {
            task.text = newText.trim();
            saveAndRender();
        } else {
            renderTasks(); // Revert if empty
        }
    }

    function saveAndRender() {
        localStorage.setItem('nexustask_tasks', JSON.stringify(tasks));
        renderTasks();
    }

    // --- Rendering UI ---
    function renderTasks() {
        if (tasks.length === 0) {
            tasksList.innerHTML = `
                <div class="empty-state">
                    <i class="fa-regular fa-clipboard"></i>
                    <p>No tasks yet. Add one above!</p>
                </div>
            `;
            return;
        }

        tasksList.innerHTML = tasks.map(task => `
            <div class="task-card ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <div class="task-left">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} aria-label="Mark task complete">
                    <span class="task-text">${escapeHTML(task.text)}</span>
                </div>
                <div class="task-actions">
                    <button class="action-btn edit-btn" title="Edit Task" aria-label="Edit Task">
                        <i class="fa-solid fa-pen"></i>
                    </button>
                    <button class="action-btn delete-btn" title="Delete Task" aria-label="Delete Task">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        attachTaskEventListeners();
    }

    function attachTaskEventListeners() {
        document.querySelectorAll('.task-card').forEach(card => {
            const id = card.getAttribute('data-id');
            const checkbox = card.querySelector('.task-checkbox');
            const editBtn = card.querySelector('.edit-btn');
            const deleteBtn = card.querySelector('.delete-btn');

            // Toggle Complete Event
            checkbox.addEventListener('change', () => {
                toggleTaskComplete(id);
            });

            // Delete Event
            deleteBtn.addEventListener('click', () => {
                deleteTask(id);
            });

            // Inline Edit Event
            editBtn.addEventListener('click', () => {
                const textSpan = card.querySelector('.task-text');
                const currentText = textSpan.textContent;

                const input = document.createElement('input');
                input.type = 'text';
                input.className = 'task-edit-input';
                input.value = currentText;

                textSpan.replaceWith(input);
                input.focus();

                const saveEdit = () => {
                    const newText = input.value.trim();
                    editTaskText(id, newText);
                };

                input.addEventListener('blur', saveEdit);
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') saveEdit();
                    if (e.key === 'Escape') renderTasks();
                });
            });
        });
    }

    // --- Toast Notifications ---
    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `
            <i class="fa-solid fa-circle-check"></i>
            <span>${escapeHTML(message)}</span>
        `;
        toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

    // --- Confetti Celebration Animation ---
    function triggerConfetti() {
        confettiCanvas.width = window.innerWidth;
        confettiCanvas.height = window.innerHeight;
        
        const particles = [];
        const colors = ['#7C5CFF', '#5B7CFA', '#9B6DFF', '#22c55e', '#f59e0b'];

        for (let i = 0; i < 80; i++) {
            particles.push({
                x: confettiCanvas.width / 2,
                y: confettiCanvas.height / 2,
                vx: (Math.random() - 0.5) * 12,
                vy: (Math.random() - 0.7) * 12,
                size: Math.random() * 6 + 3,
                color: colors[Math.floor(Math.random() * colors.length)],
                alpha: 1,
                decay: Math.random() * 0.02 + 0.015
            });
        }

        function animateConfetti() {
            ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
            let activeParticles = 0;

            particles.forEach(p => {
                if (p.alpha > 0) {
                    activeParticles++;
                    p.x += p.vx;
                    p.y += p.vy;
                    p.vy += 0.25; // Gravity
                    p.alpha -= p.decay;

                    ctx.save();
                    ctx.globalAlpha = Math.max(0, p.alpha);
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }
            });

            if (activeParticles > 0) {
                requestAnimationFrame(animateConfetti);
            } else {
                ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
            }
        }

        animateConfetti();
    }

    // --- Security Helper ---
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
        );
    }

    // Run Application Initialization
    init();
});