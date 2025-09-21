// js/player.js - Controlador completo del jugador

const PlayerController = {
    // Estadísticas del jugador
    stats: {
        health: 100,
        maxHealth: 100,
        armor: 0,
        maxArmor: 100,
        speed: 0.1,
        sprintSpeed: 0.15,
        jumpHeight: 0.3,
        sensitivity: 0.002,
        stamina: 100,
        maxStamina: 100
    },
    
    // Estados del jugador
    state: {
        isAlive: true,
        isGrounded: true,
        isSprinting: false,
        isCrouching: false,
        isJumping: false,
        isReloading: false,
        godMode: false
    },
    
    // Controles
    controls: {
        forward: false,
        backward: false,
        left: false,
        right: false,
        sprint: false,
        crouch: false,
        jump: false
    },
    
    // Control del mouse
    mouse: {
        x: 0,
        y: 0,
        locked: false
    },
    
    // Física básica
    physics: {
        velocity: new THREE.Vector3(),
        acceleration: new THREE.Vector3(),
        gravity: -0.015,
        friction: 0.9,
        jumpVelocity: 0
    },
    
    // Efectos y timers
    effects: {
        lastDamageTime: 0,
        regenTimer: 0,
        staminaRegenTimer: 0,
        footstepTimer: 0,
        breathingTimer: 0
    },
    
    init() {
        this.setupEventListeners();
        this.initializePlayer();
        this.startRegeneration();
        Utils.log.info('👤 PlayerController iniciado');
    },
    
    initializePlayer() {
        // Posición inicial desde el nivel
        if (Level1 && Level1.config && Level1.config.playerStartPosition) {
            const startPos = Level1.config.playerStartPosition;
            camera.position.set(startPos.x, startPos.y, startPos.z);
        }
        
        // Actualizar UI inicial
        this.updateUI();
    },
    
    setupEventListeners() {
        // Eventos de teclado
        document.addEventListener('keydown', (event) => this.onKeyDown(event));
        document.addEventListener('keyup', (event) => this.onKeyUp(event));
        
        // Eventos de mouse
        document.addEventListener('mousemove', (event) => this.onMouseMove(event));
        document.addEventListener('mousedown', (event) => this.onMouseDown(event));
        document.addEventListener('mouseup', (event) => this.onMouseUp(event));
        
        // Eventos de pointer lock
        document.addEventListener('pointerlockchange', () => this.onPointerLockChange());
        document.addEventListener('pointerlockerror', () => this.onPointerLockError());
        
        // Prevenir scroll en las teclas de flecha
        document.addEventListener('keydown', (event) => {
            if ([32, 37, 38, 39, 40].indexOf(event.keyCode) > -1) {
                event.preventDefault();
            }
        });
    },
    
    onKeyDown(event) {
        if (!gameState.isPlaying) return;
        
        switch(event.code) {
            // Movimiento
            case 'KeyW': this.controls.forward = true; break;
            case 'KeyS': this.controls.backward = true; break;
            case 'KeyA': this.controls.left = true; break;
            case 'KeyD': this.controls.right = true; break;
            
            // Acciones especiales
            case 'ShiftLeft': 
                this.controls.sprint = true; 
                this.startSprinting();
                break;
            case 'ControlLeft': 
                this.controls.crouch = true; 
                this.startCrouching();
                break;
            case 'Space': 
                this.controls.jump = true; 
                this.jump();
                event.preventDefault();
                break;
            
            // Armas y combate
            case 'KeyR': 
                if (WeaponSystem) WeaponSystem.reload(); 
                break;
            case 'Digit1': 
                if (WeaponSystem) WeaponSystem.switchWeapon(0); 
                break;
            case 'Digit2': 
                if (WeaponSystem) WeaponSystem.switchWeapon(1); 
                break;
            case 'Digit3': 
                if (WeaponSystem) WeaponSystem.switchWeapon(2); 
                break;
            
            // Utilidades
            case 'KeyE': 
                this.interact(); 
                break;
            case 'KeyF': 
                this.toggleFlashlight(); 
                break;
            case 'Tab': 
                this.showScoreboard(); 
                event.preventDefault();
                break;
            case 'KeyM': 
                this.showMap(); 
                break;
            
            // Debug (solo en desarrollo)
            case 'KeyG': 
                if (event.ctrlKey) this.toggleGodMode(); 
                break;
            case 'KeyH': 
                if (event.ctrlKey) this.heal(50); 
                break;
        }
        
        // Prevenir comportamientos por defecto
        if (['Space', 'Tab'].includes(event.code)) {
            event.preventDefault();
        }
    },
    
    onKeyUp(event) {
        switch(event.code) {
            case 'KeyW': this.controls.forward = false; break;
            case 'KeyS': this.controls.backward = false; break;
            case 'KeyA': this.controls.left = false; break;
            case 'KeyD': this.controls.right = false; break;
            case 'ShiftLeft': 
                this.controls.sprint = false; 
                this.stopSprinting();
                break;
            case 'ControlLeft': 
                this.controls.crouch = false; 
                this.stopCrouching();
                break;
            case 'Space': 
                this.controls.jump = false; 
                break;
            case 'Tab': 
                this.hideScoreboard(); 
                break;
        }
    },
    
    onMouseMove(event) {
        if (!this.mouse.locked || !gameState.isPlaying) return;
        
        // Aplicar sensibilidad
        this.mouse.x += event.movementX * this.stats.sensitivity;
        this.mouse.y += event.movementY * this.stats.sensitivity;
        
        // Limitar rotación vertical
        this.mouse.y = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.mouse.y));
    },
    
    onMouseDown(event) {
        if (!this.mouse.locked || !gameState.isPlaying) return;
        
        switch(event.button) {
            case 0: // Click izquierdo - Disparar
                if (WeaponSystem) WeaponSystem.shoot();
                break;
            case 1: // Click medio - Cambiar arma
                this.cycleWeapon();
                event.preventDefault();
                break;
            case 2: // Click derecho - Apuntar (futuro)
                this.startAiming();
                break;
        }
    },
    
    onMouseUp(event) {
        if (event.button === 2) { // Click derecho
            this.stopAiming();
        }
    },
    
    onPointerLockChange() {
        this.mouse.locked = document.pointerLockElement === renderer.domElement;
        
        if (!this.mouse.locked && gameState.isPlaying) {
            this.pauseGame();
        }
    },
    
    onPointerLockError() {
        Utils.log.error('Error al bloquear el cursor');
    },
    
    update() {
        if (!gameState.isPlaying || !this.state.isAlive) return;
        
        this.updateMovement();
        this.updateCamera();
        this.updatePhysics();
        this.updateEffects();
        this.updateStamina();
        this.checkBoundaries();
        this.checkCollisions();
        this.updateUI();
    },
    
    updateMovement() {
        const moveVector = new THREE.Vector3();
        const speed = this.getCurrentMoveSpeed();
        
        // Calcular dirección de movimiento
        if (this.controls.forward) moveVector.z -= 1;
        if (this.controls.backward) moveVector.z += 1;
        if (this.controls.left) moveVector.x -= 1;
        if (this.controls.right) moveVector.x += 1;
        
        // Normalizar para movimiento diagonal consistente
        if (moveVector.length() > 0) {
            moveVector.normalize();
            
            // Aplicar velocidad
            moveVector.multiplyScalar(speed);
            
            // Rotar según la orientación de la cámara (solo Y)
            const cameraDirection = new THREE.Vector3();
            camera.getWorldDirection(cameraDirection);
            cameraDirection.y = 0;
            cameraDirection.normalize();
            
            const right = new THREE.Vector3();
            right.crossVectors(cameraDirection, camera.up).normalize();
            
            // Combinar movimientos
            const finalMovement = new THREE.Vector3();
            finalMovement.addScaledVector(cameraDirection, -moveVector.z);
            finalMovement.addScaledVector(right, moveVector.x);
            
            // Aplicar movimiento
            camera.position.add(finalMovement);
            
            // Efectos de sonido de pasos
            this.updateFootsteps();
        }
        
        // Mantener altura según el estado
        this.updatePlayerHeight();
    },
    
    getCurrentMoveSpeed() {
        let speed = this.stats.speed;
        
        // Modificadores de velocidad
        if (this.state.isSprinting && this.stats.stamina > 0) {
            speed = this.stats.sprintSpeed;
            this.consumeStamina(0.5);
        }
        
        if (this.state.isCrouching) {
            speed *= 0.5; // Más lento agachado
        }
        
        if (this.stats.health < this.stats.maxHealth * 0.3) {
            speed *= 0.8; // Más lento con poca vida
        }
        
        return speed;
    },
    
    updatePlayerHeight() {
        let targetHeight = 2; // Altura normal
        
        if (this.state.isCrouching) {
            targetHeight = 1.2; // Agachado
        }
        
        if (this.state.isJumping) {
            // El salto se maneja en updatePhysics()
            return;
        }
        
        // Interpolación suave de altura
        camera.position.y = Utils.lerp(camera.position.y, targetHeight, 0.1);
    },
    
    updateCamera() {
        if (!this.mouse.locked) return;
        
        // Aplicar rotación del mouse
        camera.rotation.order = 'YXZ';
        camera.rotation.y = -this.mouse.x;
        camera.rotation.x = -this.mouse.y;
        
        // Efecto de balanceo al caminar
        if (this.isMoving()) {
            const time = Date.now() * 0.01;
            const bobAmount = this.state.isSprinting ? 0.02 : 0.01;
            const bobSpeed = this.state.isSprinting ? 2 : 1.5;
            
            camera.position.y += Math.sin(time * bobSpeed) * bobAmount;
            camera.rotation.z = Math.sin(time * bobSpeed * 0.5) * bobAmount * 0.5;
        }
    },
    
    updatePhysics() {
        // Aplicar gravedad y salto
        if (!this.state.isGrounded) {
            this.physics.velocity.y += this.physics.gravity;
        }
        
        // Aplicar velocidad de salto
        if (this.physics.jumpVelocity > 0) {
            camera.position.y += this.physics.jumpVelocity;
            this.physics.jumpVelocity += this.physics.gravity;
            
            // Comprobar si tocamos el suelo
            if (camera.position.y <= 2) { // Altura normal
                camera.position.y = 2;
                this.physics.jumpVelocity = 0;
                this.state.isJumping = false;
                this.state.isGrounded = true;
                
                // Sonido de aterrizaje
                this.playLandingSound();
            }
        }
    },
    
    updateEffects() {
        const now = Date.now();
        
        // Regeneración de vida
        if (now - this.effects.lastDamageTime > 5000 && 
            this.stats.health < this.stats.maxHealth && 
            !this.state.godMode) {
            this.effects.regenTimer++;
            if (this.effects.regenTimer >= 60) { // 1 segundo a 60fps
                this.heal(1);
                this.effects.regenTimer = 0;
            }
        }
        
        // Efectos de respiración pesada si la vida está baja
        if (this.stats.health < this.stats.maxHealth * 0.3) {
            this.effects.breathingTimer++;
            if (this.effects.breathingTimer >= 120) { // 2 segundos
                this.playHeavyBreathing();
                this.effects.breathingTimer = 0;
            }
        }
        
        // Efecto de pantalla roja si la vida está muy baja
        if (this.stats.health < this.stats.maxHealth * 0.2) {
            this.showLowHealthEffect();
        }
    },
    
    updateStamina() {
        // Regenerar stamina si no está corriendo
        if (!this.state.isSprinting && this.stats.stamina < this.stats.maxStamina) {
            this.effects.staminaRegenTimer++;
            if (this.effects.staminaRegenTimer >= 30) { // 0.5 segundos
                this.stats.stamina = Math.min(this.stats.maxStamina, this.stats.stamina + 2);
                this.effects.staminaRegenTimer = 0;
            }
        }
    },
    
    updateFootsteps() {
        if (!this.isMoving()) return;
        
        this.effects.footstepTimer++;
        const stepInterval = this.state.isSprinting ? 20 : 30; // frames entre pasos
        
        if (this.effects.footstepTimer >= stepInterval) {
            this.playFootstepSound();
            this.effects.footstepTimer = 0;
        }
    },
    
    checkBoundaries() {
        // Verificar límites del nivel
        if (Level1 && Level1.config && Level1.config.boundaries) {
            const bounds = Level1.config.boundaries;
            
            camera.position.x = Math.max(-bounds.x, Math.min(bounds.x, camera.position.x));
            camera.position.z = Math.max(-bounds.z, Math.min(bounds.z, camera.position.z));
            
            // Mantener por encima del suelo
            camera.position.y = Math.max(this.state.isCrouching ? 1.2 : 2, camera.position.y);
        }
    },
    
    checkCollisions() {
        // Verificar colisiones con power-ups
        if (Level1 && Level1.checkPowerUpCollisions) {
            Level1.checkPowerUpCollisions();
        }
        
        // Verificar colisiones con enemigos (daño de contacto)
        if (TargetManager && TargetManager.enemies) {
            TargetManager.enemies.forEach(enemy => {
                if (enemy.userData.isAlive) {
                    const distance = camera.position.distanceTo(enemy.position);
                    if (distance < 1.5) { // Radio de contacto
                        this.takeDamage(5); // Daño por contacto
                    }
                }
            });
        }
    },
    
    // Acciones del jugador
    startSprinting() {
        if (this.stats.stamina > 20) {
            this.state.isSprinting = true;
            Utils.log.game('Corriendo');
        }
    },
    
    stopSprinting() {
        this.state.isSprinting = false;
    },
    
    startCrouching() {
        this.state.isCrouching = true;
        Utils.log.game('Agachándose');
    },
    
    stopCrouching() {
        this.state.isCrouching = false;
    },
    
    jump() {
        if (this.state.isGrounded && !this.state.isCrouching) {
            this.physics.jumpVelocity = this.stats.jumpHeight;
            this.state.isJumping = true;
            this.state.isGrounded = false;
            this.playJumpSound();
            this.consumeStamina(10);
            Utils.log.game('Saltando');
        }
    },
    
    interact() {
        // Raycast para interacción con objetos
        const interactRaycaster = new THREE.Raycaster();
        interactRaycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
        
        // Buscar objetos interactuables en un rango corto
        interactRaycaster.far = 3;
        
        Utils.log.game('Buscando objetos interactuables...');
    },
    
    toggleFlashlight() {
        // Implementar linterna (futuro)
        Utils.log.game('Linterna no implementada aún');
    },
    
    showScoreboard() {
        // Mostrar estadísticas del juego
        const stats = this.getPlayerStats();
        Utils.log.game('Estadísticas:', stats);
    },
    
    hideScoreboard() {
        // Ocultar estadísticas
    },
    
    showMap() {
        // Mostrar minimapa (futuro)
        Utils.log.game('Mapa no implementado aún');
    },
    
    cycleWeapon() {
        if (WeaponSystem) {
            const currentIndex = WeaponSystem.currentWeaponIndex;
            const nextIndex = (currentIndex + 1) % Object.keys(WeaponSystem.weapons).length;
            WeaponSystem.switchWeapon(nextIndex);
        }
    },
    
    startAiming() {
        // Implementar modo apuntado (futuro)
        Utils.log.game('Modo apuntado no implementado');
    },
    
    stopAiming() {
        // Parar modo apuntado
    },
    
    pauseGame() {
        if (gameState) {
            gameState.isPaused = true;
        }
        if (UI) {
            UI.showPauseMenu();
        }
    },
    
    // Sistema de vida y daño
    takeDamage(amount) {
        if (this.state.godMode || !this.state.isAlive) return;
        
        // Aplicar daño
        this.stats.health -= amount;
        this.effects.lastDamageTime = Date.now();
        
        // Efectos visuales de daño
        if (UI) {
            UI.showDamageEffect();
        }
        
        // Sonido de daño
        this.playDamageSound();
        
        // Comprobar muerte
        if (this.stats.health <= 0) {
            this.die();
        }
        
        Utils.log.game(`Daño recibido: ${amount}. Vida restante: ${this.stats.health}`);
    },
    
    heal(amount) {
        if (!this.state.isAlive) return;
        
        const oldHealth = this.stats.health;
        this.stats.health = Math.min(this.stats.maxHealth, this.stats.health + amount);
        const actualHealing = this.stats.health - oldHealth;
        
        if (actualHealing > 0) {
            Utils.log.game(`Curado: ${actualHealing}. Vida actual: ${this.stats.health}`);
        }
    },
    
    consumeStamina(amount) {
        this.stats.stamina = Math.max(0, this.stats.stamina - amount);
        
        if (this.stats.stamina === 0 && this.state.isSprinting) {
            this.stopSprinting();
        }
    },
    
    die() {
        this.state.isAlive = false;
        gameState.isPlaying = false;
        
        Utils.log.game('💀 El jugador ha muerto');
        
        // Efectos de muerte
        if (UI) {
            UI.showGameOver();
        }
        
        // Sonido de muerte
        this.playDeathSound();
    },
    
    respawn() {
        this.stats.health = this.stats.maxHealth;
        this.stats.stamina = this.stats.maxStamina;
        this.state.isAlive = true;
        
        // Reposicionar
        if (Level1 && Level1.config && Level1.config.playerStartPosition) {
            const startPos = Level1.config.playerStartPosition;
            camera.position.set(startPos.x, startPos.y, startPos.z);
        }
        
        // Resetear rotación
        this.mouse.x = 0;
        this.mouse.y = 0;
        
        Utils.log.game('👤 Jugador reaparecido');
    },
    
    // Métodos de sonido (simulados)
    playFootstepSound() {
        // console.log('*step*');
    },
    
    playJumpSound() {
        console.log('*jump*');
    },
    
    playLandingSound() {
        console.log('*thud*');
    },
    
    playDamageSound() {
        console.log('*ouch*');
    },
    
    playHeavyBreathing() {
        console.log('*breathing heavily*');
    },
    
    playDeathSound() {
        console.log('*death sound*');
    },
    
    // Efectos visuales
    showLowHealthEffect() {
        // Efecto de pantalla roja parpadeante
        const overlay = document.getElementById('lowHealthOverlay');
        if (!overlay) {
            const newOverlay = document.createElement('div');
            newOverlay.id = 'lowHealthOverlay';
            newOverlay.style.cssText = `
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: radial-gradient(circle, transparent 40%, rgba(255, 0, 0, 0.1) 100%);
                pointer-events: none;
                z-index: 10;
                animation: lowHealthPulse 2s infinite;
            `;
            
            // CSS para la animación
            if (!document.getElementById('lowHealthAnimation')) {
                const style = document.createElement('style');
                style.id = 'lowHealthAnimation';
                style.textContent = `
                    @keyframes lowHealthPulse {
                        0%, 100% { opacity: 0.2; }
                        50% { opacity: 0.6; }
                    }
                `;
                document.head.appendChild(style);
            }
            
            document.body.appendChild(newOverlay);
        }
    },
    
    hideLowHealthEffect() {
        const overlay = document.getElementById('lowHealthOverlay');
        if (overlay) {
            overlay.remove();
        }
    },
    
    // Utilidades
    isMoving() {
        return this.controls.forward || this.controls.backward || 
               this.controls.left || this.controls.right;
    },
    
    updateUI() {
        if (UI) {
            UI.updateHealth(this.stats.health);
            
            // Ocultar efecto de vida baja si la vida es suficiente
            if (this.stats.health >= this.stats.maxHealth * 0.2) {
                this.hideLowHealthEffect();
            }
        }
    },
    
    getPlayerStats() {
        return {
            health: `${this.stats.health}/${this.stats.maxHealth}`,
            stamina: `${this.stats.stamina}/${this.stats.maxStamina}`,
            position: {
                x: Math.round(camera.position.x * 100) / 100,
                y: Math.round(camera.position.y * 100) / 100,
                z: Math.round(camera.position.z * 100) / 100
            },
            state: {
                alive: this.state.isAlive,
                sprinting: this.state.isSprinting,
                crouching: this.state.isCrouching,
                grounded: this.state.isGrounded
            }
        };
    },
    
    // Debug y desarrollo
    toggleGodMode() {
        this.state.godMode = !this.state.godMode;
        Utils.log.game(`Modo Dios: ${this.state.godMode ? 'ON' : 'OFF'}`);
        
        if (this.state.godMode) {
            this.stats.health = this.stats.maxHealth;
            this.stats.stamina = this.stats.maxStamina;
        }
    },
    
    // Reset para nuevo juego
    reset() {
        // Resetear estadísticas
        this.stats.health = this.stats.maxHealth;
        this.stats.stamina = this.stats.maxStamina;
        this.stats.armor = 0;
        
        // Resetear estado
        this.state.isAlive = true;
        this.state.isGrounded = true;
        this.state.isSprinting = false;
        this.state.isCrouching = false;
        this.state.isJumping = false;
        this.state.godMode = false;
        
        // Resetear controles
        Object.keys(this.controls).forEach(key => {
            this.controls[key] = false;
        });
        
        // Resetear mouse
        this.mouse.x = 0;
        this.mouse.y = 0;
        
        // Resetear física
        this.physics.velocity.set(0, 0, 0);
        this.physics.acceleration.set(0, 0, 0);
        this.physics.jumpVelocity = 0;
        
        // Resetear efectos
        Object.keys(this.effects).forEach(key => {
            this.effects[key] = 0;
        });
        
        // Reposicionar
        this.respawn();
        
        Utils.log.info('PlayerController reseteado');
    },
    
    startRegeneration() {
        // Iniciar timers de regeneración
        setInterval(() => {
            if (gameState.isPlaying && this.state.isAlive) {
                this.effects.regenTimer++;
                this.effects.staminaRegenTimer++;
            }
        }, 16); // ~60fps
    }
};