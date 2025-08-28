document.addEventListener('DOMContentLoaded', () => {
    const newTaskInput = document.getElementById('new-task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const filterButtons = document.querySelectorAll('.filters button');
    const taskCounter = document.getElementById('task-counter');
    const clearCompletedBtn = document.getElementById('clear-completed');

    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    let currentFilter = 'all';

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function updateCounter() {
        const activeCount = tasks.filter(task => !task.completed).length;
        taskCounter.textContent = `${activeCount} task${activeCount !== 1 ? 's' : ''} left`;
    }

    function renderTasks() {
        taskList.innerHTML = '';

        const filteredTasks = tasks.filter(task => {
            if (currentFilter === 'all') return true;
            if (currentFilter === 'active') return !task.completed;
            if (currentFilter === 'completed') return task.completed;
        });

        if (filteredTasks.length === 0) {
            const msg = document.createElement('p');
            msg.textContent = currentFilter === 'all' 
                ? 'No tasks yet. Add one above!' 
                : `No ${currentFilter} tasks.`;
            msg.style.textAlign = 'center';
            msg.style.color = '#777';
            taskList.appendChild(msg);
        }

        filteredTasks.forEach(task => {
            const listItem = document.createElement('li');
            listItem.classList.add('task-item');
            if (task.completed) listItem.classList.add('completed');

            listItem.innerHTML = `
                <input type="checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}" class="complete-checkbox">
                <span>${task.text}</span>
                <div class="actions">
                    <button class="edit-btn" data-id="${task.id}">✏️</button>
                    <button class="delete-btn" data-id="${task.id}">🗑️</button>
                </div>
            `;

            taskList.appendChild(listItem);
        });

        updateCounter();
    }

    function addTask() {
        const taskText = newTaskInput.value.trim();
        if (taskText === '') return;

        const newTask = {
            id: Date.now(),
            text: taskText,
            completed: false
        };

        tasks.push(newTask);
        newTaskInput.value = '';
        saveTasks();
        renderTasks();
    }

    function toggleTaskComplete(id) {
        tasks = tasks.map(task =>
            task.id === parseInt(id) ? { ...task, completed: !task.completed } : task
        );
        saveTasks();
        renderTasks();
    }

    function deleteTask(id) {
        tasks = tasks.filter(task => task.id !== parseInt(id));
        saveTasks();
        renderTasks();
    }

    function editTask(id, spanElement) {
        const task = tasks.find(t => t.id === parseInt(id));
        if (!task) return;

        // Replace span with input
        const input = document.createElement('input');
        input.type = 'text';
        input.value = task.text;
        input.className = 'edit-input';

        spanElement.replaceWith(input);
        input.focus();

        input.addEventListener('blur', () => {
            task.text = input.value.trim() || task.text;
            saveTasks();
            renderTasks();
        });

        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                input.blur();
            }
        });
    }

    function clearCompleted() {
        tasks = tasks.filter(task => !task.completed);
        saveTasks();
        renderTasks();
    }

    function handleFilterClick(event) {
        filterButtons.forEach(button => button.classList.remove('active'));
        event.target.classList.add('active');
        currentFilter = event.target.dataset.filter;
        renderTasks();
    }

    // Event Listeners
    addTaskBtn.addEventListener('click', addTask);
    newTaskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTask();
    });

    taskList.addEventListener('click', (e) => {
        if (e.target.classList.contains('complete-checkbox')) {
            toggleTaskComplete(e.target.dataset.id);
        }
        if (e.target.classList.contains('delete-btn')) {
            deleteTask(e.target.dataset.id);
        }
        if (e.target.classList.contains('edit-btn')) {
            const spanElement = e.target.closest('li').querySelector('span');
            editTask(e.target.dataset.id, spanElement);
        }
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    filterButtons.forEach(button => {
        button.addEventListener('click', handleFilterClick);
    });

    // Initial render
    renderTasks();
});
