// --- Переменные ---
let score = 0;
let userId = null;
let userName = '';
let userPhoto = '';

// --- Элементы страницы ---
// Эти переменные лучше объявить здесь, чтобы они были доступны в функции
let scoreElement, clickButton, resetButton, saveScoreButton, userNameElement, userPhotoElement, authBlock, scoreTableBody;

// --- Основная функция приложения ---
function startApp() {
    // --- Элементы страницы (теперь внутри функции) ---
    scoreElement = document.getElementById('score');
    clickButton = document.getElementById('clickButton');
    resetButton = document.getElementById('resetButton');
    saveScoreButton = document.getElementById('saveScoreButton');
    userNameElement = document.getElementById('userName');
    userPhotoElement = document.getElementById('userPhoto');
    authBlock = document.getElementById('authBlock');
    scoreTableBody = document.querySelector('#scoreTable tbody');

    // --- Логика игры ---
    clickButton.addEventListener('click', () => {
        score += 1;
        updateScore();
    });

    resetButton.addEventListener('click', () => {
        score = 0;
        updateScore();
    });

    function updateScore() {
        scoreElement.textContent = `Очки: ${score}`;
    }

    // --- Инициализация VK Mini App ---
    // Эта функция вызывается платформой автоматически
    window.vkAsyncInit = function() {
        // Инициализируем мост для общения с приложением ВК
        bridge.send('VKWebAppInit', {})
            .then(() => {
                // Запрашиваем информацию о текущем пользователе
                return bridge.send('VKWebAppGetUserInfo', {});
            })
            .then(data => {
                userId = data.id;
                userName = data.first_name + ' ' + data.last_name;
                userPhoto = data.photo;

                // Отображаем данные пользователя на странице
                userNameElement.textContent = userName;
                userPhotoElement.src = userPhoto;
                authBlock.style.display = 'block';

                // Сразу загружаем топ игроков при входе
                loadScores();
            })
            .catch(error => {
                console.error('Ошибка получения данных пользователя:', error);
            });
    };

    // --- Сохранение результата в топ (Лидерборд) ---
    saveScoreButton.addEventListener('click', saveScore);

    function saveScore() {
        if (!userId) return alert('Пожалуйста, войдите через ВК.');
        
        bridge.send("VKWebAppStorageSet", {"key": "max_score", "value": score.toString()})
            .then(() => {
                alert('Результат сохранен!');
                loadScores(); // Обновляем таблицу лидеров после сохранения
            })
            .catch(error => {
                console.error('Ошибка сохранения:', error);
                alert('Не удалось сохранить результат. Попробуйте позже.');
            });
    }

    // --- Загрузка топа игроков ---
    function loadScores() {
        bridge.send("VKWebAppGetLeaderboard", {"type": "score"})
            .then(data => {
                 renderScores(data.users);
            })
            .catch(error => {
                 console.error('Ошибка загрузки топа:', error);
                 renderScores([]); 
            });
    }

    // --- Отрисовка таблицы лидеров ---
    function renderScores(users) {
        scoreTableBody.innerHTML = '';
        users.forEach((user, index) => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${user.first_name} ${user.last_name}</td>
                <td>${user.score}</td>
            `;
            scoreTableBody.appendChild(row);
        });
    }
}