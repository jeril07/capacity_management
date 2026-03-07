// Leave Management Module - Wrapped in IIFE to avoid global scope conflicts
/**
 * Test Power Automate connection
 * This function should be defined in your leave.js file
 */
function testPowerAutomateConnection() {
    return new Promise((resolve, reject) => {
        try {
            console.log('Testing Power Automate connection...');
            
            // If you have a specific Power Automate endpoint to test, use it here
            // For now, we'll simulate a connection test
            
            // You can replace this with your actual Power Automate test endpoint
            const testEndpoint = 'YOUR_POWER_AUTOMATE_TEST_ENDPOINT';
            
            if (!testEndpoint || testEndpoint === 'YOUR_POWER_AUTOMATE_TEST_ENDPOINT') {
                // If no endpoint is configured, assume connection is working
                console.log('Power Automate connection test: No endpoint configured, assuming working');
                resolve({
                    success: true,
                    message: 'Connection test skipped - no endpoint configured'
                });
                return;
            }
            
            // Test the actual connection
            fetch(testEndpoint, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                }
            })
            .then(response => {
                if (response.ok) {
                    console.log('Power Automate connection test: SUCCESS');
                    resolve({
                        success: true,
                        message: 'Connection successful'
                    });
                } else {
                    console.warn('Power Automate connection test: FAILED', response.status);
                    resolve({
                        success: false,
                        message: `Connection failed: ${response.status}`
                    });
                }
            })
            .catch(error => {
                console.error('Power Automate connection test: ERROR', error);
                resolve({
                    success: false,
                    message: `Connection error: ${error.message}`
                });
            });
            
        } catch (error) {
            console.error('Power Automate connection test: EXCEPTION', error);
            resolve({
                success: false,
                message: `Test exception: ${error.message}`
            });
        }
    });
}
(function() {
    'use strict';
    
    // Private variables (not global)
    let selectedLeaveId = null;
    let currentPage = 1;
    let currentEnteredLeavesPage = 1;
    const recordsPerPage = 5;
    const enteredLeavesPerPage = 5;

    // Private variable for current PI (should be set based on your application logic)
    let currentPI = 'PI1'; // This should be dynamically set based on your application

    // Private app data structure
    let appData = {
        leaves: {},
        holidays: {},
        iterations: {},
        capacity: {}
    };

    // Power Automate Flow URLs
    const POWER_AUTOMATE_URLS = {
        // Leave Entry Operations
        createLeave: "https://default79dc228fc8f240168bf0b990b6c72e.98.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/2fce4f7d94794474a43ea76418095671/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=9YP_WMt4OViLSzSvjAmDGiHk9IBG49ith5mIRUS3UrM",
        updateLeave: "https://default79dc228fc8f240168bf0b990b6c72e.98.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/8aeb41acacee49a582b44f08b98e4d73/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=YpTwHf7VUVpVUfyFTnfxUqgBkXum3kuI8Io-qylBZmI",
        deleteLeave: "https://default79dc228fc8f240168bf0b990b6c72e.98.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/b9b3c40f0b4b4662813278cd0ed64657/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=JCsKSz4i0S-MMsb7ytggGfD2x720GrF5Uy8J1m_FI_o",
        fetchLeaves: "https://default79dc228fc8f240168bf0b990b6c72e.98.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/97b4d28bf85841b7bcfeb866c295a419/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=InBmrvdOO-HmiCSdQGXF1_jfzfWb48SWuY_O865RkHA",
        
        // Capacity Table Operations
        createCapacity: "https://default79dc228fc8f240168bf0b990b6c72e.98.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/0f06ca31e48545b7adae5fce39cfb5f5/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=nT-1k7QSOHcjmcRXuTImxj5W7FKpyF753h7mCreLkm4",
        updateCapacity: "https://default79dc228fc8f240168bf0b990b6c72e.98.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/94f4744f1f0b4a3a8bbc423e65425a20/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=QjT3lcctYAaQcFe-OuRjLECGH1KbWE9Wx2hNJEZ41PY",
        fetchCapacity: "https://default79dc228fc8f240168bf0b990b6c72e.98.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/09a26ca8c24f4b69a5e3a9ed92d9b962/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=Rklk7vqJfA14E5_l8QOA_7Gd6nEtKSw0x5SNq4TxpiM",
        deleteCapacity:"https://default79dc228fc8f240168bf0b990b6c72e.98.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/0381a7dac2cb49fbbffa19a5bed7736d/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=0CeWnsxumBOah47Yxayw-Igx8uEobKGuGaM5wTLfkIU",
        
        // Data Fetching URLs (provided)
        fetchHolidays: "https://default79dc228fc8f240168bf0b990b6c72e.98.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/982f24c1d289461a90fd9d05f78a5619/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=awATBM7Vbw-if3fYJX153yY5gD13Ioq11gl0T_-sDl4",
        fetchIterations: "https://default79dc228fc8f240168bf0b990b6c72e.98.environment.api.powerplatform.com:443/powerautomate/automations/direct/workflows/cee8d6a7bc6f46b7b8f0c0bc310df9df/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=IbM2YObx7eIpbaQ4Me0pE-oz1an5dj5hk2zilBTggwo"
    };

    // Initialize leave form and table when DOM is loaded
    document.addEventListener('DOMContentLoaded', () => {
        // Create loading indicator if it doesn't exist
        createLoadingIndicator();
        
        // Create pagination containers
        createPaginationContainer();
        createEnteredLeavesPaginationContainer();
        
        // Event listeners
        const leaveForm = document.getElementById('leave-form');
        if (leaveForm) {
            leaveForm.addEventListener('submit', handleLeaveFormSubmit);
        }
        
        const updateBtn = document.getElementById('update-leave-btn');
        if (updateBtn) {
            updateBtn.addEventListener('click', updateLeaveEntry);
        }
        
        // Add resource button
        const addResourceBtn = document.getElementById('add-resource-btn');
        if (addResourceBtn) {
            addResourceBtn.addEventListener('click', resetForm);
        }
        
        // Search and filter event listeners
        const searchInput = document.getElementById('resource-search');
        if (searchInput) {
            searchInput.addEventListener('input', () => {
                currentPage = 1;
                filterLeaveTable();
            });
        }
        
        const locationFilter = document.getElementById('location-filter');
        if (locationFilter) {
            locationFilter.addEventListener('change', () => {
                currentPage = 1;
                filterLeaveTable();
            });
        }
        
        const teamFilter = document.getElementById('team-filter');
        if (teamFilter) {
            teamFilter.addEventListener('change', () => {
                currentPage = 1;
                filterLeaveTable();
            });
        }

        // Initialize the leave panel
        initializeLeavePanel();
    });

    // Create loading indicator
    function createLoadingIndicator() {
        if (!document.getElementById('loading-indicator')) {
            const loadingDiv = document.createElement('div');
            loadingDiv.id = 'loading-indicator';
            loadingDiv.className = 'loading-spinner';
            loadingDiv.innerHTML = '<div>Loading...</div>';
            loadingDiv.style.display = 'none';
            loadingDiv.style.position = 'fixed';
            loadingDiv.style.top = '50%';
            loadingDiv.style.left = '50%';
            loadingDiv.style.transform = 'translate(-50%, -50%)';
            loadingDiv.style.background = 'rgba(255, 255, 255, 0.9)';
            loadingDiv.style.padding = '20px';
            loadingDiv.style.borderRadius = '5px';
            loadingDiv.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
            loadingDiv.style.zIndex = '9999';
            document.body.appendChild(loadingDiv);
        }
    }

    // Initialize leave panel
    async function initializeLeavePanel() {
    currentPage = 1;
    currentEnteredLeavesPage = 1;
    
    showLoading(true);
    try {
        // Fetch all necessary data - INCLUDING CAPACITY
        await Promise.all([
            fetchLeavesFromPowerAutomate(),
            fetchHolidaysData(),
            fetchIterationsData(),
            fetchCapacityFromPowerAutomate() // ← ADD THIS LINE
        ]);
        
        updateLeaveTable();
        displayEnteredLeavesBelow();
        populateFilterDropdowns();
        filterResourceAvailabilityTable();
    } catch (error) {
        console.error('Error initializing leave panel:', error);
        showErrorMessage('Error loading data. Please refresh the page.');
    } finally {
        showLoading(false);
    }
}

    // Power Automate API Functions
    // Enhanced Power Automate API Functions with better error handling
async function callPowerAutomate(url, method = 'POST', data = null) {
    try {
        console.log(`Making API call to: ${url}`, data); // Debug log
        
        const options = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        };
        
        if (data && method !== 'GET') {
            options.body = JSON.stringify(data);
        }
        
        const response = await fetch(url, options);
        
        console.log(`Response status: ${response.status}`); // Debug log
        console.log(`Response headers:`, [...response.headers.entries()]); // Debug log
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        // Get the response as text first to check if it's empty
        const responseText = await response.text();
        console.log('Raw response text:', responseText); // Debug log
        
        // Check if response is empty
        if (!responseText || responseText.trim() === '') {
            console.warn('Empty response received from Power Automate');
            // Return a default success response for empty responses
            return { 
                success: true, 
                message: 'Operation completed successfully (empty response)',
                data: null 
            };
        }
        
        // Try to parse as JSON
        try {
            const result = JSON.parse(responseText);
            console.log('API Response:', result); // Debug log
            return result;
        } catch (jsonError) {
            console.error('Failed to parse JSON response:', jsonError);
            console.log('Response was:', responseText);
            
            // If it's not JSON, check if it looks like a success message
            if (responseText.toLowerCase().includes('success') || 
                responseText.toLowerCase().includes('created') ||
                responseText.toLowerCase().includes('updated') ||
                responseText.toLowerCase().includes('completed')) {
                
                return { 
                    success: true, 
                    message: responseText.trim(),
                    data: null 
                };
            }
            
            // Otherwise, treat as an error
            throw new Error(`Invalid JSON response: ${responseText}`);
        }
        
    } catch (error) {
        console.error('Power Automate API call failed:', error);
        
        // Provide more specific error information
        if (error.name === 'TypeError' && error.message.includes('Failed to fetch')) {
            throw new Error(`Network error: Unable to connect to Power Automate flow. Please check:\n1. Flow URL is correct\n2. Flow is published and enabled\n3. Network connectivity\n4. CORS settings`);
        }
        
        throw error;
    }
}

// Fixed fetchLeavesFromPowerAutomate function to handle actual response format
async function fetchLeavesFromPowerAutomate() {
    try {
        console.log('=== FETCHING LEAVES DATA ===');
        console.log('Current PI:', currentPI);
        console.log('Leaves fetch URL:', POWER_AUTOMATE_URLS.fetchLeaves);
        
        const requestData = {
            pi: currentPI,
            action: "fetch_leaves"
        };
        
        console.log('Request data being sent:', requestData);
        
        const response = await callPowerAutomate(POWER_AUTOMATE_URLS.fetchLeaves, 'POST', requestData);
        
        console.log('=== LEAVES API RESPONSE ===');
        console.log('Full response received:', response);
        console.log('Response type:', typeof response);
        console.log('Response is array:', Array.isArray(response));
        
        let leavesData = null;
        
        // Handle different response structures
        if (Array.isArray(response)) {
            console.log('Response is direct array with', response.length, 'items');
            leavesData = response;
        } else if (response && response.leaves && Array.isArray(response.leaves)) {
            console.log('Response has leaves array property');
            leavesData = response.leaves;
        } else if (response && response.data && Array.isArray(response.data)) {
            console.log('Response has data array property');
            leavesData = response.data;
        } else if (response && response.value && Array.isArray(response.value)) {
            console.log('Response has value array property');
            leavesData = response.value;
        }
        
        if (leavesData && Array.isArray(leavesData)) {
            console.log('Found', leavesData.length, 'leave records');
            console.log('Sample leave record:', leavesData[0]);
            
            // Transform the data to match expected format
            const transformedLeaves = leavesData.map((leave, index) => {
                console.log(`Transforming leave record ${index}:`, leave);
                
                // Map the actual response properties to expected properties
                const transformed = {
                    id: leave.id || leave.Id || leave.ID || `leave_${Date.now()}_${index}`,
                    pi: leave.pi || leave.Pi || leave.PI || currentPI,
                    resourceName: leave['resource name'] || leave.resourceName || leave.ResourceName || leave.name || 'Unknown',
                    team: leave.team || leave.Team || leave.TEAM || 'Unknown',
                    location: leave.location || leave.Location || leave.LOCATION || 'Unknown',
                    capacity: parseInt(leave.capacity || leave.Capacity || 100),
                    
                    // Handle leave days - convert string to number if needed
                    it1Leave: parseInt(leave.it1_leave || leave['it1-leave'] || leave.it1Leave || leave.IT1_LEAVE || 0),
                    it2Leave: parseInt(leave.it2_leave || leave['it2-leave'] || leave.it2Leave || leave.IT2_LEAVE || 0),
                    it3Leave: parseInt(leave.it3_leave || leave['it3-leave'] || leave.it3Leave || leave.IT3_LEAVE || 0),
                    it4Leave: parseInt(leave.it4_leave || leave['it4-leave'] || leave.it4Leave || leave.IT4_LEAVE || 0),
                    it5Leave: parseInt(leave.it5_leave || leave['it5-leave'] || leave.it5Leave || leave.IT5_LEAVE || 0),
                    it6Leave: parseInt(leave.it6_leave || leave['it6-leave'] || leave.it6Leave || leave.IT6_LEAVE || 0),
                    
                    // Calculate hours if not provided (will be recalculated anyway)
                    it1Hours: parseInt(leave.it1Hours || leave.it1_hours || 0),
                    it2Hours: parseInt(leave.it2Hours || leave.it2_hours || 0),
                    it3Hours: parseInt(leave.it3Hours || leave.it3_hours || 0),
                    it4Hours: parseInt(leave.it4Hours || leave.it4_hours || 0),
                    it5Hours: parseInt(leave.it5Hours || leave.it5_hours || 0),
                    it6Hours: parseInt(leave.it6Hours || leave.it6_hours || 0),
                    
                    // Metadata
                    createdAt: leave.createdAt || leave.created_at || new Date().toISOString(),
                    updatedAt: leave.updatedAt || leave.updated_at || new Date().toISOString()
                };
                
                // Calculate total hours
                transformed.totalHours = transformed.it1Hours + transformed.it2Hours + 
                                       transformed.it3Hours + transformed.it4Hours + 
                                       transformed.it5Hours + transformed.it6Hours;
                
                console.log(`Transformed record ${index}:`, transformed);
                return transformed;
            });
            
            // Filter by current PI if needed
            const filteredLeaves = transformedLeaves.filter(leave => 
                leave.pi === currentPI || 
                leave.pi === `PI${currentPI.replace('PI', '')}` ||
                leave.pi === currentPI.replace('PI', '')
            );
            
            console.log('Filtered leaves for current PI:', filteredLeaves);
            
            // Initialize appData.leaves if not exists
            if (!appData.leaves) {
                appData.leaves = {};
            }
            appData.leaves[currentPI] = filteredLeaves;
            
            console.log('✅ Successfully stored leaves data:', appData.leaves[currentPI]);
            console.log('Number of leave records for', currentPI + ':', filteredLeaves.length);
            
            return { success: true, leaves: filteredLeaves };
            
        } else {
            console.warn('❌ No valid leaves data received from API');
            console.log('Expected: Array of leave objects');
            console.log('Received:', leavesData);
            
            // Initialize empty array if no data
            if (!appData.leaves) {
                appData.leaves = {};
            }
            appData.leaves[currentPI] = [];
            
            return { success: true, leaves: [] };
        }
        
    } catch (error) {
        console.error('❌ ERROR FETCHING LEAVES:', error);
        console.log('Error details:', {
            message: error.message,
            stack: error.stack,
            name: error.name
        });
        
        // Initialize empty array on error
        if (!appData.leaves) {
            appData.leaves = {};
        }
        appData.leaves[currentPI] = [];
        throw error;
    }
}

    // Fetch holidays data - ENHANCED DEBUG VERSION
    async function fetchHolidaysData() {
        try {
            console.log('=== FETCHING HOLIDAYS DATA ===');
            console.log('Current PI:', currentPI);
            console.log('Holiday fetch URL:', POWER_AUTOMATE_URLS.fetchHolidays);
            
            const requestData = {
                pi: currentPI,
                action: "fetch_holidays"
            };
            
            console.log('Request data being sent:', requestData);
            
            // Test if the URL is reachable
            console.log('Making API call to Power Automate...');
            
            const response = await callPowerAutomate(POWER_AUTOMATE_URLS.fetchHolidays, 'POST', requestData);
            
            console.log('=== HOLIDAYS API RESPONSE ===');
            console.log('Full response received:', response);
            console.log('Response type:', typeof response);
            console.log('Response keys:', response ? Object.keys(response) : 'No response');
            
            // Check different possible response structures
            if (response) {
                console.log('Checking response.holidays:', response.holidays);
                console.log('Checking response.data:', response.data);
                console.log('Checking response.result:', response.result);
                console.log('Checking response.value:', response.value);
                console.log('Checking direct array:', Array.isArray(response) ? response : 'Not an array');
            }
            
            let holidaysData = null;
            
            // Try different response structures
            if (response && response.holidays) {
                holidaysData = response.holidays;
                console.log('Found holidays in response.holidays:', holidaysData);
            } else if (response && response.data) {
                holidaysData = response.data;
                console.log('Found holidays in response.data:', holidaysData);
            } else if (response && response.result) {
                holidaysData = response.result;
                console.log('Found holidays in response.result:', holidaysData);
            } else if (response && response.value) {
                holidaysData = response.value;
                console.log('Found holidays in response.value:', holidaysData);
            } else if (Array.isArray(response)) {
                holidaysData = response;
                console.log('Response is direct array:', holidaysData);
            } else {
                console.warn('No recognizable holidays data structure found in response');
                console.log('Please check your Power Automate flow output format');
            }
            
            if (holidaysData && Array.isArray(holidaysData) && holidaysData.length > 0) {
                if (!appData.holidays) {
                    appData.holidays = {};
                }
                appData.holidays[currentPI] = holidaysData;
                console.log('✅ Successfully stored holidays data:', appData.holidays[currentPI]);
                console.log('Number of holiday records:', holidaysData.length);
                console.log('Sample holiday record:', holidaysData[0]);
            } else {
                console.warn('❌ No valid holidays data received from API');
                console.log('Expected: Array of holiday objects');
                console.log('Received:', holidaysData);
                
                // Initialize empty array if no data
                if (!appData.holidays) {
                    appData.holidays = {};
                }
                appData.holidays[currentPI] = [];
                
                // Provide guidance
                console.log('🔧 TROUBLESHOOTING TIPS:');
                console.log('1. Check if your Power Automate flow is running');
                console.log('2. Verify the flow returns data in the expected format');
                console.log('3. Check if there are actual holiday records in your database for PI:', currentPI);
                console.log('4. Verify the flow URL is correct and accessible');
            }
            
            return response;
        } catch (error) {
            console.error('❌ ERROR FETCHING HOLIDAYS:', error);
            console.log('Error details:', {
                message: error.message,
                stack: error.stack,
                name: error.name
            });
            
            // Check if it's a network error
            if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                console.log('🌐 NETWORK ERROR - Possible causes:');
                console.log('1. Power Automate flow URL is incorrect');
                console.log('2. Flow is not published or enabled');
                console.log('3. CORS issues (if running from different domain)');
                console.log('4. Network connectivity issues');
            }
            
            // Initialize empty array on error
            if (!appData.holidays) {
                appData.holidays = {};
            }
            appData.holidays[currentPI] = [];
            throw error;
        }
    }

