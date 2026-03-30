# Skyjo - Dijital Kart Oyunu 🎴

Modern ve şık tasarımlı, web tabanlı bir **Skyjo** kart oyunu uygulaması. Bu proje, popüler Skyjo kart oyununu tarayıcı üzerinden iki kişilik oynanabilir bir deneyim olarak sunar.

## 🚀 Özellikler

-   **Modern Arayüz:** Glassmorphism tasarımı, gradyanlar ve akıcı animasyonlarla zenginleştirilmiş kullanıcı deneyimi.
-   **Tam Oyun Mantığı:**
    -   -2 ile 12 arası kart değerleri.
    -   3'lü sütun temizleme (aynı değerdeki 3 kart puanı sıfırlar).
    -   Tur sonu cezalandırma (Turu bitiren en düşük puana sahip değilse puanı 2 ile çarpılır).
    -   100 puan sınırı ile oyun sonu kontrolü.
-   **Kullanıcı Dostu:**
    -   Özel oyuncu isimleri girişi.
    -   Anlık puan takibi.
    -   Responsive (mobil uyumlu) tasarım.
    -   İnteraktif geri bildirimler (Toasts ve animasyonlar).

## 🎮 Nasıl Oynanır?

1.  **Başlangıç:** Her oyuncuya 12 kapalı kart dağıtılır. Her oyuncu rastgele 2 kartını açar. Toplamı büyük olan oyuncu başlar.
2.  **Hamle:** Sırası gelen oyuncu:
    -   **Çekme destesinden** bir kart çekip kendi kartlarından biriyle değiştirebilir veya kartı atıp kendi kapalı bir kartını açabilir.
    -   **Atma destesindeki** en üstteki kartı alıp kendi kartlarından biriyle değiştirebilir.
3.  **Sütun Temizleme:** Bir sütundaki 3 kart da aynı değerde ve açıksa, o sütun temizlenir ve 0 puan sayılır.
4.  **Tur Sonu:** Bir oyuncu tüm kartlarını açtığında, diğer oyuncu son bir hamle yapar ve tur biter.
5.  **Kazanma:** Oyunculardan biri 100 puana ulaştığında oyun biter. Toplamda en düşük puana sahip olan kazanır!

## 🛠️ Teknolojiler

-   **HTML5**
-   **CSS3** (Modern UI & Animations)
-   **JavaScript** (Native / Vanilla JS)

## 📦 Kurulum ve Çalıştırma

Herhangi bir sunucu kurulumuna gerek yoktur. Projeyi bilgisayarınıza indirdikten sonra `index.html` dosyasını tarayıcınızda açmanız yeterlidir.

---

# Skyjo - Digital Card Game 🎴

A modern and stylish web-based implementation of the popular **Skyjo** card game. This project offers a browser-based, two-player gaming experience.

## 🚀 Features

-   **Modern UI:** Enhanced user experience with glassmorphism design, gradients, and fluid animations.
-   **Full Game Logic:**
    -   Card values ranging from -2 to 12.
    -   Column clearing (3 identical cards in a column cancel out to 0 points).
    -   Round-end penalty (If the player who ends the round doesn't have the lowest score, their score is doubled).
    -   Game-end check with a 100-point limit.
-   **User Friendly:**
    -   Custom player name input.
    -   Real-time score tracking.
    -   Responsive (mobile-friendly) design.
    -   Interactive feedback (Toasts and animations).

## 🎮 How to Play?

1.  **Setup:** Each player is dealt 12 face-down cards. Each player flips 2 random cards. The player with the highest sum starts.
2.  **Turn:** On your turn, you can:
    -   Draw a card from the **draw deck** and either swap it with one of your cards or discard it and flip one of your face-down cards.
    -   Take the top card from the **discard pile** and swap it with one of your cards.
3.  **Column Clearing:** If all 3 cards in a column are the same value and face-up, that column is cleared and counts as 0 points.
4.  **End of Round:** When a player flips all their cards, the other player makes one last move, and the round ends.
5.  **Winning:** The game ends when a player reaches 100 points. The player with the lowest total score wins!

## 🛠️ Technologies

-   **HTML5**
-   **CSS3** (Modern UI & Animations)
-   **JavaScript** (Native / Vanilla JS)

## 📦 Installation and Execution

No server setup is required. Simply download the project and open the `index.html` file in your browser.
