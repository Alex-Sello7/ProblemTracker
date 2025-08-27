//splash screen
  window.addEventListener("load", () => {
    //set cursor to wait
    document.body.style.cursor = 'wait';
    
    setTimeout(() => {
      const splash = document.getElementById('splash');
      splash.style.animation = "fadeOut 1s forwards";
      document.body.style.cursor = 'default';
      
      setTimeout(() => {
        splash.style.display = "none";
      }, 1000);
    }, 4000); //
  });


//main part of the script
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the application
    initTabs();
    initTheme();
    initIssues();
    initSettings();
    initCharts();
});

// Tab Navigation
function initTabs() {
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.getAttribute('data-tab');
            
            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Show appropriate content
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}-tab`) {
                    content.classList.add('active');
                }
            });
            
            // Refresh charts when switching to dashboard
            if (tabId === 'dashboard') {
                updateDashboard();
            }
        });
    });
}

// Theme Management
function initTheme() {
    const darkModeToggle = document.getElementById('theme-toggle');
    const darkModeSettingToggle = document.getElementById('dark-mode-toggle');
    const prefersDarkMode = localStorage.getItem('darkMode') === 'true';
    
    // Apply theme from localStorage
    if (prefersDarkMode) {
        document.body.classList.add('dark');
        darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        if (darkModeSettingToggle) darkModeSettingToggle.checked = true;
    }
    
    // Theme toggle button in navigation
    darkModeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        const isDark = document.body.classList.contains('dark');
        localStorage.setItem('darkMode', isDark);
        darkModeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        if (darkModeSettingToggle) {
            darkModeSettingToggle.checked = isDark;
        }
    });
    
    // Theme toggle in settings
    if (darkModeSettingToggle) {
        darkModeSettingToggle.addEventListener('change', () => {
            const isDark = darkModeSettingToggle.checked;
            document.body.classList.toggle('dark', isDark);
            localStorage.setItem('darkMode', isDark);
            darkModeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        });
    }
}

// Issues Management
function initIssues() {
    const issueForm = document.getElementById('issue-form');
    const issueList = document.getElementById('issue-list');
    const issueTitleInput = document.getElementById('issue-title');
    const issueAssigneeInput = document.getElementById('issue-assignee');
    const issuePrioritySelect = document.getElementById('issue-priority');
    const issueStatusSelect = document.getElementById('issue-status');
    const issueDescriptionInput = document.getElementById('issue-description');
    const issueCountEl = document.getElementById('issue-count');
    const filterPriority = document.getElementById('filter-priority');
    const filterStatus = document.getElementById('filter-status');
    
    // Load issues from localStorage
    loadIssues();
    
    // Add new issue
    issueForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const issue = {
            id: Date.now(),
            title: issueTitleInput.value,
            assignee: issueAssigneeInput.value,
            priority: issuePrioritySelect.value,
            status: issueStatusSelect.value,
            description: issueDescriptionInput.value,
            date: new Date().toISOString().split('T')[0]
        };
        
        addIssueToList(issue);
        saveIssues();
        
        // Reset form
        issueForm.reset();
        issuePrioritySelect.value = 'medium';
        issueStatusSelect.value = 'open';
    });
    
    // Filter issues
    filterPriority.addEventListener('change', filterIssues);
    filterStatus.addEventListener('change', filterIssues);
    
    function addIssueToList(issue) {
        const emptyMessage = issueList.querySelector('.text-center');
        if (emptyMessage) {
            emptyMessage.remove();
        }
        
        const priorityColor = {
            low: 'bg-green-100 text-green-800',
            medium: 'bg-yellow-100 text-yellow-800',
            high: 'bg-red-100 text-red-800'
        };
        
        const statusColor = {
            open: 'bg-blue-100 text-blue-800',
            'in-progress': 'bg-purple-100 text-purple-800',
            resolved: 'bg-gray-100 text-gray-800'
        };
        
        const issueElement = document.createElement('div');
        issueElement.className = 'issue-item';
        issueElement.dataset.id = issue.id;
        issueElement.dataset.priority = issue.priority;
        issueElement.dataset.status = issue.status;
        
        issueElement.innerHTML = `
            <div class="issue-priority ${issue.priority}"></div>
            <div class="issue-content">
                <div class="issue-title">${issue.title}</div>
                <div class="issue-details">
                    <span>Assignee: ${issue.assignee || 'Unassigned'}</span>
                    <span class="px-2 py-1 rounded text-xs ${priorityColor[issue.priority]}">${issue.priority}</span>
                    <span class="px-2 py-1 rounded text-xs ${statusColor[issue.status]}">${issue.status}</span>
                    <span>Created: ${issue.date}</span>
                </div>
                ${issue.description ? `<div class="text-sm mt-2">${issue.description}</div>` : ''}
            </div>
            <div class="issue-actions">
                <button class="edit-issue p-2 text-blue-500 hover:text-blue-700">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="delete-issue p-2 text-red-500 hover:text-red-700">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        // Add event listeners
        issueElement.querySelector('.delete-issue').addEventListener('click', function() {
            issueElement.remove();
            saveIssues();
            updateIssueCount();
            updateDashboard();
        });
        
        issueElement.querySelector('.edit-issue').addEventListener('click', function() {
            // Populate form with issue data
            issueTitleInput.value = issue.title;
            issueAssigneeInput.value = issue.assignee || '';
            issuePrioritySelect.value = issue.priority;
            issueStatusSelect.value = issue.status;
            issueDescriptionInput.value = issue.description || '';
            
            // Remove the issue
            issueElement.remove();
            saveIssues();
            updateIssueCount();
            updateDashboard();
        });
        
        issueList.appendChild(issueElement);
        updateIssueCount();
        updateDashboard();
    }
    
    function loadIssues() {
        const issues = JSON.parse(localStorage.getItem('issues') || '[]');
        
        if (issues.length === 0) {
            issueList.innerHTML = '<div class="text-center text-gray-500 py-8">No issues yet. Add your first issue above!</div>';
        } else {
            issueList.innerHTML = '';
            issues.forEach(issue => addIssueToList(issue));
        }
        
        updateIssueCount();
        updateDashboard();
    }
    
    function saveIssues() {
        const issues = Array.from(issueList.querySelectorAll('.issue-item')).map(item => {
            return {
                id: parseInt(item.dataset.id),
                title: item.querySelector('.issue-title').textContent,
                assignee: item.querySelector('.issue-details span:first-child').textContent.replace('Assignee: ', ''),
                priority: item.dataset.priority,
                status: item.dataset.status,
                description: item.querySelector('.text-sm') ? item.querySelector('.text-sm').textContent : '',
                date: Array.from(item.querySelectorAll('.issue-details span')).find(span => span.textContent.includes('Created:')).textContent.replace('Created: ', '')
            };
        });
        
        localStorage.setItem('issues', JSON.stringify(issues));
    }
    
    function updateIssueCount() {
        const count = issueList.querySelectorAll('.issue-item').length;
        issueCountEl.textContent = count;
    }
    
    function filterIssues() {
        const priorityFilter = filterPriority.value;
        const statusFilter = filterStatus.value;
        const issues = issueList.querySelectorAll('.issue-item');
        
        issues.forEach(issue => {
            const issuePriority = issue.dataset.priority;
            const issueStatus = issue.dataset.status;
            
            const showByPriority = priorityFilter === 'all' || issuePriority === priorityFilter;
            const showByStatus = statusFilter === 'all' || issueStatus === statusFilter;
            
            issue.style.display = (showByPriority && showByStatus) ? 'flex' : 'none';
        });
    }
}

