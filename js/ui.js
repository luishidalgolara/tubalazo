// js/ui.js - Sistema de interfaz de usuario

const UI = {
    elements: {},
    gameStats: {
        score: 0,
        health: 100,
        maxHealth: 100,
        ammo: 30,
        maxAmmo: 30,
        kills: 0,
        accuracy: 0,
        shotsFired: 0,
        shotsHit: 0,
        gameTime: 0
    },

    init() {
        this.cacheElements();
        this.setupEventListeners();
        this.initializeUI();
        this.startGameTimer();
        Utils.log.info('UI System iniciado');
    },

    cacheElements() {
        this.elements = {
            score: document.getElementById('score'),
            health: document.getElementById('health'),
            ammo: document.getElementById('ammo'),
            crosshair: document.getElementById('crosshair'),
            ui: document.getElementById('ui'),
            instructions: document.getElementById('instructions'),
            startButton: document.getElementById('startButton'),
            gameContainer: document.getElementById('gameContainer')
        };
    },

    setupEventListeners() {
        // Crear elementos dinámicos si no existen
        if (!document.getElementById('kills')) {
            this.createDynamicElements();
        }
    },

    createDynamicElements() {
        // Añadir más estadísticas al UI
        const uiDiv = this.elements.ui;
        
        const killsDiv = document.createElement('div');
        killsDiv.innerHTML = '💀 Kills: <span id="kills">0</span>';
        uiDiv.appendChild(killsDiv);

        const accuracyDiv = document.createElement('div');
        accuracyDiv.innerHTML = '🎯 Precisión: <span id="accuracy">0%</span>';
        uiDiv.appendChild(accuracyDiv);

        const timerDiv = document.createElement('div');
        timerDiv.innerHTML = '⏱️ Tiempo: <span id="gameTimer">00:00</span>';
        uiDiv.appendChild(timerDiv);

        // Actualizar referencias
        this.elements.kills = document.getElementById('kills');
        this.elements.accuracy = document.getElementById('accuracy');
        this.elements.gameTimer = document.getElementById('gameTimer');
    },

    initializeUI() {
        this.updateScore(0);
        this.updateHealth(100);
        this.updateAmmo(30, 30);
        this.updateKills(0);
        this.updateAccuracy(0);
    },

    updateScore(score) {
        this.gameStats.score = score;
        if (this.elements.score) {
            this.elements.score.textContent = score;
        }
    },

    addScore(points) {
        this.updateScore(this.gameStats.score + points);
        this.showFloatingText(`+${points}`, 'score');
    },

    updateHealth(health) {
        this.gameStats.health = Math.max(0, Math.min(this.gameStats.maxHealth, health));
        if (this.elements.health) {
            this.elements.health.textContent = this.gameStats.health;
            
            // Cambiar color según la salud
            const healthPercent = this.gameStats.health / this.gameStats.maxHealth;
            if (healthPercent < 0.3) {
                this.elements.health.style.color = '#ff4444';
            } else if (healthPercent < 0.6) {
                this.elements.health.style.color = '#ffaa44';
            } else {
                this.elements.health.style.color = '#44ff44';
            }
        }
    },

    updateAmmo(current, max) {
        this.gameStats.ammo = current;
        this.gameStats.maxAmmo = max;
        if (this.elements.ammo) {
            this.elements.ammo.textContent = `${current}/${max}`;
            
            // Cambiar color si poca munición
            if (current < 5) {
                this.elements.ammo.style.color = '#ff4444';
            } else {
                this.elements.ammo.style.color = '#ffffff';
            }
        }
    },

    updateKills(kills) {
        this.gameStats.kills = kills;
        if (this.elements.kills) {
            this.elements.kills.textContent = kills;
        }
    },

    addKill() {
        this.updateKills(this.gameStats.kills + 1);
        this.showFloatingText('KILL!', 'kill');
    },

    updateAccuracy(shotsFired, shotsHit) {
        if (shotsFired !== undefined) this.gameStats.shotsFired = shotsFired;
        if (shotsHit !== undefined) this.gameStats.shotsHit = shotsHit;
        
        const accuracy = this.gameStats.shotsFired > 0 
            ? Math.round((this.gameStats.shotsHit / this.gameStats.shotsFired) * 100)
            : 0;
            
        this.gameStats.accuracy = accuracy;
        if (this.elements.accuracy) {
            this.elements.accuracy.textContent = `${accuracy}%`;
        }
    },

    startGameTimer() {
        setInterval(() => {
            if (gameState && gameState.isPlaying && !gameState.isPaused) {
                this.gameStats.gameTime++;
                if (this.elements.gameTimer) {
                    this.elements.gameTimer.textContent = Utils.formatTime(this.gameStats.gameTime);
                }
            }
        }, 1000);
    },

    showDamageEffect() {
        // Crear overlay rojo temporal
        const damageOverlay = document.createElement('div');
        damageOverlay.className = 'damage-overlay';
        document.body.appendChild(damageOverlay);

        // Vibración de pantalla
        this.shakeScreen(200);

        setTimeout(() => {
            if (damageOverlay.parentNode) {
                damageOverlay.parentNode.removeChild(damageOverlay);
            }
        }, 300);
    },

    shakeScreen(duration) {
        const gameContainer = this.elements.gameContainer;
        const originalTransform = gameContainer.style.transform;
        
        let startTime = Date.now();
        
        const shake = () => {
            const elapsed = Date.now() - startTime;
            if (elapsed < duration) {
                const intensity = (1 - elapsed / duration) * 5;
                const x = (Math.random() - 0.5) * intensity;
                const y = (Math.random() - 0.5) * intensity;
                gameContainer.style.transform = `translate(${x}px, ${y}px)`;
                requestAnimationFrame(shake);
            } else {
                gameContainer.style.transform = originalTransform;
            }
        };
        
        shake();
    },

    showFloatingText(text, type) {
        const floatingText = document.createElement('div');
        floatingText.textContent = text;
        floatingText.style.position = 'absolute';
        floatingText.style.top = '50%';
        floatingText.style.left = '50%';
        floatingText.style.transform = 'translate(-50%, -50%)';
        floatingText.style.fontSize = '24px';
        floatingText.style.fontWeight = 'bold';
        floatingText.style.pointerEvents = 'none';
        floatingText.style.zIndex = '999';
        floatingText.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
        
        // Colores según tipo
        switch(type) {
            case 'score':
                floatingText.style.color = '#ffff00';
                break;
            case 'kill':
                floatingText.style.color = '#ff4444';
                break;
            case 'headshot':
                floatingText.style.color = '#ff8800';
                break;
            default:
                floatingText.style.color = '#ffffff';
        }
        
        document.body.appendChild(floatingText);
        
        // Animación
        let opacity = 1;
        let y = 0;
        const animate = () => {
            y -= 2;
            opacity -= 0.02;
            floatingText.style.transform = `translate(-50%, calc(-50% + ${y}px))`;
            floatingText.style.opacity = opacity;
            
            if (opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                if (floatingText.parentNode) {
                    floatingText.parentNode.removeChild(floatingText);
                }
            }
        };
        
        requestAnimationFrame(animate);
    },

    showHitMarker() {
        const hitMarker = document.createElement('div');
        hitMarker.innerHTML = '✕';
        hitMarker.style.position = 'absolute';
        hitMarker.style.top = '50%';
        hitMarker.style.left = '50%';
        hitMarker.style.transform = 'translate(-50%, -50%)';
        hitMarker.style.fontSize = '32px';
        hitMarker.style.color = '#ffffff';
        hitMarker.style.pointerEvents = 'none';
        hitMarker.style.zIndex = '999';
        hitMarker.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
        
        document.body.appendChild(hitMarker);
        
        setTimeout(() => {
            if (hitMarker.parentNode) {
                hitMarker.parentNode.removeChild(hitMarker);
            }
        }, 150);
    },

    showReloadIndicator() {
        const reloadIndicator = document.createElement('div');
        reloadIndicator.innerHTML = '🔄 RECARGANDO...';
        reloadIndicator.style.position = 'absolute';
        reloadIndicator.style.bottom = '150px';
        reloadIndicator.style.left = '50%';
        reloadIndicator.style.transform = 'translateX(-50%)';
        reloadIndicator.style.fontSize = '18px';
        reloadIndicator.style.color = '#ffaa00';
        reloadIndicator.style.pointerEvents = 'none';
        reloadIndicator.style.zIndex = '999';
        reloadIndicator.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
        reloadIndicator.style.animation = 'pulse 0.5s infinite alternate';
        
        // CSS para la animación
        if (!document.getElementById('reloadAnimation')) {
            const style = document.createElement('style');
            style.id = 'reloadAnimation';
            style.textContent = `
                @keyframes pulse {
                    from { opacity: 1; }
                    to { opacity: 0.5; }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(reloadIndicator);
        
        return reloadIndicator;
    },

    hideReloadIndicator(indicator) {
        if (indicator && indicator.parentNode) {
            indicator.parentNode.removeChild(indicator);
        }
    },

    showGameOver() {
        const gameOverDiv = document.createElement('div');
        gameOverDiv.style.position = 'absolute';
        gameOverDiv.style.top = '0';
        gameOverDiv.style.left = '0';
        gameOverDiv.style.width = '100%';
        gameOverDiv.style.height = '100%';
        gameOverDiv.style.backgroundColor = 'rgba(0,0,0,0.8)';
        gameOverDiv.style.display = 'flex';
        gameOverDiv.style.flexDirection = 'column';
        gameOverDiv.style.justifyContent = 'center';
        gameOverDiv.style.alignItems = 'center';
        gameOverDiv.style.zIndex = '1000';
        gameOverDiv.style.color = 'white';
        gameOverDiv.style.fontFamily = 'Arial, sans-serif';
        
        gameOverDiv.innerHTML = `
            <h1 style="font-size: 48px; color: #ff4444; margin-bottom: 20px;">GAME OVER</h1>
            <div style="font-size: 24px; text-align: center; margin-bottom: 30px;">
                <p>Puntuación Final: ${this.gameStats.score}</p>
                <p>Kills: ${this.gameStats.kills}</p>
                <p>Precisión: ${this.gameStats.accuracy}%</p>
                <p>Tiempo: ${Utils.formatTime(this.gameStats.gameTime)}</p>
            </div>
            <button id="restartButton" style="padding: 15px 30px; font-size: 20px; background: #ff4444; color: white; border: none; border-radius: 10px; cursor: pointer;">
                JUGAR DE NUEVO
            </button>
        `;
        
        document.body.appendChild(gameOverDiv);
        
        // Configurar botón de reinicio
        document.getElementById('restartButton').addEventListener('click', () => {
            location.reload();
        });
    },

    showPauseMenu() {
        const pauseDiv = document.createElement('div');
        pauseDiv.id = 'pauseMenu';
        pauseDiv.style.position = 'absolute';
        pauseDiv.style.top = '0';
        pauseDiv.style.left = '0';
        pauseDiv.style.width = '100%';
        pauseDiv.style.height = '100%';
        pauseDiv.style.backgroundColor = 'rgba(0,0,0,0.7)';
        pauseDiv.style.display = 'flex';
        pauseDiv.style.flexDirection = 'column';
        pauseDiv.style.justifyContent = 'center';
        pauseDiv.style.alignItems = 'center';
        pauseDiv.style.zIndex = '1000';
        pauseDiv.style.color = 'white';
        pauseDiv.style.fontFamily = 'Arial, sans-serif';
        
        pauseDiv.innerHTML = `
            <h2 style="font-size: 36px; margin-bottom: 30px;">⏸️ PAUSADO</h2>
            <button id="resumeButton" style="padding: 15px 30px; font-size: 18px; background: #44ff44; color: white; border: none; border-radius: 10px; cursor: pointer; margin: 10px;">
                CONTINUAR
            </button>
            <button id="mainMenuButton" style="padding: 15px 30px; font-size: 18px; background: #ff4444; color: white; border: none; border-radius: 10px; cursor: pointer; margin: 10px;">
                MENÚ PRINCIPAL
            </button>
        `;
        
        document.body.appendChild(pauseDiv);
        
        return pauseDiv;
    },

    hidePauseMenu() {
        const pauseMenu = document.getElementById('pauseMenu');
        if (pauseMenu) {
            pauseMenu.remove();
        }
    },

    // Actualizar crosshair según el arma
    updateCrosshair(weaponType) {
        const crosshair = this.elements.crosshair;
        if (!crosshair) return;
        
        // Resetear clases
        crosshair.className = '';
        
        switch(weaponType) {
            case 'pistol':
                crosshair.style.opacity = '1';
                break;
            case 'rifle':
                crosshair.style.opacity = '0.8';
                break;
            case 'shotgun':
                crosshair.style.opacity = '0.6';
                crosshair.style.transform = 'translate(-50%, -50%) scale(1.5)';
                break;
        }
    },

    // Mostrar información del arma actual
    showWeaponInfo(weapon) {
        let weaponInfo = document.getElementById('weaponInfo');
        if (!weaponInfo) {
            weaponInfo = document.createElement('div');
            weaponInfo.id = 'weaponInfo';
            weaponInfo.style.position = 'absolute';
            weaponInfo.style.bottom = '80px';
            weaponInfo.style.right = '20px';
            weaponInfo.style.background = 'rgba(0,0,0,0.7)';
            weaponInfo.style.padding = '10px';
            weaponInfo.style.borderRadius = '5px';
            weaponInfo.style.color = 'white';
            weaponInfo.style.fontSize = '14px';
            weaponInfo.style.zIndex = '100';
            document.body.appendChild(weaponInfo);
        }
        
        weaponInfo.innerHTML = `
            <div><strong>${weapon.name}</strong></div>
            <div>Daño: ${weapon.damage}</div>
            <div>Cadencia: ${weapon.fireRate}ms</div>
        `;
    }
};