    // Temel Oyun Değişkenleri
    let deck = [];
    let player1Board = [];
    let player2Board = [];
    let discardPile = [];
    let currentPlayer = 0;
    let gameState = 'initial-load';
    let drawnCard = null;
    let roundEndingPlayer = null;
    let roundEndedByOpeningAllCards = false;
    let isVSComputer = false;
    let aiDifficulty = 'medium';

    // P2P Değişkenleri
    let isP2P = false;
    let isHost = false;
    let peer = null;
    let conn = null;
    let myPeerId = null;

    // Oyuncu isimleri
    let player1Name = 'Oyuncu 1';
    let player2Name = 'Oyuncu 2';

    // HTML Elementleri
    const player1BoardElem = document.getElementById('player1-board');
    const player2BoardElem = document.getElementById('player2-board');
    const player1ScoreElem = document.getElementById('player1-score');
    const player2ScoreElem = document.getElementById('player2-score');
    const player1TotalScoreElem = document.getElementById('player1-total-score');
    const player2TotalScoreElem = document.getElementById('player2-total-score');
    const player1StatusElem = document.getElementById('player1-status');
    const player2StatusElem = document.getElementById('player2-status');
    const player1AreaElem = document.getElementById('player1-area');
    const player2AreaElem = document.getElementById('player2-area');
    const player1NameElem = document.getElementById('player1-name');
    const player2NameElem = document.getElementById('player2-name');
    const drawDeckElem = document.getElementById('draw-deck');
    const discardDeckTopCardElem = document.getElementById('discard-top-card');
    const drawnCardAreaElem = document.getElementById('drawn-card-area');
    const drawnCardDisplayElem = document.getElementById('drawn-card-display');
    const startGameBtn = document.getElementById('startGameBtn');
    const gameMessageElem = document.getElementById('game-message');
    const deckCountElem = document.getElementById('deck-count');
    const gameOverModal = document.getElementById('game-over-modal');
    const playerNamesModal = document.getElementById('player-names-modal');
    const player1Input = document.getElementById('player1-input');
    const player2Input = document.getElementById('player2-input');
    const player1InputGroup = document.getElementById('player1-input-group');
    const player2InputGroup = document.getElementById('player2-input-group');
    const aiDifficultyGroup = document.getElementById('ai-difficulty-group');
    const pvpModeBtn = document.getElementById('pvp-mode-btn');
    const pveModeBtn = document.getElementById('pve-mode-btn');
    const p2pModeBtn = document.getElementById('p2p-mode-btn');
    const p2pConnectionPanel = document.getElementById('p2p-connection-panel');
    const hostGameBtn = document.getElementById('host-game-btn');
    const joinGameBtn = document.getElementById('join-game-btn');
    const p2pInfoDisplay = document.getElementById('p2p-info-display');
    const p2pJoinInputGroup = document.getElementById('p2p-join-input-group');
    const peerIdInput = document.getElementById('peer-id-input');
    const easyAiBtn = document.getElementById('easy-ai-btn');
    const mediumAiBtn = document.getElementById('medium-ai-btn');
    const hardAiBtn = document.getElementById('hard-ai-btn');
    const startWithNamesBtn = document.getElementById('start-with-names');
    const useDefaultNamesBtn = document.getElementById('use-default-names');

    // Mod seçimi
    pvpModeBtn.addEventListener('click', () => {
        isVSComputer = false;
        isP2P = false;
        pvpModeBtn.classList.add('active');
        pveModeBtn.classList.remove('active');
        p2pModeBtn.classList.remove('active');
        player2InputGroup.style.display = 'block';
        aiDifficultyGroup.style.display = 'none';
        p2pConnectionPanel.style.display = 'none';
    });

    pveModeBtn.addEventListener('click', () => {
        isVSComputer = true;
        isP2P = false;
        pveModeBtn.classList.add('active');
        pvpModeBtn.classList.remove('active');
        p2pModeBtn.classList.remove('active');
        player2InputGroup.style.display = 'none';
        aiDifficultyGroup.style.display = 'block';
        p2pConnectionPanel.style.display = 'none';
    });

    p2pModeBtn.addEventListener('click', () => {
        isP2P = true;
        isVSComputer = false;
        p2pModeBtn.classList.add('active');
        pvpModeBtn.classList.remove('active');
        pveModeBtn.classList.remove('active');
        player2InputGroup.style.display = 'none';
        aiDifficultyGroup.style.display = 'none';
        p2pConnectionPanel.style.display = 'block';
    });

    // Zorluk seçimi
    easyAiBtn.addEventListener('click', () => {
        aiDifficulty = 'easy';
        easyAiBtn.classList.add('active');
        mediumAiBtn.classList.remove('active');
        hardAiBtn.classList.remove('active');
    });

    mediumAiBtn.addEventListener('click', () => {
        aiDifficulty = 'medium';
        mediumAiBtn.classList.add('active');
        easyAiBtn.classList.remove('active');
        hardAiBtn.classList.remove('active');
    });

    hardAiBtn.addEventListener('click', () => {
        aiDifficulty = 'hard';
        hardAiBtn.classList.add('active');
        easyAiBtn.classList.remove('active');
        mediumAiBtn.classList.remove('active');
    });

    // P2P Event Listeners
    hostGameBtn.addEventListener('click', () => {
        isHost = true;
        initPeer();
    });

    joinGameBtn.addEventListener('click', () => {
        isHost = false;
        p2pJoinInputGroup.style.display = 'block';
        p2pInfoDisplay.textContent = 'Bağlanmak için Oda Kodunu girin.';
        
        // Eğer input zaten doluysa ve tekrar Katıl'a basılırsa bağlanmayı dene
        const targetId = peerIdInput.value.trim();
        if (targetId) {
            initPeer(targetId);
        }
    });

    let player1TotalScore = 0;
    let player2TotalScore = 0;

    function updateDrawnCardUI() {
        if (drawnCard !== null) {
            drawnCardDisplayElem.textContent = drawnCard;
            drawnCardDisplayElem.classList.remove('negative', 'zero');
            if (drawnCard < 0) drawnCardDisplayElem.classList.add('negative');
            else if (drawnCard === 0) drawnCardDisplayElem.classList.add('zero');
            drawnCardAreaElem.classList.add('show');
        } else {
            drawnCardAreaElem.classList.remove('show');
        }
    }

    // Oyuncu isimlerini güncelle
    function updatePlayerNames() {
        player1NameElem.innerHTML = `${player1Name}`;
        player2NameElem.innerHTML = `${player2Name}`;
    }

    // İsim modalını göster
    function showPlayerNamesModal() {
        player1Input.value = '';
        player2Input.value = '';
        playerNamesModal.classList.add('show');
        player1Input.focus();
    }

    // İsim modalını gizle
    function hidePlayerNamesModal() {
        playerNamesModal.classList.remove('show');
    }

    // İsimlerle oyunu başlat
    function startGameWithNames() {
        const name1 = player1Input.value.trim();
        let name2 = player2Input.value.trim();

        if (isP2P) {
            if (!conn || !conn.open) {
                showToast('❌ Önce bir bağlantı kurmalısınız!');
                return;
            }
            if (!isHost) {
                showToast('⏳ Host\'un oyunu başlatmasını bekleyin.');
                return;
            }
            // Host isen isimleri ayarla (Client ismi henüz gelmemiş olabilir, varsayılan kullan)
            player1Name = name1 || 'Host';
            player2Name = 'Misafir'; 
        } else {
            if (isVSComputer) {
                name2 = '🤖 Bilgisayar';
            }

            if (name1.length === 0 || (!isVSComputer && name2.length === 0)) {
                showToast('❌ Lütfen isim girin!');
                return;
            }

            if (name1 === name2 && !isVSComputer) {
                showToast('❌ Oyuncu isimleri farklı olmalı!');
                return;
            }

            player1Name = name1;
            player2Name = name2;
        }

        updatePlayerNames();
        hidePlayerNamesModal();
        actuallyStartGame();
        
        if (isP2P && isHost) {
            broadcastGameState();
        }
    }

    // Varsayılan isimlerle oyunu başlat
    function startGameWithDefaultNames() {
        player1Name = 'Oyuncu 1';
        player2Name = isVSComputer ? '🤖 Bilgisayar' : 'Oyuncu 2';
        updatePlayerNames();
        hidePlayerNamesModal();
        actuallyStartGame();
    }

    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 100);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => document.body.removeChild(toast), 300);
        }, 3000);
    }

    // Oyuncu durumunu güncelle
    function updatePlayerStatus() {
        const player1Status = player1StatusElem;
        const player2Status = player2StatusElem;
        const player1Area = player1AreaElem;
        const player2Area = player2AreaElem;

        // Tüm alanlardan active class'ını kaldır
        player1Area.classList.remove('active');
        player2Area.classList.remove('active');

        if (gameState === 'initial-load' || gameState === 'game-over') {
            player1Status.textContent = 'Bekliyor';
            player2Status.textContent = 'Bekliyor';
        } else if (gameState === 'round-end-pending-other-player-turn') {
            if (currentPlayer === 0) {
                player1Status.textContent = '🎯 Son Hamle';
                player2Status.textContent = 'Bekliyor';
                player1Area.classList.add('active');
            } else {
                player1Status.textContent = 'Bekliyor';
                player2Status.textContent = '🎯 Son Hamle';
                player2Area.classList.add('active');
            }
        } else {
            if (currentPlayer === 0) {
                player1Status.textContent = '⚡ Sırada';
                player2Status.textContent = 'Bekliyor';
                player1Area.classList.add('active');
            } else {
                player1Status.textContent = 'Bekliyor';
                player2Status.textContent = '⚡ Sırada';
                player2Area.classList.add('active');
            }
        }
    }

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
        updateDeckCount();
    }

    // Deste sayısını güncelle
    function updateDeckCount() {
        deckCountElem.textContent = deck.length;
    }

    function shuffleDeck() {
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }
    }

    function dealCards() {
        player1Board = Array(12).fill(null).map(() => ({ value: deck.pop(), faceUp: false, index: -1, isRemoved: false }));
        player2Board = Array(12).fill(null).map(() => ({ value: deck.pop(), faceUp: false, index: -1, isRemoved: false }));

        player1Board.forEach((card, i) => card.index = i);
        player2Board.forEach((card, i) => card.index = i);

        openRandomCards(player1Board, 2);
        openRandomCards(player2Board, 2);

        discardPile = [deck.pop()];
        updateDiscardDeck();
        updateDeckCount();
    }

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

    function renderBoard(board, element, isActive) {
        element.innerHTML = '';
        board.forEach((card, index) => {
            const cardDiv = document.createElement('div');
            cardDiv.classList.add('card');
            cardDiv.dataset.index = index;

            if (card.isRemoved) {
                cardDiv.classList.add('removed');
                cardDiv.textContent = '';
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

            // Tıklanabilir kartları belirle
            if (isActive && !card.isRemoved) {
                if (
                    (drawnCard !== null && gameState === 'card-drawn') ||
                    (drawnCard === null && gameState === 'forcing-open-card' && !card.faceUp) ||
                    (drawnCard === null && gameState === 'round-end-pending-other-player-turn' && !card.faceUp)
                ) {
                    cardDiv.classList.add('clickable');
                    cardDiv.addEventListener('click', () => handleCardClick(cardDiv, card, index));
                }
            }
            element.appendChild(cardDiv);
        });
    }

    function updateBoards() {
        const isLastMoveP1 = gameState === 'round-end-pending-other-player-turn' && currentPlayer === 0;
        const isLastMoveP2 = gameState === 'round-end-pending-other-player-turn' && currentPlayer === 1;

        renderBoard(player1Board, player1BoardElem, currentPlayer === 0 || isLastMoveP1);
        renderBoard(player2Board, player2BoardElem, currentPlayer === 1 || isLastMoveP2);
        updatePlayerStatus();
    }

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

    function calculateCurrentBoardScore(board) {
        let score = 0;
        const boardMatrix = [];
        for (let i = 0; i < 3; i++) {
            boardMatrix.push([]);
            for (let j = 0; j < 4; j++) {
                const cardIndex = i * 4 + j;
                boardMatrix[i].push(board[cardIndex].isRemoved ? null : (board[cardIndex].faceUp ? board[cardIndex].value : null));
            }
        }

        for (let j = 0; j < 4; j++) {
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

    function calculateRoundScore(board) {
        let roundScore = 0;
        const boardMatrix = [];
        for (let i = 0; i < 3; i++) {
            boardMatrix.push([]);
            for (let j = 0; j < 4; j++) {
                const cardIndex = i * 4 + j;
                boardMatrix[i].push(board[cardIndex].isRemoved ? null : board[cardIndex].value);
            }
        }

        for (let j = 0; j < 4; j++) {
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

    function switchPlayer() {
        if (gameState === 'round-end-pending-current-player-turn') {
            // Eli ilk bitiren oyuncunun hamlesi bitti, sıra diğerine geçiyor (son hamle için)
            currentPlayer = 1 - currentPlayer;
            const currentPlayerName = currentPlayer === 0 ? player1Name : player2Name;
            gameMessageElem.innerHTML = `🎯 ${currentPlayerName} son hamlesini yapıyor!`;
            gameState = 'round-end-pending-other-player-turn';
            resetTurnState();
            updateBoards();
        } else if (roundEndedByOpeningAllCards) {
            // Eğer birisi zaten elini bitirmişse ve tekrar switchPlayer çağrılmışsa, 
            // bu demektir ki sonuncu oyuncu da hamlesini bitirdi.
            endRound();
            return; // KRİTİK: Tur bittiğinde fonksiyonun devam etmesini ve AI tetiklemesini engelle!
        } else {
            // Normal tur akışı
            currentPlayer = 1 - currentPlayer;
            const currentPlayerName = currentPlayer === 0 ? player1Name : player2Name;
            gameMessageElem.innerHTML = `⚡ Sıra ${currentPlayerName}'de! Kart çek veya atma destesinden al.`;
            gameState = 'turn-start';
            resetTurnState();
            updateBoards();
        }

        if (isP2P && isHost) broadcastGameState();

        // Eğer yeni sıra bilgisayardaysa
        if (currentPlayer === 1 && isVSComputer && gameState !== 'game-over' && gameState !== 'waiting-for-start') {
            setTimeout(runAITurn, 1500);
        }
    }

    function runAITurn() {
        // Güvenlik kontrolü: Sıra bilgisayarda değilse veya oyun bitmişse hamle yapma
        if (currentPlayer !== 1 || !isVSComputer || gameState === 'game-over' || gameState === 'waiting-for-start') return;

        const board = player2Board;
        const topDiscard = discardPile[discardPile.length - 1];
        
        let shouldTakeDiscard = false;

        // 1. ADIM: Kart Seçimi Kararı
        if (aiDifficulty === 'easy') {
            shouldTakeDiscard = Math.random() > 0.5 && topDiscard !== undefined;
        } else if (aiDifficulty === 'medium') {
            shouldTakeDiscard = topDiscard !== undefined && topDiscard <= 3;
        } else { // Hard
            // Hard: Çok düşükse al veya elinde aynı rakamdan varsa (sütun temizlemek için) al
            const hasSameValue = board.some(c => c.faceUp && !c.isRemoved && c.value === topDiscard);
            shouldTakeDiscard = topDiscard !== undefined && (topDiscard <= 2 || hasSameValue);
        }

        if (shouldTakeDiscard) {
            // Atma destesinden al
            drawnCard = discardPile.pop();
            updateDiscardDeck();
            updateDrawnCardUI();
            gameMessageElem.innerHTML = `🤖 Bilgisayar atma destesinden ${drawnCard} aldı.`;
            gameState = 'card-drawn';
            
            setTimeout(() => {
                const bestIndex = findBestCardToReplace(board, drawnCard);
                replaceCard(bestIndex, board[bestIndex]);
            }, 1000);
        } else {
            // Çekme destesinden çek
            if (deck.length === 0) {
                gameMessageElem.innerHTML = "❌ Deste bitti!";
                return;
            }
            drawnCard = deck.pop();
            updateDeckCount();
            updateDrawnCardUI();
            gameMessageElem.innerHTML = `🤖 Bilgisayar deste çekti...`;
            gameState = 'card-drawn';

            setTimeout(() => {
                let decideToUse = false;
                if (aiDifficulty === 'easy') {
                    decideToUse = Math.random() > 0.5;
                } else if (aiDifficulty === 'medium') {
                    decideToUse = drawnCard <= 4;
                } else { // Hard
                    // Hard: Kart <= 5 ise veya elinde aynı rakamdan varsa kullan
                    const hasSameValue = board.some(c => c.faceUp && !c.isRemoved && c.value === drawnCard);
                    decideToUse = drawnCard <= 5 || hasSameValue;
                }

                if (decideToUse) {
                    const bestIndex = findBestCardToReplace(board, drawnCard);
                    gameMessageElem.innerHTML = `🤖 Bilgisayar ${drawnCard} kartını kullanmaya karar verdi.`;
                    replaceCard(bestIndex, board[bestIndex]);
                } else {
                    // At ve kapalı aç
                    discardPile.push(drawnCard);
                    const discarded = drawnCard;
                    drawnCard = null;
                    updateDiscardDeck();
                    updateDrawnCardUI();
                    
                    const closedIndices = board.map((c, i) => (!c.faceUp && !c.isRemoved ? i : -1)).filter(i => i !== -1);
                    if (closedIndices.length > 0) {
                        let openIndex;
                        if (aiDifficulty === 'easy') {
                            openIndex = closedIndices[Math.floor(Math.random() * closedIndices.length)];
                        } else {
                            // Orta ve Zor: Rastgele kapalı aç
                            openIndex = closedIndices[Math.floor(Math.random() * closedIndices.length)];
                        }
                        gameMessageElem.innerHTML = `🤖 Bilgisayar ${discarded} kartını attı ve bir kart açtı.`;
                        openSpecificCard(openIndex);
                    } else {
                        switchPlayer();
                    }
                }
            }, 1000);
        }
    }

    function findBestCardToReplace(board, newCardValue) {
        // 1. HARD MODDA SÜTUN TAMAMLAMA ÖNCELİĞİ
        if (aiDifficulty === 'hard') {
            for (let j = 0; j < 4; j++) {
                const colIndices = [j, j + 4, j + 8];
                const colCards = colIndices.map(idx => board[idx]);
                const faceUpValues = colCards.filter(c => c.faceUp && !c.isRemoved).map(c => c.value);
                
                // Eğer sütunda zaten bu rakamdan varsa ve sütun henüz tamamlanmamışsa
                if (faceUpValues.length > 0 && faceUpValues.includes(newCardValue)) {
                    // Sütundaki kapalı kartı bul
                    const emptyInCol = colIndices.find(idx => !board[idx].faceUp && !board[idx].isRemoved);
                    if (emptyInCol !== undefined) return emptyInCol;

                    // Kapalı kart yoksa, sütundaki diğer (yüksek) rakamı bul ve yeni kart ondan daha küçükse değiştir
                    const highCardInColIndex = colIndices.find(idx => board[idx].faceUp && !board[idx].isRemoved && board[idx].value > newCardValue);
                    if (highCardInColIndex !== undefined) return highCardInColIndex;
                }
            }
        }

        // 2. EN YÜKSEK PUANLI AÇIK KARTI BUL
        let maxVal = -Infinity;
        let maxIndex = -1;
        
        board.forEach((card, i) => {
            if (card.faceUp && !card.isRemoved && card.value > maxVal) {
                maxVal = card.value;
                maxIndex = i;
            }
        });

        // EĞER EN YÜKSEK AÇIK KART, YENİ KARTTAN DAHA BÜYÜKSE (Puan düşürmek için mantıklıysa)
        if (maxIndex !== -1 && maxVal > newCardValue) {
            // Kolay modda bazen hata yapabilir
            if (aiDifficulty === 'easy' && Math.random() < 0.2) {
                // Kolay modda %20 ihtimalle başka bir hamle yapabilir
            } else {
                return maxIndex;
            }
        }

        // 3. YOKSA KAPALI BİR KARTLA DEĞİŞTİR (Risk al)
        const closedIndices = board.map((c, i) => (!c.faceUp && !c.isRemoved ? i : -1)).filter(i => i !== -1);
        if (closedIndices.length > 0) {
            // Kolay modda bazen kapalı yerine en yüksek açık kartı seçebilir
            if (aiDifficulty === 'easy' && Math.random() > 0.7 && maxIndex !== -1) {
                return maxIndex;
            }
            return closedIndices[Math.floor(Math.random() * closedIndices.length)];
        }

        return maxIndex !== -1 ? maxIndex : 0;
    }

    function resetTurnState() {
        drawnCard = null;
        updateDrawnCardUI();
        document.querySelectorAll('.card.selected').forEach(card => card.classList.remove('selected'));
    }

    // Oyuna Başla
    startGameBtn.addEventListener('click', () => {
        if (gameState === 'initial-load' || gameState === 'game-over') {
            showPlayerNamesModal();
        } else if (gameState === 'waiting-for-start' || gameState === 'round-ended-and-waiting-new-round') {
            actuallyStartGame();
        }
    });

    // İsim modal event listeners
    startWithNamesBtn.addEventListener('click', startGameWithNames);
    useDefaultNamesBtn.addEventListener('click', startGameWithDefaultNames);

    // Enter tuşu ile form submit
    player1Input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            player2Input.focus();
        }
    });

    player2Input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            startGameWithNames();
        }
    });

    function actuallyStartGame() {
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

        // Tur başlangıcını belirle: açık kart toplamı büyük olan başlar
        const p1StartSum = player1Board.filter(card => card.faceUp).reduce((sum, card) => sum + card.value, 0);
        const p2StartSum = player2Board.filter(card => card.faceUp).reduce((sum, card) => sum + card.value, 0);

        let startMessage = "";
        if (p1StartSum > p2StartSum) {
            currentPlayer = 0;
            startMessage = `${player1Name} başlıyor (${p1StartSum} > ${p2StartSum})!`;
        } else if (p2StartSum > p1StartSum) {
            currentPlayer = 1;
            startMessage = `${player2Name} başlıyor (${p2StartSum} > ${p1StartSum})!`;
        } else {
            // Eşitse rastgele seç
            currentPlayer = Math.floor(Math.random() * 2);
            const startingPlayer = currentPlayer === 0 ? player1Name : player2Name;
            startMessage = `Başlangıç eşit (${p1StartSum}), ${startingPlayer} rastgele seçildi!`;
        }

        updateBoards();
        updateScores();

        gameMessageElem.innerHTML = `${startMessage} Kart çek veya atma destesinden al.`;
        startGameBtn.disabled = true;
        startGameBtn.textContent = 'OYUN DEVAM EDİYOR';
        gameState = 'turn-start';
        roundEndingPlayer = null;
        roundEndedByOpeningAllCards = false;
        drawnCard = null;
        updateDrawnCardUI();

        showToast('🎉 Yeni oyun başladı!');

        if (isP2P && isHost) broadcastGameState();

        // EĞER İLK SIRA BİLGİSAYARDAYSA
        if (currentPlayer === 1 && isVSComputer) {
            setTimeout(runAITurn, 1500);
        }
    }

    // Çekme Destesi
    function handleDrawDeckClick() {
        if (isP2P) {
            if (isHost) {
                if (currentPlayer !== 0) return; // Host'un sırası değilse
            } else {
                if (currentPlayer !== 1) return; // Client'ın sırası değilse
                sendData('ACTION_DRAW_DECK');
                return;
            }
        } else {
            if (isVSComputer && currentPlayer === 1) return;
        }

        if ((gameState === 'turn-start' || gameState === 'round-end-pending-other-player-turn') && deck.length > 0) {
            drawnCard = deck.pop();
            updateDeckCount();
            updateDrawnCardUI();
            gameMessageElem.innerHTML = `📋 ${drawnCard} çektin. Kartınla değiştir veya atma destesine at ve kapalı kart aç.`;
            gameState = 'card-drawn';
            updateBoards();
            showToast(`Kart çekildi: ${drawnCard}`);
            
            if (isP2P && isHost) broadcastGameState();
        } else if (deck.length === 0) {
            gameMessageElem.innerHTML = "❌ Çekme destesi boş!";
            showToast('Çekme destesi boş!');
        } else {
            gameMessageElem.innerHTML = "⚠️ Şu an desteden kart çekemezsin.";
        }
    }

    drawDeckElem.addEventListener('click', handleDrawDeckClick);

    // Atma Destesi
    function handleDiscardDeckClick() {
        if (isP2P) {
            if (isHost) {
                if (currentPlayer !== 0) return;
            } else {
                if (currentPlayer !== 1) return;
                sendData('ACTION_TAKE_DISCARD');
                return;
            }
        } else {
            if (isVSComputer && currentPlayer === 1) return;
        }

        if ((gameState === 'turn-start' || gameState === 'round-end-pending-other-player-turn') && discardPile.length > 0) {
            drawnCard = discardPile.pop();
            updateDrawnCardUI();
            gameMessageElem.innerHTML = `♻️ Atma destesinden ${drawnCard} aldın. Kendi kartınla değiştir.`;
            gameState = 'card-drawn';
            updateDiscardDeck();
            updateBoards();
            showToast(`Atma destesinden alındı: ${drawnCard}`);
        } else if (gameState === 'card-drawn' && drawnCard !== null) {
            discardPile.push(drawnCard);
            const discardedCard = drawnCard;
            drawnCard = null;
            updateDrawnCardUI();
            updateDiscardDeck();
            gameMessageElem.innerHTML = "🎯 Kartı attın. Şimdi kapalı kartlarından birini açmalısın!";
            gameState = 'forcing-open-card';
            updateBoards();
            showToast(`Kart atıldı: ${discardedCard}`);
        } else if (discardPile.length === 0) {
            gameMessageElem.innerHTML = "❌ Atma destesi boş!";
        } else {
            gameMessageElem.innerHTML = "⚠️ Şu an atma destesinden kart alamıyorsun.";
        }
        
        if (isP2P && isHost) broadcastGameState();
    }

    discardDeckTopCardElem.addEventListener('click', handleDiscardDeckClick);

    function handleCardClick(cardDiv, cardData, index) {
        if (isP2P) {
            if (isHost) {
                if (currentPlayer !== 0) return;
            } else {
                if (currentPlayer !== 1) return;
                sendData('ACTION_CARD_CLICK', { index });
                return;
            }
        } else {
            if (isVSComputer && currentPlayer === 1) return;
        }

        let activeBoard = currentPlayer === 0 ? player1Board : player2Board;

        if (cardData.isRemoved) {
            gameMessageElem.innerHTML = "❌ Bu kart zaten kaldırıldı!";
            return;
        }

        if (drawnCard !== null && gameState === 'card-drawn') {
            replaceCard(index, cardData);
        } else if (drawnCard === null && gameState === 'forcing-open-card' && !cardData.faceUp) {
            openSpecificCard(index);
        } else if (drawnCard === null && gameState === 'round-end-pending-other-player-turn' && !cardData.faceUp) {
            openSpecificCard(index);
        } else {
            gameMessageElem.innerHTML = "⚠️ Önce desteden kart çek veya atma destesinden al!";
        }
    }

    function replaceCard(boardIndex, cardData) {
        let activeBoard = currentPlayer === 0 ? player1Board : player2Board;
        let oldCardValue = activeBoard[boardIndex].value;

        activeBoard[boardIndex].value = drawnCard;
        activeBoard[boardIndex].faceUp = true;

        discardPile.push(oldCardValue);
        const replacedWith = drawnCard;
        drawnCard = null;

        updateBoards();
        updateDiscardDeck();
        updateScores();

        checkAndClearColumns(activeBoard);
        gameMessageElem.innerHTML = `✅ Kart değiştirildi! (${oldCardValue} → ${replacedWith})`;
        showToast(`Kart değiştirildi: ${replacedWith}`);

        checkIfAllCardsOpenAfterMove();

        if (isP2P && isHost) broadcastGameState();

        setTimeout(() => {
            switchPlayer();
        }, 1000);
    }

    function openSpecificCard(boardIndex) {
        let activeBoard = currentPlayer === 0 ? player1Board : player2Board;

        if (!activeBoard[boardIndex].faceUp && !activeBoard[boardIndex].isRemoved) {
            activeBoard[boardIndex].faceUp = true;
            const cardValue = activeBoard[boardIndex].value;
            updateBoards();
            updateScores();

            checkAndClearColumns(activeBoard);
            gameMessageElem.innerHTML = `🔓 Kart açıldı: ${cardValue}`;
            showToast(`Kart açıldı: ${cardValue}`);

            checkIfAllCardsOpenAfterMove();

            if (isP2P && isHost) broadcastGameState();

            setTimeout(() => {
                switchPlayer();
            }, 1000);
        } else {
            gameMessageElem.innerHTML = "❌ Kapalı bir kart seçmelisin!";
        }
    }

    function checkAndClearColumns(board) {
        let boardChanged = false;
        for (let j = 0; j < 4; j++) {
            let colValues = [];
            let allFaceUpAndNotRemoved = true;
            let cardsInColumn = [];

            for (let i = 0; i < 3; i++) {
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
                    card.value = null;
                    card.faceUp = false;
                    card.isRemoved = true;
                });
                boardChanged = true;
                showToast(`🎉 Sütun ${j+1} temizlendi! (${colValues[0]})`);
                gameMessageElem.innerHTML += ` 🎊 Sütun ${j+1} temizlendi!`;
            }
        }
        if (boardChanged) {
            updateBoards();
            updateScores();
        }
    }

    function checkIfAllCardsOpenAfterMove() {
        const activeBoard = currentPlayer === 0 ? player1Board : player2Board;
        const allCardsOpen = activeBoard.every(card => card.faceUp || card.isRemoved);
        const currentPlayerName = currentPlayer === 0 ? player1Name : player2Name;
        const otherPlayerName = currentPlayer === 0 ? player2Name : player1Name;

        if (allCardsOpen && !roundEndedByOpeningAllCards) {
            roundEndingPlayer = currentPlayer;
            roundEndedByOpeningAllCards = true;

            // Sadece mesaj göster, diğer oyuncuya geçiş yapma
            gameMessageElem.innerHTML = `🏁 ${currentPlayerName} tüm kartlarını açtı! ${otherPlayerName} son hamlesini yapacak.`;
            showToast(`${currentPlayerName} tüm kartlarını açtı!`);

            // Oyun durumunu güncelle
            gameState = 'round-end-pending-current-player-turn';
            updateBoards();
        }
    }

    function endRound() {
        gameMessageElem.innerHTML = "🧮 Tüm kartlar açıldı, puanlar hesaplanıyor...";

        // Tüm kapalı kartları aç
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

            if (roundEndingPlayer === 0) {
                if (p1RoundScore > p2RoundScore) {
                    gameMessageElem.innerHTML += ` 💥 ${player1Name}'in puanı daha yüksek olduğu için ikiye katlandı!`;
                    p1RoundScore *= 2;
                    showToast(`${player1Name} cezalandırıldı! (x2)`);
                }
            } else {
                if (p2RoundScore > p1RoundScore) {
                    gameMessageElem.innerHTML += ` 💥 ${player2Name}'in puanı daha yüksek olduğu için ikiye katlandı!`;
                    p2RoundScore *= 2;
                    showToast(`${player2Name} cezalandırıldı! (x2)`);
                }
            }

            player1TotalScore += p1RoundScore;
            player2TotalScore += p2RoundScore;

            player1ScoreElem.textContent = p1RoundScore;
            player2ScoreElem.textContent = p2RoundScore;
            player1TotalScoreElem.textContent = player1TotalScore;
            player2TotalScoreElem.textContent = player2TotalScore;

            showToast(`Tur bitti! P1: +${p1RoundScore}, P2: +${p2RoundScore}`);

            checkGameOver();
        }, 2000);
    }

    function checkGameOver() {
        if (player1TotalScore >= 100 || player2TotalScore >= 100) {
            let winner = '';
            if (player1TotalScore < player2TotalScore) {
                winner = `🏆 ${player1Name}`;
            } else if (player2TotalScore < player1TotalScore) {
                winner = `🏆 ${player2Name}`;
            } else {
                winner = '🤝 Berabere!';
            }

            document.getElementById('winner-text').innerHTML = winner;
            document.getElementById('final-scores').innerHTML = `
                    <div style="display: flex; justify-content: space-between; max-width: 300px; margin: 0 auto;">
                        <div>${player1Name}: <strong>${player1TotalScore}</strong></div>
                        <div>${player2Name}: <strong>${player2TotalScore}</strong></div>
                    </div>
                `;

            gameOverModal.classList.add('show');
            startGameBtn.disabled = false;
            startGameBtn.textContent = "🚀 YENİ OYUN BAŞLAT";
            gameState = 'game-over';

            showToast('🎉 Oyun tamamlandı!');
        } else {
            gameMessageElem.innerHTML += " 🔄 Yeni tur başlatılıyor!";
            startGameBtn.disabled = false;
            startGameBtn.textContent = "▶️ YENİ TUR BAŞLAT";
            gameState = 'waiting-for-start';
            roundEndingPlayer = null;
            roundEndedByOpeningAllCards = false;
            currentPlayer = 0;

            showToast('Yeni tur hazır!');
        }
        
        if (isP2P && isHost) broadcastGameState();
    }

    // --- P2P CORE FUNCTIONS ---

    function initPeer(targetId = null) {
        if (peer) peer.destroy();
        
        peer = new Peer();
        
        peer.on('open', (id) => {
            myPeerId = id;
            if (isHost) {
                p2pInfoDisplay.innerHTML = `Oda Kuruldu! Kod: <strong style="color:white; background:rgba(0,0,0,0.3); padding:2px 6px; border-radius:4px;">${id}</strong><br>Arkadaşına bu kodu gönder.`;
                setupHostListeners();
            } else if (targetId) {
                connectToHost(targetId);
            }
        });

        peer.on('error', (err) => {
            console.error('Peer hatası:', err);
            showToast('❌ Bağlantı hatası: ' + err.type);
            p2pInfoDisplay.textContent = 'Hata oluştu. Tekrar deneyin.';
        });
    }

    function setupHostListeners() {
        peer.on('connection', (connection) => {
            if (conn) {
                connection.close(); // Sadece 2 oyuncu
                return;
            }
            conn = connection;
            setupConnListeners();
            showToast('👥 Oyuncu bağlandı!');
            p2pInfoDisplay.textContent = 'Bağlantı kuruldu! Oyuna başlayabilirsiniz.';
        });
    }

    function connectToHost(targetId) {
        p2pInfoDisplay.textContent = 'Bağlanılıyor...';
        conn = peer.connect(targetId);
        setupConnListeners();
    }

    function setupConnListeners() {
        conn.on('open', () => {
            if (!isHost) {
                showToast('✅ Odaya bağlanıldı!');
                p2pInfoDisplay.textContent = 'Bağlantı başarılı! Host\'un oyunu başlatmasını bekleyin.';
                
                // Kendi ismini Host'a gönder
                const myName = player1Input.value.trim() || 'Misafir';
                sendData('PLAYER_NAME', myName);
            }
        });

        conn.on('data', (data) => {
            handleReceivedData(data);
        });

        conn.on('close', () => {
            showToast('🔌 Bağlantı koptu!');
            p2pInfoDisplay.textContent = 'Bağlantı kesildi.';
            conn = null;
        });
    }

    function sendData(type, payload) {
        if (conn && conn.open) {
            conn.send({ type, payload });
        }
    }

    // Host tüm state'i gönderir
    function broadcastGameState() {
        if (!isHost) return;
        
        const state = {
            deck,
            player1Board,
            player2Board,
            discardPile,
            currentPlayer,
            gameState,
            drawnCard,
            roundEndingPlayer,
            roundEndedByOpeningAllCards,
            player1Name,
            player2Name,
            player1TotalScore,
            player2TotalScore
        };
        
        sendData('STATE_UPDATE', state);
    }

    function handleReceivedData(data) {
        const { type, payload } = data;
        
        if (isHost) {
            // Host sadece komutları alır
            if (type === 'PLAYER_NAME') {
                player2Name = payload;
                updatePlayerNames();
                showToast(`👤 ${payload} bağlandı!`);
            } else {
                handleClientAction(type, payload);
            }
        } else {
            // Client sadece state güncellemelerini alır
            if (type === 'STATE_UPDATE') {
                syncStateFromServer(payload);
            } else if (type === 'TOAST') {
                showToast(payload);
            }
        }
    }

    function syncStateFromServer(state) {
        deck = state.deck;
        player1Board = state.player1Board;
        player2Board = state.player2Board;
        discardPile = state.discardPile;
        currentPlayer = state.currentPlayer;
        gameState = state.gameState;
        drawnCard = state.drawnCard;
        roundEndingPlayer = state.roundEndingPlayer;
        roundEndedByOpeningAllCards = state.roundEndedByOpeningAllCards;
        player1Name = state.player1Name;
        player2Name = state.player2Name;
        player1TotalScore = state.player1TotalScore;
        player2TotalScore = state.player2TotalScore;

        // UI Güncelle
        updatePlayerNames();
        updateBoards();
        updateScores();
        updateDiscardDeck();
        updateDeckCount();
        updateDrawnCardUI();
        
        // Oyun mesajını güncelle
        if (gameState === 'turn-start') {
            const name = currentPlayer === 0 ? player1Name : player2Name;
            gameMessageElem.innerHTML = `⚡ Sıra ${name}'de! Kart çek veya atma destesinden al.`;
        }
    }

    function handleClientAction(type, payload) {
        // Client'tan (Oyuncu 2) gelen hamleleri simüle et
        if (type === 'ACTION_DRAW_DECK') {
            handleDrawDeckClick();
        } else if (type === 'ACTION_TAKE_DISCARD') {
            handleDiscardDeckClick();
        } else if (type === 'ACTION_CARD_CLICK') {
            const { index } = payload;
            const cardData = player2Board[index];
            handleCardClick(null, cardData, index);
        }
    }

    function closeGameOverModal() {
        gameOverModal.classList.remove('show');
        showPlayerNamesModal();
    }

    // İlk yükleme
    window.onload = () => {
        startGameBtn.disabled = false;
        gameMessageElem.innerHTML = "Skyjo oyununa hoş geldin! Oyunu başlatmak için butona tıkla.";
        gameState = 'initial-load';
        updatePlayerStatus();
    };