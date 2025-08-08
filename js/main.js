// Global variables
let currentPI = 1;
const maxPI = 10; // Maximum number of PIs allowed

// Data storage - Enhanced to work with new leave module
const appData = {
    holidays: {},
    iterations: {},
    leaves: {},
    capacity: {} // Added capacity data structure
};

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const helpIcon = document.getElementById('help-icon');
    const helpModal = document.getElementById('help-modal');
    const closeHelpBtn = document.querySelector('.close-help-btn');

    helpIcon.addEventListener('click', () => {
        helpModal.style.display = 'block';
    });

    closeHelpBtn.addEventListener('click', () => {
        helpModal.style.display = 'none';
    });

    window.addEventListener('click', (event) => {
        if (event.target === helpModal) {
            helpModal.style.display = 'none';
        }
    });
    // Load data from localStorage if available
    loadDataFromStorage();
    
    // Initialize event listeners
    initializeEventListeners();
    
    // Update UI based on current data
    updateUI();
    
    // Load required libraries
    loadRequiredLibraries();
    
    // Initialize leave panel if it exists (from new leave module)
    if (window.LeaveManagement) {
        // Set the current PI in the leave management module
        window.LeaveManagement.setCurrentPI(`PI${currentPI}`);
    }
});

// Load required external libraries
function loadRequiredLibraries() {
    // Load SheetJS (XLSX) for Excel export
    if (!window.XLSX) {
        const sheetJsScript = document.createElement('script');
        sheetJsScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
        document.head.appendChild(sheetJsScript);
    }
    
    // Load jsPDF and AutoTable for PDF export
    if (!window.jspdf || !window.jspdf.autoTable) {
        const autoTableScript = document.createElement('script');
        autoTableScript.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js';
        autoTableScript.onload = () => {
            console.log('jsPDF AutoTable plugin loaded.');
        };
        document.head.appendChild(autoTableScript);
    }
}