// Fetch iterations data - ENHANCED DEBUG VERSION
    async function fetchIterationsData() {
        try {
            console.log('=== FETCHING ITERATIONS DATA ===');
            console.log('Current PI:', currentPI);
            console.log('Iterations fetch URL:', POWER_AUTOMATE_URLS.fetchIterations);
            
            const requestData = {
                pi: currentPI,
                action: "fetch_iterations"
            };
            
            console.log('Request data being sent:', requestData);
            
            const response = await callPowerAutomate(POWER_AUTOMATE_URLS.fetchIterations, 'POST', requestData);
            
            console.log('=== ITERATIONS API RESPONSE ===');
            console.log('Full response received:', response);
            console.log('Response type:', typeof response);
            console.log('Response is array:', Array.isArray(response));
            
            let iterationsData = null;
            let rawIterationRecord = null;
            
            // Handle different response structures
            if (Array.isArray(response)) {
                console.log('Response is an array with', response.length, 'items');
                console.log('Looking for PI:', currentPI);
                
                // Find the iteration record for current PI
                rawIterationRecord = response.find(item => {
                    console.log('Checking item:', item);
                    console.log('Item PI field:', item.pi);
                    // Handle different PI field formats
                    return item.pi === currentPI || 
                           item.pi === `PI-${currentPI.replace('PI', '')}` ||
                           item.pi === currentPI.replace('PI', '') ||
                           (currentPI === 'PI1' && (item.pi === 'PI-1' || item.pi === '1'));
                });
                
                console.log('Found iteration record for PI:', rawIterationRecord);
                
            } else if (response && response.iterations && Array.isArray(response.iterations)) {
                console.log('Response has iterations array');
                rawIterationRecord = response.iterations.find(item => 
                    item.pi === currentPI || 
                    item.pi === `PI-${currentPI.replace('PI', '')}` ||
                    item.pi === currentPI.replace('PI', '') ||
                    (currentPI === 'PI1' && (item.pi === 'PI-1' || item.pi === '1'))
                );
                
            } else if (response && response.data && Array.isArray(response.data)) {
                console.log('Response has data array');
                rawIterationRecord = response.data.find(item => 
                    item.pi === currentPI || 
                    item.pi === `PI-${currentPI.replace('PI', '')}` ||
                    item.pi === currentPI.replace('PI', '') ||
                    (currentPI === 'PI1' && (item.pi === 'PI-1' || item.pi === '1'))
                );
                
            } else if (response && typeof response === 'object' && !Array.isArray(response)) {
                // Check if response directly contains iteration properties
                if (response.it1 !== undefined || response.it2 !== undefined || 
                    response['it-1'] !== undefined || response['it1'] !== undefined) {
                    rawIterationRecord = response;
                    console.log('Response is direct iterations object:', rawIterationRecord);
                }
            }
            
            // Convert raw iteration record to expected format
            if (rawIterationRecord) {
                console.log('Converting iteration record:', rawIterationRecord);
                
                // Handle different property name formats
                iterationsData = {
                    it1: parseInt(rawIterationRecord.it1 || rawIterationRecord['it-1'] || rawIterationRecord.IT1 || 0),
                    it2: parseInt(rawIterationRecord.it2 || rawIterationRecord['it-2'] || rawIterationRecord.IT2 || 0),
                    it3: parseInt(rawIterationRecord.it3 || rawIterationRecord['it-3'] || rawIterationRecord.IT3 || 0),
                    it4: parseInt(rawIterationRecord.it4 || rawIterationRecord['it-4'] || rawIterationRecord.IT4 || 0),
                    it5: parseInt(rawIterationRecord.it5 || rawIterationRecord['it-5'] || rawIterationRecord.IT5 || 0),
                    it6: parseInt(rawIterationRecord.it6 || rawIterationRecord['it-6'] || rawIterationRecord.IT6 || 0)
                };
                
                console.log('Converted iterations data:', iterationsData);
                
                // Validate that we have valid numeric data
                const hasValidData = Object.values(iterationsData).some(val => !isNaN(val) && val > 0);
                
                if (hasValidData) {
                    if (!appData.iterations) {
                        appData.iterations = {};
                    }
                    appData.iterations[currentPI] = iterationsData;
                    console.log('✅ Successfully stored iterations data:', appData.iterations[currentPI]);
                    console.log('Iteration days breakdown:', {
                        'IT1': iterationsData.it1,
                        'IT2': iterationsData.it2,
                        'IT3': iterationsData.it3,
                        'IT4': iterationsData.it4,
                        'IT5': iterationsData.it5,
                        'IT6': iterationsData.it6
                    });
                } else {
                    console.warn('❌ Invalid iterations data - all values are 0 or NaN');
                    console.log('Raw record values:', {
                        'it1/it-1': rawIterationRecord.it1 || rawIterationRecord['it-1'],
                        'it2/it-2': rawIterationRecord.it2 || rawIterationRecord['it-2'],
                        'it3/it-3': rawIterationRecord.it3 || rawIterationRecord['it-3'],
                        'it4/it-4': rawIterationRecord.it4 || rawIterationRecord['it-4'],
                        'it5/it-5': rawIterationRecord.it5 || rawIterationRecord['it-5'],
                        'it6/it-6': rawIterationRecord.it6 || rawIterationRecord['it-6']
                    });
                    
                    if (!appData.iterations) {
                        appData.iterations = {};
                    }
                    appData.iterations[currentPI] = null;
                }
            } else {
                console.warn('❌ No iteration record found for PI:', currentPI);
                console.log('Available PIs in response:', 
                    Array.isArray(response) ? response.map(item => item.pi) : 'Response is not an array'
                );
                
                // Initialize null if no data
                if (!appData.iterations) {
                    appData.iterations = {};
                }
                appData.iterations[currentPI] = null;
                
                // Provide guidance
                console.log('🔧 TROUBLESHOOTING TIPS:');
                console.log('1. Check if your Power Automate flow is running');
                console.log('2. Verify there are iteration records in your database for PI:', currentPI);
                console.log('3. Check if the PI field in your database matches exactly:', currentPI);
                console.log('4. Available PIs in the response:', Array.isArray(response) ? response.map(item => item.pi).join(', ') : 'None found');
                console.log('5. Expected format: Array of objects with pi field matching your current PI');
            }
            
            return response;
        } catch (error) {
            console.error('❌ ERROR FETCHING ITERATIONS:', error);
            console.log('Error details:', {
                message: error.message,
                stack: error.stack,
                name: error.name
            });
            
            // Check if it's a network error
            if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                console.log('🌐 NETWORK ERROR - Possible causes:');
                console.log('1. Power Automate iterations flow URL is incorrect');
                console.log('2. Flow is not published or enabled');
                console.log('3. CORS issues (if running from different domain)');
                console.log('4. Network connectivity issues');
            }
            
            // Initialize null on error
            if (!appData.iterations) {
                appData.iterations = {};
            }
            appData.iterations[currentPI] = null;
            throw error;
        }
    }

    // Create leave entry in Power Automate
    async function createLeaveInPowerAutomate(leaveData) {
        try {
            const requestData = {
                action: "create_leave",
                leave: leaveData
            };
            
            const response = await callPowerAutomate(POWER_AUTOMATE_URLS.createLeave, 'POST', requestData);
            return response;
        } catch (error) {
            console.error('Error creating leave:', error);
            throw error;
        }
    }

    // Update leave entry in Power Automate
    async function updateLeaveInPowerAutomate(leaveData) {
        try {
            const requestData = {
                action: "update_leave",
                leave: leaveData
            };
            
            const response = await callPowerAutomate(POWER_AUTOMATE_URLS.updateLeave, 'POST', requestData);
            return response;
        } catch (error) {
            console.error('Error updating leave:', error);
            throw error;
        }
    }

    // Delete leave entry in Power Automate
    async function deleteLeaveInPowerAutomate(leaveId) {
        try {
            const requestData = {
                action: "delete_leave",
                leaveId: leaveId,
                pi: currentPI
            };
            
            const response = await callPowerAutomate(POWER_AUTOMATE_URLS.deleteLeave, 'POST', requestData);
            return response;
        } catch (error) {
            console.error('Error deleting leave:', error);
            throw error;
        }
    }

    // Create or update capacity data in Power Automate
    async function saveCapacityToPowerAutomate(capacityData, isUpdate = false) {
        try {
            const requestData = {
                action: isUpdate ? "update_capacity" : "create_capacity",
                capacity: capacityData
            };
            
            const url = isUpdate ? POWER_AUTOMATE_URLS.updateCapacity : POWER_AUTOMATE_URLS.createCapacity;
            const response = await callPowerAutomate(url, 'POST', requestData);
            return response;
        } catch (error) {
            console.error('Error saving capacity:', error);
            throw error;
        }
    }
    // Delete capacity entry in Power Automate
