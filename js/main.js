// Common utility functions
const utils = {
    showLoading: function() {
        document.getElementById('loading-screen').style.display = 'block';
    },
    
    hideLoading: function() {
        document.getElementById('loading-screen').style.display = 'none';
    },
    
    showNotification: function(message, type = 'success') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
};

// File upload handling
function initializeFileUpload() {
    const uploadArea = document.querySelector('.upload-area');
    const fileInput = document.querySelector('.file-input');
    
    if (uploadArea && fileInput) {
        uploadArea.addEventListener('click', () => {
            fileInput.click();
        });
        
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });
        
        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });
        
        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            handleFiles(files);
        });
        
        fileInput.addEventListener('change', (e) => {
            handleFiles(e.target.files);
        });
    }
}

function handleFiles(files) {
    if (files.length > 0) {
        const file = files[0];
        document.querySelector('.file-name').textContent = file.name;
        document.querySelector('.upload-area').classList.add('has-file');
    }
}

// Loading animation
function simulateAIProcessing() {
    const steps = document.querySelectorAll('.step-item');
    let currentStep = 0;
    
    function updateStep() {
        if (currentStep < steps.length) {
            steps[currentStep].classList.add('running');
            if (currentStep > 0) {
                steps[currentStep - 1].classList.remove('running');
                steps[currentStep - 1].classList.add('complete');
            }
            currentStep++;
            setTimeout(updateStep, 1000);
        } else {
            steps[steps.length - 1].classList.remove('running');
            steps[steps.length - 1].classList.add('complete');
            setTimeout(() => {
                window.location.href = 'results.html';
            }, 500);
        }
    }
    
    updateStep();
}

// Initialize tooltips and other UI elements
document.addEventListener('DOMContentLoaded', () => {
    initializeFileUpload();
    
    // Initialize submit handlers
    const submitButton = document.querySelector('.submit-button');
    if (submitButton) {
        submitButton.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = 'processing.html';
        });
    }
    
    // Initialize processing simulation
    if (document.querySelector('.loading-steps')) {
        simulateAIProcessing();
    }
});