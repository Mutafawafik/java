// Simple Quiz with countdown and non-repeating random questions

const quizTimerEl = document.getElementById('quiz-timer');
const qText = document.getElementById('q-text');
const qChoices = document.getElementById('q-choices');
const nextBtn = document.getElementById('next');
const quizScoreEl = document.getElementById('quiz-score');

const QUESTIONS = [
    { q: 'Capital of France?', choices: ['Paris','Madrid','Berlin','Rome'], answer: 0 },
    { q: '2 + 2 = ?', choices: ['3','4','5','22'], answer: 1 },
    { q: 'Largest planet?', choices: ['Earth','Mars','Jupiter','Venus'], answer: 2 },
    { q: 'HTML stands for?', choices: ['Hyperlinks and Text Markup Language','Home Tool Markup Language','Hyper Text Markup Language','Hyperlinking Textual Management Language'], answer: 2 },
    { q: 'CSS used for?', choices: ['Structure','Styling','Database','Networking'], answer: 1 },
    { q: 'JS runs in?', choices: ['Browser','Database','Photoshop','Excel'], answer: 0 },
    { q: 'HTTP stands for?', choices: ['HyperText Transfer Protocol','High Text Transfer Process','HyperText Transit Port','Home Transfer Protocol'], answer: 0 },
    { q: 'Which is not a JS type?', choices: ['Number','String','Character','Boolean'], answer: 2 },
];

let timeLeft = 120; // 2 minutes
let timerId = null;
let score = 0;
let pool = [];
let currentIndex = -1;
let lock = false;

function startQuiz() {
    score = 0;
    quizScoreEl.textContent = '0';
    timeLeft = 120;
    pool = shuffle([...QUESTIONS]);
    nextQuestion();
    startTimer();
}

function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function startTimer() {
    clearInterval(timerId);
    timerId = setInterval(() => {
        timeLeft -= 1;
        updateTimer();
        if (timeLeft <= 0) {
            clearInterval(timerId);
            finishQuiz();
        }
    }, 1000);
}

function updateTimer() {
    const m = Math.floor(timeLeft / 60).toString().padStart(2, '0');
    const s = (timeLeft % 60).toString().padStart(2, '0');
    quizTimerEl.textContent = `${m}:${s}`;
}

function nextQuestion() {
    if (pool.length === 0) { finishQuiz(); return; }
    currentIndex = 0;
    const item = pool.shift();
    renderQuestion(item);
}

function renderQuestion(item) {
    lock = false;
    qText.textContent = item.q;
    qChoices.innerHTML = '';
    item.choices.forEach((choiceText, idx) => {
        const btn = document.createElement('button');
        btn.className = 'btn secondary';
        btn.textContent = choiceText;
        btn.addEventListener('click', () => {
            if (lock) return;
            lock = true;
            if (idx === item.answer) {
                btn.className = 'btn';
                score += 1;
                quizScoreEl.textContent = String(score);
            } else {
                btn.style.background = '#7f1d1d';
            }
        });
        qChoices.appendChild(btn);
    });
}

function finishQuiz() {
    qText.textContent = `Finished! Score: ${score}/${QUESTIONS.length}`;
    qChoices.innerHTML = '';
    nextBtn.disabled = true;
}

nextBtn.addEventListener('click', nextQuestion);

// init
updateTimer();
startQuiz();


