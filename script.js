// Temel Oyun Değişkenleri
let deck = []; // Tüm kartlar
let player1Board = [];
let player2Board = [];
let discardPile = [];
let currentPlayer = 0; // 0 for Player 1, 1 for Player 2
// Güncellenmiş gameState durumları
let gameState = 'initial-load'; // 'initial-load', 'waiting-for-start', 'turn-start', 'card-drawn', 'forcing-open-card', 'round-end-pending-other-player-turn', 'game-over', 'round-ended-and-waiting-new-round'

let drawnCard = null; // Çekme destesinden çekilen kart

// Tur sonu ile ilgili değişkenler
let roundEndingPlayer = null; // Turu bitiren oyuncunun indeksi (0 veya 1)
let roundEndedByOpeningAllCards = false; // Bir oyuncu tüm kartlarını açarak turu bitirdiyse true

// HTML Elementleri
const player1BoardElem = document.getElementById('player1-board');
const player2BoardElem = document.getElementById('player2-board');
const player1ScoreElem = document.getElementById('player1-score'); // Mevcut tur puanı
const player2ScoreElem = document.getElementById('player2-score');
const player1TotalScoreElem = document.getElementById('player1-total-score'); // Toplam puan
const player2TotalScoreElem = document.getElementById('player2-total-score');
const drawDeckElem = document.getElementById('draw-deck');
const discardDeckTopCardElem = document.getElementById('discard-top-card');
const startGameBtn = document.getElementById('startGameBtn');
const gameMessageElem = document.getElementById('game-message');

// Genel puanları tutmak için
let player1TotalScore = 0;
let player2TotalScore = 0;

// --- Oyun Fonksiyonları ---

// Kart Destesini Oluştur
function createDeck() {
    deck = [];
    const cardValues = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const cardCounts = {
        '-2': 5, '-1': 10, '0': 15,
        '1': 10, '2': 10, '3': 10, '4': 10,
        '5': 10, '6': 10, '7': 10, '8': 10,
        '9': 10, '10': 10, '11': 10, '12': 10
    };

    for (const val of cardValues) {
        for (let i = 0; i < cardCounts[val.toString()]; i++) {
            deck.push(val);
        }
    }
    shuffleDeck();
}

// Kart Destesini Karıştır
function shuffleDeck() {
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
}

// Kartları Dağıt
function dealCards() {
    player1Board = Array(12).fill(null).map(() => ({ value: deck.pop(), faceUp: false, index: -1, isRemoved: false }));
    player2Board = Array(12).fill(null).map(() => ({ value: deck.pop(), faceUp: false, index: -1, isRemoved: false }));

    player1Board.forEach((card, i) => card.index = i);
    player2Board.forEach((card, i) => card.index = i);

    openRandomCards(player1Board, 2);
    openRandomCards(player2Board, 2);

    discardPile = [deck.pop()];
    updateDiscardDeck();
}

// Rastgele kartları aç (başlangıçta)
function openRandomCards(board, count) {
    let openedCount = 0;
    while (openedCount < count) {
        const randomIndex = Math.floor(Math.random() * board.length);
        if (!board[randomIndex].faceUp) {
            board[randomIndex].faceUp = true;
            openedCount++;
        }
    }
}

