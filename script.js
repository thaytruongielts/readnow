// Thay thế 'YOUR_API_KEY' bằng API key của bạn
const API_KEY = 'AIzaSyBQF_QNBE4MVghEHLhHtfuzxWAPB5zRvLU'; 
const API_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent';

// Lấy các phần tử DOM
const passageContainer = document.getElementById('passage-container');
const nextButton = document.getElementById('next-button');

// Lấy các phần tử cho từng câu hỏi
const questionSections = [
    {
        questionText: document.getElementById('question-1-text'),
        userAnswerTextarea: document.getElementById('user-answer-1'),
        submitButton: document.getElementById('submit-button-1'),
        feedbackSection: document.getElementById('feedback-1-section'),
        correctSentences: document.getElementById('correct-sentences-1')
    },
    {
        questionText: document.getElementById('question-2-text'),
        userAnswerTextarea: document.getElementById('user-answer-2'),
        submitButton: document.getElementById('submit-button-2'),
        feedbackSection: document.getElementById('feedback-2-section'),
        correctSentences: document.getElementById('correct-sentences-2')
    },
    {
        questionText: document.getElementById('question-3-text'),
        userAnswerTextarea: document.getElementById('user-answer-3'),
        submitButton: document.getElementById('submit-button-3'),
        feedbackSection: document.getElementById('feedback-3-section'),
        correctSentences: document.getElementById('correct-sentences-3')
    },
    {
        questionText: document.getElementById('question-4-text'),
        userAnswerTextarea: document.getElementById('user-answer-4'),
        submitButton: document.getElementById('submit-button-4'),
        feedbackSection: document.getElementById('feedback-4-section'),
        correctSentences: document.getElementById('correct-sentences-4')
    }
];

// Biến để lưu trữ dữ liệu bài tập hiện tại
let currentExercise = null;

// Hàm để hiển thị thông báo lỗi trên giao diện
function displayError(message) {
    const existingError = document.querySelector('.error-message');
    if (existingError) {
        existingError.textContent = message;
        return;
    }
    const errorMessage = document.createElement('div');
    errorMessage.className = 'error-message';
    errorMessage.textContent = message;
    errorMessage.style.color = 'red';
    errorMessage.style.marginBottom = '20px';
    passageContainer.parentElement.insertBefore(errorMessage, passageContainer);
}

// Hàm gọi API để tạo bài tập IELTS
async function generateIELTSExercise() {
    // Xóa thông báo lỗi cũ nếu có
    const existingError = document.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }

    try {
        const prompt = `
            Hãy tạo một bài đọc IELTS, một câu hỏi thuộc một trong các dạng sau: heading matching, multiple choice, true/false/not given, hoặc gap filling, và một câu hỏi phụ yêu cầu tìm 1-2 câu trong bài đọc chứa đáp án của câu hỏi chính.
            
            Dữ liệu trả về phải là một đối tượng JSON với cấu trúc sau:
            {
              "passage": "Nội dung bài đọc ở định dạng HTML (ví dụ: <p>...</p>).",
              "question": "Nội dung câu hỏi chính (ví dụ: 'Which of the following...').",
              "type": "Dạng câu hỏi (ví dụ: 'multiple choice').",
              "correctAnswer": "Đáp án đúng cho câu hỏi chính (ví dụ: 'A', 'True', hoặc 'câu trả lời điền vào chỗ trống').",
              "sourceSentences": "1-2 câu trích từ bài đọc chứa đáp án cho câu hỏi chính."
            }
            
            Đảm bảo bài đọc đủ dài và câu hỏi có tính học thuật, phù hợp với trình độ IELTS.
        `;

        const response = await fetch(`${API_ENDPOINT}?key=${API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: prompt
                    }]
                }]
            })
        });

        // Kiểm tra xem phản hồi có thành công không
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`API response error: ${response.status} - ${errorData.error.message}`);
        }

        const data = await response.json();
        
        // Kiểm tra cấu trúc dữ liệu phản hồi
        if (!data || !data.candidates || !data.candidates[0] || !data.candidates[0].content || !data.candidates[0].content.parts[0]) {
            throw new Error('Cấu trúc dữ liệu từ API không hợp lệ.');
        }

        const content = data.candidates[0].content.parts[0].text;
        
        // API có thể trả về code block markdown, cần parse nó
        const jsonString = content.replace(/```json\n|\n```/g, '');
        const exerciseData = JSON.parse(jsonString);
        
        return exerciseData;

    } catch (error) {
        console.error('Lỗi khi tạo bài đọc:', error);
        displayError(`Đã xảy ra lỗi khi tạo bài đọc: ${error.message}`);
        return null;
    }
}

// Hàm render bài tập lên giao diện
function renderExercise(exercise) {
    if (!exercise) {
        passageContainer.innerHTML = '';
        questionTextElement.textContent = '';
        return;
    }
    
    passageContainer.innerHTML = `<h2>Reading Passage</h2>` + exercise.passage;
    questionTextElement.textContent = exercise.question;
    userAnswerTextarea.value = '';
    feedbackSection.style.display = 'none';
}

// Hàm xử lý sự kiện khi ấn nút "Bài Mới"
nextButton.addEventListener('click', async () => {
    nextButton.disabled = true;
    passageContainer.innerHTML = 'Đang tạo bài tập...';
    
    currentExercise = await generateIELTSExercise();
    renderExercise(currentExercise);
    
    nextButton.disabled = false;
});

// Hàm xử lý sự kiện khi ấn nút "Nộp"
submitButton.addEventListener('click', () => {
    if (!currentExercise) return;
    
    // So sánh đáp án của học viên với đáp án đúng
    feedbackSection.style.display = 'block';
    correctSentencesElement.textContent = currentExercise.sourceSentences;
});

// Khởi chạy lần đầu khi trang load
nextButton.click();