// ========== State Management ==========
const state = {
    diceRolls: [],
    coinFlips: [],
    stats: {
        diceCount: 0,
        coinCount: 0,
        headsCount: 0,
        tailsCount: 0
    }
};

// ========== DOM Elements ==========
const diceResult = document.getElementById('diceResult');
const coinResult = document.getElementById('coinResult');
const rollBtn = document.getElementById('rollBtn');
const flipBtn = document.getElementById('flipBtn');
const clearBtn = document.getElementById('clearBtn');
const historyList = document.getElementById('historyList');
const diceCount = document.getElementById('diceCount');
const coinCount = document.getElementById('coinCount');
const headsCount = document.getElementById('headsCount');
const tailsCount = document.getElementById('tailsCount');

// ========== Event Listeners ==========
rollBtn.addEventListener('click', rollDice);
flipBtn.addEventListener('click', flipCoin);
clearBtn.addEventListener('click', clearHistory);

// ========== Dice Logic ==========
function rollDice() {
    // Disable button during animation
    rollBtn.disabled = true;

    // Generate random number 1-6
    const result = Math.floor(Math.random() * 6) + 1;

    // Reset animation by removing the class
    diceResult.classList.remove('rolling');
    
    // Trigger reflow to reset animation
    void diceResult.offsetWidth;

    // Add rolling animation
    diceResult.classList.add('rolling');

    // Update result after animation completes
    setTimeout(() => {
        diceResult.textContent = result;
        diceResult.classList.remove('rolling');
        rollBtn.disabled = false;

        // Add to history and update stats
        addToHistory('Dice', result);
        state.stats.diceCount++;
        updateStats();
    }, 1200);
}

// ========== Coin Logic ==========
function flipCoin() {
    // Disable button during animation
    flipBtn.disabled = true;

    // Generate random heads/tails
    const result = Math.random() < 0.5 ? 'Heads' : 'Tails';
    const emoji = result === 'Heads' ? '👑' : '🔙';

    // Reset animation by removing the class
    coinResult.classList.remove('flipping');
    
    // Trigger reflow to reset animation
    void coinResult.offsetWidth;

    // Add flipping animation
    coinResult.classList.add('flipping');

    // Update result after animation completes
    setTimeout(() => {
        coinResult.textContent = emoji;
        coinResult.title = result;
        flipBtn.disabled = false;

        // Add to history and update stats
        addToHistory('Coin', result);
        state.stats.coinCount++;
        if (result === 'Heads') {
            state.stats.headsCount++;
        } else {
            state.stats.tailsCount++;
        }
        updateStats();
    }, 1500);
}

// ========== History Management ==========
function addToHistory(type, result) {
    const timestamp = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    });

    const historyEntry = {
        type: type,
        result: result,
        timestamp: timestamp
    };

    // Add to appropriate array
    if (type === 'Dice') {
        state.diceRolls.unshift(historyEntry);
        // Keep only last 20 entries
        if (state.diceRolls.length > 20) {
            state.diceRolls.pop();
        }
    } else {
        state.coinFlips.unshift(historyEntry);
        // Keep only last 20 entries
        if (state.coinFlips.length > 20) {
            state.coinFlips.pop();
        }
    }

    // Render history
    renderHistory();
}

function renderHistory() {
    // Combine both arrays and sort by most recent
    const allHistory = [
        ...state.diceRolls.map(item => ({ ...item, type: 'Dice' })),
        ...state.coinFlips.map(item => ({ ...item, type: 'Coin' }))
    ];

    // Sort by insertion order (most recent first)
    allHistory.sort((a, b) => {
        return state.diceRolls.indexOf(a) - state.diceRolls.indexOf(b) ||
               state.coinFlips.indexOf(a) - state.coinFlips.indexOf(b);
    });

    // If no history, show empty message
    if (allHistory.length === 0) {
        historyList.innerHTML = '<p class="empty-message">No results yet. Start rolling or flipping!</p>';
        return;
    }

    // Build history HTML
    historyList.innerHTML = '';
    
    // Combine and display all recent results (max 10 visible)
    const recentResults = [
        ...state.diceRolls.slice(0, 5),
        ...state.coinFlips.slice(0, 5)
    ].slice(0, 10);

    recentResults.forEach(entry => {
        const historyItem = document.createElement('div');
        historyItem.className = `history-item ${entry.type.toLowerCase()}`;
        
        const resultEmoji = entry.type === 'Dice' ? '🎲' : '🪙';
        const resultText = entry.type === 'Dice' 
            ? `Rolled a ${entry.result}` 
            : `${entry.result}`;

        historyItem.innerHTML = `
            <span class="history-item-text">${resultEmoji} ${resultText}</span>
            <span class="history-item-time">${entry.timestamp}</span>
        `;

        historyList.appendChild(historyItem);
    });
}

// ========== Stats Management ==========
function updateStats() {
    diceCount.textContent = state.stats.diceCount;
    coinCount.textContent = state.stats.coinCount;
    headsCount.textContent = state.stats.headsCount;
    tailsCount.textContent = state.stats.tailsCount;
}

// ========== Clear History ==========
function clearHistory() {
    // Confirm before clearing
    if (confirm('Are you sure you want to clear all history?')) {
        state.diceRolls = [];
        state.coinFlips = [];
        state.stats = {
            diceCount: 0,
            coinCount: 0,
            headsCount: 0,
            tailsCount: 0
        };

        // Reset results display
        diceResult.textContent = '?';
        coinResult.textContent = '?';

        // Update UI
        renderHistory();
        updateStats();
    }
}

// ========== Initialize ==========
document.addEventListener('DOMContentLoaded', () => {
    renderHistory();
    updateStats();
});