// Kartları HTML'e Render Et
function renderBoard(board, element, isActive) {
    element.innerHTML = '';
    board.forEach((card, index) => {
        const cardDiv = document.createElement('div');
        cardDiv.classList.add('card');
        cardDiv.dataset.index = index;

        if (card.isRemoved) {
            cardDiv.classList.add('removed');
            cardDiv.textContent = '';
            cardDiv.style.backgroundColor = '#444';
            cardDiv.style.borderColor = '#333';
        } else if (card.faceUp) {
            cardDiv.classList.add('face-up');
            cardDiv.textContent = card.value;
            if (card.value < 0) cardDiv.classList.add('negative');
            else if (card.value === 0) cardDiv.classList.add('zero');
            else {
                cardDiv.classList.remove('negative', 'zero');
            }
        } else {
            cardDiv.classList.add('face-down');
            cardDiv.textContent = '';
            cardDiv.classList.remove('negative', 'zero');
        }

        // Sadece aktif oyuncu veya son hamle hakkı olan oyuncu tıklayabilmeli
        if (isActive && !card.isRemoved) {
            if (
                (drawnCard !== null && gameState === 'card-drawn') ||
                (drawnCard === null && gameState === 'forcing-open-card' && !card.faceUp) ||
                (drawnCard === null && gameState === 'round-end-pending-other-player-turn' && !card.faceUp)
            ) {
                cardDiv.addEventListener('click', () => handleCardClick(cardDiv, card, index));
            }
        }
        element.appendChild(cardDiv);
    });
}

// Tahtaları Güncelle
function updateBoards() {
    // Son hamle durumunda, sadece son hamle hakkı olan oyuncunun kartları tıklanabilir olmalı
    const isLastMoveP1 = gameState === 'round-end-pending-other-player-turn' && currentPlayer === 0;
    const isLastMoveP2 = gameState === 'round-end-pending-other-player-turn' && currentPlayer === 1;

    renderBoard(player1Board, player1BoardElem, currentPlayer === 0 || isLastMoveP1);
    renderBoard(player2Board, player2BoardElem, currentPlayer === 1 || isLastMoveP2);
}

// Atma Destesini Güncelle
function updateDiscardDeck() {
    if (discardPile.length > 0) {
        const topCard = discardPile[discardPile.length - 1];
        discardDeckTopCardElem.textContent = topCard;
        discardDeckTopCardElem.classList.remove('face-down');
        discardDeckTopCardElem.classList.add('face-up');
        if (topCard < 0) discardDeckTopCardElem.classList.add('negative');
        else discardDeckTopCardElem.classList.remove('negative');
        if (topCard === 0) discardDeckTopCardElem.classList.add('zero');
        else discardDeckTopCardElem.classList.remove('zero');
    } else {
        discardDeckTopCardElem.textContent = '';
        discardDeckTopCardElem.classList.remove('face-up', 'negative', 'zero');
        discardDeckTopCardElem.classList.add('face-down');
    }
}

// Puanları Hesapla ve Güncelle (Bu fonksiyon sadece tur içi anlık puanı gösterir)
function calculateCurrentBoardScore(board) {
    let score = 0;
    const boardMatrix = [];
    for (let i = 0; i < 3; i++) { // 3 sıra
        boardMatrix.push([]);
        for (let j = 0; j < 4; j++) { // 4 sütun
            const cardIndex = i * 4 + j;
            boardMatrix[i].push(board[cardIndex].isRemoved ? null : (board[cardIndex].faceUp ? board[cardIndex].value : null));
        }
    }

    for (let j = 0; j < 4; j++) { // 4 sütun
        const colValues = [boardMatrix[0][j], boardMatrix[1][j], boardMatrix[2][j]];

        let allColCardsAreOpenAndSame = true;
        let firstVal = null;

        if (colValues[0] !== null) {
            firstVal = colValues[0];
        } else {
            allColCardsAreOpenAndSame = false;
        }

        for(let i = 1; i < 3; i++) {
            if (colValues[i] === null || colValues[i] !== firstVal) {
                allColCardsAreOpenAndSame = false;
                break;
            }
        }

        if (allColCardsAreOpenAndSame && firstVal !== null) {
            // Sütun kaldırıldı, 0 puan
        } else {
            colValues.forEach(val => {
                if (val !== null) {
                    score += val;
                }
            });
        }
    }
    return score;
}