// Settings Management
function initSettings() {
    const profileForm = document.getElementById('profile-form');
    const emailNotificationsCheck = document.getElementById('email-notifications');
    const appNotificationsCheck = document.getElementById('app-notifications');
    
    // Load saved settings
    const settings = JSON.parse(localStorage.getItem('userSettings') || '{}');
    
    // Apply saved settings
    if (settings.name) document.getElementById('user-name').value = settings.name;
    if (settings.email) document.getElementById('user-email').value = settings.email;
    if (settings.emailNotifications !== undefined) emailNotificationsCheck.checked = settings.emailNotifications;
    if (settings.appNotifications !== undefined) appNotificationsCheck.checked = settings.appNotifications;
    
    // Save profile info
    profileForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const userSettings = {
            name: document.getElementById('user-name').value,
            email: document.getElementById('user-email').value,
            emailNotifications: emailNotificationsCheck.checked,
            appNotifications: appNotificationsCheck.checked
        };
        
        localStorage.setItem('userSettings', JSON.stringify(userSettings));
        
        // Show success indicator
        const submitBtn = profileForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-check mr-2"></i>Saved!';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }, 2000);
    });
    
    // Save notification settings
    [emailNotificationsCheck, appNotificationsCheck].forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const userSettings = JSON.parse(localStorage.getItem('userSettings') || '{}');
            userSettings.emailNotifications = emailNotificationsCheck.checked;
            userSettings.appNotifications = appNotificationsCheck.checked;
            localStorage.setItem('userSettings', JSON.stringify(userSettings));
        });
    });
}

