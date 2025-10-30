// Khởi tạo các biến toàn cục
let currentAssignmentType = '';
let allowedFileTypes = {
    'cv': ['.doc', '.docx'],
    'logo': ['.jpg', '.png']
};

// Cập nhật giao diện khi chọn loại bài tập
function updateUploadSection() {
    const select = document.getElementById('assignment-select');
    const descriptionDiv = document.getElementById('assignment-description');
    const uploadSection = document.querySelector('.upload-section');
    const formActions = document.querySelector('.form-actions');
    const submitButton = document.querySelector('.submit-button');
    
    currentAssignmentType = select.value;
    
    // Ẩn/hiện các phần tương ứng
    if (currentAssignmentType) {
        descriptionDiv.style.display = 'block';
        uploadSection.style.display = 'block';
        formActions.style.display = 'block';
        
        // Ẩn tất cả các mô tả
        document.querySelectorAll('.description-content').forEach(desc => {
            desc.style.display = 'none';
        });
        
        // Hiện mô tả tương ứng
        document.getElementById(`${currentAssignmentType}-description`).style.display = 'block';
        
        // Cập nhật thông báo loại file cho phép
        const fileTypeHint = document.querySelector('.file-type-hint');
        fileTypeHint.textContent = `File cho phép: ${allowedFileTypes[currentAssignmentType].join(', ')}`;
        
        // Reset file đã chọn
        document.getElementById('file-input').value = '';
        document.querySelector('.file-name').textContent = '';
        submitButton.disabled = true;
    } else {
        descriptionDiv.style.display = 'none';
        uploadSection.style.display = 'none';
        formActions.style.display = 'none';
    }
}

// Xử lý khi file được chọn
function handleFileSelection(file) {
    const fileExt = '.' + file.name.split('.').pop().toLowerCase();
    const isValidType = allowedFileTypes[currentAssignmentType].includes(fileExt);
    const submitButton = document.querySelector('.submit-button');
    const fileName = document.querySelector('.file-name');
    
    if (isValidType) {
        fileName.textContent = file.name;
        fileName.className = 'file-name valid';
        submitButton.disabled = false;
    } else {
        fileName.textContent = `File không hợp lệ. Vui lòng chọn file ${allowedFileTypes[currentAssignmentType].join(' hoặc ')}`;
        fileName.className = 'file-name invalid';
        submitButton.disabled = true;
    }
}

// Khởi tạo các event listeners
document.addEventListener('DOMContentLoaded', function() {
    const uploadArea = document.getElementById('upload-area');
    const fileInput = document.getElementById('file-input');
    const submitButton = document.querySelector('.submit-button');
    
    // Xử lý kéo thả file
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', function() {
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            handleFileSelection(e.dataTransfer.files[0]);
        }
    });
    
    // Xử lý chọn file qua input
    fileInput.addEventListener('change', function() {
        if (this.files.length) {
            handleFileSelection(this.files[0]);
        }
    });
    
    // Xử lý nút submit
    submitButton.addEventListener('click', function() {
        if (!submitButton.disabled) {
            // Chuyển đến trang xử lý
            window.location.href = 'processing.html';
        }
    });
});