// Tur puanlarını hesapla ve genel toplamı güncelle
function calculateRoundScore(board) {
    let roundScore = 0;
    const boardMatrix = [];
    for (let i = 0; i < 3; i++) { // 3 sıra
        boardMatrix.push([]);
        for (let j = 0; j < 4; j++) { // 4 sütun
            const cardIndex = i * 4 + j;
            boardMatrix[i].push(board[cardIndex].isRemoved ? null : board[cardIndex].value);
        }
    }

    for (let j = 0; j < 4; j++) { // 4 sütun
        const colValues = [boardMatrix[0][j], boardMatrix[1][j], boardMatrix[2][j]];

        let allColCardsAreSame = true;
        let firstVal = null;

        if (colValues[0] !== null) {
            firstVal = colValues[0];
        } else {
            allColCardsAreSame = false;
        }

        for(let i = 1; i < 3; i++) {
            if (colValues[i] === null || colValues[i] !== firstVal) {
                allColCardsAreSame = false;
                break;
            }
        }

        if (allColCardsAreSame && firstVal !== null) {
            // Sütun kaldırıldı, 0 puan
        } else {
            colValues.forEach(val => {
                if (val !== null) {
                    roundScore += val;
                }
            });
        }
    }
    return roundScore;
}


function updateScores() {
    player1ScoreElem.textContent = calculateCurrentBoardScore(player1Board);
    player2ScoreElem.textContent = calculateCurrentBoardScore(player2Board);
    player1TotalScoreElem.textContent = player1TotalScore;
    player2TotalScoreElem.textContent = player2TotalScore;
}

// Oyuncuyu Değiştir
function switchPlayer() {
    if (gameState === 'round-end-pending-other-player-turn') {
        // Son hamle yapıldı, turu sonlandır
        endRound();
    } else if (gameState === 'round-end-pending-current-player-turn') {
        currentPlayer = 1 - currentPlayer;
        gameMessageElem.textContent = `Sıra Oyuncu ${currentPlayer + 1}'de (Son Hamle)! Desteden kart çek veya atma destesinden al.`;
        gameState = 'round-end-pending-other-player-turn'; // Diğer oyuncunun son hamlesi
        resetTurnState();
        updateBoards(); // Tahtayı diğer oyuncu için tıklanabilir yap
    } else {
        currentPlayer = 1 - currentPlayer;
        gameMessageElem.textContent = `Sıra Oyuncu ${currentPlayer + 1}'de! Desteden kart çek veya atma destesinden al.`;
        gameState = 'turn-start';
        resetTurnState();
        updateBoards();
    }
}

// Tur durumunu sıfırla
function resetTurnState() {
    drawnCard = null;
    document.querySelectorAll('.card.selected').forEach(card => card.classList.remove('selected'));
}

// --- Etkinlik İşleyiciler ---

// Oyuna Başla Butonu
startGameBtn.addEventListener('click', () => {
    if (gameState === 'initial-load' || gameState === 'game-over' || gameState === 'waiting-for-start' || gameState === 'round-ended-and-waiting-new-round') {
        startGame();
    }
});

// Oyun Başlatma/Yeni Tur Başlatma
function startGame() {
    // Sadece yeni oyunda puanları sıfırla
    if (gameState === 'initial-load' || gameState === 'game-over') {
        player1TotalScore = 0;
        player2TotalScore = 0;
        player1TotalScoreElem.textContent = 0;
        player2TotalScoreElem.textContent = 0;
    }
    player1ScoreElem.textContent = 0;
    player2ScoreElem.textContent = 0;

    createDeck();
    dealCards();
    updateBoards();
    updateScores();
    currentPlayer = 0;
    gameMessageElem.textContent = `Oyuncu ${currentPlayer + 1} başlıyor! Desteden kart çek veya atma destesinden al.`;
    startGameBtn.disabled = true;
    gameState = 'turn-start';
    roundEndingPlayer = null;
    roundEndedByOpeningAllCards = false;
    drawnCard = null;
}