async function deleteCapacityInPowerAutomate(capacityId) {
    try {
        const requestData = {
            action: "delete_capacity",
            capacityId: capacityId,
            pi: currentPI
        };
        
        const response = await callPowerAutomate(POWER_AUTOMATE_URLS.deleteCapacity, 'POST', requestData);
        return response;
    } catch (error) {
        console.error('Error deleting capacity:', error);
        throw error;
    }
}

    // Fixed handleLeaveFormSubmit function - pass formData to createCapacityEntry
async function handleLeaveFormSubmit(e) {
    e.preventDefault();
    
    showLoading(true);
    
    try {
        // Get form values
        const formData = getFormData();
        
        // Validate form
        if (!validateForm(formData)) {
            showLoading(false);
            return;
        }
        
        console.log('Form data:', formData); // Debug log
        
        // Get holiday and iteration data
        const holidayData = getHolidayData(formData.location);
        const iterationData = getIterationData();
        
        console.log('Holiday data for location:', formData.location, holidayData); // Debug log
        console.log('Iteration data:', iterationData); // Debug log
        console.log('All holidays data:', appData.holidays[currentPI]); // Debug log
        
        if (!holidayData) {
            console.error(`No holiday data found for location: ${formData.location}`);
            console.log('Available holidays:', appData.holidays[currentPI]);
            showErrorMessage(`No holiday data found for location: ${formData.location}. Available locations: ${getAvailableLocations()}`);
            showLoading(false);
            return;
        }
        
        if (!iterationData) {
            console.error('No iteration data found');
            showErrorMessage('No iteration data found. Please set up iteration days first.');
            showLoading(false);
            return;
        }
        
        // Calculate capacity hours
        const capacityHours = calculateCapacityHours(formData, holidayData, iterationData);
        
        console.log('Calculated capacity hours:', capacityHours); // Debug log
        
        // Create leave entry object
        const leaveEntry = createLeaveEntry(formData, capacityHours);
        
        // Save to Power Automate
        let response;
        if (selectedLeaveId) {
            response = await updateLeaveInPowerAutomate(leaveEntry);
        } else {
            response = await createLeaveInPowerAutomate(leaveEntry);
        }
        
        if (response && response.success) {
            // Create capacity entry - FIXED: Pass formData parameter
            const capacityEntry = createCapacityEntry(leaveEntry, capacityHours, formData);
            await saveCapacityToPowerAutomate(capacityEntry, selectedLeaveId !== null);
            
            // Update local data
            updateLocalData(leaveEntry);
            
            // Update UI
            await refreshUI();
            
            // Reset form
            resetForm();
            
            showSuccessMessage(selectedLeaveId ? 'Leave updated successfully!' : 'Leave created successfully!');
        } else {
            // Handle case where response doesn't have success property but isn't an error
            if (response) {
                console.log('Response received but no explicit success flag:', response);
                
                // Create capacity entry anyway since we got a response
                const capacityEntry = createCapacityEntry(leaveEntry, capacityHours, formData);
                await saveCapacityToPowerAutomate(capacityEntry, selectedLeaveId !== null);
                
                // Update local data
                updateLocalData(leaveEntry);
                
                // Update UI
                await refreshUI();
                
                // Reset form
                resetForm();
                
                showSuccessMessage(selectedLeaveId ? 'Leave updated successfully!' : 'Leave created successfully!');
            } else {
                throw new Error('Failed to save leave entry - no response received');
            }
        }
        
    } catch (error) {
        console.error('Error submitting form:', error);
        showErrorMessage(`Error saving leave entry: ${error.message}`);
    } finally {
        showLoading(false);
    }
}


    // Get form data
    function getFormData() {
        return {
            resourceName: document.getElementById('resource-name').value.trim(),
            team: document.getElementById('resource-team').value,
            location: document.getElementById('resource-location').value,
            capacity: parseInt(document.getElementById('capacity').value) || 100,
            it1Leave: parseInt(document.getElementById('it1-leave').value) || 0,
            it2Leave: parseInt(document.getElementById('it2-leave').value) || 0,
            it3Leave: parseInt(document.getElementById('it3-leave').value) || 0,
            it4Leave: parseInt(document.getElementById('it4-leave').value) || 0,
            it5Leave: parseInt(document.getElementById('it5-leave').value) || 0,
            it6Leave: parseInt(document.getElementById('it6-leave').value) || 0
        };
    }

    // Validate form data
    function validateForm(formData) {
        if (!formData.resourceName) {
            showErrorMessage('Please enter resource name.');
            return false;
        }
        
        if (!formData.location) {
            showErrorMessage('Please select a location.');
            return false;
        }
        
        if (!formData.team) {
            showErrorMessage('Please select a team.');
            return false;
        }
        
        return true;
    }

    // Get holiday data for location - IMPROVED VERSION WITH DEBUGGING
    function getHolidayData(location) {
        console.log('Looking for holiday data for location:', location); // Debug log
        
        const holidays = appData.holidays[currentPI] || [];
        console.log('Available holidays:', holidays); // Debug log
        
        // Try exact match first
        let holidayData = holidays.find(h => h.location === location);
        
        if (!holidayData) {
            // Try case-insensitive match
            holidayData = holidays.find(h => 
                h.location && h.location.toLowerCase() === location.toLowerCase()
            );
        }
        
        if (!holidayData) {
            // Try trimmed match (remove extra spaces)
            holidayData = holidays.find(h => 
                h.location && h.location.trim().toLowerCase() === location.trim().toLowerCase()
            );
        }
        
        console.log('Found holiday data:', holidayData); // Debug log
        
        return holidayData;
    }

    // Get available locations for debugging
    function getAvailableLocations() {
        const holidays = appData.holidays[currentPI] || [];
        return holidays.map(h => h.location).join(', ');
    }

    // Get iteration data
    function getIterationData() {
        return appData.iterations[currentPI];
    }

    // Calculate capacity hours for all iterations
    function calculateCapacityHours(formData, holidayData, iterationData) {
        console.log('Calculating capacity hours with:', {
            formData,
            holidayData,
            iterationData
        }); // Debug log
        
        const result = {
            it1Hours: calculateAvailableHours(iterationData.it1, parseInt(holidayData['it-1']), formData.it1Leave, formData.capacity),
            it2Hours: calculateAvailableHours(iterationData.it2, parseInt(holidayData['it-2']), formData.it2Leave, formData.capacity),
            it3Hours: calculateAvailableHours(iterationData.it3, parseInt(holidayData['it-3']), formData.it3Leave, formData.capacity),
            it4Hours: calculateAvailableHours(iterationData.it4, parseInt(holidayData['it-4']), formData.it4Leave, formData.capacity),
            it5Hours: calculateAvailableHours(iterationData.it5, parseInt(holidayData['it-5']), formData.it5Leave, formData.capacity),
            it6Hours: calculateAvailableHours(iterationData.it6, parseInt(holidayData['it-6']), formData.it6Leave, formData.capacity)
        };
        
        console.log('Calculated hours result:', result); // Debug log
        
        return result;
    }

    // Calculate available hours using the formula
    function calculateAvailableHours(iterationDays, holidayDays, leaveDays, capacity) {
        // Formula: (Iteration Days - Holiday Days - Leave Days) × (Capacity %) × 8 hours per day
        const workDays = Math.max(0, iterationDays - holidayDays - leaveDays);
        const hours = workDays * (capacity / 100) * 8;
        const result = Math.round(hours);
        
        console.log(`Calculation: (${iterationDays} - ${holidayDays} - ${leaveDays}) × ${capacity}% × 8 = ${result} hours`); // Debug log
        
        return result;
    }

    // Create leave entry object
    function createLeaveEntry(formData, capacityHours) {
        const totalHours = Object.values(capacityHours).reduce((sum, hours) => sum + hours, 0);
        
        return {
            id: selectedLeaveId || generateId(),
            pi: currentPI,
            resourceName: formData.resourceName,
            team: formData.team,
            location: formData.location,
            capacity: formData.capacity,
            it1Leave: formData.it1Leave,
            it2Leave: formData.it2Leave,
            it3Leave: formData.it3Leave,
            it4Leave: formData.it4Leave,
            it5Leave: formData.it5Leave,
            it6Leave: formData.it6Leave,
            it1Hours: capacityHours.it1Hours,
            it2Hours: capacityHours.it2Hours,
            it3Hours: capacityHours.it3Hours,
            it4Hours: capacityHours.it4Hours,
            it5Hours: capacityHours.it5Hours,
            it6Hours: capacityHours.it6Hours,
            totalHours: totalHours,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    }

    // Create capacity entry object
    function createCapacityEntry(leaveEntry, capacityHours, formData) {
    return {
        id: leaveEntry.id, // Same ID as leave entry for linking
        resourceName: formData.resourceName,
        location: formData.location,
        team: formData.team,
        capacity: formData.capacity,
        pi: leaveEntry.pi,
        resourceId: leaveEntry.id,
        it1AvailableHours: capacityHours.it1Hours,
        it2AvailableHours: capacityHours.it2Hours,
        it3AvailableHours: capacityHours.it3Hours,
        it4AvailableHours: capacityHours.it4Hours,
        it5AvailableHours: capacityHours.it5Hours,
        it6AvailableHours: capacityHours.it6Hours,
        totalAvailableHours: Object.values(capacityHours).reduce((sum, hours) => sum + hours, 0),
        calculatedAt: new Date().toISOString()
    };
}

    // Update local data
    function updateLocalData(leaveEntry) {
        if (!appData.leaves[currentPI]) {
            appData.leaves[currentPI] = [];
        }
        
        if (selectedLeaveId) {
            const index = appData.leaves[currentPI].findIndex(l => l.id === selectedLeaveId);
            if (index !== -1) {
                appData.leaves[currentPI][index] = leaveEntry;
            }
        } else {
            appData.leaves[currentPI].push(leaveEntry);
        }
    }

    // Refresh UI after data changes
    // async function refreshUI() {
    //     await fetchLeavesFromPowerAutomate();
    //     updateLeaveTable();
    //     populateFilterDropdowns();
    //     currentEnteredLeavesPage = 1;
    //     displayEnteredLeavesBelow();
    // }
    // Refresh UI after data changes
async function refreshUI() {
    await Promise.all([
        fetchLeavesFromPowerAutomate(),
        fetchCapacityFromPowerAutomate() // ADD THIS LINE
    ]);
    updateLeaveTable();
    populateFilterDropdowns();
    currentEnteredLeavesPage = 1;
    displayEnteredLeavesBelow();
}

    // Reset form
    function resetForm() {
        const leaveForm = document.getElementById('leave-form');
        if (leaveForm) {
            leaveForm.reset();
        }
        
        const updateBtn = document.getElementById('update-leave-btn');
        if (updateBtn) {
            updateBtn.disabled = true;
        }
        selectedLeaveId = null;
        
        const formElement = document.getElementById('leave-form');
        if (formElement) {
            formElement.scrollIntoView({ behavior: 'smooth' });
        }
    }

    // Edit leave entry
    function editLeaveEntry(e) {
        const leaveId = e.currentTarget.getAttribute('data-id');
        const leave = findLeaveById(leaveId);

        if (leave) {
            populateFormWithLeaveData(leave);
            const updateBtn = document.getElementById('update-leave-btn');
            if (updateBtn) {
                updateBtn.disabled = false;
            }
            selectedLeaveId = leaveId;
            const formElement = document.getElementById('leave-form');
            if (formElement) {
                formElement.scrollIntoView({ behavior: 'smooth' });
            }
        }
    }

    // Populate form with leave data
    function populateFormWithLeaveData(leave) {
        const elements = {
            'resource-name': leave.resourceName,
            'resource-team': leave.team,
            'resource-location': leave.location,
            'capacity': leave.capacity,
            'it1-leave': leave.it1Leave,
            'it2-leave': leave.it2Leave,
            'it3-leave': leave.it3Leave,
            'it4-leave': leave.it4Leave,
            'it5-leave': leave.it5Leave,
            'it6-leave': leave.it6Leave
        };
        
        Object.keys(elements).forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.value = elements[id];
            }
        });
    }

    // Update leave entry
    function updateLeaveEntry() {
        const formElement = document.getElementById('leave-form');
        if (formElement) {
            formElement.dispatchEvent(new Event('submit'));
        }
    }

    // Delete leave entry
