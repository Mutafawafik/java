// Memory Game Implementation

const gridElement = document.getElementById('grid');
const movesElement = document.getElementById('moves');
const timerElement = document.getElementById('timer');
const restartButton = document.getElementById('restart');

const resultModal = document.getElementById('result-modal');
const finalTimeEl = document.getElementById('final-time');
const finalMovesEl = document.getElementById('final-moves');
const finalStarsEl = document.getElementById('final-stars');
const playAgainBtn = document.getElementById('play-again');
const closeModalBtn = document.getElementById('close-modal');

// 18 pairs -> 36 cards for a 6x6 grid. Adjust for responsiveness.
const EMOJIS = [
    '🍎','🍌','🍒','🍇','🍉','🍍','🥝','🍑','🍓',
    '🥑','🌽','🥕','🍆','🍅','🥔','🍄','🥥','🫐'
];

let deck = [];
let flippedCards = [];
let matchedCount = 0;
let moves = 0;
let timerId = null;
let timeRemaining = 300; // 5 minutes
let inputLocked = false;
let baseOptimalMoves = 0; // optimal moves if game completed perfectly

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function buildDeck() {
    const pairs = EMOJIS.slice(0); // 18 pairs
    const doubled = pairs.concat(pairs);
    shuffle(doubled);
    deck = doubled.map((symbol, index) => ({ id: index, symbol, matched: false }));
    baseOptimalMoves = pairs.length; // one move per pair if perfect play
}

function renderGrid() {
    gridElement.innerHTML = '';
    deck.forEach(card => {
        const cardEl = document.createElement('button');
        cardEl.className = 'card';
        cardEl.setAttribute('data-id', String(card.id));
        cardEl.setAttribute('aria-label', 'card');
        cardEl.innerHTML = `
            <div class="face front"></div>
            <div class="face back">${card.symbol}</div>
        `;
        cardEl.addEventListener('click', () => onCardClick(cardEl, card));
        gridElement.appendChild(cardEl);
    });
}

function startTimer() {
    clearInterval(timerId);
    timerId = setInterval(() => {
        timeRemaining -= 1;
        updateTimerDisplay();
        if (timeRemaining <= 0) {
            clearInterval(timerId);
            endGame('time');
        }
    }, 1000);
}

function updateTimerDisplay() {
    const m = Math.floor(timeRemaining / 60).toString().padStart(2, '0');
    const s = (timeRemaining % 60).toString().padStart(2, '0');
    timerElement.textContent = `${m}:${s}`;
}

function resetGame() {
    flippedCards = [];
    matchedCount = 0;
    moves = 0;
    inputLocked = false;
    timeRemaining = 300;
    movesElement.textContent = '0';
    updateTimerDisplay();
    buildDeck();
    renderGrid();
    startTimer();
}

function onCardClick(cardEl, card) {
    if (inputLocked) return;
    if (card.matched) return;
    if (flippedCards.some(c => c.id === card.id)) return;

    flipCard(cardEl);
    flippedCards.push({ card, el: cardEl });

    if (flippedCards.length === 2) {
        inputLocked = true;
        moves += 1; // 1 move = 2 clicks
        movesElement.textContent = String(moves);
        const [a, b] = flippedCards;
        if (a.card.symbol === b.card.symbol) {
            a.card.matched = true;
            b.card.matched = true;
            a.el.classList.add('matched');
            b.el.classList.add('matched');
            flippedCards = [];
            inputLocked = false;
            matchedCount += 1;
            if (matchedCount === baseOptimalMoves) {
                endGame('completed');
            }
        } else {
            setTimeout(() => {
                unflipCard(a.el);
                unflipCard(b.el);
                flippedCards = [];
                inputLocked = false;
            }, 700);
        }
    }
}

function flipCard(el) { el.classList.add('flipped'); }
function unflipCard(el) { el.classList.remove('flipped'); }

function computeStars(totalMoves, optimalMoves) {
    // 5 stars if moves == optimal
    // 4 stars if moves == optimal + 2
    // 3 stars if moves == optimal + 4, and so on
    if (totalMoves <= optimalMoves) return 5;
    const over = totalMoves - optimalMoves;
    const penaltySteps = Math.floor(over / 2); // every +2 moves reduces 1 star
    const stars = Math.max(1, 5 - penaltySteps);
    return stars;
}

function endGame(reason) {
    clearInterval(timerId);
    // Show modal with score and rating
    const m = Math.floor((300 - timeRemaining) / 60).toString().padStart(2, '0');
    const s = ((300 - timeRemaining) % 60).toString().padStart(2, '0');
    finalTimeEl.textContent = `${m}:${s}`;
    finalMovesEl.textContent = String(moves);
    const stars = computeStars(moves, baseOptimalMoves);
    finalStarsEl.textContent = '★★★★★'.slice(0, stars).padEnd(5, '☆');
    resultModal.classList.remove('hidden');
}

restartButton.addEventListener('click', resetGame);
playAgainBtn.addEventListener('click', () => { resultModal.classList.add('hidden'); resetGame(); });
closeModalBtn.addEventListener('click', () => { resultModal.classList.add('hidden'); });

// Initialize
resetGame();