// Çekme Destesine Tıklama
drawDeckElem.addEventListener('click', () => {
    // Son hamle durumunda da çekebilmeli
    if ((gameState === 'turn-start' || gameState === 'round-end-pending-other-player-turn') && deck.length > 0) {
        drawnCard = deck.pop();
        gameMessageElem.textContent = `Desteden ${drawnCard} çektin. Bir kartınla değiştir (tıklayarak) veya kartı atma destesine at ve kapalı kart aç (Atma destesine tekrar tıkla).`;
        gameState = 'card-drawn'; // Kart çekildi, şimdi değişim veya atma bekleniyor
        updateBoards(); // Tahtayı güncelle ki kartlara tıklanabilsin (handleCardClick tetiklensin)
    } else if (deck.length === 0) {
        gameMessageElem.textContent = "Çekme destesi boş!";
    } else {
        gameMessageElem.textContent = "Şu an desteden kart çekemezsin.";
    }
});

// Atma Destesine Tıklama
discardDeckTopCardElem.addEventListener('click', () => {
    // Senaryo 1: Tur başında veya son hamle durumunda atma destesinden kart almak
    if ((gameState === 'turn-start' || gameState === 'round-end-pending-other-player-turn') && discardPile.length > 0) {
        drawnCard = discardPile.pop(); // Atma destesinden al
        gameMessageElem.textContent = `Atma destesinden ${drawnCard} aldın. Kendi kartınla değiştir (tıklayarak).`;
        gameState = 'card-drawn'; // Kart çekildi, şimdi değişim bekleniyor
        updateDiscardDeck();
        updateBoards(); // Tahtayı güncelle ki kartlara tıklanabilsin
    }
    // Senaryo 2: Çekme destesinden çekilen kartı atmayı seçmek ve kapalı kart açmak
    else if (gameState === 'card-drawn' && drawnCard !== null) {
        discardPile.push(drawnCard);
        drawnCard = null; // Çekilen kartı sıfırla
        updateDiscardDeck();
        gameMessageElem.textContent = "Çektiğin kartı attın. Şimdi kendi kapalı kartlarından BİRİNİ AÇMAK ZORUNDASIN.";
        gameState = 'forcing-open-card'; // Kapalı kart açmaya zorla
        updateBoards(); // Kapalı kartların tıklanabilmesini sağlamak için boardu güncelle
    } else if (discardPile.length === 0) {
        gameMessageElem.textContent = "Atma destesi boş!";
    } else {
        gameMessageElem.textContent = "Şu an atma destesinden kart alamıyor veya atamıyorsun.";
    }
});

// Oyuncunun kendi kartına tıklaması
function handleCardClick(cardDiv, cardData, index) {
    let activeBoard = currentPlayer === 0 ? player1Board : player2Board;

    if (cardData.isRemoved) {
        gameMessageElem.textContent = "Bu kart zaten kaldırıldı, tıklayamazsın.";
        return;
    }

    // GÜNCELLEME: drawnCard'ın varlığına ve gameState'e göre hamleleri yönlendir
    if (drawnCard !== null && gameState === 'card-drawn') {
        // Kartı değiştirme hamlesi (desteden çekilen kartla kendi kartını değiştirme)
        replaceCard(index, cardData);
    } else if (drawnCard === null && gameState === 'forcing-open-card' && !cardData.faceUp) {
        // Çekilen kart atıldıktan sonra kapalı kart açma zorunluluğu
        openSpecificCard(index);
    }
    // Son hamle sırasında oyuncu desteden kart çekmeden direkt kapalı kart açabilir.
    else if (drawnCard === null && gameState === 'round-end-pending-other-player-turn' && !cardData.faceUp) {
        openSpecificCard(index);
    }
    else {
        gameMessageElem.textContent = "Şu an bu kartı seçemezsin. Önce desteden bir kart çekmeli veya atma destesinden almalısın.";
    }
}

