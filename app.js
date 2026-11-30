const STORAGE_BOOKS_KEY = 'almuallim_books_v2';
const STORAGE_QUESTIONS_KEY = 'almuallim_questions_v2';

let books = JSON.parse(localStorage.getItem(STORAGE_BOOKS_KEY)) || [];
let bookQuestionsMap = JSON.parse(localStorage.getItem(STORAGE_QUESTIONS_KEY)) || {};

let currentBookId = null;
let currentQuestionId = 1;
let points = 0;

// توليد مجموعة أسئلة أولية مناسبة للكتاب المرفوع حسب اسمه ومادته
function buildInitialQuestionsForBook(title, subject, grade) {
  const normalizedTitle = `${title} ${subject} ${grade}`.toLowerCase();

  if (normalizedTitle.includes('التاسع') || normalizedTitle.includes('لغتي') || normalizedTitle.includes('المنهج اليمني')) {
    return {
      1: {
        page: 14,
        text: `من خلال دراستك لكتاب (${title})، استخرج الفكرة الرئيسة للنص القرائي أو الدرس الافتتاحي وحدد دلالتها.`,
        answer: 'تتمثل الفكرة الرئيسة في إبراز القيمة التربوية واللغوية للنص وربط المعنى السياقي بألفاظ الدرس.',
        rule: 'تحديد الفكرة الرئيسة يعتمد على قراءة النص كاملاً، وربط العنوان بالمقاطع، واستخلاص المعنى الجامع دون إطالة مخلة.'
      },
      2: {
        page: 16,
        text: 'اذكر مرادف الكلمة وضدها في سياق جمل الدرس، ووضّح كيف يغيّر السياق دلالة اللفظة.',
        answer: 'يُحدَّد المرادف والضد بحسب موقع الكلمة في الجملة؛ لأن السياق اللغوي هو الذي يضبط المعنى الدقيق للفظ.',
        rule: 'المعنى المعجمي يتخصص بالسياق؛ فقد تحتمل الكلمة أكثر من معنى بحسب التركيب الذي ترد فيه.'
      },
      3: {
        page: 18,
        text: 'أعرب ما تحته خط أو استخرج أسلوباً لغوياً ورد في تدريبات الدرس مع بيان أثره في المعنى.',
        answer: 'يُستخرج التركيب اللغوي بدقة ويُبيَّن حكمه الإعرابي أو بلاغته وفق القاعدة المقررة في الدرس.',
        rule: 'الالتزام بقواعد الدرس المقرر في الكتاب هو المرجع الأساسي في الإعراب والتحليل اللغوي.'
      }
    };
  }

  return {
    1: {
      page: 10,
      text: `لخّص المفهوم الأساسي الوارد في أول درس من كتاب (${title}).`,
      answer: 'يُصاغ الملخص بذكر المصطلح الأساسي وتعريفه المباشر كما ورد في الكتاب.',
      rule: 'الاعتماد على تعريفات ومفاهيم الكتاب المقرر قبل التوسع في أي شروحات إضافية.'
    },
    2: {
      page: 12,
      text: 'استخرج مثالاً تطبيقياً من الدرس وبيّن وجه ارتباطه بالقاعدة أو الفكرة المقررة.',
      answer: 'يُختار مثال واضح من محتوى الدرس ويُربط مباشرة بالعنصر المطلوب في السؤال.',
      rule: 'ربط التطبيق العملي بالمثال الوارد في الكتاب يثبت الفهم ويمنع الخروج عن سياق الدرس.'
    }
  };
}

function saveState() {
  localStorage.setItem(STORAGE_BOOKS_KEY, JSON.stringify(books));
  localStorage.setItem(STORAGE_QUESTIONS_KEY, JSON.stringify(bookQuestionsMap));
}

document.addEventListener('DOMContentLoaded', () => {
  renderBooks();
});

function navigateTo(viewId) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(viewId).classList.add('active');

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.target === viewId);
  });
  playClickSound();
}

function toggleTheme() {
  document.body.classList.toggle('dark-theme');
  const isDark = document.body.classList.contains('dark-theme');
  document.getElementById('theme-toggle').textContent = isDark ? '☀️' : '🌙';
}

