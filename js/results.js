document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const submissionId = params.get('id');
    
    if (submissionId) {
        loadEvaluation(submissionId);
    } else {
        showError('Không tìm thấy kết quả đánh giá');
    }
});

// Load kết quả đánh giá
function loadEvaluation(submissionId) {
    const evaluation = JSON.parse(localStorage.getItem(`evaluation_${submissionId}`));
    const submissions = JSON.parse(localStorage.getItem('submissions')) || [];
    const submission = submissions.find(s => s.id === submissionId);
    
    if (!evaluation || !submission) {
        showError('Không tìm thấy kết quả đánh giá');
        return;
    }

    // Load thông tin bài tập
    const assignments = JSON.parse(localStorage.getItem('assignments')) || [];
    const assignment = assignments.find(a => a.id === submission.assignmentId);
    
    if (!assignment) {
        showError('Không tìm thấy thông tin bài tập');
        return;
    }

    // Hiển thị thông tin chung
    document.getElementById('assignment-name').textContent = assignment.name;
    document.getElementById('submission-time').textContent = formatDate(submission.submittedAt);
    document.getElementById('submission-file').textContent = submission.fileName;

    // Hiển thị điểm tổng
    document.getElementById('overall-score').textContent = evaluation.overallScore;
    updateScoreColor('overall-score', evaluation.overallScore);

    // Hiển thị điểm từng phần
    showCategoryResults('content', evaluation.categories.content);
    showCategoryResults('format', evaluation.categories.format);
    showCategoryResults('technical', evaluation.categories.technical);
}

// Hiển thị kết quả cho từng phần
function showCategoryResults(category, results) {
    // Hiển thị điểm
    const scoreElement = document.getElementById(`${category}-score`);
    scoreElement.textContent = results.score;
    updateScoreColor(scoreElement.id, results.score);

    // Hiển thị điểm mạnh
    const strengthsList = document.getElementById(`${category}-strengths`);
    strengthsList.innerHTML = '';
    results.strengths.forEach(strength => {
        const li = document.createElement('li');
        li.innerHTML = `<i class="fas fa-check"></i> ${strength}`;
        strengthsList.appendChild(li);
    });

    // Hiển thị điểm cần cải thiện
    const improvementsList = document.getElementById(`${category}-improvements`);
    improvementsList.innerHTML = '';
    results.improvements.forEach(improvement => {
        const li = document.createElement('li');
        li.innerHTML = `<i class="fas fa-arrow-right"></i> ${improvement}`;
        improvementsList.appendChild(li);
    });
}

// Cập nhật màu sắc cho điểm số
function updateScoreColor(elementId, score) {
    const element = document.getElementById(elementId);
    let colorClass = '';
    
    if (score >= 90) colorClass = 'score-excellent';
    else if (score >= 80) colorClass = 'score-good';
    else if (score >= 70) colorClass = 'score-fair';
    else colorClass = 'score-needs-work';

    element.className = `score ${colorClass}`;
}

// Utility functions
function formatDate(dateString) {
    const options = {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('vi-VN', options);
}

function showError(message) {
    // TODO: Implement nice error display
    alert(message);
}