// Kart değiştirme mantığı
function replaceCard(boardIndex, cardData) {
    let activeBoard = currentPlayer === 0 ? player1Board : player2Board;
    let oldCardValue = activeBoard[boardIndex].value;

    activeBoard[boardIndex].value = drawnCard;
    activeBoard[boardIndex].faceUp = true;

    discardPile.push(oldCardValue);
    drawnCard = null; // Kart kullanıldığı için sıfırla

    updateBoards();
    updateDiscardDeck();
    updateScores();

    checkAndClearColumns(activeBoard);
    gameMessageElem.textContent = `Kart değiştirildi.`;

    checkIfAllCardsOpenAfterMove(); // Tur bitirme koşulunu kontrol et

    checkIfBothBoardsOpen(); // <-- EKLENDİ

    // Eğer tur sonu durumu tetiklenmediyse normal oyuncu değiştirme
    if (gameState !== 'round-end-pending-current-player-turn') {
        setTimeout(() => {
            if (gameState !== 'round-end-pending-current_player_turn') {
                switchPlayer();
            }
        }, 500);
    }
}

function openSpecificCard(boardIndex) {
    let activeBoard = currentPlayer === 0 ? player1Board : player2Board;

    if (!activeBoard[boardIndex].faceUp && !activeBoard[boardIndex].isRemoved) {
        activeBoard[boardIndex].faceUp = true;
        updateBoards();
        updateScores();

        checkAndClearColumns(activeBoard);
        gameMessageElem.textContent = `Kart açıldı.`;

        checkIfAllCardsOpenAfterMove(); // Tur bitirme koşulunu kontrol et

        checkIfBothBoardsOpen(); // <-- EKLENDİ

        // Son hamle durumunda ise turu bitir
        if (gameState === 'round-end-pending-other-player-turn') {
            setTimeout(() => {
                endRound();
            }, 500);
        }
        // Eğer tur sonu durumu tetiklenmediyse normal oyuncu değiştirme
        else if (gameState !== 'round-end-pending-current_player_turn') {
            setTimeout(() => {
                if (gameState !== 'round-end-pending-current_player_turn') {
                    switchPlayer();
                }
            }, 500);
        }
    } else {
        gameMessageElem.textContent = "Zaten açık veya kaldırılmış bir kartı seçtin. Kapalı bir kart seçmalısın.";
    }
}

// Sütun Kaldırma Kuralı
function checkAndClearColumns(board) {
    let boardChanged = false;
    for (let j = 0; j < 4; j++) { // 4 sütun
        let colValues = [];
        let allFaceUpAndNotRemoved = true;
        let cardsInColumn = [];

        for (let i = 0; i < 3; i++) { // 3 sıra
            const cardIndex = i * 4 + j;
            cardsInColumn.push(board[cardIndex]);

            if (board[cardIndex].isRemoved || !board[cardIndex].faceUp) {
                allFaceUpAndNotRemoved = false;
                break;
            }
            colValues.push(board[cardIndex].value);
        }

        if (allFaceUpAndNotRemoved && colValues.length === 3 && colValues[0] === colValues[1] && colValues[1] === colValues[2]) {
            cardsInColumn.forEach(card => {
                discardPile.push(card.value);
                card.value = null;
                card.faceUp = false;
                card.isRemoved = true;
            });
            boardChanged = true;
            gameMessageElem.textContent += ` Sütun ${j+1} temizlendi!`;
        }
    }
    if (boardChanged) {
        updateDiscardDeck();
        updateBoards();
        updateScores();
    }
}

// Kart çevirme veya değiştirme sonrası tüm kartların açık olup olmadığını kontrol et
function checkIfAllCardsOpenAfterMove() {
    const activeBoard = currentPlayer === 0 ? player1Board : player2Board;
    const allCardsOpen = activeBoard.every(card => card.faceUp || card.isRemoved);

    if (allCardsOpen && !roundEndedByOpeningAllCards) {
        roundEndingPlayer = currentPlayer;
        roundEndedByOpeningAllCards = true;
        gameMessageElem.textContent = `Oyuncu ${currentPlayer + 1} tüm kartlarını açtı! Diğer oyuncu son hamlesini yapacak.`;

        // Switch to the other player and set correct state
        currentPlayer = currentPlayer === 0 ? 1 : 0;
        gameState = 'round-end-pending-other-player-turn';
        updateBoards();
    }

    checkIfBothBoardsOpen();
}