// Chart Initialization
function initCharts() {
    // Update the "last updated" time
    setInterval(() => {
        const now = new Date();
        document.getElementById('last-updated').textContent = now.toLocaleTimeString();
    }, 10000);
    
    // Initial dashboard update
    updateDashboard();
}

// Update dashboard with current data
function updateDashboard() {
    const issues = JSON.parse(localStorage.getItem('issues') || '[]');
    
    // Update counters
    document.getElementById('open-issues').textContent = issues.filter(issue => issue.status === 'open').length;
    document.getElementById('in-progress').textContent = issues.filter(issue => issue.status === 'in-progress').length;
    document.getElementById('resolved').textContent = issues.filter(issue => issue.status === 'resolved').length;
    document.getElementById('total-issues').textContent = issues.length;
    
    // Update charts if they exist
    updatePriorityChart(issues);
    updateStatusChart(issues);
}

// Update priority chart
function updatePriorityChart(issues) {
    const priorityCtx = document.getElementById('priority-chart');
    
    // Count issues by priority
    const priorityCounts = {
        high: issues.filter(issue => issue.priority === 'high').length,
        medium: issues.filter(issue => issue.priority === 'medium').length,
        low: issues.filter(issue => issue.priority === 'low').length
    };
    
    // Destroy existing chart if it exists
    if (window.priorityChart) {
        window.priorityChart.destroy();
    }
    
    // Create new chart
    window.priorityChart = new Chart(priorityCtx, {
        type: 'doughnut',
        data: {
            labels: ['High', 'Medium', 'Low'],
            datasets: [{
                data: [priorityCounts.high, priorityCounts.medium, priorityCounts.low],
                backgroundColor: [
                    'rgba(239, 68, 68, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(16, 185, 129, 0.8)'
                ],
                borderColor: [
                    'rgba(239, 68, 68, 1)',
                    'rgba(245, 158, 11, 1)',
                    'rgba(16, 185, 129, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

// Update status chart
function updateStatusChart(issues) {
    const statusCtx = document.getElementById('status-chart');
    
    // Count issues by status
    const statusCounts = {
        open: issues.filter(issue => issue.status === 'open').length,
        'in-progress': issues.filter(issue => issue.status === 'in-progress').length,
        resolved: issues.filter(issue => issue.status === 'resolved').length
    };
    
    // Destroy existing chart if it exists
    if (window.statusChart) {
        window.statusChart.destroy();
    }
    
    // Create new chart
    window.statusChart = new Chart(statusCtx, {
        type: 'pie',
        data: {
            labels: ['Open', 'In Progress', 'Resolved'],
            datasets: [{
                data: [statusCounts.open, statusCounts['in-progress'], statusCounts.resolved],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(139, 92, 246, 0.8)',
                    'rgba(156, 163, 175, 0.8)'
                ],
                borderColor: [
                    'rgba(59, 130, 246, 1)',
                    'rgba(139, 92, 246, 1)',
                    'rgba(156, 163, 175, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}