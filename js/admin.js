// Khởi tạo Local Storage nếu chưa có
function initializeStorage() {
    if (!localStorage.getItem('assignments')) {
        localStorage.setItem('assignments', JSON.stringify([]));
    }
    if (!localStorage.getItem('resources')) {
        localStorage.setItem('resources', JSON.stringify({
            documents: [],
            templates: [],
            rubrics: []
        }));
    }
}

// Quản lý bài tập
let currentAssignmentId = null;
let currentRubricType = 'content';

function showCreateAssignmentModal() {
    currentAssignmentId = null;
    document.getElementById('modalTitle').textContent = 'Tạo Bài tập Mới';
    document.getElementById('assignmentForm').reset();
    document.getElementById('assignmentModal').style.display = 'block';
}

function editAssignment(id) {
    currentAssignmentId = id;
    const assignments = JSON.parse(localStorage.getItem('assignments'));
    const assignment = assignments.find(a => a.id === id);
    
    if (assignment) {
        document.getElementById('modalTitle').textContent = 'Chỉnh sửa Bài tập';
        document.getElementById('assignmentName').value = assignment.name;
        document.getElementById('assignmentType').value = assignment.type;
        // Load rubrics
        loadRubrics(assignment.rubrics);
        document.getElementById('assignmentModal').style.display = 'block';
    }
}

function saveAssignment() {
    const form = document.getElementById('assignmentForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    const assignmentData = {
        id: currentAssignmentId || Date.now().toString(),
        name: document.getElementById('assignmentName').value,
        type: document.getElementById('assignmentType').value,
        sampleFile: document.getElementById('sampleFileName').textContent,
        rubrics: collectRubrics(),
        createdAt: new Date().toISOString(),
        status: 'active'
    };

    let assignments = JSON.parse(localStorage.getItem('assignments'));
    
    if (currentAssignmentId) {
        assignments = assignments.map(a => 
            a.id === currentAssignmentId ? assignmentData : a
        );
    } else {
        assignments.push(assignmentData);
    }

    localStorage.setItem('assignments', JSON.stringify(assignments));
    closeModal('assignmentModal');
    loadAssignments();
    
    // Simulate AI training
    showTrainingProgress(assignmentData.id);
}

function deleteAssignment(id) {
    if (confirm('Bạn có chắc muốn xóa bài tập này?')) {
        let assignments = JSON.parse(localStorage.getItem('assignments'));
        assignments = assignments.filter(a => a.id !== id);
        localStorage.setItem('assignments', JSON.stringify(assignments));
        loadAssignments();
    }
}

// Quản lý nguồn tri thức
function showResourceManagerModal() {
    loadResources('documents');
    document.getElementById('resourceModal').style.display = 'block';
}

function switchResourceTab(type) {
    document.querySelectorAll('.resource-tabs .tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    loadResources(type);
}

function loadResources(type) {
    const resources = JSON.parse(localStorage.getItem('resources'));
    const resourceList = document.getElementById('resourceList');
    resourceList.innerHTML = '';

    resources[type].forEach(resource => {
        const resourceElement = document.createElement('div');
        resourceElement.className = 'resource-item';
        resourceElement.innerHTML = `
            <div class="resource-info">
                <h4>${resource.name}</h4>
                <p>${resource.description}</p>
            </div>
            <div class="resource-actions">
                <button onclick="editResource('${type}', ${resource.id})">Sửa</button>
                <button onclick="deleteResource('${type}', ${resource.id})">Xóa</button>
            </div>
        `;
        resourceList.appendChild(resourceElement);
    });
}

// File upload handling
function handleFileUpload(event, type) {
    const file = event.target.files[0];
    if (file) {
        // In a real application, you would upload the file to a server here
        // For demo, we'll just store the filename
        document.getElementById(`${type}FileName`).textContent = file.name;
    }
}

// Rubrics management
function switchRubricTab(type) {
    currentRubricType = type;
    document.querySelectorAll('.rubric-tabs .tab').forEach(tab => {
        tab.classList.remove('active');
    });
    event.target.classList.add('active');
    loadRubrics();
}

function addRubricItem() {
    const rubricsContainer = document.getElementById('rubricsList');
    const rubricItem = document.createElement('div');
    rubricItem.className = 'rubric-item';
    rubricItem.innerHTML = `
        <input type="text" placeholder="Nhập tiêu chí đánh giá...">
        <input type="number" placeholder="Điểm" min="0" max="10" step="0.5">
        <button type="button" onclick="this.parentElement.remove()">×</button>
    `;
    rubricsContainer.appendChild(rubricItem);
}

function collectRubrics() {
    const rubrics = {
        content: [],
        format: [],
        technical: []
    };
    
    document.querySelectorAll('.rubric-item').forEach(item => {
        const description = item.querySelector('input[type="text"]').value;
        const score = item.querySelector('input[type="number"]').value;
        if (description && score) {
            rubrics[currentRubricType].push({
                description,
                score: parseFloat(score)
            });
        }
    });
    
    return rubrics;
}

// UI Helpers
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function filterAssignments(searchText = '') {
    const typeFilter = document.getElementById('filterType').value;
    const assignments = JSON.parse(localStorage.getItem('assignments'));
    
    const filtered = assignments.filter(assignment => {
        const matchesType = typeFilter === 'all' || assignment.type === typeFilter;
        const matchesSearch = assignment.name.toLowerCase().includes(searchText.toLowerCase());
        return matchesType && matchesSearch;
    });
    
    displayAssignments(filtered);
}

function displayAssignments(assignments) {
    const container = document.getElementById('assignmentsList');
    container.innerHTML = '';
    
    assignments.forEach(assignment => {
        const template = document.getElementById('assignmentCardTemplate');
        const card = template.content.cloneNode(true);
        
        // Fill in the card data
        card.querySelector('.assignment-card').dataset.id = assignment.id;
        card.querySelector('.card-badge').textContent = getTypeLabel(assignment.type);
        card.querySelector('h3').textContent = assignment.name;
        card.querySelector('.file-type span').textContent = getFileTypeText(assignment.type);
        card.querySelector('.rubric-count span').textContent = 
            `${countRubrics(assignment.rubrics)} tiêu chí`;
        
        // Set up event listeners
        card.querySelector('.edit-btn').onclick = () => editAssignment(assignment.id);
        card.querySelector('.preview-btn').onclick = () => previewAssignment(assignment.id);
        card.querySelector('.delete-btn').onclick = () => deleteAssignment(assignment.id);
        
        container.appendChild(card);
    });
}

// Helpers
function getTypeLabel(type) {
    const labels = {
        document: 'Văn bản',
        image: 'Hình ảnh',
        spreadsheet: 'Bảng tính'
    };
    return labels[type] || type;
}

function getFileTypeText(type) {
    const types = {
        document: '.doc, .docx',
        image: '.jpg, .png',
        spreadsheet: '.xlsx, .xls'
    };
    return types[type] || '';
}

function countRubrics(rubrics) {
    return Object.values(rubrics).reduce((total, arr) => total + arr.length, 0);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeStorage();
    loadAssignments();
});