// Initialize all event listeners
function initializeEventListeners() {
    // PI tabs click event
    document.querySelectorAll('.pi-tab').forEach(tab => {
        tab.addEventListener('click', switchPI);
    });
    
    // Add new PI tab button
    const addPiTabBtn = document.getElementById('add-pi-tab');
    if (addPiTabBtn) {
        addPiTabBtn.addEventListener('click', addNewPITab);
    }
    
    // Sub-tabs click event
    document.querySelectorAll('.sub-tab').forEach(tab => {
        tab.addEventListener('click', switchSubTab);
    });
    
    // Export modal close button
    const closeBtn = document.querySelector('.close-btn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            const modal = document.getElementById('export-modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    }
    
    // Team selection modal close button
    const teamCloseBtn = document.querySelector('.team-close-btn');
    if (teamCloseBtn) {
        teamCloseBtn.addEventListener('click', () => {
            const modal = document.getElementById('team-selection-modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    }
    
    // Export buttons click events
    const exportHolidayBtn = document.getElementById('export-holiday-btn');
    if (exportHolidayBtn) {
        exportHolidayBtn.addEventListener('click', showExportModal);
    }
    
    const exportIterationBtn = document.getElementById('export-iteration-btn');
    if (exportIterationBtn) {
        exportIterationBtn.addEventListener('click', showExportModal);
    }
    
    const exportLeaveBtn = document.getElementById('export-leave-btn');
    if (exportLeaveBtn) {
        exportLeaveBtn.addEventListener('click', showExportModal);
    }
    
    // Export format buttons
    const exportCsvBtn = document.getElementById('export-csv');
    if (exportCsvBtn) {
        exportCsvBtn.addEventListener('click', () => handleExportClick('csv'));
    }
    
    const exportExcelBtn = document.getElementById('export-excel');
    if (exportExcelBtn) {
        exportExcelBtn.addEventListener('click', () => handleExportClick('excel'));
    }
    
    const exportPdfBtn = document.getElementById('export-pdf');
    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', () => handleExportClick('pdf'));
    }
    
    // Team selection confirm button
    const confirmTeamBtn = document.getElementById('confirm-team-selection');
    if (confirmTeamBtn) {
        confirmTeamBtn.addEventListener('click', confirmTeamSelection);
    }
    
    // Close modals when clicking outside
    window.addEventListener('click', (e) => {
        const exportModal = document.getElementById('export-modal');
        const teamModal = document.getElementById('team-selection-modal');
        
        if (exportModal && e.target === exportModal) {
            exportModal.style.display = 'none';
        }
        
        if (teamModal && e.target === teamModal) {
            teamModal.style.display = 'none';
        }
    });
}

// Global variable to store current export format
let currentExportFormat = '';

// Handle export button click - check if team selection is needed
function handleExportClick(format) {
    const activePanel = document.querySelector('.panel.active');
    if (!activePanel) {
        alert('No active panel found');
        return;
    }
    
    const activePanelId = activePanel.id;
    currentExportFormat = format;
    
    // Show team selection modal only for leave panel exports
    if (activePanelId === 'leave-panel') {
        showTeamSelectionModal();
    } else {
        // For other panels, export directly
        exportData(format);
    }
}

// Show team selection modal
function showTeamSelectionModal() {
    // Create team selection modal if it doesn't exist
    if (!document.getElementById('team-selection-modal')) {
        createTeamSelectionModal();
    }
    
    // Populate teams dropdown
    populateTeamsDropdown();
    
    // Show the modal
    const modal = document.getElementById('team-selection-modal');
    if (modal) {
        modal.style.display = 'block';
    }
}

// Create team selection modal HTML
function createTeamSelectionModal() {
    const modalHTML = `
    <div id="team-selection-modal" class="modal" style="display: none;">
        <div class="modal-content" style="width: 400px; max-width: 90%;">
            <div class="modal-header">
                <h3>Select Team for Export</h3>
                <span class="team-close-btn">&times;</span>
            </div>
            <div class="modal-body">
                <div class="team-selection-container">
                    <label for="team-dropdown">Choose team to export:</label>
                    <select id="team-dropdown" style="width: 100%; padding: 8px; margin: 10px 0; border: 1px solid #ccc; border-radius: 4px;">
                        <option value="all">All Teams</option>
                    </select>
                    
                    <div class="team-info" id="team-info" style="margin: 15px 0; padding: 10px; background-color: #f5f5f5; border-radius: 4px; font-size: 0.9em;">
                        <strong>Selected:</strong> <span id="selected-team-name">All Teams</span><br>
                        <strong>Resources:</strong> <span id="selected-team-count">0</span>
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button id="confirm-team-selection" class="btn btn-primary" style="background: #007bff; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer;">
                    Export Selected Team
                </button>
                <button class="btn btn-secondary team-close-btn" style="background: #6c757d; color: white; padding: 10px 20px; border: none; border-radius: 4px; cursor: pointer; margin-left: 10px;">
                    Cancel
                </button>
            </div>
        </div>
    </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add event listeners for the new modal
    const teamCloseBtn = document.querySelectorAll('.team-close-btn');
    teamCloseBtn.forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = document.getElementById('team-selection-modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });
    
    const confirmTeamBtn = document.getElementById('confirm-team-selection');
    if (confirmTeamBtn) {
        confirmTeamBtn.addEventListener('click', confirmTeamSelection);
    }
    
    // Update team info when dropdown changes
    const teamDropdown = document.getElementById('team-dropdown');
    if (teamDropdown) {
        teamDropdown.addEventListener('change', updateTeamInfo);
    }
}

// Populate teams dropdown with available teams
function populateTeamsDropdown() {
    const dropdown = document.getElementById('team-dropdown');
    if (!dropdown) return;
    
    // Get leave data to extract unique teams
    const leaveData = getLeaveDataForExport();
    if (!leaveData || leaveData.length === 0) {
        dropdown.innerHTML = '<option value="all">All Teams (No data available)</option>';
        return;
    }
    
    // Extract unique teams
    const teams = [...new Set(leaveData.map(item => item.team || 'Unknown'))].sort();
    
    // Clear existing options
    dropdown.innerHTML = '<option value="all">All Teams</option>';
    
    // Add team options
    teams.forEach(team => {
        if (team && team !== 'Unknown') {
            const option = document.createElement('option');
            option.value = team;
            option.textContent = team;
            dropdown.appendChild(option);
        }
    });
    
    // Add "Unknown" team if it exists
    if (teams.includes('Unknown')) {
        const option = document.createElement('option');
        option.value = 'Unknown';
        option.textContent = 'Unknown Team';
        dropdown.appendChild(option);
    }
    
    // Update team info for default selection
    updateTeamInfo();
}

// Update team information display
function updateTeamInfo() {
    const dropdown = document.getElementById('team-dropdown');
    const teamNameSpan = document.getElementById('selected-team-name');
    const teamCountSpan = document.getElementById('selected-team-count');
    
    if (!dropdown || !teamNameSpan || !teamCountSpan) return;
    
    const selectedTeam = dropdown.value;
    const leaveData = getLeaveDataForExport();
    
    if (selectedTeam === 'all') {
        teamNameSpan.textContent = 'All Teams';
        teamCountSpan.textContent = leaveData ? leaveData.length : 0;
    } else {
        teamNameSpan.textContent = selectedTeam === 'Unknown' ? 'Unknown Team' : selectedTeam;
        const teamResources = leaveData ? leaveData.filter(item => (item.team || 'Unknown') === selectedTeam) : [];
        teamCountSpan.textContent = teamResources.length;
    }
}

// Confirm team selection and proceed with export
function confirmTeamSelection() {
    const dropdown = document.getElementById('team-dropdown');
    if (!dropdown) return;
    
    const selectedTeam = dropdown.value;
    
    // Close team selection modal
    const teamModal = document.getElementById('team-selection-modal');
    if (teamModal) {
        teamModal.style.display = 'none';
    }
    
    // Close export modal
    const exportModal = document.getElementById('export-modal');
    if (exportModal) {
        exportModal.style.display = 'none';
    }
    
    // Export data with team filter
    exportDataWithTeamFilter(currentExportFormat, selectedTeam);
}

// Export data with team filter
function exportDataWithTeamFilter(format, selectedTeam) {
    const activePanel = document.querySelector('.panel.active');
    if (!activePanel) {
        alert('No active panel found');
        return;
    }
    
    const activePanelId = activePanel.id;
    let data;
    let filename;
    
    // Determine which data to export based on active panel
    switch (activePanelId) {
        case 'holiday-panel':
            data = getHolidayDataForExport();
            filename = `PI-${currentPI}_Holiday_List`;
            break;
        case 'iteration-panel':
            data = getIterationDataForExport();
            filename = `PI-${currentPI}_Iteration_Days`;
            break;
        case 'leave-panel':
            data = getLeaveDataForExport();
            
            // Filter data by team if not "all"
            if (selectedTeam !== 'all' && data && Array.isArray(data)) {
                data = data.filter(item => (item.team || 'Unknown') === selectedTeam);
            }
            
            // Update filename to include team name
            if (selectedTeam === 'all') {
                filename = `PI-${currentPI}_Resource_Availability_All_Teams`;
            } else {
                const teamNameForFile = selectedTeam.replace(/[^a-zA-Z0-9]/g, '_');
                filename = `PI-${currentPI}_Resource_Availability_${teamNameForFile}`;
            }
            break;
        default:
            data = {};
            filename = 'Export';
    }
    
    if (!data || (Array.isArray(data) && data.length === 0)) {
        const teamText = selectedTeam === 'all' ? 'the current PI' : `team "${selectedTeam}"`;
        alert(`No data available to export for ${teamText}`);
        return;
    }
    
    // Handle export based on format
    switch (format) {
        case 'csv':
            exportToCSV(data, filename, activePanelId);
            break;
        case 'excel':
            exportToExcel(data, filename, activePanelId);
            break;
        case 'pdf':
            loadJsPDFAndAutoTable(() => {
                exportToPDF(data, filename, activePanelId); 
            });
            break;
    }
}

// Switch between PI tabs - Enhanced to sync with leave module
function switchPI(e) {
    // Remove active class from all tabs
    document.querySelectorAll('.pi-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Add active class to clicked tab
    e.target.classList.add('active');
    
    // Update current PI
    const oldPI = currentPI;
    currentPI = parseInt(e.target.getAttribute('data-pi'));
    
    // Update PI display in all panels
    updatePIDisplays();
    
    // Sync with leave management module
    if (window.LeaveManagement && oldPI !== currentPI) {
        console.log(`Switching from PI${oldPI} to PI${currentPI}`);
        window.LeaveManagement.setCurrentPI(`PI${currentPI}`);
    }
    
    // Refresh all data tables
    refreshAllTables();
}

// Update PI displays across all panels
function updatePIDisplays() {
    const currentPiElement = document.getElementById('current-pi');
    if (currentPiElement) {
        currentPiElement.textContent = currentPI;
    }
    
    const currentPiIterationElement = document.getElementById('current-pi-iteration');
    if (currentPiIterationElement) {
        currentPiIterationElement.textContent = currentPI;
    }
    
    const currentPiLeaveElement = document.getElementById('current-pi-leave');
    if (currentPiLeaveElement) {
        currentPiLeaveElement.textContent = currentPI;
    }
}

// Add a new PI tab
function addNewPITab() {
    const piTabs = document.getElementById('pi-tabs');
    if (!piTabs) return;
    
    const tabsCount = piTabs.querySelectorAll('.pi-tab').length;
    
    if (tabsCount < maxPI) {
        const newPI = tabsCount + 1;
        const newTab = document.createElement('li');
        newTab.innerHTML = `<button class="pi-tab" data-pi="${newPI}">PI-${newPI}</button>`;
        
        // Add click event to the new tab
        newTab.querySelector('.pi-tab').addEventListener('click', switchPI);
        
        // Insert before the add button
        const addButton = document.getElementById('add-pi-tab');
        if (addButton && addButton.parentElement) {
            piTabs.insertBefore(newTab, addButton.parentElement);
        }
    } else {
        alert(`Maximum of ${maxPI} PIs allowed.`);
    }
}

// Switch between sub-tabs
function switchSubTab(e) {
    // Remove active class from all sub-tabs
    document.querySelectorAll('.sub-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Add active class to clicked sub-tab
    e.target.classList.add('active');
    
    // Hide all panels
    document.querySelectorAll('.panel').forEach(panel => {
        panel.classList.remove('active');
    });
    
    // Show corresponding panel
    const tabName = e.target.getAttribute('data-tab');
    const panel = document.getElementById(`${tabName}-panel`);
    if (panel) {
        panel.classList.add('active');
    }
    
    // If switching to leave panel, refresh leave data
    if (tabName === 'leave' && window.LeaveManagement) {
        window.LeaveManagement.setCurrentPI(`PI${currentPI}`);
    }
}

// Show export modal
function showExportModal() {
    const modal = document.getElementById('export-modal');
    if (modal) {
        modal.style.display = 'block';
    }
}

// Export data based on selected format - Original function for non-leave panels
function exportData(format) {
    const activePanel = document.querySelector('.panel.active');
    if (!activePanel) {
        alert('No active panel found');
        return;
    }
    
    const activePanelId = activePanel.id;
    let data;
    let filename;
    
    // Determine which data to export based on active panel
    switch (activePanelId) {
        case 'holiday-panel':
            data = getHolidayDataForExport();
            filename = `PI-${currentPI}_Holiday_List`;
            break;
        case 'iteration-panel':
            data = getIterationDataForExport();
            filename = `PI-${currentPI}_Iteration_Days`;
            break;
        case 'leave-panel':
            data = getLeaveDataForExport();
            filename = `PI-${currentPI}_Resource_Availability`;
            break;
        default:
            data = {};
            filename = 'Export';
    }
    
    if (!data || (Array.isArray(data) && data.length === 0)) {
        alert('No data available to export for the current PI');
        return;
    }
    
    // Handle export based on format
    switch (format) {
        case 'csv':
            exportToCSV(data, filename, activePanelId);
            break;
        case 'excel':
            exportToExcel(data, filename, activePanelId);
            break;
        case 'pdf':
            loadJsPDFAndAutoTable(() => {
                exportToPDF(data, filename, activePanelId); 
            });
            break;
    }
    
    // Close the modal
    const modal = document.getElementById('export-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Get holiday data for export
function getHolidayDataForExport() {
    // First check if leave management module has holiday data
    if (window.LeaveManagement) {
        const leaveAppData = window.LeaveManagement.getAppData();
        if (leaveAppData && leaveAppData.holidays && leaveAppData.holidays[`PI${currentPI}`]) {
            return leaveAppData.holidays[`PI${currentPI}`];
        }
    }
    
    // Fallback to local data
    return appData.holidays[currentPI] || appData.holidays[`PI${currentPI}`] || [];
}

// Get iteration data for export
function getIterationDataForExport() {
    // First check if leave management module has iteration data
    if (window.LeaveManagement) {
        const leaveAppData = window.LeaveManagement.getAppData();
        if (leaveAppData && leaveAppData.iterations && leaveAppData.iterations[`PI${currentPI}`]) {
            return leaveAppData.iterations[`PI${currentPI}`];
        }
    }
    
    // Fallback to local data
    return appData.iterations[currentPI] || appData.iterations[`PI${currentPI}`] || {};
}

// Get leave data for export - Enhanced to include capacity data
function getLeaveDataForExport() {
    if (window.LeaveManagement) {
        const leaveAppData = window.LeaveManagement.getAppData();
        if (leaveAppData) {
            // Try to get capacity data first (preferred for resource availability)
            if (leaveAppData.capacity && leaveAppData.capacity[`PI${currentPI}`] && leaveAppData.capacity[`PI${currentPI}`].length > 0) {
                return leaveAppData.capacity[`PI${currentPI}`];
            }
            
            // Fallback to leaves data
            if (leaveAppData.leaves && leaveAppData.leaves[`PI${currentPI}`]) {
                return leaveAppData.leaves[`PI${currentPI}`];
            }
        }
    }
    
    // Fallback to local data
    return appData.leaves[currentPI] || appData.leaves[`PI${currentPI}`] || [];
}
function getLeaveEntriesForExport(data) {
    let leaveEntries = [];
    
    try {
        // Method 1: Extract from the actual data structure you have
        if (window.LeaveManagement) {
            const leaveAppData = window.LeaveManagement.getAppData();
            console.log('LeaveManagement app data:', leaveAppData);
            
            if (leaveAppData && leaveAppData.leaves && leaveAppData.leaves[`PI${currentPI}`]) {
                const leavesData = leaveAppData.leaves[`PI${currentPI}`];
                console.log('Found leaves data for PI' + currentPI + ':', leavesData);
                
                if (Array.isArray(leavesData)) {
                    // Extract leave entries from your actual data structure
                    leavesData.forEach(resource => {
                        const resourceName = resource.resourceName || 'Unknown';
                        const team = resource.team || 'Unknown';
                        const location = resource.location || 'Unknown';
                        
                        // Check each iteration for leave days
                        const iterations = [
                            { key: 'it1Leave', name: 'IT-1' },
                            { key: 'it2Leave', name: 'IT-2' },
                            { key: 'it3Leave', name: 'IT-3' },
                            { key: 'it4Leave', name: 'IT-4' },
                            { key: 'it5Leave', name: 'IT-5' },
                            { key: 'it6Leave', name: 'IT-6' }
                        ];
                        
                        iterations.forEach(iteration => {
                            const leaveDays = resource[iteration.key] || 0;
                            if (leaveDays > 0) {
                                leaveEntries.push({
                                    resourceName: resourceName,
                                    team: team,
                                    location: location,
                                    leaveType: 'Leave',
                                    startDate: '', // Your data doesn't have specific dates
                                    endDate: '',   // Your data doesn't have specific dates
                                    duration: leaveDays,
                                    iteration: iteration.name,
                                    status: 'Approved',
                                    comments: `${leaveDays} day(s) leave in ${iteration.name}`
                                });
                            }
                        });
                    });
                    
                    console.log('Extracted leave entries from leaves data:', leaveEntries.length);
                }
            }
        }
        
        // Method 2: Fallback to passed data if LeaveManagement not available
        if (leaveEntries.length === 0 && data && Array.isArray(data)) {
            data.forEach(resource => {
                if (resource.resourceName) {
                    const iterations = [
                        { key: 'it1Leave', name: 'IT-1' },
                        { key: 'it2Leave', name: 'IT-2' },
                        { key: 'it3Leave', name: 'IT-3' },
                        { key: 'it4Leave', name: 'IT-4' },
                        { key: 'it5Leave', name: 'IT-5' },
                        { key: 'it6Leave', name: 'IT-6' }
                    ];
                    
                    iterations.forEach(iteration => {
                        const leaveDays = resource[iteration.key] || 0;
                        if (leaveDays > 0) {
                            leaveEntries.push({
                                resourceName: resource.resourceName || 'Unknown',
                                team: resource.team || 'Unknown',
                                location: resource.location || 'Unknown',
                                leaveType: 'Leave',
                                startDate: '',
                                endDate: '',
                                duration: leaveDays,
                                iteration: iteration.name,
                                status: 'Approved',
                                comments: `${leaveDays} day(s) leave in ${iteration.name}`
                            });
                        }
                    });
                }
            });
            console.log('Extracted leave entries from passed data:', leaveEntries.length);
        }
        
        // Filter by team if team selection is applied
        const selectedTeam = document.getElementById('team-dropdown')?.value;
        if (selectedTeam && selectedTeam !== 'all' && leaveEntries.length > 0) {
            leaveEntries = leaveEntries.filter(entry => 
                (entry.team || 'Unknown') === selectedTeam
            );
            console.log('Filtered leave entries by team ' + selectedTeam + ':', leaveEntries.length);
        }
        
        console.log('Final leave entries for export:', leaveEntries);
        return leaveEntries;
        
    } catch (error) {
        console.error('Error getting leave entries for export:', error);
        return [];
    }
}
function extractLeaveEntriesFromLeavesData(leavesData) {
    const entries = [];
    
    leavesData.forEach(resource => {
        const resourceName = resource.resourceName || 'Unknown';
        const team = resource.team || 'Unknown';
        
        // Check for leave entries in various possible formats
        if (resource.leaveEntries && Array.isArray(resource.leaveEntries)) {
            resource.leaveEntries.forEach(entry => {
                entries.push({
                    resourceName: resourceName,
                    team: team,
                    leaveType: entry.leaveType || entry.type || 'Leave',
                    startDate: entry.startDate || entry.from || '',
                    endDate: entry.endDate || entry.to || '',
                    duration: entry.duration || entry.days || 0,
                    iteration: entry.iteration || entry.it || '',
                    status: entry.status || 'Approved',
                    comments: entry.comments || entry.notes || ''
                });
            });
        }
        
        // Check for individual iteration leave days and create entries
        const iterations = ['it1', 'it2', 'it3', 'it4', 'it5', 'it6'];
        iterations.forEach((it, index) => {
            const leaveDays = resource[`${it}Leave`] || resource[`${it}LeaveDays`] || 0;
            if (leaveDays > 0) {
                entries.push({
                    resourceName: resourceName,
                    team: team,
                    leaveType: 'Leave',
                    startDate: '',
                    endDate: '',
                    duration: leaveDays,
                    iteration: `IT-${index + 1}`,
                    status: 'Approved',
                    comments: `${leaveDays} days leave in IT-${index + 1}`
                });
            }
        });
    });
    
    return entries;
}
function extractLeaveEntriesFromDOM() {
    const entries = [];
    
    try {
        // Look for leave entries table in the DOM
        const leaveTable = document.querySelector('#leave-entries-table tbody') || 
                          document.querySelector('.leave-entries tbody') ||
                          document.querySelector('#leave-panel table tbody');
        
        if (leaveTable) {
            const rows = leaveTable.querySelectorAll('tr');
            rows.forEach(row => {
                const cells = row.querySelectorAll('td');
                if (cells.length >= 6) {
                    entries.push({
                        resourceName: cells[0]?.textContent?.trim() || 'Unknown',
                        team: cells[1]?.textContent?.trim() || 'Unknown',
                        leaveType: cells[2]?.textContent?.trim() || 'Leave',
                        startDate: cells[3]?.textContent?.trim() || '',
                        endDate: cells[4]?.textContent?.trim() || '',
                        duration: parseInt(cells[5]?.textContent?.trim()) || 0,
                        iteration: cells[6]?.textContent?.trim() || '',
                        status: cells[7]?.textContent?.trim() || 'Approved',
                        comments: cells[8]?.textContent?.trim() || ''
                    });
                }
            });
        }
        
        console.log('Extracted leave entries from DOM:', entries);
    } catch (error) {
        console.error('Error extracting leave entries from DOM:', error);
    }
    
    return entries;
}


function generateLeaveSummaryForExport(data) {
    let summary = [];
    
    try {
        // Method 1: Use LeaveManagement data (your actual data structure)
        if (window.LeaveManagement) {
            const leaveAppData = window.LeaveManagement.getAppData();
            
            if (leaveAppData && leaveAppData.leaves && leaveAppData.leaves[`PI${currentPI}`]) {
                const leavesData = leaveAppData.leaves[`PI${currentPI}`];
                console.log('Processing leave summary from leaves data:', leavesData);
                
                if (Array.isArray(leavesData)) {
                    leavesData.forEach(resource => {
                        const resourceName = resource.resourceName || 'Unknown';
                        const team = resource.team || 'Unknown';
                        
                        // Get leave days directly from your data structure
                        const it1Leave = resource.it1Leave || 0;
                        const it2Leave = resource.it2Leave || 0;
                        const it3Leave = resource.it3Leave || 0;
                        const it4Leave = resource.it4Leave || 0;
                        const it5Leave = resource.it5Leave || 0;
                        const it6Leave = resource.it6Leave || 0;
                        
                        const totalLeaveDays = it1Leave + it2Leave + it3Leave + it4Leave + it5Leave + it6Leave;
                        
                        // Include all resources, even those with 0 leave days
                        summary.push({
                            resourceName,
                            team,
                            location: resource.location || 'Unknown',
                            it1Leave,
                            it2Leave,
                            it3Leave,
                            it4Leave,
                            it5Leave,
                            it6Leave,
                            totalLeaveDays
                        });
                    });
                }
            }
        }
        
        // Method 2: Fallback to passed data if LeaveManagement not available
        if (summary.length === 0 && data && Array.isArray(data)) {
            console.log('Processing leave summary from passed data:', data);
            
            data.forEach(item => {
                const resourceName = item.resourceName || 'Unknown';
                const team = item.team || 'Unknown';
                
                // Check for leave days in various possible formats
                const it1Leave = item.it1Leave || item.it1LeaveDays || item['it-1-leave'] || 0;
                const it2Leave = item.it2Leave || item.it2LeaveDays || item['it-2-leave'] || 0;
                const it3Leave = item.it3Leave || item.it3LeaveDays || item['it-3-leave'] || 0;
                const it4Leave = item.it4Leave || item.it4LeaveDays || item['it-4-leave'] || 0;
                const it5Leave = item.it5Leave || item.it5LeaveDays || item['it-5-leave'] || 0;
                const it6Leave = item.it6Leave || item.it6LeaveDays || item['it-6-leave'] || 0;
                
                const totalLeaveDays = it1Leave + it2Leave + it3Leave + it4Leave + it5Leave + it6Leave;
                
                summary.push({
                    resourceName,
                    team,
                    location: item.location || 'Unknown',
                    it1Leave,
                    it2Leave,
                    it3Leave,
                    it4Leave,
                    it5Leave,
                    it6Leave,
                    totalLeaveDays
                });
            });
        }
        
        // Filter by team if needed
        const selectedTeam = document.getElementById('team-dropdown')?.value;
        if (selectedTeam && selectedTeam !== 'all' && summary.length > 0) {
            summary = summary.filter(item => (item.team || 'Unknown') === selectedTeam);
            console.log('Filtered leave summary by team ' + selectedTeam + ':', summary.length);
        }
        
        console.log('Generated leave summary:', summary);
        return summary;
        
    } catch (error) {
        console.error('Error generating leave summary:', error);
        return [];
    }
}
function extractLeaveSummaryFromDOM() {
    const summary = [];
    
    try {
        // Look for resource table that might have leave information
        const resourceTable = document.querySelector('#resource-table tbody') ||
                             document.querySelector('.resource-availability tbody') ||
                             document.querySelector('#leave-panel .table tbody');
        
        if (resourceTable) {
            const rows = resourceTable.querySelectorAll('tr');
            rows.forEach(row => {
                const cells = row.querySelectorAll('td');
                if (cells.length >= 10) { // Assuming table has resource name, team, and iteration columns
                    const resourceName = cells[0]?.textContent?.trim() || 'Unknown';
                    const team = cells[1]?.textContent?.trim() || 'Unknown';
                    
                    // Look for leave-related data in the row
                    const it1Leave = extractNumberFromCell(cells[8]) || 0; // Adjust indexes based on your table structure
                    const it2Leave = extractNumberFromCell(cells[9]) || 0;
                    const it3Leave = extractNumberFromCell(cells[10]) || 0;
                    const it4Leave = extractNumberFromCell(cells[11]) || 0;
                    const it5Leave = extractNumberFromCell(cells[12]) || 0;
                    const it6Leave = extractNumberFromCell(cells[13]) || 0;
                    
                    const totalLeaveDays = it1Leave + it2Leave + it3Leave + it4Leave + it5Leave + it6Leave;
                    
                    if (totalLeaveDays > 0) {
                        summary.push({
                            resourceName,
                            team,
                            it1Leave,
                            it2Leave,
                            it3Leave,
                            it4Leave,
                            it5Leave,
                            it6Leave,
                            totalLeaveDays
                        });
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error extracting leave summary from DOM:', error);
    }
    
    return summary;
}

function getFilteredLeaveDataForTeam(originalData, selectedTeam) {
    if (!originalData || !Array.isArray(originalData)) {
        return [];
    }
    
    if (selectedTeam === 'all') {
        return originalData;
    }
    
    // Filter the original data by team
    return originalData.filter(item => (item.team || 'Unknown') === selectedTeam);
}

function confirmTeamSelection() {
    const dropdown = document.getElementById('team-dropdown');
    if (!dropdown) return;
    
    const selectedTeam = dropdown.value;
    
    // Close team selection modal
    const teamModal = document.getElementById('team-selection-modal');
    if (teamModal) {
        teamModal.style.display = 'none';
    }
    
    // Close export modal
    const exportModal = document.getElementById('export-modal');
    if (exportModal) {
        exportModal.style.display = 'none';
    }
    
    // Get the full dataset first
    const fullData = getLeaveDataForExport();
    
    // Filter data by selected team
    const filteredData = getFilteredLeaveDataForTeam(fullData, selectedTeam);
    
    // Update filename to reflect team selection
    let filename;
    if (selectedTeam === 'all') {
        filename = `PI-${currentPI}_Resource_Availability_All_Teams`;
    } else {
        const teamNameForFile = selectedTeam.replace(/[^a-zA-Z0-9]/g, '_');
        filename = `PI-${currentPI}_Resource_Availability_${teamNameForFile}`;
    }
    
    if (!filteredData || filteredData.length === 0) {
        const teamText = selectedTeam === 'all' ? 'all teams' : `team "${selectedTeam}"`;
        alert(`No data available to export for ${teamText}`);
        return;
    }
    
    // Export data with team filter applied
    switch (currentExportFormat) {
        case 'csv':
            exportToCSV(filteredData, filename, 'leave-panel');
            break;
        case 'excel':
            exportToExcel(filteredData, filename, 'leave-panel');
            break;
        case 'pdf':
            loadJsPDFAndAutoTable(() => {
                exportToPDF(filteredData, filename, 'leave-panel'); 
            });
            break;
    }
}
// Enhanced exportToExcel function to handle new data structures
function exportToExcel(data, filename, panelType) {
    if (!data || (Array.isArray(data) && data.length === 0)) {
        alert('No data to export');
        return;
    }

    // Check if XLSX library is loaded
    if (!window.XLSX) {
        alert('Excel export library is still loading. Please try again in a moment.');
        return;
    }

    // Prepare workbook
    const wb = XLSX.utils.book_new();

    // Handle different data structures based on panel type
    if (panelType === 'holiday-panel') {
        // For holidays, create a worksheet without the ID column
        const cleanedData = data.map(item => {
            const { id, pi, ...rest } = item;
            return {
                Location: rest.location,
                'IT-1': rest.it1 || rest['it-1'] || 0,
                'IT-2': rest.it2 || rest['it-2'] || 0,
                'IT-3': rest.it3 || rest['it-3'] || 0,
                'IT-4': rest.it4 || rest['it-4'] || 0,
                'IT-5': rest.it5 || rest['it-5'] || 0,
                'IT-6': rest.it6 || rest['it-6'] || 0
            };
        });
        const ws = XLSX.utils.json_to_sheet(cleanedData);
        XLSX.utils.book_append_sheet(wb, ws, 'Holiday List');
    } else if (panelType === 'iteration-panel') {
        // For iterations, convert to array format
        const iterationData = [{
            'IT-1': data.it1 || 0,
            'IT-2': data.it2 || 0,
            'IT-3': data.it3 || 0,
            'IT-4': data.it4 || 0,
            'IT-5': data.it5 || 0,
            'IT-6': data.it6 || 0
        }];
        const ws = XLSX.utils.json_to_sheet(iterationData);
        XLSX.utils.book_append_sheet(wb, ws, 'Iteration Days');
    } else if (panelType === 'leave-panel') {
        // Enhanced leave panel export with multiple sheets
        const isCapacityData = data.length > 0 && data[0].hasOwnProperty('it1AvailableHours');
        
        // First sheet: Resource Availability/Capacity
        if (isCapacityData) {
            const capacityData = data.map(item => {
                const { id, pi, resourceId, calculatedAt, updatedAt, ...rest } = item;
                return {
                    'Resource Name': rest.resourceName || 'Unknown',
                    'Team': rest.team || 'Unknown',
                    'Location': rest.location || 'Unknown',
                    'Capacity (%)': rest.capacity || 100,
                    'IT-1 Hours': rest.it1AvailableHours || 0,
                    'IT-2 Hours': rest.it2AvailableHours || 0,
                    'IT-3 Hours': rest.it3AvailableHours || 0,
                    'IT-4 Hours': rest.it4AvailableHours || 0,
                    'IT-5 Hours': rest.it5AvailableHours || 0,
                    'IT-6 Hours': rest.it6AvailableHours || 0,
                    'Total Hours': rest.totalAvailableHours || 0
                };
            });
            
            // Calculate totals for capacity
            const capacityTotals = {
                'Resource Name': 'TOTAL',
                'Team': '',
                'Location': '',
                'Capacity (%)': '',
                'IT-1 Hours': 0,
                'IT-2 Hours': 0,
                'IT-3 Hours': 0,
                'IT-4 Hours': 0,
                'IT-5 Hours': 0,
                'IT-6 Hours': 0,
                'Total Hours': 0
            };
            
            capacityData.forEach(item => {
                capacityTotals['IT-1 Hours'] += Number(item['IT-1 Hours']);
                capacityTotals['IT-2 Hours'] += Number(item['IT-2 Hours']);
                capacityTotals['IT-3 Hours'] += Number(item['IT-3 Hours']);
                capacityTotals['IT-4 Hours'] += Number(item['IT-4 Hours']);
                capacityTotals['IT-5 Hours'] += Number(item['IT-5 Hours']);
                capacityTotals['IT-6 Hours'] += Number(item['IT-6 Hours']);
                capacityTotals['Total Hours'] += Number(item['Total Hours']);
            });
            
            capacityData.push(capacityTotals);
            const wsCapacity = XLSX.utils.json_to_sheet(capacityData);
            
            // Set column widths for capacity sheet
            const wscols = new Array(11).fill({wch: 12});
            wscols[0] = {wch: 20}; // Resource Name
            wsCapacity['!cols'] = wscols;
            
            XLSX.utils.book_append_sheet(wb, wsCapacity, 'Resource Availability');
        } else {
            // Original leave data format
            const leaveData = data.map(item => {
                const { id, pi, createdAt, updatedAt, ...rest } = item;
                return {
                    'Resource Name': rest.resourceName || 'Unknown',
                    'Team': rest.team || 'Unknown',
                    'Location': rest.location || 'Unknown',
                    'Capacity (%)': rest.capacity || 100,
                    'IT-1 Hours': rest.it1Hours || 0,
                    'IT-2 Hours': rest.it2Hours || 0,
                    'IT-3 Hours': rest.it3Hours || 0,
                    'IT-4 Hours': rest.it4Hours || 0,
                    'IT-5 Hours': rest.it5Hours || 0,
                    'IT-6 Hours': rest.it6Hours || 0,
                    'Total Hours': rest.totalHours || 0
                };
            });
            
            const wsLeave = XLSX.utils.json_to_sheet(leaveData);
            XLSX.utils.book_append_sheet(wb, wsLeave, 'Resource Hours');
        }
        
        // Second sheet: Leave Entries Details
        const leaveEntries = getLeaveEntriesForExport(data);
        if (leaveEntries && leaveEntries.length > 0) {
            const leaveEntriesData = leaveEntries.map(entry => {
                return {
                    'Resource Name': entry.resourceName || 'Unknown',
                    'Team': entry.team || 'Unknown',
                    'Leave Type': entry.leaveType || 'Unknown',
                    'Start Date': entry.startDate || '',
                    'End Date': entry.endDate || '',
                    'Duration (Days)': entry.duration || 0,
                    'Iteration': entry.iteration || '',
                    'Status': entry.status || 'Approved',
                    'Comments': entry.comments || ''
                };
            });
            
            const wsLeaveEntries = XLSX.utils.json_to_sheet(leaveEntriesData);
            
            // Set column widths for leave entries
            const leaveEntryCols = [
                {wch: 20}, // Resource Name
                {wch: 15}, // Team
                {wch: 12}, // Leave Type
                {wch: 12}, // Start Date
                {wch: 12}, // End Date
                {wch: 10}, // Duration
                {wch: 10}, // Iteration
                {wch: 10}, // Status
                {wch: 25}  // Comments
            ];
            wsLeaveEntries['!cols'] = leaveEntryCols;
            
            XLSX.utils.book_append_sheet(wb, wsLeaveEntries, 'Leave Entries');
        }
        
        // Third sheet: Leave Summary by Iteration
        const leaveSummary = generateLeaveSummaryForExport(data);
        if (leaveSummary && leaveSummary.length > 0) {
            const leaveSummaryData = leaveSummary.map(item => {
                return {
                    'Resource Name': item.resourceName || 'Unknown',
                    'Team': item.team || 'Unknown',
                    'IT-1 Leave Days': item.it1Leave || 0,
                    'IT-2 Leave Days': item.it2Leave || 0,
                    'IT-3 Leave Days': item.it3Leave || 0,
                    'IT-4 Leave Days': item.it4Leave || 0,
                    'IT-5 Leave Days': item.it5Leave || 0,
                    'IT-6 Leave Days': item.it6Leave || 0,
                    'Total Leave Days': item.totalLeaveDays || 0
                };
            });
            
            // Calculate leave summary totals
            const leaveSummaryTotals = {
                'Resource Name': 'TOTAL',
                'Team': '',
                'IT-1 Leave Days': 0,
                'IT-2 Leave Days': 0,
                'IT-3 Leave Days': 0,
                'IT-4 Leave Days': 0,
                'IT-5 Leave Days': 0,
                'IT-6 Leave Days': 0,
                'Total Leave Days': 0
            };
            
            leaveSummaryData.forEach(item => {
                leaveSummaryTotals['IT-1 Leave Days'] += Number(item['IT-1 Leave Days']);
                leaveSummaryTotals['IT-2 Leave Days'] += Number(item['IT-2 Leave Days']);
                leaveSummaryTotals['IT-3 Leave Days'] += Number(item['IT-3 Leave Days']);
                leaveSummaryTotals['IT-4 Leave Days'] += Number(item['IT-4 Leave Days']);
                leaveSummaryTotals['IT-5 Leave Days'] += Number(item['IT-5 Leave Days']);
                leaveSummaryTotals['IT-6 Leave Days'] += Number(item['IT-6 Leave Days']);
                leaveSummaryTotals['Total Leave Days'] += Number(item['Total Leave Days']);
            });
            
            leaveSummaryData.push(leaveSummaryTotals);
            const wsLeaveSummary = XLSX.utils.json_to_sheet(leaveSummaryData);
            
            // Set column widths for leave summary
            const leaveSummaryCols = new Array(9).fill({wch: 12});
            leaveSummaryCols[0] = {wch: 20}; // Resource Name
            wsLeaveSummary['!cols'] = leaveSummaryCols;
            
            XLSX.utils.book_append_sheet(wb, wsLeaveSummary, 'Leave Summary');
        }
    } else {
        // Fallback for unexpected panel type
        const ws = XLSX.utils.json_to_sheet(Array.isArray(data) ? data : [data]);
        XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    }

    // Generate Excel file
    XLSX.writeFile(wb, `${filename}.xlsx`);
}


// Enhanced exportToCSV function
function exportToCSV(data, filename, panelType) {
    if (!data || (Array.isArray(data) && data.length === 0)) {
        alert('No data to export');
        return;
    }
    
    let csvContent = '';
    
    // Handle different data structures based on panel type
    if (panelType === 'holiday-panel') {
        csvContent = 'Location,IT-1,IT-2,IT-3,IT-4,IT-5,IT-6\n';
        data.forEach(item => {
            csvContent += `${item.location},${item.it1 || item['it-1'] || 0},${item.it2 || item['it-2'] || 0},${item.it3 || item['it-3'] || 0},${item.it4 || item['it-4'] || 0},${item.it5 || item['it-5'] || 0},${item.it6 || item['it-6'] || 0}\n`;
        });
    } else if (panelType === 'iteration-panel') {
        csvContent = 'IT-1,IT-2,IT-3,IT-4,IT-5,IT-6\n';
        const it = data;
        csvContent += `${it.it1 || 0},${it.it2 || 0},${it.it3 || 0},${it.it4 || 0},${it.it5 || 0},${it.it6 || 0}\n`;
    } else if (panelType === 'leave-panel') {
        const isCapacityData = data.length > 0 && data[0].hasOwnProperty('it1AvailableHours');
        
        if (isCapacityData) {
            // Resource Availability CSV
            csvContent = 'Resource Name,Team,Location,Capacity (%),IT-1 Hours,IT-2 Hours,IT-3 Hours,IT-4 Hours,IT-5 Hours,IT-6 Hours,Total Hours\n';
            data.forEach(item => {
                csvContent += `"${item.resourceName}",${item.team || ''},${item.location},${item.capacity},${item.it1AvailableHours || 0},${item.it2AvailableHours || 0},${item.it3AvailableHours || 0},${item.it4AvailableHours || 0},${item.it5AvailableHours || 0},${item.it6AvailableHours || 0},${item.totalAvailableHours || 0}\n`;
            });
            
            // Add section for leave entries
            const leaveEntries = getLeaveEntriesForExport(data);
            if (leaveEntries && leaveEntries.length > 0) {
                csvContent += '\n\nLEAVE ENTRIES\n';
                csvContent += 'Resource Name,Team,Leave Type,Start Date,End Date,Duration (Days),Iteration,Status,Comments\n';
                leaveEntries.forEach(entry => {
                    csvContent += `"${entry.resourceName}",${entry.team || ''},"${entry.leaveType || 'Leave'}",${entry.startDate || ''},${entry.endDate || ''},${entry.duration || 0},${entry.iteration || ''},${entry.status || 'Approved'},"${entry.comments || ''}"\n`;
                });
            }
            
            // Add leave summary section
            const leaveSummary = generateLeaveSummaryForExport(data);
            if (leaveSummary && leaveSummary.length > 0) {
                csvContent += '\n\nLEAVE SUMMARY BY ITERATION\n';
                csvContent += 'Resource Name,Team,IT-1 Leave Days,IT-2 Leave Days,IT-3 Leave Days,IT-4 Leave Days,IT-5 Leave Days,IT-6 Leave Days,Total Leave Days\n';
                leaveSummary.forEach(item => {
                    csvContent += `"${item.resourceName}",${item.team || ''},${item.it1Leave || 0},${item.it2Leave || 0},${item.it3Leave || 0},${item.it4Leave || 0},${item.it5Leave || 0},${item.it6Leave || 0},${item.totalLeaveDays || 0}\n`;
                });
            }
        } else {
            // Original leave data format with hours and leave days
            csvContent = 'Resource Name,Team,Location,Capacity (%),IT-1 Hours,IT-2 Hours,IT-3 Hours,IT-4 Hours,IT-5 Hours,IT-6 Hours,Total Hours,IT-1 Leave,IT-2 Leave,IT-3 Leave,IT-4 Leave,IT-5 Leave,IT-6 Leave\n';
            data.forEach(item => {
                csvContent += `"${item.resourceName}",${item.team || ''},${item.location},${item.capacity},${item.it1Hours || 0},${item.it2Hours || 0},${item.it3Hours || 0},${item.it4Hours || 0},${item.it5Hours || 0},${item.it6Hours || 0},${item.totalHours || 0},${item.it1Leave || 0},${item.it2Leave || 0},${item.it3Leave || 0},${item.it4Leave || 0},${item.it5Leave || 0},${item.it6Leave || 0}\n`;
            });
        }
    } else {
        // Generic CSV export fallback
        if (Array.isArray(data) && data.length > 0) {
            const headers = Object.keys(data[0]);
            csvContent += headers.join(',') + '\n';
            data.forEach(item => {
                const row = headers.map(header => {
                    let cell = item[header] || '';
                    if (typeof cell === 'string' && (cell.includes(',') || cell.includes('"'))) {
                        cell = `"${cell.replace(/"/g, '""')}"`;
                    }
                    return cell;
                }).join(',');
                csvContent += row + '\n';
            });
        } else if (typeof data === 'object') {
            const headers = Object.keys(data);
            csvContent += headers.join(',') + '\n';
            csvContent += headers.map(h => data[h]).join(',') + '\n';
        }
    }
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Additional helper function to get filtered leave data for team export