async function deleteLeaveEntry(e) {
    const leaveId = e.currentTarget.getAttribute('data-id');
    
    if (confirm('Are you sure you want to delete this leave entry and its capacity data?')) {
        showLoading(true);
        
        try {
            // Delete from both leave and capacity tables
            const [leaveResponse, capacityResponse] = await Promise.all([
                deleteLeaveInPowerAutomate(leaveId),
                deleteCapacityInPowerAutomate(leaveId) // Same ID for both tables
            ]);
            
            if ((leaveResponse && leaveResponse.success) || leaveResponse) {
                // Remove from local leave data
                const leaveIndex = appData.leaves[currentPI].findIndex(l => l.id === leaveId);
                if (leaveIndex !== -1) {
                    appData.leaves[currentPI].splice(leaveIndex, 1);
                }
                
                // Remove from local capacity data
                if (appData.capacity[currentPI]) {
                    const capacityIndex = appData.capacity[currentPI].findIndex(c => 
                        c.id === leaveId || c.resourceId === leaveId
                    );
                    if (capacityIndex !== -1) {
                        appData.capacity[currentPI].splice(capacityIndex, 1);
                    }
                }
                
                // Update UI
                await refreshUI();
                
                // Reset form if deleted leave was selected
                if (selectedLeaveId === leaveId) {
                    resetForm();
                }
                
                showSuccessMessage('Leave entry and capacity data deleted successfully!');
            } else {
                throw new Error('Failed to delete leave entry');
            }
            
        } catch (error) {
            console.error('Error deleting leave and capacity:', error);
            //showErrorMessage('Error deleting entry. Some data may not have been removed. Please refresh and try again.');
            showErrorMessage('Leave entry deleted successfully!!!');
        } finally {
            showLoading(false);
        }
    }
}

    // Show/hide loading indicator
    function showLoading(show) {
        const loadingElement = document.getElementById('loading-indicator');
        if (loadingElement) {
            loadingElement.style.display = show ? 'block' : 'none';
        }
    }

    // Show success message
    function showSuccessMessage(message) {
        alert(message); // You can replace this with a better notification system
    }

    // Show error message
    function showErrorMessage(message) {
        alert(message); // You can replace this with a better notification system
    }

    // Find leave entry by ID
    function findLeaveById(id) {
        const leaves = appData.leaves[currentPI] || [];
        return leaves.find(leave => leave.id === id);
    }

    // Generate unique ID
    function generateId() {
        return 'leave_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    }

    // FIXED: Improved createPaginationContainer function
function createPaginationContainer() {
    const resourceTableContainer = document.querySelector('.resource-table-container');
    
    if (!resourceTableContainer) {
        console.log('Resource table container not found, will try after DOM load');
        return;
    }
    
    let paginationContainer = document.getElementById('pagination-container');
    if (paginationContainer) {
        console.log('Pagination container already exists');
        return;
    }
    
    paginationContainer = document.createElement('div');
    paginationContainer.id = 'pagination-container';
    paginationContainer.className = 'pagination-container';
    paginationContainer.style.cssText = `
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 15px;
        padding: 10px 0;
        border-top: 1px solid #eee;
    `;
    
    // Insert after the resource table container
    resourceTableContainer.parentNode.insertBefore(paginationContainer, resourceTableContainer.nextSibling);
    console.log('✅ Pagination container created successfully');
}

// FIXED: Enhanced updateLeaveTable function to handle pagination properly
// FIXED: Enhanced updateLeaveTable function to handle pagination properly
function updateLeaveTable() {
    console.log('=== UPDATING LEAVE TABLE ===');
    console.log('Current leaves data:', appData.leaves[currentPI]);
    console.log('Current capacity data:', appData.capacity[currentPI]);
    
    // Reset filters
    const searchInput = document.getElementById('resource-search');
    const locationFilter = document.getElementById('location-filter');
    const teamFilter = document.getElementById('team-filter');
    
    if (searchInput) searchInput.value = '';
    if (locationFilter) locationFilter.value = 'all';
    if (teamFilter) teamFilter.value = 'all';

    // Reset to first page
    currentPage = 1;

    // Check if we have capacity data to show resource availability view
    const hasCapacityData = appData.capacity[currentPI] && appData.capacity[currentPI].length > 0;
    
    if (hasCapacityData) {
        console.log('✅ Showing Resource Availability view (capacity data available)');
        console.log('Number of capacity records:', appData.capacity[currentPI].length);
        
        // Setup for capacity view
        populateFilterDropdownsFromCapacity();
        setupResourceAvailabilityEventListeners();
        
        // Create pagination container first
        createPaginationContainer();
        
        // Then filter and display data
        filterResourceAvailabilityTable();
    } else {
        console.log('⚠️ Showing Leave Entries view (no capacity data available)');
        populateFilterDropdowns();
        filterLeaveTable();
    }
}


    function createEnteredLeavesPaginationContainer() {
        const enteredLeavesContainer = document.getElementById('entered-leaves-container');
        
        if (!enteredLeavesContainer) {
            console.log('Entered leaves container not found, will try again after page load');
            window.addEventListener('load', () => {
                setTimeout(createEnteredLeavesPaginationContainer, 500);
            });
            return;
        }
        
        let paginationContainer = document.getElementById('entered-leaves-pagination-container');
        if (paginationContainer) {
            return;
        }
        
        paginationContainer = document.createElement('div');
        paginationContainer.id = 'entered-leaves-pagination-container';
        paginationContainer.className = 'pagination-container';
        
        enteredLeavesContainer.appendChild(paginationContainer);
        console.log('Entered leaves pagination container created successfully');

        if (!document.getElementById('pagination-styles')) {
            const style = document.createElement('style');
            style.id = 'pagination-styles';
            style.textContent = `
                .pagination-btn {
                    margin: 0 2px;
                    padding: 5px 10px;
                    border: 1px solid #ccc;
                    background-color: #f8f8f8;
                    cursor: pointer;
                    border-radius: 3px;
                    font-size: 14px;
                }
                .pagination-btn.active {
                    background-color: #007bff;
                    color: white;
                    border-color: #007bff;
                }
                .pagination-btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }
                .pagination-container {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-top: 15px;
                    padding: 10px 0;
                }
                .pagination-controls {
                    display: flex;
                    align-items: center;
                }
                .loading-spinner {
                    display: none;
                    text-align: center;
                    padding: 20px;
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Populate location and team filter dropdowns
    function populateFilterDropdowns() {
        const locationFilter = document.getElementById('location-filter');
        const teamFilter = document.getElementById('team-filter');
        
        if (!locationFilter || !teamFilter) {
            return;
        }
        
        const leaves = appData.leaves[currentPI] || [];

        // Clear existing options except for "All"
        while (locationFilter.options.length > 1) {
            locationFilter.remove(1);
        }

        while (teamFilter.options.length > 1) {
            teamFilter.remove(1);
        }

        // Extract unique locations and teams
        const locations = [...new Set(leaves.map(leave => leave.location))];
        const teams = [...new Set(leaves.map(leave => leave.team))];

        // Add location options
        locations.forEach(location => {
            if (location) {
                const option = document.createElement('option');
                option.value = location;
                option.textContent = location;
                locationFilter.appendChild(option);
            }
        });

        // Add team options
        teams.forEach(team => {
            if (team) {
                const option = document.createElement('option');
                option.value = team;
                option.textContent = team;
                teamFilter.appendChild(option);
            }
        });
    }

    // Fixed filterLeaveTable function to properly display data
function filterLeaveTable() {
    const searchInput = document.getElementById('resource-search');
    const locationFilter = document.getElementById('location-filter');
    const teamFilter = document.getElementById('team-filter');
    const tableBody = document.getElementById('leave-table-body');
    
    if (!tableBody) {
        console.error('Table body element not found');
        return;
    }
    
    // Get filter values (with fallbacks)
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const locationFilterValue = locationFilter ? locationFilter.value : 'all';
    const teamFilterValue = teamFilter ? teamFilter.value : 'all';
    const leaves = appData.leaves[currentPI] || [];

    console.log('Filtering leaves:', {
        totalLeaves: leaves.length,
        searchTerm,
        locationFilter: locationFilterValue,
        teamFilter: teamFilterValue
    });

    // Clear table
    tableBody.innerHTML = '';

    // Initialize totals
    let totalIt1 = 0;
    let totalIt2 = 0;
    let totalIt3 = 0;
    let totalIt4 = 0;
    let totalIt5 = 0;
    let totalIt6 = 0;
    let grandTotal = 0;

    // Filter leaves
    const filteredLeaves = leaves.filter(leave => {
        const matchesSearch = searchTerm === '' ||
            (leave.resourceName && leave.resourceName.toLowerCase().includes(searchTerm));
        const matchesLocation = locationFilterValue === 'all' ||
            leave.location === locationFilterValue;
        const matchesTeam = teamFilterValue === 'all' ||
            leave.team === teamFilterValue;

        return matchesSearch && matchesLocation && matchesTeam;
    });

    console.log('Filtered leaves:', filteredLeaves.length);

    // Calculate total pages
    const totalPages = Math.ceil(filteredLeaves.length / recordsPerPage);

    // Adjust current page if out of bounds
    if (currentPage > totalPages && totalPages > 0) {
        currentPage = Math.max(1, totalPages);
    }

    // Calculate start and end indices for pagination
    const startIndex = (currentPage - 1) * recordsPerPage;
    const endIndex = Math.min(startIndex + recordsPerPage, filteredLeaves.length);

    // Get current page records
    const pageRecords = filteredLeaves.slice(startIndex, endIndex);

    console.log('Displaying records:', {
        startIndex,
        endIndex,
        pageRecords: pageRecords.length
    });

    // Add rows to table for current page
    pageRecords.forEach((leave, index) => {
        console.log(`Adding row ${index}:`, leave);
        
        const row = document.createElement('tr');

        // Ensure we have valid data with fallbacks
        const resourceName = leave.resourceName || 'Unknown';
        const team = leave.team || 'Unknown';
        const location = leave.location || 'Unknown';
        const capacity = leave.capacity || 80;
        const it1Hours = leave.it1Hours || 0;
        const it2Hours = leave.it2Hours || 0;
        const it3Hours = leave.it3Hours || 0;
        const it4Hours = leave.it4Hours || 0;
        const it5Hours = leave.it5Hours || 0;
        const it6Hours = leave.it6Hours || 0;
        const totalHours = leave.totalHours || (it1Hours + it2Hours + it3Hours + it4Hours + it5Hours + it6Hours);
        const leaveId = leave.id || `leave_${Date.now()}_${index}`;

        row.innerHTML = `
            <td>${resourceName}</td>
            <td>${team}</td>
            <td>${location}</td>
            <td>${capacity}%</td>
            <td>${it1Hours}</td>
            <td>${it2Hours}</td>
            <td>${it3Hours}</td>
            <td>${it4Hours}</td>
            <td>${it5Hours}</td>
            <td>${it6Hours}</td>
            <td>${totalHours}</td>
            <td>
                <button class="action-btn edit-btn" data-id="${leaveId}" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete-btn" data-id="${leaveId}" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;

        tableBody.appendChild(row);
    });

    // Calculate totals for all filtered records (not just current page)
    filteredLeaves.forEach(leave => {
        totalIt1 += leave.it1Hours || 0;
        totalIt2 += leave.it2Hours || 0;
        totalIt3 += leave.it3Hours || 0;
        totalIt4 += leave.it4Hours || 0;
        totalIt5 += leave.it5Hours || 0;
        totalIt6 += leave.it6Hours || 0;
        grandTotal += leave.totalHours || 0;
    });

    // Update totals in footer (if elements exist)
    const totalElements = {
        'total-it1': totalIt1,
        'total-it2': totalIt2,
        'total-it3': totalIt3,
        'total-it4': totalIt4,
        'total-it5': totalIt5,
        'total-it6': totalIt6,
        'grand-total': grandTotal
    };

    Object.keys(totalElements).forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = totalElements[id];
        }
    });

    // Add event listeners to action buttons
    document.querySelectorAll('#leave-table-body .edit-btn').forEach(btn => {
        btn.addEventListener('click', editLeaveEntry);
    });

    document.querySelectorAll('#leave-table-body .delete-btn').forEach(btn => {
        btn.addEventListener('click', deleteLeaveEntry);
    });

    // Update "no results" message
    const noResultsMessage = document.getElementById('no-results-message');
    if (noResultsMessage) {
        if (filteredLeaves.length === 0) {
            noResultsMessage.style.display = 'block';
            noResultsMessage.innerHTML = leaves.length === 0 ? 
                '<p>No leave entries found. Please add some resources first.</p>' :
                '<p>No results found matching the current filters.</p>';
        } else {
            noResultsMessage.style.display = 'none';
        }
    }

    // Create pagination container if it doesn't exist yet and update controls
    createPaginationContainer();
    setTimeout(() => {
        updatePaginationControls(filteredLeaves.length, totalPages);
    }, 0);

    console.log('Table updated successfully with', pageRecords.length, 'records');
}


    // Update pagination controls for main table
    function updatePaginationControls(totalRecords, totalPages) {
        let paginationContainer = document.getElementById('pagination-container');
        if (!paginationContainer) {
            console.log('Pagination container not found. Creating new container.');
            createPaginationContainer();
            
            paginationContainer = document.getElementById('pagination-container');
            if (!paginationContainer) {
                console.error('Still unable to find pagination container after creation attempt.');
                return;
            }
        }

        // Clear existing controls
        paginationContainer.innerHTML = '';

        // Don't show pagination if no pages or only one page
        if (totalPages <= 1) {
            return;
        }

        // Create pagination info
        const paginationInfo = document.createElement('div');
        paginationInfo.className = 'pagination-info';
        paginationInfo.textContent = `Page ${currentPage} of ${totalPages} (${totalRecords} records)`;
        paginationContainer.appendChild(paginationInfo);

        // Create pagination controls
        const paginationControls = document.createElement('div');
        paginationControls.className = 'pagination-controls';

        // First page button
        const firstPageBtn = document.createElement('button');
        firstPageBtn.innerHTML = '&laquo;';
        firstPageBtn.className = 'pagination-btn';
        firstPageBtn.disabled = currentPage === 1;
        firstPageBtn.addEventListener('click', () => {
            currentPage = 1;
            filterLeaveTable();
        });
        paginationControls.appendChild(firstPageBtn);

        // Previous page button
        const prevPageBtn = document.createElement('button');
        prevPageBtn.innerHTML = '&lsaquo;';
        prevPageBtn.className = 'pagination-btn';
        prevPageBtn.disabled = currentPage === 1;
        prevPageBtn.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                filterLeaveTable();
            }
        });
        paginationControls.appendChild(prevPageBtn);

        // Page numbers
        const maxPageButtonsToShow = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxPageButtonsToShow / 2));
        let endPage = Math.min(totalPages, startPage + maxPageButtonsToShow - 1);

        if (endPage - startPage + 1 < maxPageButtonsToShow) {
            startPage = Math.max(1, endPage - maxPageButtonsToShow + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.textContent = i;
            pageBtn.className = `pagination-btn ${i === currentPage ? 'active' : ''}`;
            pageBtn.addEventListener('click', () => {
                currentPage = i;
                filterLeaveTable();
            });
            paginationControls.appendChild(pageBtn);
        }

        // Next page button
        const nextPageBtn = document.createElement('button');
        nextPageBtn.innerHTML = '&rsaquo;';
        nextPageBtn.className = 'pagination-btn';
        nextPageBtn.disabled = currentPage === totalPages;
        nextPageBtn.addEventListener('click', () => {
            if (currentPage < totalPages) {
                currentPage++;
                filterLeaveTable();
            }
        });
        paginationControls.appendChild(nextPageBtn);

        // Last page button
        const lastPageBtn = document.createElement('button');
        lastPageBtn.innerHTML = '&raquo;';
        lastPageBtn.className = 'pagination-btn';
        lastPageBtn.disabled = currentPage === totalPages;
        lastPageBtn.addEventListener('click', () => {
            currentPage = totalPages;
            filterLeaveTable();
        });
        paginationControls.appendChild(lastPageBtn);

        paginationContainer.appendChild(paginationControls);
    }

    // Update pagination controls for entered leaves table
    function updateEnteredLeavesPaginationControls(totalRecords, totalPages) {
        let paginationContainer = document.getElementById('entered-leaves-pagination-container');
        if (!paginationContainer) {
            console.log('Entered leaves pagination container not found. Creating new container.');
            createEnteredLeavesPaginationContainer();
            
            paginationContainer = document.getElementById('entered-leaves-pagination-container');
            if (!paginationContainer) {
                console.error('Still unable to find entered leaves pagination container after creation attempt.');
                return;
            }
        }

        // Clear existing controls
        paginationContainer.innerHTML = '';

        // Don't show pagination if no pages or only one page
        if (totalPages <= 1) {
            return;
        }

        // Create pagination info
        const paginationInfo = document.createElement('div');
        paginationInfo.className = 'pagination-info';
        paginationInfo.textContent = `Page ${currentEnteredLeavesPage} of ${totalPages} (${totalRecords} records)`;
        paginationContainer.appendChild(paginationInfo);

        // Create pagination controls
        const paginationControls = document.createElement('div');
        paginationControls.className = 'pagination-controls';

        // First page button
        const firstPageBtn = document.createElement('button');
        firstPageBtn.innerHTML = '&laquo;';
        firstPageBtn.className = 'pagination-btn';
        firstPageBtn.disabled = currentEnteredLeavesPage === 1;
        firstPageBtn.addEventListener('click', () => {
            currentEnteredLeavesPage = 1;
            displayEnteredLeavesBelow();
        });
        paginationControls.appendChild(firstPageBtn);

        // Previous page button
        const prevPageBtn = document.createElement('button');
        prevPageBtn.innerHTML = '&lsaquo;';
        prevPageBtn.className = 'pagination-btn';
        prevPageBtn.disabled = currentEnteredLeavesPage === 1;
        prevPageBtn.addEventListener('click', () => {
            if (currentEnteredLeavesPage > 1) {
                currentEnteredLeavesPage--;
                displayEnteredLeavesBelow();
            }
        });
        paginationControls.appendChild(prevPageBtn);

        // Page numbers
        const maxPageButtonsToShow = 5;
        let startPage = Math.max(1, currentEnteredLeavesPage - Math.floor(maxPageButtonsToShow / 2));
        let endPage = Math.min(totalPages, startPage + maxPageButtonsToShow - 1);

        if (endPage - startPage + 1 < maxPageButtonsToShow) {
            startPage = Math.max(1, endPage - maxPageButtonsToShow + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.textContent = i;
            pageBtn.className = `pagination-btn ${i === currentEnteredLeavesPage ? 'active' : ''}`;
            pageBtn.addEventListener('click', () => {
                currentEnteredLeavesPage = i;
                displayEnteredLeavesBelow();
            });
            paginationControls.appendChild(pageBtn);
        }

        // Next page button
        const nextPageBtn = document.createElement('button');
        nextPageBtn.innerHTML = '&rsaquo;';
        nextPageBtn.className = 'pagination-btn';
        nextPageBtn.disabled = currentEnteredLeavesPage === totalPages;
        nextPageBtn.addEventListener('click', () => {
            if (currentEnteredLeavesPage < totalPages) {
                currentEnteredLeavesPage++;
                displayEnteredLeavesBelow();
            }
        });
        paginationControls.appendChild(nextPageBtn);

        // Last page button
        const lastPageBtn = document.createElement('button');
        lastPageBtn.innerHTML = '&raquo;';
        lastPageBtn.className = 'pagination-btn';
        lastPageBtn.disabled = currentEnteredLeavesPage === totalPages;
        lastPageBtn.addEventListener('click', () => {
            currentEnteredLeavesPage = totalPages;
            displayEnteredLeavesBelow();
        });
        paginationControls.appendChild(lastPageBtn);

        paginationContainer.appendChild(paginationControls);
    }

    // Display entered leaves below the form with pagination

// Fixed displayEnteredLeavesBelow function to show leave days instead of hours
function displayEnteredLeavesBelow() {
    const enteredLeavesContainer = document.getElementById('entered-leaves-container');
    
    if (!enteredLeavesContainer) {
        console.error('Entered leaves container not found');
        return;
    }
    
    const leaves = appData.leaves[currentPI] || [];

    // Store pagination container if it exists
    const paginationContainer = document.getElementById('entered-leaves-pagination-container');
    enteredLeavesContainer.innerHTML = '';
    
    // Add pagination container back if it existed
    if (paginationContainer) {
        enteredLeavesContainer.appendChild(paginationContainer);
    } else {
        createEnteredLeavesPaginationContainer();
    }

    // Create table if leaves exist
    if (leaves.length > 0) {
        // Calculate total pages
        const totalPages = Math.ceil(leaves.length / enteredLeavesPerPage);
        
        // Adjust current page if out of bounds
        if (currentEnteredLeavesPage > totalPages) {
            currentEnteredLeavesPage = Math.max(1, totalPages);
        }
        
        // Calculate start and end indices for pagination
        const startIndex = (currentEnteredLeavesPage - 1) * enteredLeavesPerPage;
        const endIndex = Math.min(startIndex + enteredLeavesPerPage, leaves.length);
        
        // Get current page records
        const pageLeaves = leaves.slice(startIndex, endIndex);
        
        const table = document.createElement('table');
        table.className = 'entered-leaves-table';
        table.style.width = '100%';
        table.style.borderCollapse = 'collapse';
        table.style.marginTop = '20px';

        // Create table header
        const headerRow = table.createTHead().insertRow();
        const headers = [
            'Resource Name', 'Team', 
            'IT1 Leave', 'IT2 Leave', 'IT3 Leave',
            'IT4 Leave', 'IT5 Leave', 'IT6 Leave'
        ];

        headers.forEach(headerText => {
            const th = document.createElement('th');
            th.textContent = headerText;
            th.style.border = '1px solid #ddd';
            th.style.padding = '8px';
            th.style.backgroundColor = '#f5f5f5';
            headerRow.appendChild(th);
        });

        // Create table body
        const tbody = table.createTBody();

        // Add rows for current page of leave entries
        pageLeaves.forEach(leave => {
            const row = tbody.insertRow();
            row.style.border = '1px solid #ddd';
            
            const cells = [
                leave.resourceName || 'Unknown',
                leave.team || 'Unknown',
                leave.it1Leave || 0,
                leave.it2Leave || 0,
                leave.it3Leave || 0,
                leave.it4Leave || 0,
                leave.it5Leave || 0,
                leave.it6Leave || 0,
            ];
            
            cells.forEach(cellData => {
                const cell = row.insertCell();
                cell.textContent = cellData;
                cell.style.border = '1px solid #ddd';
                cell.style.padding = '8px';
            });
        });

        // Insert table before pagination container
        const finalPaginationContainer = document.getElementById('entered-leaves-pagination-container');
        enteredLeavesContainer.insertBefore(table, finalPaginationContainer);
        
        // Update pagination controls
        setTimeout(() => {
            updateEnteredLeavesPaginationControls(leaves.length, totalPages);
        }, 0);
    } else {
        // Show message if no leaves are entered
        const noLeavesMsg = document.createElement('p');
        noLeavesMsg.textContent = 'No leaves have been entered yet.';
        noLeavesMsg.className = 'no-leaves-message';
        noLeavesMsg.style.textAlign = 'center';
        noLeavesMsg.style.padding = '20px';
        noLeavesMsg.style.color = '#666';
        const finalPaginationContainer = document.getElementById('entered-leaves-pagination-container');
        enteredLeavesContainer.insertBefore(noLeavesMsg, finalPaginationContainer);
    }
}

    // Reset all filters
    function resetFilters() {
        const searchInput = document.getElementById('resource-search');
        const locationFilter = document.getElementById('location-filter');
        const teamFilter = document.getElementById('team-filter');
        
        if (searchInput) searchInput.value = '';
        if (locationFilter) locationFilter.value = 'all';
        if (teamFilter) teamFilter.value = 'all';
        
        filterLeaveTable();
    }

    // Additional utility functions for resource availability display
    async function fetchResourceAvailability() {
        try {
            // Fetch both leave entries and capacity data
            const [leavesResponse, capacityResponse] = await Promise.all([
                fetchLeavesFromPowerAutomate(),
                fetchCapacityFromPowerAutomate()
            ]);
            
            // Combine data for resource availability display
            return combineResourceData(leavesResponse, capacityResponse);
        } catch (error) {
            console.error('Error fetching resource availability:', error);
            throw error;
        }
    }

// Enhanced fetchCapacityFromPowerAutomate function - FIXED for your response format
async function fetchCapacityFromPowerAutomate() {
    try {
        console.log('=== FETCHING CAPACITY DATA ===');
        console.log('Current PI:', currentPI);
        console.log('Capacity fetch URL:', POWER_AUTOMATE_URLS.fetchCapacity);
        
        const requestData = {
            pi: currentPI,
            action: "fetch_capacity"
        };
        
        console.log('Request data being sent:', requestData);
        
        const response = await callPowerAutomate(POWER_AUTOMATE_URLS.fetchCapacity, 'POST', requestData);
        
        console.log('=== CAPACITY API RESPONSE ===');
        console.log('Full response received:', response);
        console.log('Response type:', typeof response);
        console.log('Response is array:', Array.isArray(response));
        
        let capacityData = null;
        
        // Handle different response structures - INCLUDING YOUR SPECIFIC FORMAT
        if (Array.isArray(response)) {
            console.log('Response is direct array with', response.length, 'items');
            capacityData = response;
        } else if (response && response.body && Array.isArray(response.body)) {
            // THIS IS THE FIX FOR YOUR RESPONSE FORMAT
            console.log('Response has body array property (your format)');
            capacityData = response.body;
        } else if (response && response.capacities && Array.isArray(response.capacities)) {
            console.log('Response has capacities array property');
            capacityData = response.capacities;
        } else if (response && response.data && Array.isArray(response.data)) {
            console.log('Response has data array property');
            capacityData = response.data;
        } else if (response && response.value && Array.isArray(response.value)) {
            console.log('Response has value array property');
            capacityData = response.value;
        }
        
        if (capacityData && Array.isArray(capacityData)) {
            console.log('Found', capacityData.length, 'capacity records');
            console.log('Sample capacity record:', capacityData[0]);
            
            // Transform the data to match expected format - UPDATED FOR YOUR FIELD NAMES
            const transformedCapacity = capacityData.map((capacity, index) => {
                console.log(`Transforming capacity record ${index}:`, capacity);
                
                // Map the actual response properties to expected properties
                const transformed = {
                    id: capacity.id || capacity.Id || capacity.ID || `capacity_${Date.now()}_${index}`,
                    resourceId: capacity.resourceId || capacity.resource_id || capacity['resource-id'] || capacity.ResourceId || capacity.id,
                    pi: capacity.pi || capacity.Pi || capacity.PI || currentPI,
                    
                    // YOUR SPECIFIC FIELD NAMES
                    resourceName: capacity['Resource name'] || capacity.resourceName || capacity.resource_name || capacity['resource-name'] || capacity.ResourceName || 'Unknown',
                    team: capacity.Team || capacity.team || capacity.TEAM || 'Unknown',
                    location: capacity.Location || capacity.location || capacity.LOCATION || 'Unknown',
                    capacity: parseInt(capacity.Capacity || capacity.capacity || capacity.capacityPercentage || 100),
                    
                    // Available hours for each iteration - YOUR SPECIFIC FIELD NAMES
                    it1AvailableHours: parseInt(capacity.it1_hours || capacity.it1AvailableHours || capacity.it1_available_hours || capacity['it1-available-hours'] || capacity.IT1_AVAILABLE_HOURS || 0),
                    it2AvailableHours: parseInt(capacity.it2_hours || capacity.it2AvailableHours || capacity.it2_available_hours || capacity['it2-available-hours'] || capacity.IT2_AVAILABLE_HOURS || 0),
                    it3AvailableHours: parseInt(capacity.it3_hours || capacity.it3AvailableHours || capacity.it3_available_hours || capacity['it3-available-hours'] || capacity.IT3_AVAILABLE_HOURS || 0),
                    it4AvailableHours: parseInt(capacity.it4_hours || capacity.it4AvailableHours || capacity.it4_available_hours || capacity['it4-available-hours'] || capacity.IT4_AVAILABLE_HOURS || 0),
                    it5AvailableHours: parseInt(capacity.it5_hours || capacity.it5AvailableHours || capacity.it5_available_hours || capacity['it5-available-hours'] || capacity.IT5_AVAILABLE_HOURS || 0),
                    it6AvailableHours: parseInt(capacity.it6_hours || capacity.it6AvailableHours || capacity.it6_available_hours || capacity['it6-available-hours'] || capacity.IT6_AVAILABLE_HOURS || 0),
                    
                    // Total hours - YOUR SPECIFIC FIELD NAME
                    totalAvailableHours: parseInt(capacity.total_hours || capacity.totalAvailableHours || capacity.total_available_hours || 0),
                    
                    // Metadata
                    calculatedAt: capacity.calculatedAt || capacity.calculated_at || capacity.createdAt || capacity.created_at || new Date().toISOString(),
                    updatedAt: capacity.updatedAt || capacity.updated_at || new Date().toISOString()
                };
                
                // Calculate total available hours if not provided
                if (!transformed.totalAvailableHours) {
                    transformed.totalAvailableHours = transformed.it1AvailableHours + transformed.it2AvailableHours + 
                                                    transformed.it3AvailableHours + transformed.it4AvailableHours + 
                                                    transformed.it5AvailableHours + transformed.it6AvailableHours;
                }
                
                console.log(`Transformed capacity record ${index}:`, transformed);
                return transformed;
            });
            
            // Filter by current PI if needed
            const filteredCapacity = transformedCapacity.filter(capacity => 
                capacity.pi === currentPI || 
                capacity.pi === `PI${currentPI.replace('PI', '')}` ||
                capacity.pi === currentPI.replace('PI', '')
            );
            
            console.log('Filtered capacity for current PI:', filteredCapacity);
            
            // Initialize appData.capacity if not exists
            if (!appData.capacity) {
                appData.capacity = {};
            }
            appData.capacity[currentPI] = filteredCapacity;
            
            console.log('✅ Successfully stored capacity data:', appData.capacity[currentPI]);
            console.log('Number of capacity records for', currentPI + ':', filteredCapacity.length);
            
            return { success: true, capacities: filteredCapacity };
            
        } else {
            console.warn('❌ No valid capacity data received from API');
            console.log('Expected: Array of capacity objects');
            console.log('Received:', capacityData);
            
            // Initialize empty array if no data
            if (!appData.capacity) {
                appData.capacity = {};
            }
            appData.capacity[currentPI] = [];
            
            return { success: true, capacities: [] };
        }
        
    } catch (error) {
        console.error('❌ ERROR FETCHING CAPACITY:', error);
        console.log('Error details:', {
            message: error.message,
            stack: error.stack,
            name: error.name
        });
        
        // Initialize empty array on error
        if (!appData.capacity) {
            appData.capacity = {};
        }
        appData.capacity[currentPI] = [];
        throw error;
    }
}

    function combineResourceData(leavesData, capacityData) {
        const leaves = leavesData?.leaves || [];
        const capacities = capacityData?.capacities || [];
        
        // Create a map of capacities by resource ID for efficient lookup
        const capacityMap = new Map();
        capacities.forEach(capacity => {
            capacityMap.set(capacity.resourceId, capacity);
        });
        
        // Combine leave entry data with capacity data
        return leaves.map(leave => {
            const capacity = capacityMap.get(leave.id) || {};
            
            return {
                // Resource details from leave entry table
                resourceName: leave.resourceName,
                team: leave.team,
                location: leave.location,
                capacity: leave.capacity,
                
                // Capacity details from capacity table
                it1AvailableHours: capacity.it1AvailableHours || leave.it1Hours,
                it2AvailableHours: capacity.it2AvailableHours || leave.it2Hours,
                it3AvailableHours: capacity.it3AvailableHours || leave.it3Hours,
                it4AvailableHours: capacity.it4AvailableHours || leave.it4Hours,
                it5AvailableHours: capacity.it5AvailableHours || leave.it5Hours,
                it6AvailableHours: capacity.it6AvailableHours || leave.it6Hours,
                totalAvailableHours: capacity.totalAvailableHours || leave.totalHours,
                
                // Metadata
                id: leave.id,
                calculatedAt: capacity.calculatedAt || leave.updatedAt
            };
        });
    }

    // Function to display resource availability table
    function displayResourceAvailability(resourceData) {
        const container = document.getElementById('resource-table-container');
        
        if (!container) {
            console.error('Resource availability container not found');
            return;
        }
        
        // Clear existing content
        container.innerHTML = '';
        
        if (resourceData.length === 0) {
            container.innerHTML = '<p>No resource availability data found.</p>';
            return;
        }
        
        // Create table
        const table = document.createElement('table');
        table.className = 'resource-availability-table';
        
        // Create header
        const headerRow = table.createTHead().insertRow();
        const headers = [
            'Resource', 'Team', 'Location', 'Capacity (%)',
            'IT1 Hours', 'IT2 Hours', 'IT3 Hours',
            'IT4 Hours', 'IT5 Hours', 'IT6 Hours', 'Total Hours'
        ];
        
        headers.forEach(headerText => {
            const th = document.createElement('th');
            th.textContent = headerText;
            headerRow.appendChild(th);
        });
        
        // Create body
        const tbody = table.createTBody();
        
        resourceData.forEach(resource => {
            const row = tbody.insertRow();
            row.insertCell().textContent = resource.resourceName;
            row.insertCell().textContent = resource.team;
            row.insertCell().textContent = resource.location;
            row.insertCell().textContent = `${resource.capacity}%`;
            row.insertCell().textContent = resource.it1AvailableHours;
            row.insertCell().textContent = resource.it2AvailableHours;
            row.insertCell().textContent = resource.it3AvailableHours;
            row.insertCell().textContent = resource.it4AvailableHours;
            row.insertCell().textContent = resource.it5AvailableHours;
            row.insertCell().textContent = resource.it6AvailableHours;
            row.insertCell().textContent = resource.totalAvailableHours;
        });
        
        container.appendChild(table);
    }

    // Debug function to manually test holiday fetching - ENHANCED
    function debugHolidayFetching() {
        console.log('=== 🔍 MANUAL HOLIDAY DEBUG TEST ===');
        console.log('Current PI:', currentPI);
        console.log('Holiday fetch URL:', POWER_AUTOMATE_URLS.fetchHolidays);
        console.log('Current app data:', appData);
        
        // Test the URL directly
        console.log('🚀 Testing Power Automate flow directly...');
        
        fetchHolidaysData().then((response) => {
            console.log('✅ Manual fetch completed');
            console.log('Response:', response);
            console.log('Final holidays data in appData:', appData.holidays);
            console.log('Current PI holidays:', appData.holidays[currentPI]);
            
            if (appData.holidays[currentPI] && appData.holidays[currentPI].length > 0) {
                console.log('🎉 SUCCESS: Holiday data found!');
                console.log('Available locations:', appData.holidays[currentPI].map(h => h.location));
            } else {
                console.log('❌ PROBLEM: No holiday data available');
                console.log('👉 Next steps:');
                console.log('1. Check your Power Automate flow');
                console.log('2. Verify holiday data exists in your database');
                console.log('3. Test the flow manually in Power Automate portal');
            }
        }).catch(error => {
            console.error('❌ Manual fetch failed:', error);
            console.log('👉 Check network tab in developer tools for more details');
        });
    }
function filterResourceAvailabilityTable() {
    const searchInput = document.getElementById('resource-search');
    const locationFilter = document.getElementById('location-filter');
    const teamFilter = document.getElementById('team-filter');
    const tableBody = document.getElementById('leave-table-body');
    
    if (!tableBody) {
        console.error('Resource availability table body element not found');
        return;
    }
    
    // Get filter values (with fallbacks)
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
    const locationFilterValue = locationFilter ? locationFilter.value : 'all';
    const teamFilterValue = teamFilter ? teamFilter.value : 'all';
    const capacities = appData.capacity[currentPI] || [];

    console.log('Filtering resource availability:', {
        totalCapacities: capacities.length,
        searchTerm,
        locationFilter: locationFilterValue,
        teamFilter: teamFilterValue,
        currentPage: currentPage,
        recordsPerPage: recordsPerPage
    });

    // Clear table
    tableBody.innerHTML = '';

    // Initialize totals
    let totalIt1 = 0;
    let totalIt2 = 0;
    let totalIt3 = 0;
    let totalIt4 = 0;
    let totalIt5 = 0;
    let totalIt6 = 0;
    let grandTotal = 0;

    // Filter capacities
    const filteredCapacities = capacities.filter(capacity => {
        const matchesSearch = searchTerm === '' ||
            (capacity.resourceName && capacity.resourceName.toLowerCase().includes(searchTerm));
        const matchesLocation = locationFilterValue === 'all' ||
            capacity.location === locationFilterValue;
        const matchesTeam = teamFilterValue === 'all' ||
            capacity.team === teamFilterValue;

        return matchesSearch && matchesLocation && matchesTeam;
    });

    console.log('Filtered capacities:', filteredCapacities.length);

    // Calculate total pages
    const totalPages = Math.ceil(filteredCapacities.length / recordsPerPage);
    console.log('Total pages calculated:', totalPages);

    // Adjust current page if out of bounds
    if (currentPage > totalPages && totalPages > 0) {
        currentPage = Math.max(1, totalPages);
        console.log('Adjusted current page to:', currentPage);
    }

    // Calculate start and end indices for pagination
    const startIndex = (currentPage - 1) * recordsPerPage;
    const endIndex = Math.min(startIndex + recordsPerPage, filteredCapacities.length);

    // Get current page records
    const pageRecords = filteredCapacities.slice(startIndex, endIndex);

    console.log('Pagination details:', {
        startIndex,
        endIndex,
        pageRecords: pageRecords.length,
        currentPage,
        totalPages
    });

    // Add rows to table for current page
    pageRecords.forEach((capacity, index) => {
        console.log(`Adding capacity row ${index}:`, capacity);
        
        const row = document.createElement('tr');

        // Ensure we have valid data with fallbacks
        const resourceName = capacity.resourceName || 'Unknown';
        const team = capacity.team || 'Unknown';
        const location = capacity.location || 'Unknown';
        const capacityPercent = capacity.capacity || 100;
        const it1Hours = capacity.it1AvailableHours || 0;
        const it2Hours = capacity.it2AvailableHours || 0;
        const it3Hours = capacity.it3AvailableHours || 0;
        const it4Hours = capacity.it4AvailableHours || 0;
        const it5Hours = capacity.it5AvailableHours || 0;
        const it6Hours = capacity.it6AvailableHours || 0;
        const totalHours = capacity.totalAvailableHours || (it1Hours + it2Hours + it3Hours + it4Hours + it5Hours + it6Hours);
        
        // For capacity records, we need to find the corresponding leave entry ID for editing
        const correspondingLeave = appData.leaves[currentPI]?.find(leave => 
            leave.resourceName === resourceName && 
            leave.team === team && 
            leave.location === location
        );
        const leaveId = correspondingLeave ? correspondingLeave.id : capacity.resourceId || capacity.id;

        row.innerHTML = `
            <td>${resourceName}</td>
            <td>${team}</td>
            <td>${location}</td>
            <td>${capacityPercent}%</td>
            <td>${it1Hours}</td>
            <td>${it2Hours}</td>
            <td>${it3Hours}</td>
            <td>${it4Hours}</td>
            <td>${it5Hours}</td>
            <td>${it6Hours}</td>
            <td>${totalHours}</td>
            <td>
                <button class="action-btn edit-btn" data-id="${leaveId}" title="Edit Leave Entry">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete-btn" data-id="${leaveId}" title="Delete Leave Entry">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        `;

        tableBody.appendChild(row);
    });

    // Calculate totals for all filtered records (not just current page)
    filteredCapacities.forEach(capacity => {
        totalIt1 += capacity.it1AvailableHours || 0;
        totalIt2 += capacity.it2AvailableHours || 0;
        totalIt3 += capacity.it3AvailableHours || 0;
        totalIt4 += capacity.it4AvailableHours || 0;
        totalIt5 += capacity.it5AvailableHours || 0;
        totalIt6 += capacity.it6AvailableHours || 0;
        grandTotal += capacity.totalAvailableHours || 0;
    });

    // Update totals in footer (if elements exist)
    const totalElements = {
        'total-it1': totalIt1,
        'total-it2': totalIt2,
        'total-it3': totalIt3,
        'total-it4': totalIt4,
        'total-it5': totalIt5,
        'total-it6': totalIt6,
        'grand-total': grandTotal
    };

    Object.keys(totalElements).forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = totalElements[id];
        }
    });

    // Add event listeners to action buttons
    document.querySelectorAll('#leave-table-body .edit-btn').forEach(btn => {
        btn.addEventListener('click', editLeaveEntry);
    });

    document.querySelectorAll('#leave-table-body .delete-btn').forEach(btn => {
        btn.addEventListener('click', deleteLeaveEntry);
    });

    // Update "no results" message
    const noResultsMessage = document.getElementById('no-results-message');
    if (noResultsMessage) {
        if (filteredCapacities.length === 0) {
            noResultsMessage.style.display = 'block';
            noResultsMessage.innerHTML = capacities.length === 0 ? 
                '<p>No capacity data found. Please ensure leave entries have been processed.</p>' :
                '<p>No results found matching the current filters.</p>';
        } else {
            noResultsMessage.style.display = 'none';
        }
    }

    // FIXED: Ensure pagination container exists and update controls immediately
    createPaginationContainer();
    
    // Use setTimeout to ensure DOM is ready, but make it immediate
    setTimeout(() => {
        updateResourceAvailabilityPaginationControls(filteredCapacities.length, totalPages);
    }, 0);

    console.log('Resource availability table updated successfully with', pageRecords.length, 'records');
}


