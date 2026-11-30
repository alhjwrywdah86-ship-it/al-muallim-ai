// بيانات الكتب المبدئية (محفوظة في ذاكرة المتصفح لتجربة الإضافة والحذف فوراً)
let books = JSON.parse(localStorage.getItem('almuallim_books')) || [
  {
    id: 1,
    title: 'قواعد اللغة العربية - الجزء الأول',
    subject: 'النحو',
    grade: 'الصف العاشر',
    lessonsCount: 12,
    pagesCount: 140
  },
  {
    id: 2,
    title: 'البلاغة الواضحة والتطبيقات',
    subject: 'البلاغة',
    grade: 'الصف الحادي عشر',
    lessonsCount: 8,
    pagesCount: 96
  }
];

// بيانات تجريبية لأسئلة درس المفعول المطلق
const sampleQuestions = {
  1: {
    text: 'استخرج المفعول المطلق من الجملة الآتية وبين نوعه: (انتصر الجيشُ انتصاراً عظيماً).',
    answer: 'المفعول المطلق: (انتصاراً) — نوعه: مبين للنوع؛ لأنه جاء موصوفاً بكلمة (عظيماً).',
    rule: 'المفعول المطلق المبين للنوع يُذكر بعد الفعل ويأتي موصوفاً أو مضافاً لبيان هيئة وقوع الفعل.'
  },
  2: {
    text: 'أعرب كلمة (اجتهاداً) في جملة: (اجتهد العاملُ اجتهاداً).',
    answer: 'اجتهاداً: مفعول مطلق مؤكد للفعل منصوب وعلامة نصبه الفتحة الظاهرة على آخره.',
    rule: 'إذا ذُكر المصدر من لفظ الفعل دون وصف أو إضافة بعده، فإنه يفيد توكيد الفعل.'
  },
  3: {
    text: 'حوّل المفعول المطلق في الجملة الآتية إلى مبين للعدد: (درتُ حول الملعب دوراناً).',
    answer: 'درتُ حول الملعب دورتينِ (أو: درتُ حول الملعب دوراتٍ).',
    rule: 'المفعول المطلق المبين للعدد يدل على عدد مرات وقوع الفعل مثل: سجدتُ سجدتين.'
  }
};

let currentQuestionId = 1;
let points = 0;

// تشغيل عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
  renderBooks();
});

// التنقل بين الأقسام
function navigateTo(viewId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(viewId).classList.add('active');

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.target === viewId);
  });
  playClickSound();
}

// تغيير المظهر (فاتح / داكن)
function toggleTheme() {
  document.body.classList.toggle('dark-theme');
  const isDark = document.body.classList.contains('dark-theme');
  document.getElementById('theme-toggle').textContent = isDark ? '☀️' : '🌙';
}

// عرض الكتب في المكتبة ولوحة المعلم
function renderBooks(filteredList = books) {
  const libraryGrid = document.getElementById('books-grid');
  const teacherList = document.getElementById('teacher-books-list');
  document.getElementById('total-books-count').textContent = books.length;

  libraryGrid.innerHTML = '';
  teacherList.innerHTML = '';

  filteredList.forEach(book => {
    // بطاقة المكتبة للطالب
    libraryGrid.innerHTML += `
      <div class="book-card">
        <div>
          <div class="book-meta">
            <span>📘 ${book.subject}</span> • <span>🎓 ${book.grade}</span>
          </div>
          <h3>${book.title}</h3>
          <p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 6px;">
            الدروس: ${book.lessonsCount} | الصفحات: ${book.pagesCount}
          </p>
        </div>
        <div class="book-actions">
          <button class="btn btn-primary full-width" onclick="openBookWorkspace(${book.id})">📖 فتح البيئة التفاعلية</button>
        </div>
      </div>
    `;

    // بطاقة لوحة المعلم (مع زر الحذف)
    teacherList.innerHTML += `
      <div class="book-card">
        <div>
          <div class="book-meta">
            <span>${book.subject}</span> • <span>${book.grade}</span>
          </div>
          <h3>${book.title}</h3>
        </div>
        <div class="book-actions">
          <button class="btn btn-outline" onclick="openBookWorkspace(${book.id})">معاينة</button>
          <button class="btn btn-danger" onclick="deleteBook(${book.id})">🗑️ حذف الكتاب</button>
        </div>
      </div>
    `;
  });
}

