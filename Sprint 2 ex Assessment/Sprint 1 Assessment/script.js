// script.js

// Using strict mode for better error handling and cleaner code
'use strict';

// TaskManager Class Definition
class TaskManager {
    constructor() {
        this.tasks = [];
        this.currentId = 0;
    }

    addTask(name, description, assignedTo, dueDate, status, priority = 'LOW') {
        const task = {
            id: this.currentId++,
            name: name,
            description: description,
            assignedTo: assignedTo,
            dueDate: dueDate,
            status: status,
            priority: priority
        };
        this.tasks.push(task);
    }

    deleteTask(taskId) {
        const taskIndex = this.tasks.findIndex(task => task.id === taskId);
        if (taskIndex > -1) {
            this.tasks.splice(taskIndex, 1);
        }
    }

    // Render the task list dynamically based on the JS array
    render() {
        const taskListContainer = document.getElementById('taskList');
        taskListContainer.innerHTML = ''; // Clear existing tasks

        this.tasks.forEach(task => {
            const badgeClass = getStatusBadgeClass(task.status);
            const borderClass = getStatusBorderClass(task.status);
            const priorityBg = task.priority === 'URGENT' ? 'bg-danger text-white' : '';

            const taskHTML = `
                <div class="list-group-item list-group-item-action flex-column align-items-start border-start border-5 ${borderClass} mb-3 shadow-sm rounded ${priorityBg}" data-task-id="${task.id}">
                    <div class="d-flex w-100 justify-content-between align-items-center">
                        <h5 class="mb-1">${escapeHtml(task.name)}</h5>
                        <small class="text-muted">Due: ${escapeHtml(task.dueDate)}</small>
                    </div>
                    <p class="mb-1 mt-2">${escapeHtml(task.description)}</p>
                    <div class="d-flex justify-content-between align-items-center mt-3">
                        <div>
                            <small>Assigned to: <strong>${escapeHtml(task.assignedTo)}</strong></small>
                        </div>
                        <div>
                            <select class="form-select form-select-sm d-inline-block w-auto me-2 priority-select">
                                <option value="LOW" ${task.priority === 'LOW' ? 'selected' : ''}>LOW</option>
                                <option value="MEDIUM" ${task.priority === 'MEDIUM' ? 'selected' : ''}>MEDIUM</option>
                                <option value="URGENT" ${task.priority === 'URGENT' ? 'selected' : ''}>URGENT</option>
                            </select>
                            <span class="badge ${badgeClass} me-2">${escapeHtml(task.status)}</span>
                            <button type="button" class="btn btn-outline-danger btn-sm delete-btn">Delete</button>
                        </div>
                    </div>
                </div>
            `;
            taskListContainer.insertAdjacentHTML('beforeend', taskHTML);
        });
    }
}

// Helper to calculate badge color
const getStatusBadgeClass = (status) => {
    switch (status) {
        case 'TODO': return 'bg-primary';
        case 'IN PROGRESS': return 'bg-warning text-dark';
        case 'REVIEW': return 'bg-info text-dark';
        case 'DONE': return 'bg-success';
        default: return 'bg-secondary';
    }
};

// Helper to calculate border color
const getStatusBorderClass = (status) => {
    switch (status) {
        case 'TODO': return 'border-primary';
        case 'IN PROGRESS': return 'border-warning';
        case 'REVIEW': return 'border-info';
        case 'DONE': return 'border-success';
        default: return 'border-secondary';
    }
};

// Helper to prevent XSS
function escapeHtml(text) {
    if (!text) return text;
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

document.addEventListener('DOMContentLoaded', () => {

    const taskManager = new TaskManager();
    const taskForm = document.getElementById('taskForm');

    taskForm.addEventListener('submit', (event) => {
        // Prevent default submission
        event.preventDefault();
        event.stopPropagation();

        // Add 'was-validated' class to show Bootstrap validation styles
        taskForm.classList.add('was-validated');

        // Check if the form is valid using HTML5 constraint validation API
        if (taskForm.checkValidity()) {

            // Gather form data
            const taskName = document.getElementById('taskName').value;
            const description = document.getElementById('description').value;
            const assignedTo = document.getElementById('assignedTo').value;
            const dueDate = document.getElementById('dueDate').value;
            const status = document.getElementById('status').value;

            // Create a new task via TaskManager
            taskManager.addTask(taskName, description, assignedTo, dueDate, status);

            // Re-render the task list
            taskManager.render();

            // Reset form
            taskForm.reset();
            taskForm.classList.remove('was-validated');

            // Show success message (optional)
            const alertBox = document.getElementById('formAlert');
            alertBox.innerHTML = '<div class="alert alert-success alert-dismissible fade show" role="alert">Task added successfully!<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>';

            // Auto-hide alert after 3 seconds
            setTimeout(() => {
                const alert = bootstrap.Alert.getOrCreateInstance(alertBox.querySelector('.alert'));
                if (alert) alert.close();
            }, 3000);

        } else {
            // If invalid, focus on the first invalid input
            const invalidInput = taskForm.querySelector(':invalid');
            if (invalidInput) {
                invalidInput.focus();
            }
        }
    });

    // Handle priority selection change and delete button clicks
    document.getElementById('taskList').addEventListener('click', (event) => {
        if (event.target.classList.contains('delete-btn')) {
            const card = event.target.closest('.list-group-item');
            const taskId = Number(card.getAttribute('data-task-id'));

            taskManager.deleteTask(taskId);
            taskManager.render();
        }
    });

    document.getElementById('taskList').addEventListener('change', (event) => {
        if (event.target.classList.contains('priority-select')) {
            const card = event.target.closest('.list-group-item');
            const taskId = Number(card.getAttribute('data-task-id'));

            // Find task and update priority in memory
            const taskIndex = taskManager.tasks.findIndex(t => t.id === taskId);
            if (taskIndex > -1) {
                taskManager.tasks[taskIndex].priority = event.target.value;
            }

            if (event.target.value === 'URGENT') {
                card.classList.add('bg-danger', 'text-white');
            } else {
                card.classList.remove('bg-danger', 'text-white');
            }
        }
    });
});