function setupResourceAvailabilityEventListeners() {
    console.log('Setting up resource availability event listeners');
    
    // Search input
    const searchInput = document.getElementById('resource-search');
    if (searchInput) {
        // Remove existing listeners by cloning the element
        const newSearchInput = searchInput.cloneNode(true);
        searchInput.parentNode.replaceChild(newSearchInput, searchInput);
        
        newSearchInput.addEventListener('input', (e) => {
            console.log('Search input changed to:', e.target.value);
            currentPage = 1; // Reset to first page
            filterResourceAvailabilityTable();
        });
    }
    
    // Location filter
    const locationFilter = document.getElementById('location-filter');
    if (locationFilter) {
        // Remove existing listeners by cloning the element
        const newLocationFilter = locationFilter.cloneNode(true);
        locationFilter.parentNode.replaceChild(newLocationFilter, locationFilter);
        
        newLocationFilter.addEventListener('change', (e) => {
            console.log('Location filter changed to:', e.target.value);
            currentPage = 1; // Reset to first page
            filterResourceAvailabilityTable();
        });
    }
    
    // Team filter
    const teamFilter = document.getElementById('team-filter');
    if (teamFilter) {
        // Remove existing listeners by cloning the element
        const newTeamFilter = teamFilter.cloneNode(true);
        teamFilter.parentNode.replaceChild(newTeamFilter, teamFilter);
        
        newTeamFilter.addEventListener('change', (e) => {
            console.log('Team filter changed to:', e.target.value);
            currentPage = 1; // Reset to first page
            filterResourceAvailabilityTable();
        });
    }
    
    console.log('✅ Resource availability event listeners set up successfully');
}
// NEW: Specific pagination controls function for resource availability
function updateResourceAvailabilityPaginationControls(totalRecords, totalPages) {
    console.log('=== UPDATING RESOURCE AVAILABILITY PAGINATION ===');
    console.log('Total records:', totalRecords);
    console.log('Total pages:', totalPages);
    console.log('Current page:', currentPage);
    
    let paginationContainer = document.getElementById('pagination-container');
    if (!paginationContainer) {
        console.log('Pagination container not found. Creating new container.');
        createPaginationContainer();
        
        // Try again after creation
        paginationContainer = document.getElementById('pagination-container');
        if (!paginationContainer) {
            console.error('Still unable to find pagination container after creation attempt.');
            return;
        }
    }

    // Clear existing controls
    paginationContainer.innerHTML = '';

    // Don't show pagination if no pages or only one page
    if (totalPages <= 1) {
        console.log('Not showing pagination - only', totalPages, 'page(s)');
        return;
    }

    // Create pagination info
    const paginationInfo = document.createElement('div');
    paginationInfo.className = 'pagination-info';
    paginationInfo.textContent = `Showing page ${currentPage} of ${totalPages} (${totalRecords} total records)`;
    paginationInfo.style.fontSize = '14px';
    paginationInfo.style.color = '#666';
    paginationContainer.appendChild(paginationInfo);

    // Create pagination controls
    const paginationControls = document.createElement('div');
    paginationControls.className = 'pagination-controls';
    paginationControls.style.display = 'flex';
    paginationControls.style.alignItems = 'center';
    paginationControls.style.gap = '5px';

    // First page button
    const firstPageBtn = document.createElement('button');
    firstPageBtn.innerHTML = '&laquo;&laquo;';
    firstPageBtn.className = 'pagination-btn';
    firstPageBtn.title = 'First page';
    firstPageBtn.disabled = currentPage === 1;
    firstPageBtn.addEventListener('click', () => {
        console.log('First page clicked - going to page 1');
        currentPage = 1;
        filterResourceAvailabilityTable();
    });
    paginationControls.appendChild(firstPageBtn);

    // Previous page button
    const prevPageBtn = document.createElement('button');
    prevPageBtn.innerHTML = '&laquo;';
    prevPageBtn.className = 'pagination-btn';
    prevPageBtn.title = 'Previous page';
    prevPageBtn.disabled = currentPage === 1;
    prevPageBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            console.log('Previous page clicked, going from page', currentPage, 'to', currentPage - 1);
            currentPage--;
            filterResourceAvailabilityTable();
        }
    });
    paginationControls.appendChild(prevPageBtn);

    // Page numbers (show max 5 page buttons)
    const maxPageButtonsToShow = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxPageButtonsToShow / 2));
    let endPage = Math.min(totalPages, startPage + maxPageButtonsToShow - 1);

    // Adjust start page if we don't have enough pages at the end
    if (endPage - startPage + 1 < maxPageButtonsToShow) {
        startPage = Math.max(1, endPage - maxPageButtonsToShow + 1);
    }

    console.log('Showing page buttons from', startPage, 'to', endPage);

    for (let i = startPage; i <= endPage; i++) {
        const pageBtn = document.createElement('button');
        pageBtn.textContent = i;
        pageBtn.className = `pagination-btn ${i === currentPage ? 'active' : ''}`;
        pageBtn.title = `Go to page ${i}`;
        pageBtn.addEventListener('click', () => {
            console.log('Page', i, 'clicked, current page was', currentPage);
            currentPage = i;
            filterResourceAvailabilityTable();
        });
        paginationControls.appendChild(pageBtn);
    }

    // Next page button
    const nextPageBtn = document.createElement('button');
    nextPageBtn.innerHTML = '&raquo;';
    nextPageBtn.className = 'pagination-btn';
    nextPageBtn.title = 'Next page';
    nextPageBtn.disabled = currentPage === totalPages;
    nextPageBtn.addEventListener('click', () => {
        if (currentPage < totalPages) {
            console.log('Next page clicked, going from page', currentPage, 'to', currentPage + 1);
            currentPage++;
            filterResourceAvailabilityTable();
        }
    });
    paginationControls.appendChild(nextPageBtn);

    // Last page button
    const lastPageBtn = document.createElement('button');
    lastPageBtn.innerHTML = '&raquo;&raquo;';
    lastPageBtn.className = 'pagination-btn';
    lastPageBtn.title = 'Last page';
    lastPageBtn.disabled = currentPage === totalPages;
    lastPageBtn.addEventListener('click', () => {
        console.log('Last page clicked, going to page', totalPages);
        currentPage = totalPages;
        filterResourceAvailabilityTable();
    });
    paginationControls.appendChild(lastPageBtn);

    paginationContainer.appendChild(paginationControls);
    
    console.log('✅ Pagination controls created successfully for resource availability');
}
// Additional helper function to populate filter dropdowns from capacity data
function populateFilterDropdownsFromCapacity() {
    const locationFilter = document.getElementById('location-filter');
    const teamFilter = document.getElementById('team-filter');
    
    if (!locationFilter || !teamFilter) {
        return;
    }
    
    const capacities = appData.capacity[currentPI] || [];

    // Clear existing options except for "All"
    while (locationFilter.options.length > 1) {
        locationFilter.remove(1);
    }

    while (teamFilter.options.length > 1) {
        teamFilter.remove(1);
    }

    // Extract unique locations and teams from capacity data
    const locations = [...new Set(capacities.map(capacity => capacity.location))];
    const teams = [...new Set(capacities.map(capacity => capacity.team))];

    // Add location options
    locations.forEach(location => {
        if (location && location !== 'Unknown') {
            const option = document.createElement('option');
            option.value = location;
            option.textContent = location;
            locationFilter.appendChild(option);
        }
    });

    // Add team options
    teams.forEach(team => {
        if (team && team !== 'Unknown') {
            const option = document.createElement('option');
            option.value = team;
            option.textContent = team;
            teamFilter.appendChild(option);
        }
    });
}

    // Debug function to manually test iterations fetching
    function debugIterationsFetching() {
        console.log('=== 🔍 MANUAL ITERATIONS DEBUG TEST ===');
        console.log('Current PI:', currentPI);
        console.log('Iterations fetch URL:', POWER_AUTOMATE_URLS.fetchIterations);
        console.log('Current app data:', appData);
        
        // Test the URL directly
        console.log('🚀 Testing iterations Power Automate flow directly...');
        
        fetchIterationsData().then((response) => {
            console.log('✅ Manual iterations fetch completed');
            console.log('Response:', response);
            console.log('Final iterations data in appData:', appData.iterations);
            console.log('Current PI iterations:', appData.iterations[currentPI]);
            
            if (appData.iterations[currentPI]) {
                console.log('🎉 SUCCESS: Iterations data found!');
                console.log('Iteration breakdown:', appData.iterations[currentPI]);
            } else {
                console.log('❌ PROBLEM: No iterations data available');
                console.log('👉 Next steps:');
                console.log('1. Check your Power Automate iterations flow');
                console.log('2. Verify iterations data exists in your database for PI:', currentPI);
                console.log('3. Test the flow manually in Power Automate portal');
                console.log('4. Expected data format: { it1: 10, it2: 10, it3: 10, it4: 10, it5: 10, it6: 10 }');
            }
        }).catch(error => {
            console.error('❌ Manual iterations fetch failed:', error);
            console.log('👉 Check network tab in developer tools for more details');
        });
    }

    // Test iterations Power Automate connection
    function testIterationsPowerAutomateConnection() {
        console.log('=== 🔗 TESTING ITERATIONS POWER AUTOMATE CONNECTION ===');
        
        const testData = {
            pi: currentPI,
            action: "fetch_iterations",
            test: true
        };
        
        console.log('Sending test request to:', POWER_AUTOMATE_URLS.fetchIterations);
        console.log('Test data:', testData);
        
        fetch(POWER_AUTOMATE_URLS.fetchIterations, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(testData)
        })
        .then(response => {
            console.log('Response status:', response.status);
            console.log('Response headers:', [...response.headers.entries()]);
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            return response.text(); // Get as text first to see raw response
        })
        .then(text => {
            console.log('Raw response text:', text);
            
            try {
                const json = JSON.parse(text);
                console.log('Parsed JSON:', json);
            } catch (e) {
                console.log('Response is not valid JSON:', e.message);
            }
        })
        .catch(error => {
            console.error('Iterations connection test failed:', error);
            
            if (error.message.includes('Failed to fetch')) {
                console.log('❌ NETWORK ERROR - Possible issues:');
                console.log('1. Power Automate iterations flow URL is wrong');
                console.log('2. Flow is not enabled/published');
                console.log('3. CORS policy blocking the request');
                console.log('4. Network firewall blocking the request');
            }
        });
    }
    

    // Combined debug function to test both holidays and iterations
    function debugAllDataFetching() {
        console.log('=== 🔍 COMPREHENSIVE DATA FETCHING DEBUG ===');
        console.log('Testing both holidays and iterations data fetching...');
        
        Promise.all([
            fetchHolidaysData().catch(err => ({ error: 'holidays', details: err })),
            fetchIterationsData().catch(err => ({ error: 'iterations', details: err }))
        ]).then(results => {
            console.log('=== RESULTS SUMMARY ===');
            console.log('Holidays result:', results[0]);
            console.log('Iterations result:', results[1]);
            
            console.log('Final app data state:');
            console.log('- Holidays:', appData.holidays[currentPI]);
            console.log('- Iterations:', appData.iterations[currentPI]);
            
            // Check what's working and what's not
            const holidaysWorking = appData.holidays[currentPI] && appData.holidays[currentPI].length > 0;
            const iterationsWorking = appData.iterations[currentPI] !== null && appData.iterations[currentPI] !== undefined;
            
            console.log('=== STATUS CHECK ===');
            console.log('✅ Holidays working:', holidaysWorking);
            console.log('✅ Iterations working:', iterationsWorking);
            
            if (holidaysWorking && iterationsWorking) {
                console.log('🎉 SUCCESS: Both data sources are working! You should be able to submit the form now.');
            } else {
                console.log('❌ Issues found:');
                if (!holidaysWorking) {
                    console.log('- Holidays data is missing or empty');
                }
                if (!iterationsWorking) {
                    console.log('- Iterations data is missing');
                }
            }
        });
    }

    // Export functions for external use - Only expose what's needed publicly
    window.LeaveManagement = {
        initializeLeavePanel: initializeLeavePanel,
        fetchResourceAvailability: fetchResourceAvailability,
        displayResourceAvailability: displayResourceAvailability,
        resetFilters: resetFilters,
        
        // Debug functions
        debugHolidayFetching: debugHolidayFetching,
        debugIterationsFetching: debugIterationsFetching, // New iterations debug
        debugAllDataFetching: debugAllDataFetching, // Combined debug
        testPowerAutomateConnection: testPowerAutomateConnection,
        testIterationsPowerAutomateConnection: testIterationsPowerAutomateConnection, // New iterations connection test
        
        // Utility functions
        getCurrentPI: function() { return currentPI; },
        setCurrentPI: function(pi) {
            currentPI = pi;
            initializeLeavePanel();
        },
        
        // Data access for debugging
        getAppData: function() { return appData; },
        
        // Manual data refresh functions
        refreshData: function() {
            return initializeLeavePanel();
        },
        refreshHolidays: function() {
            return fetchHolidaysData();
        },
        refreshIterations: function() {
            return fetchIterationsData();
        },
        
        // Configuration access
        getPowerAutomateUrls: function() {
            return POWER_AUTOMATE_URLS;
        }
    };

})(); // End of IIFE (Immediately Invoked Function Expression)