function checkIfBothBoardsOpen() {
    const allOpen1 = player1Board.every(card => card.faceUp || card.isRemoved);
    const allOpen2 = player2Board.every(card => card.faceUp || card.isRemoved);

    // Sadece son hamle DURUMUNDA otomatik bitirme YAPMA!
    // Son hamle durumunda, oyuncu bir hamle yapınca openSpecificCard veya replaceCard zaten endRound çağırıyor.
    if (allOpen1 && allOpen2 && gameState !== 'round-end-pending-other-player-turn') {
        setTimeout(() => {
            endRound();
        }, 500);
    }
}


// Turu Sonlandır ve Puanları Hesapla
function endRound() {
    gameMessageElem.textContent = "Tüm kartlar açıldı, puanlar hesaplanıyor...";

    // Tüm oyuncuların kapalı kartlarını aç (kaldırılmışlar hariç)
    [player1Board, player2Board].forEach((board) => {
        board.forEach(card => {
            if (!card.faceUp && !card.isRemoved) {
                card.faceUp = true;
            }
        });
    });

    updateBoards();
    updateScores();

    setTimeout(() => {
        let p1RoundScore = calculateRoundScore(player1Board);
        let p2RoundScore = calculateRoundScore(player2Board);

        if (roundEndingPlayer === 0) { // Oyuncu 1 turu bitirdiyse
            if (p1RoundScore > p2RoundScore) {
                gameMessageElem.textContent += ` Ayşe'nin (${p1RoundScore}) puanı Can'ın (${p2RoundScore}) puanından yüksek olduğu için Ayşe'nin tur puanı ikiye katlandı! `;
                p1RoundScore *= 2;
            }
        } else { // Oyuncu 2 turu bitirdiyse
            if (p2RoundScore > p1RoundScore) {
                gameMessageElem.textContent += ` Can'ın (${p2RoundScore}) puanı Ayşe'nın (${p1RoundScore}) puanından yüksek olduğu için Can'ın tur puanı ikiye katlandı! `;
                p2RoundScore *= 2;
            }
        }

        player1TotalScore += p1RoundScore;
        player2TotalScore += p2RoundScore;

        player1ScoreElem.textContent = p1RoundScore;
        player2ScoreElem.textContent = p2RoundScore;
        player1TotalScoreElem.textContent = player1TotalScore;
        player2TotalScoreElem.textContent = player2TotalScore;

        checkGameOver();
    }, 1000);
}

// Genel Oyun Bitiş Kontrolü
function checkGameOver() {
    if (player1TotalScore >= 100 || player2TotalScore >= 100) {
        let winner = '';
        if (player1TotalScore < player2TotalScore) {
            winner = 'Ayşe';
        } else if (player2TotalScore < player1TotalScore) {
            winner = 'Can';
        } else {
            winner = 'Berabere!';
        }

        gameMessageElem.textContent = `OYUN BİTTİ! Ayşe'nin Toplam Puanı: ${player1TotalScore}, Can'ın Toplam Puanı: ${player2TotalScore}. Kazanan: ${winner}`;
        startGameBtn.disabled = false;
        startGameBtn.textContent = "Yeni Oyun Başlat";
        gameState = 'game-over';
    } else {
        gameMessageElem.textContent += " Yeni tur başlatılıyor!";
        startGameBtn.disabled = false;
        startGameBtn.textContent = "Yeni Tur Başlat";
        gameState = 'waiting-for-start';
        roundEndingPlayer = null;
        roundEndedByOpeningAllCards = false;
        currentPlayer = 0; // Yeni turda ilk oyuncu 1'den başlar
    }
}


// İlk yüklemede oyunu başlatma düğmesini etkinleştir
window.onload = () => {
    startGameBtn.disabled = false;
    gameMessageElem.textContent = "Oyunu başlatmak için 'Oyunu Başlat' butonuna tıklayın.";
    gameState = 'initial-load';
};