function renderBooks(filteredList = books) {
  const libraryGrid = document.getElementById('books-grid');
  const teacherList = document.getElementById('teacher-books-list');
  document.getElementById('total-books-count').textContent = books.length;

  if (!books.length) {
    libraryGrid.innerHTML = '<p style="color: var(--text-muted);">لا توجد كتب مضافة حالياً. أضف كتابك من لوحة المعلم.</p>';
    teacherList.innerHTML = '<p style="color: var(--text-muted);">لم تقم برفع أي كتب بعد. اضغط على (+ إضافة كتاب جديد) للبدء.</p>';
    return;
  }

  if (!filteredList.length) {
    libraryGrid.innerHTML = '<p style="color: var(--text-muted);">لا توجد نتائج مطابقة لبحثك الحالي.</p>';
  } else {
    libraryGrid.innerHTML = '';
    filteredList.forEach(book => {
      libraryGrid.innerHTML += `
        <div class="book-card">
          <div>
            <div class="book-meta">
              <span>📘 ${book.subject}</span> • <span>🎓 ${book.grade}</span>
            </div>
            <h3>${book.title}</h3>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-top: 6px;">
              الملف: ${book.fileName || 'ملف PDF'} | الصفحات: ${book.pagesCount}
            </p>
          </div>
          <div class="book-actions">
            <button class="btn btn-primary full-width" onclick="openBookWorkspace(${book.id})">📖 فتح البيئة التفاعلية</button>
          </div>
        </div>
      `;
    });
  }

  teacherList.innerHTML = '';
  books.forEach(book => {
    teacherList.innerHTML += `
      <div class="book-card">
        <div>
          <div class="book-meta">
            <span>${book.subject}</span> • <span>${book.grade}</span>
          </div>
          <h3>${book.title}</h3>
          <p style="color: var(--text-muted); font-size: 0.85rem; margin-top: 4px;">${book.fileName || ''}</p>
        </div>
        <div class="book-actions">
          <button class="btn btn-outline" onclick="openBookWorkspace(${book.id})">معاينة</button>
          <button class="btn btn-danger" onclick="deleteBook(${book.id})">🗑️ حذف الكتاب</button>
        </div>
      </div>
    `;
  });
}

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

function toggleAddBookModal(show) {
  document.getElementById('add-book-modal').classList.toggle('hidden', !show);
}

function handleAddBook(event) {
  event.preventDefault();
  const title = document.getElementById('book-name').value.trim();
  const subject = document.getElementById('book-subject').value;
  const grade = document.getElementById('book-grade').value.trim();
  const fileInput = document.getElementById('book-file');
  const fileName = fileInput.files[0] ? fileInput.files[0].name : 'book.pdf';

  const id = Date.now();
  const newBook = {
    id,
    title,
    subject,
    grade,
    fileName,
    lessonsCount: 6,
    pagesCount: 120
  };

  books.unshift(newBook);
  bookQuestionsMap[id] = buildInitialQuestionsForBook(title, subject, grade);
  saveState();

  renderBooks();
  toggleAddBookModal(false);
  event.target.reset();
  playSuccessSound();
  alert('تمت إضافة الكتاب وتهيئة أسئلته بنجاح!');
}

function deleteBook(bookId) {
  if (confirm('هل أنت متأكد من حذف هذا الكتاب وأسئلته من النظام؟')) {
    books = books.filter(b => b.id !== bookId);
    delete bookQuestionsMap[bookId];
    if (currentBookId === bookId) {
      currentBookId = null;
    }
    saveState();
    renderBooks();
  }
}

function renderQuestionButtons(questionsObj) {
  const container = document.querySelector('.question-numbers');
  const keys = Object.keys(questionsObj);
  container.innerHTML = '';

  keys.forEach((key, idx) => {
    const btn = document.createElement('button');
    btn.className = `q-num-btn ${idx === 0 ? 'active' : ''}`;
    btn.textContent = key;
    btn.onclick = () => selectQuestion(Number(key));
    container.appendChild(btn);
  });
}

function openBookWorkspace(bookId) {
  const book = books.find(b => b.id === bookId);
  if (!book) {
    alert('الكتاب غير موجود.');
    return;
  }

  currentBookId = bookId;
  if (!bookQuestionsMap[bookId]) {
    bookQuestionsMap[bookId] = buildInitialQuestionsForBook(book.title, book.subject, book.grade);
    saveState();
  }

  document.getElementById('active-book-title').textContent = `${book.title} (${book.grade})`;
  const questionsObj = bookQuestionsMap[bookId];
  renderQuestionButtons(questionsObj);

  const firstKey = Number(Object.keys(questionsObj)[0]);
  selectQuestion(firstKey);
  navigateTo('study-room');
}

function selectQuestion(num) {
  if (!currentBookId || !bookQuestionsMap[currentBookId]) return;
  const questionsObj = bookQuestionsMap[currentBookId];
  const qData = questionsObj[num];
  if (!qData) return;

  currentQuestionId = num;
  const keys = Object.keys(questionsObj).map(Number);

  document.querySelectorAll('.q-num-btn').forEach((btn, idx) => {
    btn.classList.toggle('active', keys[idx] === num);
  });

  document.querySelector('#question-card .card-tag').textContent = `السؤال رقم ${num} • صفحة ${qData.page}`;
  document.getElementById('question-text').textContent = qData.text;
  document.getElementById('answer-card').classList.add('hidden');
  document.getElementById('rule-card').classList.add('hidden');
  playClickSound();
}

function showSmartSolution() {
  if (!currentBookId || !bookQuestionsMap[currentBookId]) return;
  const qData = bookQuestionsMap[currentBookId][currentQuestionId];
  if (!qData) return;

  document.getElementById('answer-text').textContent = qData.answer;
  document.getElementById('rule-text').textContent = qData.rule;

  document.getElementById('answer-card').classList.remove('hidden');
  document.getElementById('rule-card').classList.remove('hidden');

  points += 10;
  document.getElementById('user-points').textContent = points;
  playSuccessSound();
}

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