// Enhanced exportToPDF function
function exportToPDF(data, filename, panelType) {
    if (!data || (Array.isArray(data) && data.length === 0)) {
        alert('No data to export');
        return;
    }

    // Check if jsPDF library is loaded
    if (!window.jspdf || !window.jspdf.jsPDF) {
        alert('PDF export library is still loading. Please try again in a moment.');
        return;
    }

    // Create a new PDF document
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Set document title and metadata
    doc.setProperties({
        title: filename,
        creator: 'Resource Planner Application',
        subject: `PI-${currentPI} data export`
    });

    // Add title to the PDF
    doc.setFontSize(16);
    doc.text(filename, 14, 15);
    doc.setFontSize(10);

    // Handle different data structures based on panel type
    if (panelType === 'holiday-panel') {
        // For holidays, create a table
        const headers = [['Location', 'IT-1', 'IT-2', 'IT-3', 'IT-4', 'IT-5', 'IT-6']];
        const body = data.map(item => [
            item.location,
            item.it1 || item['it-1'] || 0,
            item.it2 || item['it-2'] || 0,
            item.it3 || item['it-3'] || 0,
            item.it4 || item['it-4'] || 0,
            item.it5 || item['it-5'] || 0,
            item.it6 || item['it-6'] || 0
        ]);

        doc.autoTable({
            head: headers,
            body: body,
            startY: 25,
            theme: 'grid',
            styles: { fontSize: 9 },
            headStyles: { fillColor: [66, 139, 202], textColor: 255 }
        });
    } else if (panelType === 'iteration-panel') {
        // For iterations, create a simple table
        const headers = [['IT-1', 'IT-2', 'IT-3', 'IT-4', 'IT-5', 'IT-6']];
        const body = [[
            data.it1 || 0,
            data.it2 || 0,
            data.it3 || 0,
            data.it4 || 0,
            data.it5 || 0,
            data.it6 || 0
        ]];

        doc.autoTable({
            head: headers,
            body: body,
            startY: 25,
            theme: 'grid',
            styles: { fontSize: 9 },
            headStyles: { fillColor: [66, 139, 202], textColor: 255 }
        });
    } else if (panelType === 'leave-panel') {
        let currentY = 25;
        
        // Check if this is capacity data or leave data
        const isCapacityData = data.length > 0 && data[0].hasOwnProperty('it1AvailableHours');
        
        // Table 1: Resource Availability/Hours
        if (isCapacityData) {
            doc.setFontSize(12);
            doc.text('RESOURCE AVAILABILITY', 14, currentY);
            currentY += 10;
            
            const headers = [
                ['Resource Name', 'Team', 'Location', 'Capacity (%)', 'IT-1 Hours', 'IT-2 Hours', 'IT-3 Hours', 'IT-4 Hours', 'IT-5 Hours', 'IT-6 Hours', 'Total Hours']
            ];
            
            const body = data.map(item => [
                item.resourceName,
                item.team || '',
                item.location,
                item.capacity,
                item.it1AvailableHours || 0,
                item.it2AvailableHours || 0,
                item.it3AvailableHours || 0,
                item.it4AvailableHours || 0,
                item.it5AvailableHours || 0,
                item.it6AvailableHours || 0,
                item.totalAvailableHours || 0
            ]);
            
            // Calculate and add totals
            const totals = ['TOTAL', '', '', ''];
            let totalIt1 = 0, totalIt2 = 0, totalIt3 = 0, totalIt4 = 0, totalIt5 = 0, totalIt6 = 0, grandTotal = 0;
            
            data.forEach(item => {
                totalIt1 += Number(item.it1AvailableHours || 0);
                totalIt2 += Number(item.it2AvailableHours || 0);
                totalIt3 += Number(item.it3AvailableHours || 0);
                totalIt4 += Number(item.it4AvailableHours || 0);
                totalIt5 += Number(item.it5AvailableHours || 0);
                totalIt6 += Number(item.it6AvailableHours || 0);
                grandTotal += Number(item.totalAvailableHours || 0);
            });
            
            totals.push(totalIt1, totalIt2, totalIt3, totalIt4, totalIt5, totalIt6, grandTotal);
            body.push(totals);
            
            doc.autoTable({
                head: headers,
                body: body,
                startY: currentY,
                theme: 'grid',
                styles: { fontSize: 7 },
                headStyles: { fillColor: [66, 139, 202], textColor: 255 },
                footStyles: { fillColor: [211, 211, 211], fontStyle: 'bold' }
            });
            
            currentY = doc.lastAutoTable.finalY + 15;
        } else {
            // Original format with hours
            doc.setFontSize(12);
            doc.text('RESOURCE HOURS', 14, currentY);
            currentY += 10;
            
            const headers = [
                ['Resource Name', 'Team', 'Location', 'Capacity (%)', 'IT-1 Hours', 'IT-2 Hours', 'IT-3 Hours', 'IT-4 Hours', 'IT-5 Hours', 'IT-6 Hours', 'Total Hours']
            ];
            
            const body = data.map(item => [
                item.resourceName,
                item.team || '',
                item.location,
                item.capacity,
                item.it1Hours || 0,
                item.it2Hours || 0,
                item.it3Hours || 0,
                item.it4Hours || 0,
                item.it5Hours || 0,
                item.it6Hours || 0,
                item.totalHours || 0
            ]);
            
            doc.autoTable({
                head: headers,
                body: body,
                startY: currentY,
                theme: 'grid',
                styles: { fontSize: 7 },
                headStyles: { fillColor: [66, 139, 202], textColor: 255 }
            });
            
            currentY = doc.lastAutoTable.finalY + 15;
        }
        
        // Table 2: Leave Entries Details
        // const leaveEntries = getLeaveEntriesForExport(data);
        // if (leaveEntries && leaveEntries.length > 0) {
        //     // Check if we need a new page
        //     if (currentY > 200) {
        //         doc.addPage();
        //         currentY = 25;
        //     }
            
        //     doc.setFontSize(12);
        //     doc.text('LEAVE ENTRIES', 14, currentY);
        //     currentY += 10;
            
        //     const leaveHeaders = [
        //         ['Resource Name', 'Team', 'Leave Type', 'Start Date', 'End Date', 'Duration', 'Iteration']
        //     ];
            
        //     const leaveBody = leaveEntries.map(entry => [
        //         entry.resourceName,
        //         entry.team || '',
        //         entry.leaveType || 'Leave',
        //         entry.startDate || '',
        //         entry.endDate || '',
        //         entry.duration || 0,
        //         entry.iteration || ''
        //     ]);
            
        //     doc.autoTable({
        //         head: leaveHeaders,
        //         body: leaveBody,
        //         startY: currentY,
        //         theme: 'grid',
        //         styles: { fontSize: 8 },
        //         headStyles: { fillColor: [40, 167, 69], textColor: 255 }
        //     });
            
        //     currentY = doc.lastAutoTable.finalY + 15;
        // }
        
        // Table 3: Leave Summary by Iteration
        const leaveSummary = generateLeaveSummaryForExport(data);
        if (leaveSummary && leaveSummary.length > 0) {
            // Check if we need a new page
            if (currentY > 200) {
                doc.addPage();
                currentY = 25;
            }
            
            doc.setFontSize(12);
            doc.text('LEAVE SUMMARY BY ITERATION', 14, currentY);
            currentY += 10;
            
            const summaryHeaders = [
                ['Resource Name', 'Team', 'IT-1 Days', 'IT-2 Days', 'IT-3 Days', 'IT-4 Days', 'IT-5 Days', 'IT-6 Days', 'Total Days']
            ];
            
            const summaryBody = leaveSummary.map(item => [
                item.resourceName,
                item.team || '',
                item.it1Leave || 0,
                item.it2Leave || 0,
                item.it3Leave || 0,
                item.it4Leave || 0,
                item.it5Leave || 0,
                item.it6Leave || 0,
                item.totalLeaveDays || 0
            ]);
            
            // Add totals row
            const summaryTotals = ['TOTAL', ''];
            let totalIt1 = 0, totalIt2 = 0, totalIt3 = 0, totalIt4 = 0, totalIt5 = 0, totalIt6 = 0, grandTotalLeave = 0;
            
            leaveSummary.forEach(item => {
                totalIt1 += Number(item.it1Leave || 0);
                totalIt2 += Number(item.it2Leave || 0);
                totalIt3 += Number(item.it3Leave || 0);
                totalIt4 += Number(item.it4Leave || 0);
                totalIt5 += Number(item.it5Leave || 0);
                totalIt6 += Number(item.it6Leave || 0);
                grandTotalLeave += Number(item.totalLeaveDays || 0);
            });
            
            summaryTotals.push(totalIt1, totalIt2, totalIt3, totalIt4, totalIt5, totalIt6, grandTotalLeave);
            summaryBody.push(summaryTotals);
            
            doc.autoTable({
                head: summaryHeaders,
                body: summaryBody,
                startY: currentY,
                theme: 'grid',
                styles: { fontSize: 8 },
                headStyles: { fillColor: [220, 53, 69], textColor: 255 },
                footStyles: { fillColor: [211, 211, 211], fontStyle: 'bold' }
            });
        }
    } else {
        // Generic table export fallback
        if (Array.isArray(data) && data.length > 0) {
            const headers = [Object.keys(data[0])];
            const body = data.map(item => Object.values(item));
            
            doc.autoTable({
                head: headers,
                body: body,
                startY: 25,
                theme: 'grid',
                styles: { fontSize: 8 },
                headStyles: { fillColor: [66, 139, 202], textColor: 255 }
            });
        }
    }
    
    // Add page number at the bottom
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
    }
    
    // Save the PDF
    doc.save(`${filename}.pdf`);
}

