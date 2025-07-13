// Temel Oyun Değişkenleri
let deck = []; // Tüm kartlar
let player1Board = [];
let player2Board = [];
let discardPile = [];
let currentPlayer = 0; // 0 for Player 1, 1 for Player 2
let gameState = 'waiting'; // 'waiting', 'playing', 'turn-start', 'card-drawn', 'turn-end'
let selectedCard = null; // Oyuncunun seçtiği kart (kendi masasından)
let drawnCard = null; // Çekme destesinden çekilen kart

// HTML Elementleri
const player1BoardElem = document.getElementById('player1-board');
const player2BoardElem = document.getElementById('player2-board');
const player1ScoreElem = document.getElementById('player1-score');
const player2ScoreElem = document.getElementById('player2-score');
const drawDeckElem = document.getElementById('draw-deck');
const discardDeckTopCardElem = document.getElementById('discard-top-card');
const startGameBtn = document.getElementById('startGameBtn');
const gameMessageElem = document.getElementById('game-message');

// --- Oyun Fonksiyonları ---

// Kart Destesini Oluştur
function createDeck() {
    deck = [];
    const cardValues = [-2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const cardCounts = {
        '-2': 2, '-1': 2, '0': 2,
        '1': 6, '2': 6, '3': 6, '4': 6,
        '5': 6, '6': 6, '7': 6, '8': 6,
        '9': 6, '10': 6, '11': 6, '12': 6
    }; // Örnek sayıları, gerçek Skyjo kart dağılımına göre ayarla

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
    player1Board = Array(12).fill(null).map(() => ({ value: deck.pop(), faceUp: false, index: -1 }));
    player2Board = Array(12).fill(null).map(() => ({ value: deck.pop(), faceUp: false, index: -1 }));

    // Kartlara index ata
    player1Board.forEach((card, i) => card.index = i);
    player2Board.forEach((card, i) => card.index = i);

    // İlk 2 kartı aç
    openRandomCards(player1Board, 2);
    openRandomCards(player2Board, 2);

    // Atma destesini başlat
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
function renderBoard(board, element, isCurrentPlayer) {
    element.innerHTML = '';
    board.forEach((card, index) => {
        const cardDiv = document.createElement('div');
        cardDiv.classList.add('card');
        cardDiv.dataset.index = index; // Kartın kendi boardundaki indexi

        if (card.faceUp) {
            cardDiv.classList.add('face-up');
            cardDiv.textContent = card.value;
            if (card.value < 0) cardDiv.classList.add('negative');
            if (card.value === 0) cardDiv.classList.add('zero');
        } else {
            cardDiv.classList.add('face-down');
        }

        // Sadece mevcut oyuncunun kendi kartlarına tıklanabilir olmalı
        if (isCurrentPlayer) {
            cardDiv.addEventListener('click', () => handleCardClick(cardDiv, card, index));
        }
        element.appendChild(cardDiv);
    });
}

// Tahtaları Güncelle
function updateBoards() {
    renderBoard(player1Board, player1BoardElem, currentPlayer === 0);
    renderBoard(player2Board, player2BoardElem, currentPlayer === 1);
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
        discardDeckTopCardElem.classList.add('face-down'); // Boşsa yine de kapalı gibi görünsün
    }
}

// Puanları Hesapla ve Güncelle
function calculateScore(board) {
    let score = 0;
    // Sütun kaldırma kuralı bu basit örnekte uygulanmadı.
    // Gerçek oyunda burada karmaşık sütun kontrolü yapılır.
    board.forEach(card => {
        if (card.faceUp) {
            score += card.value;
        }
    });
    return score;
}

function updateScores() {
    player1ScoreElem.textContent = calculateScore(player1Board);
    player2ScoreElem.textContent = calculateScore(player2Board);
}

// Oyuncuyu Değiştir
function switchPlayer() {
    currentPlayer = 1 - currentPlayer; // 0 ise 1, 1 ise 0 yapar
    gameMessageElem.textContent = `Sıra Oyuncu ${currentPlayer + 1}'de!`;
    gameState = 'turn-start';
    resetTurnState();
    updateBoards(); // Tahtayı yeni oyuncu için güncelleyin
}

// Tur durumunu sıfırla
function resetTurnState() {
    selectedCard = null;
    drawnCard = null;
    // Seçili kart vurgusunu kaldır
    document.querySelectorAll('.card.selected').forEach(card => card.classList.remove('selected'));
}

// --- Etkinlik İşleyiciler ---

// Oyuna Başla Butonu
startGameBtn.addEventListener('click', () => {
    if (gameState === 'waiting') {
        createDeck();
        dealCards();
        updateBoards();
        updateScores();
        gameMessageElem.textContent = `Oyuncu 1 başlıyor! Desteden kart çek veya atma destesinden al.`;
        startGameBtn.disabled = true;
        gameState = 'turn-start'; // Oyun başladı, ilk oyuncu hamle yapacak
    }
});

// Çekme Destesine Tıklama
drawDeckElem.addEventListener('click', () => {
    if (gameState === 'turn-start' && deck.length > 0) {
        drawnCard = deck.pop();
        gameMessageElem.textContent = `Desteden ${drawnCard} çektin. Bir kartınla değiştir veya atma destesine at ve bir kart aç.`;
        gameState = 'card-drawn';

        // Çekilen kartı geçici olarak göster (gerçek oyunda gizlice bakılır)
        // Burada basitlik için göstermiyoruz, oyuncu kendi seçeneğini yapacak.
    } else if (deck.length === 0) {
        gameMessageElem.textContent = "Çekme destesi boş!";
    }
});

// Atma Destesine Tıklama
discardDeckTopCardElem.addEventListener('click', () => {
    if (gameState === 'turn-start' && discardPile.length > 0) {
        drawnCard = discardPile.pop(); // Atma destesinden al
        gameMessageElem.textContent = `Atma destesinden ${drawnCard} aldın. Kendi kartınla değiştir.`;
        gameState = 'card-drawn';
        updateDiscardDeck(); // Atma destesini güncelle
    } else if (discardPile.length === 0) {
        gameMessageElem.textContent = "Atma destesi boş!";
    }
});

// Oyuncunun kendi kartına tıklaması
function handleCardClick(cardDiv, cardData, index) {
    // Sadece 'card-drawn' durumunda veya 'turn-end' durumunda (son kartı açmak için) tıklanabilir olmalı
    if (gameState === 'card-drawn') {
        // Eğer çekilen bir kart varsa ve değiştirmek istiyorsak
        replaceCard(index, cardData);
    } else if (gameState === 'forcing-open-card' && !cardData.faceUp) {
        // Eğer oyuncu kartı atmayı seçtiyse ve kapalı kart açması gerekiyorsa
        openSpecificCard(index);
    } else if (gameState === 'turn-start' && cardData.faceUp) {
        // Seçili kartı vurgula/vurguyu kaldır
        if (selectedCard && selectedCard.index === index) {
            // Zaten seçili kart ise seçimi kaldır
            selectedCard = null;
            cardDiv.classList.remove('selected');
            gameMessageElem.textContent = `Sıra Oyuncu ${currentPlayer + 1}'de.`;
        } else {
            // Yeni bir kart seç
            document.querySelectorAll('.card.selected').forEach(c => c.classList.remove('selected'));
            cardDiv.classList.add('selected');
            selectedCard = { element: cardDiv, data: cardData, index: index };
            gameMessageElem.textContent = `Kart ${cardData.value} seçildi. Destelerden kart al veya başka bir kartla değiştir.`;
        }
    }
}

// Kart değiştirme mantığı
function replaceCard(boardIndex, cardData) {
    let activeBoard = currentPlayer === 0 ? player1Board : player2Board;
    let oldCardValue = activeBoard[boardIndex].value;

    // Seçilen kartı yeni çekilen kartla değiştir
    activeBoard[boardIndex].value = drawnCard;
    activeBoard[boardIndex].faceUp = true; // Açık hale getir

    // Eski kartı atma destesine at
    discardPile.push(oldCardValue);

    updateBoards();
    updateDiscardDeck();
    updateScores();

    gameMessageElem.textContent = `Kart değiştirildi. Sıra diğer oyuncuya geçiyor.`;
    // Sütun kontrolü burada yapılır (basitlik için atlandı)
    // Eğer tüm kartlar açıldıysa tur sonu kontrolü yapılır (basitlik için atlandı)

    switchPlayer();
}

// Kartı atmayı seçince zorunlu kart açma mantığı (çekilen kartı istemezse)
// Bu işlev, çekme destesinden çekilen kartı doğrudan atma destesine attıktan sonra çağrılır.
// O anki oyuncunun tahtasından bir kapalı kart açması istenir.
discardDeckTopCardElem.addEventListener('click', () => {
    // Bu kısım zaten var olan atma destesi tıklama olayıdır.
    // Eğer çekilen kartı istemezse senaryosu için ayrı bir düğme veya mekanizma gerekir.
    // Basitlik için şu an sadece atma destesinden alma işlevi var.

    // Gerçek Skyjo'da çekilen kartı istemediğinizde "Discard Drawn Card" butonu olur.
    // Bu butona basınca drawnCard atma destesine gider ve bir kapalı kart açmanız beklenir.
    if (gameState === 'card-drawn' && drawnCard !== null) {
        // Bu kısım çekilen kartı istemeyip atmak ve bir kart açmak istediğinde çalışmalı
        discardPile.push(drawnCard);
        drawnCard = null; // Çekilen kartı sıfırla
        updateDiscardDeck();
        gameMessageElem.textContent = "Çektiğin kartı attın. Şimdi kendi kapalı kartlarından BİRİNİ AÇMAK ZORUNDASIN.";
        gameState = 'forcing-open-card'; // Yeni bir durum: kapalı kart açmaya zorla
        updateBoards(); // Boardu güncelleyerek tıklanabilir kartları etkinleştir
    }
});


function openSpecificCard(boardIndex) {
    let activeBoard = currentPlayer === 0 ? player1Board : player2Board;

    if (!activeBoard[boardIndex].faceUp) { // Sadece kapalı kart açılabilir
        activeBoard[boardIndex].faceUp = true;
        updateBoards();
        updateScores();
        gameMessageElem.textContent = `Kart açıldı. Sıra diğer oyuncuya geçiyor.`;
        // Sütun kontrolü burada yapılır
        // Tüm kartlar açıldıysa tur sonu kontrolü

        switchPlayer();
    } else {
        gameMessageElem.textContent = "Zaten açık bir kartı seçtin. Kapalı bir kart seçmelisin.";
    }
}


// Oyun bitti mi kontrolü (çok basit bir kontrol)
function checkGameOver() {
    let p1Score = calculateScore(player1Board);
    let p2Score = calculateScore(player2Board);

    if (p1Score >= 100 || p2Score >= 100) {
        gameMessageElem.textContent = `OYUN BİTTİ! Ayşe'nin puanı: ${p1Score}, Can'ın puanı: ${p2Score}. Kazanan: ${p1Score < p2Score ? 'Ayşe' : 'Can'}`;
        startGameBtn.disabled = false;
        startGameBtn.textContent = "Yeni Oyun Başlat";
        gameState = 'waiting';
    }
    // NOT: Gerçek Skyjo'da tüm kartların açılması turu bitirir,
    // ve sonra puanlar toplanır, 100'e ulaşan var mı diye bakılır.
    // Bu örnekte sadece toplam puanlara bakılıyor.
}

// Bu fonksiyonu her tur sonunda çağırın
// Örneğin: switchPlayer fonksiyonunun sonunda checkGameOver(); ekleyebilirsiniz.
// NOT: Bu örnekte tüm kartların açılması ve tur sonu puanlama mekanizması tam olarak uygulanmadı.
// Sadece puanlar sürekli güncellenir ve 100'e ulaşan kontrol edilir.

// İlk yüklemede oyunu başlatma düğmesini etkinleştir
window.onload = () => {
    startGameBtn.disabled = false;
    gameMessageElem.textContent = "Oyunu başlatmak için 'Oyunu Başlat' butonuna tıklayın.";
};