// تصفية الكتب
function filterBooks() {
  const query = document.getElementById('search-input').value.toLowerCase();
  const subject = document.getElementById('subject-filter').value;

  const filtered = books.filter(book => {
    const matchesText = book.title.toLowerCase().includes(query) || book.grade.toLowerCase().includes(query);
    const matchesSubject = subject === 'all' || book.subject === subject;
    return matchesText && matchesSubject;
  });

  renderBooks(filtered);
}

// فتح نافذة إضافة كتاب
function toggleAddBookModal(show) {
  document.getElementById('add-book-modal').classList.toggle('hidden', !show);
}

// إضافة كتاب جديد
function handleAddBook(event) {
  event.preventDefault();
  const title = document.getElementById('book-name').value;
  const subject = document.getElementById('book-subject').value;
  const grade = document.getElementById('book-grade').value;

  const newBook = {
    id: Date.now(),
    title,
    subject,
    grade,
    lessonsCount: Math.floor(Math.random() * 10) + 6,
    pagesCount: Math.floor(Math.random() * 120) + 60
  };

  books.unshift(newBook);
  localStorage.setItem('almuallim_books', JSON.stringify(books));
  renderBooks();
  toggleAddBookModal(false);
  event.target.reset();
  playSuccessSound();
  alert('تمت إضافة الكتاب بنجاح إلى مكتبتك التعليمية!');
}

// حذف كتاب
function deleteBook(bookId) {
  if (confirm('هل أنت متأكد من حذف هذا الكتاب نهائياً من مكتبتك؟')) {
    books = books.filter(b => b.id !== bookId);
    localStorage.setItem('almuallim_books', JSON.stringify(books));
    renderBooks();
  }
}

// فتح بيئة التعلم لكتاب محدد
function openBookWorkspace(bookId) {
  const book = books.find(b => b.id === bookId);
  if (!book) return;
  document.getElementById('active-book-title').textContent = book.title;
  selectQuestion(1);
  navigateTo('study-room');
}

// اختيار رقم السؤال
function selectQuestion(num) {
  currentQuestionId = num;
  document.querySelectorAll('.q-num-btn').forEach((btn, idx) => {
    btn.classList.toggle('active', idx + 1 === num);
  });

  document.getElementById('question-text').textContent = sampleQuestions[num].text;
  document.getElementById('answer-card').classList.add('hidden');
  document.getElementById('rule-card').classList.add('hidden');
  playClickSound();
}

// إظهار الحل الذكي والقاعدة
function showSmartSolution() {
  const qData = sampleQuestions[currentQuestionId];
  document.getElementById('answer-text').textContent = qData.answer;
  document.getElementById('rule-text').textContent = qData.rule;

  document.getElementById('answer-card').classList.remove('hidden');
  document.getElementById('rule-card').classList.remove('hidden');

  points += 10;
  document.getElementById('user-points').textContent = points;
  playSuccessSound();
}

// القراءة الصوتية العربية (اقرأ لي)
function speakText() {
  if (!('speechSynthesis' in window)) {
    alert('متصفحك لا يدعم القراءة الصوتية.');
    return;
  }
  window.speechSynthesis.cancel();
  const textToRead = document.getElementById('question-text').textContent;
  const utterance = new SpeechSynthesisUtterance(textToRead);
  utterance.lang = 'ar-SA';
  utterance.rate = 0.95;
  window.speechSynthesis.speak(utterance);
}

// مؤثرات صوتية برمجية خفيفة (بدون الحاجة لملفات خارجية)
function playClickSound() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = 520;
  gain.gain.value = 0.05;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.06);
}

function playSuccessSound() {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.setValueAtTime(523.25, ctx.currentTime);
  osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
  gain.gain.value = 0.08;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.25);
}