// Update the UI with current data - Enhanced to work with leave module
function updateUI() {
    // Update PI displays
    updatePIDisplays();
    
    // Update all tables
    refreshAllTables();
}

// Refresh all data tables
function refreshAllTables() {
    updateHolidayTable();
    updateIterationTable();
    updateLeaveTable();
}

// Update holiday table - Enhanced to work with leave module data
function updateHolidayTable() {
    // This function should be implemented based on your holiday table structure
    // It will work with data from getHolidayDataForExport()
    console.log('Updating holiday table for PI:', currentPI);
    
    const holidayData = getHolidayDataForExport();
    if (holidayData && holidayData.length > 0) {
        console.log('Holiday data available:', holidayData.length, 'records');
    } else {
        console.log('No holiday data available for PI:', currentPI);
    }
}

// Update iteration table - Enhanced to work with leave module data
function updateIterationTable() {
    // This function should be implemented based on your iteration table structure
    // It will work with data from getIterationDataForExport()
    console.log('Updating iteration table for PI:', currentPI);
    
    const iterationData = getIterationDataForExport();
    if (iterationData && Object.keys(iterationData).length > 0) {
        console.log('Iteration data available:', iterationData);
    } else {
        console.log('No iteration data available for PI:', currentPI);
    }
}

// Update leave table - Enhanced to work with new leave module
function updateLeaveTable() {
    console.log('Updating leave table for PI:', currentPI);
    
    // The leave module handles its own table updates
    // We just need to ensure it's using the correct PI
    if (window.LeaveManagement) {
        const currentPIString = `PI${currentPI}`;
        console.log('Setting leave module PI to:', currentPIString);
        window.LeaveManagement.setCurrentPI(currentPIString);
    } else {
        console.warn('Leave management module not available');
    }
}

