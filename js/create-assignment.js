// Các hàm xử lý giao diện tạo bài tập
let currentTab = 'content';

// Cập nhật thông báo loại file cho phép
function updateFileTypeHints() {
    const typeSelect = document.getElementById('assignment-type');
    const fileTypeHint = document.getElementById('file-type-hint');
    
    if (typeSelect.value === 'document') {
        fileTypeHint.textContent = 'File cho phép: .doc, .docx';
    } else if (typeSelect.value === 'image') {
        fileTypeHint.textContent = 'File cho phép: .jpg, .png';
    } else {
        fileTypeHint.textContent = '';
    }
}

// Chuyển đổi tab tiêu chí
function switchTab(tabName) {
    // Cập nhật nút tab
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent.toLowerCase().includes(tabName)) {
            btn.classList.add('active');
        }
    });
    
    // Ẩn/hiện nội dung tab
    document.querySelectorAll('.rubrics-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    currentTab = tabName;
}

// Thêm tiêu chí mới
function addRubricItem(tabName) {
    const container = document.getElementById(`${tabName}-rubrics`);
    const newItem = document.createElement('div');
    newItem.className = 'rubric-item';
    newItem.innerHTML = `
        <input type="text" class="form-control" placeholder="Nhập tiêu chí ${tabName}...">
        <button type="button" class="btn btn-icon" onclick="removeRubricItem(this)">×</button>
    `;
    container.appendChild(newItem);
}

// Xóa tiêu chí
function removeRubricItem(button) {
    button.parentElement.remove();
}

// Xử lý tải file
document.addEventListener('DOMContentLoaded', function() {
    const uploadArea = document.getElementById('sample-upload');
    const fileInput = document.getElementById('sample-file');
    
    // Xử lý kéo thả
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
        handleFile(e.dataTransfer.files[0]);
    });
    
    // Xử lý chọn file
    fileInput.addEventListener('change', function() {
        if (this.files.length > 0) {
            handleFile(this.files[0]);
        }
    });
});

// Xử lý file được chọn
function handleFile(file) {
    const fileName = document.querySelector('.file-name');
    const typeSelect = document.getElementById('assignment-type');
    
    // Kiểm tra loại file
    const ext = file.name.split('.').pop().toLowerCase();
    let isValid = false;
    
    if (typeSelect.value === 'document') {
        isValid = ['doc', 'docx'].includes(ext);
    } else if (typeSelect.value === 'image') {
        isValid = ['jpg', 'jpeg', 'png'].includes(ext);
    }
    
    if (isValid) {
        fileName.textContent = `Đã chọn: ${file.name}`;
        fileName.className = 'file-name valid';
    } else {
        fileName.textContent = 'File không hợp lệ! Vui lòng chọn đúng định dạng.';
        fileName.className = 'file-name invalid';
    }
}

// Lưu và huấn luyện AI
function saveAndTrain() {
    // Thu thập dữ liệu
    const data = {
        name: document.getElementById('assignment-name').value,
        type: document.getElementById('assignment-type').value,
        rubrics: {
            content: getRubrics('content'),
            format: getRubrics('format'),
            technical: getRubrics('technical')
        }
    };
    
    // Kiểm tra dữ liệu
    if (!validateData(data)) {
        utils.showNotification('Vui lòng điền đầy đủ thông tin!', 'error');
        return;
    }
    
    // Hiển thị loading
    utils.showNotification('Đang lưu và huấn luyện AI...', 'info');
    
    // Giả lập quá trình huấn luyện
    setTimeout(() => {
        utils.showNotification('Đã lưu và huấn luyện AI thành công!', 'success');
        setTimeout(() => {
            window.location.href = 'admin-dashboard.html';
        }, 1000);
    }, 2000);
}

// Lấy danh sách tiêu chí từ một tab
function getRubrics(tabName) {
    const items = document.querySelectorAll(`#${tabName}-rubrics .rubric-item input`);
    return Array.from(items).map(input => input.value).filter(val => val.trim() !== '');
}

// Kiểm tra dữ liệu trước khi lưu
function validateData(data) {
    if (!data.name || !data.type) return false;
    if (!document.querySelector('.file-name.valid')) return false;
    
    const totalRubrics = [
        ...data.rubrics.content,
        ...data.rubrics.format,
        ...data.rubrics.technical
    ].length;
    
    return totalRubrics > 0;
}