// Save data to localStorage - Enhanced to include capacity data
function saveDataToStorage() {
    // Get current data from leave module if available
    if (window.LeaveManagement) {
        const leaveAppData = window.LeaveManagement.getAppData();
        if (leaveAppData) {
            // Merge leave module data with local data
            Object.assign(appData, leaveAppData);
        }
    }
    
    localStorage.setItem('appData', JSON.stringify(appData));
    console.log('Data saved to localStorage:', appData);
}

// Load data from localStorage - Enhanced to sync with leave module
function loadDataFromStorage() {
    const savedData = localStorage.getItem('appData');
    if (savedData) {
        Object.assign(appData, JSON.parse(savedData));
        console.log('Data loaded from localStorage:', appData);
        
        // Sync with leave module if available
        if (window.LeaveManagement) {
            // The leave module will load its own data from Power Automate
            // We don't need to sync localStorage data to it
            console.log('Leave management module will load data from Power Automate');
        }
    }
}

// Generate a unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Enhanced loadJsPDFAndAutoTable function
function loadJsPDFAndAutoTable(callback) {
    const loadScript = (src, onLoad) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = onLoad;
        script.onerror = () => {
            console.error('Failed to load script:', src);
            alert('Failed to load PDF library. Please check your internet connection.');
        };
        document.head.appendChild(script);
    };

    if (!window.jspdf) {
        loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js', () => {
            window.jspdf = window.jspdf || window.jspdf.jsPDF ? window.jspdf : window.jspdf;
            loadAutoTable(callback);
        });
    } else if (!window.jspdf.autoTable) {
        loadAutoTable(callback);
    } else {
        callback(); // Already loaded
    }

    function loadAutoTable(cb) {
        loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.5.28/jspdf.plugin.autotable.min.js', cb);
    }
}

// Utility function to sync data periodically (optional)
function syncDataPeriodically() {
    // Save data every 30 seconds if there are changes
    setInterval(() => {
        saveDataToStorage();
    }, 30000);
}

// Initialize periodic data sync on page load
window.addEventListener('load', () => {
    syncDataPeriodically();
});

// Enhanced error handling for leave module integration
window.addEventListener('error', (e) => {
    console.error('Global error caught:', e.error);
    
    if (e.error && e.error.message && e.error.message.includes('LeaveManagement')) {
        console.error('Leave management module error detected');
        alert('There was an issue with the leave management system. Please refresh the page and try again.');
    }
});

// Debug functions for troubleshooting
function debugAppData() {
    console.log('=== MAIN.JS DEBUG INFO ===');
    console.log('Current PI:', currentPI);
    console.log('Local appData:', appData);
    
    if (window.LeaveManagement) {
        console.log('Leave Management module available');
        console.log('Leave module appData:', window.LeaveManagement.getAppData());
        console.log('Leave module current PI:', window.LeaveManagement.getCurrentPI());
    } else {
        console.log('Leave Management module NOT available');
    }
    
    console.log('Export data availability:');
    console.log('- Holiday data:', getHolidayDataForExport());
    console.log('- Iteration data:', getIterationDataForExport());
    console.log('- Leave data:', getLeaveDataForExport());
}
function debugLeaveEntries() {
    console.log('=== LEAVE ENTRIES DEBUG ===');
    console.log('Current PI:', currentPI);
    
    if (window.LeaveManagement) {
        const leaveAppData = window.LeaveManagement.getAppData();
        console.log('Leave app data:', leaveAppData);
        
        if (leaveAppData && leaveAppData.leaveEntries) {
            console.log('All leave entries:', leaveAppData.leaveEntries);
            console.log(`Leave entries for PI${currentPI}:`, leaveAppData.leaveEntries[`PI${currentPI}`]);
        } else {
            console.log('No leave entries found in app data');
        }
    } else {
        console.log('LeaveManagement module not available');
    }
    
    const leaveEntries = getLeaveEntriesForExport([]);
    console.log('Exported leave entries:', leaveEntries);
}
// Make debug function available globally
window.debugAppData = debugAppData;

// Make debug function available globally
window.debugLeaveEntries = debugLeaveEntries;

// Export useful functions for external access
window.MainApp = {
    getCurrentPI: () => currentPI,
    setCurrentPI: (pi) => {
        currentPI = pi;
        updateUI();
    },
    getAppData: () => appData,
    refreshAllTables: refreshAllTables,
    saveDataToStorage: saveDataToStorage,
    loadDataFromStorage: loadDataFromStorage,
    debugAppData: debugAppData,
    debugLeaveEntries: debugLeaveEntries
};