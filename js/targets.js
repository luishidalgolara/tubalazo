// js/targets.js - Sistema de objetivos y enemigos optimizado

const TargetManager = {
    targets: [],
    enemies: [],
    staticTargets: [],
    spawnPoints: [],
    
    // Configuración optimizada
    config: {
        maxEnemies: 8, // Reducido para mejor rendimiento
        spawnRate: 4000, // Más lento
        difficultyMultiplier: 1.0,
        enemyTypes: ['grunt', 'archer'],
        waveSystem: true,
        currentWave: 1,
        enemiesPerWave: 5, // Reducido
        waveDelay: 8000
    },
    
    // Sistema de waves simplificado
    waveSystem: {
        currentWave: 1,
        enemiesSpawned: 0,
        enemiesKilled: 0,
        waveActive: false,
        nextWaveTimer: 0
    },
    
    // Optimización: solo pools esenciales
    enemyPool: null,
    
    // Timers optimizados
    lastSpawnTime: 0,
    totalKills: 0,
    updateCounter: 0, // Para reducir frecuencia de updates
    
    init() {
        this.initializePools();
        this.createSpawnPoints();
        this.createStaticTargets();
        this.startWaveSystem();
        Utils.log.info('TargetManager optimizado iniciado');
    },
    
    initializePools() {
        // Solo pool de enemigos, simplificado
        this.enemyPool = new Utils.ObjectPool(
            () => this.createEnemyMesh(),
            (enemy) => this.resetEnemy(enemy),
            5 // Reducido
        );
    },
    
    createEnemyMesh() {
        const enemyGroup = new THREE.Group();
        
        // Geometría más simple
        const bodyGeometry = new THREE.BoxGeometry(0.8, 1.8, 0.4);
        const bodyMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x444444
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0.9;
        body.castShadow = true;
        enemyGroup.add(body);
        
        // Cabeza simple
        const headGeometry = new THREE.BoxGeometry(0.5, 0.5, 0.5);
        const head = new THREE.Mesh(headGeometry, bodyMaterial.clone());
        head.position.y = 2;
        head.castShadow = true;
        enemyGroup.add(head);
        
        return enemyGroup;
    },
    
    resetEnemy(enemy) {
        enemy.position.set(0, 0, 0);
        enemy.rotation.set(0, 0, 0);
        enemy.scale.set(1, 1, 1);
        enemy.visible = true;
        enemy.userData = {};
    },
    
    createSpawnPoints() {
        // Solo puntos básicos del perímetro
        const spawnDistance = 30;
        const numPoints = 6; // Reducido
        
        for (let i = 0; i < numPoints; i++) {
            const angle = (i / numPoints) * Math.PI * 2;
            const x = Math.cos(angle) * spawnDistance;
            const z = Math.sin(angle) * spawnDistance;
            
            this.spawnPoints.push({
                position: new THREE.Vector3(x, 2, z),
                active: true,
                lastUsed: 0
            });
        }
        
        Utils.log.info(`${this.spawnPoints.length} puntos de spawn creados`);
    },
    
    createStaticTargets() {
        // Solo 2 objetivos estáticos para mejor rendimiento
        const targetPositions = [
            { x: -15, z: 10, type: 'practice' },
            { x: 15, z: -10, type: 'practice' }
        ];
        
        targetPositions.forEach(pos => {
            const target = this.createStaticTarget(pos);
            this.staticTargets.push(target);
            scene.add(target);
        });
    },
    
    createStaticTarget(config) {
        const targetGroup = new THREE.Group();
        
        // Poste simple
        const poleGeometry = new THREE.CylinderGeometry(0.1, 0.1, 3, 6);
        const poleMaterial = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });
        const pole = new THREE.Mesh(poleGeometry, poleMaterial);
        pole.position.y = 1.5;
        pole.castShadow = true;
        targetGroup.add(pole);
        
        // Diana simple
        const targetGeometry = new THREE.CircleGeometry(1, 12);
        const targetMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xe94560
        });
        const targetMesh = new THREE.Mesh(targetGeometry, targetMaterial);
        targetMesh.position.set(0, 2.5, 0);
        targetMesh.rotation.x = -Math.PI / 2;
        targetGroup.add(targetMesh);
        
        targetGroup.position.set(config.x, 0, config.z);
        
        // Datos simplificados
        targetGroup.userData = {
            isTarget: true,
            type: config.type,
            health: 1,
            maxHealth: 1,
            points: 10,
            isStatic: true
        };
        
        return targetGroup;
    },
    
    startWaveSystem() {
        if (!this.config.waveSystem) return;
        
        this.waveSystem.waveActive = true;
        this.startWave(1);
        
        Utils.log.info('Sistema de waves iniciado');
    },
    
    startWave(waveNumber) {
        this.waveSystem.currentWave = waveNumber;
        this.waveSystem.enemiesSpawned = 0;
        this.waveSystem.enemiesKilled = 0;
        this.waveSystem.waveActive = true;
        
        // Dificultad más gradual
        this.config.difficultyMultiplier = 1 + (waveNumber - 1) * 0.1;
        
        // Notificar al jugador
        if (UI && UI.showFloatingText) {
            UI.showFloatingText(`WAVE ${waveNumber}`, 'wave');
        }
        
        Utils.log.game(`Wave ${waveNumber} iniciada`);
    },
    
    update() {
        // Optimización: no actualizar todo cada frame
        this.updateCounter++;
        
        if (this.updateCounter % 2 === 0) { // Cada 2 frames
            this.updateWaveSystem();
            this.updateEnemySpawning();
        }
        
        if (this.updateCounter % 3 === 0) { // Cada 3 frames
            this.updateEnemies();
        }
        
        if (this.updateCounter % 10 === 0) { // Cada 10 frames
            this.checkTargetAnimations();
        }
        
        if (this.updateCounter >= 60) {
            this.updateCounter = 0;
        }
    },
    
    updateWaveSystem() {
        if (!this.config.waveSystem || !this.waveSystem.waveActive) return;
        
        // Verificar enemigos vivos de forma optimizada
        const aliveEnemies = this.enemies.filter(enemy => 
            enemy.userData && enemy.userData.isAlive && enemy.parent === scene
        ).length;
        
        if (this.waveSystem.enemiesSpawned >= this.getEnemiesForWave() && aliveEnemies === 0) {
            this.completeWave();
        }
    },
    
    getEnemiesForWave() {
        return this.config.enemiesPerWave + Math.floor(this.waveSystem.currentWave / 5);
    },
    
    completeWave() {
        this.waveSystem.waveActive = false;
        
        // Bonus simple
        if (UI && UI.addScore) {
            UI.addScore(this.waveSystem.currentWave * 50);
        }
        
        Utils.log.game(`Wave ${this.waveSystem.currentWave} completada`);
        
        // Siguiente wave después de delay
        setTimeout(() => {
            this.startWave(this.waveSystem.currentWave + 1);
        }, this.config.waveDelay);
    },
    
    updateEnemySpawning() {
        const now = Date.now();
        
        // Spawn optimizado
        if (this.waveSystem.waveActive && 
            this.waveSystem.enemiesSpawned < this.getEnemiesForWave() &&
            now - this.lastSpawnTime > this.config.spawnRate &&
            this.enemies.length < this.config.maxEnemies) {
            
            this.spawnEnemy();
            this.lastSpawnTime = now;
        }
    },
    
    spawnEnemy() {
        // Selección simple de spawn point
        const availableSpawns = this.spawnPoints.filter(spawn => 
            Date.now() - spawn.lastUsed > 3000
        );
        
        if (availableSpawns.length === 0) return;
        
        const spawnPoint = availableSpawns[0]; // Tomar el primero
        spawnPoint.lastUsed = Date.now();
        
        // Solo grunt por simplicidad
        const enemy = this.createEnemy('grunt', spawnPoint.position);
        
        this.enemies.push(enemy);
        scene.add(enemy);
        
        this.waveSystem.enemiesSpawned++;
        
        Utils.log.game(`Enemigo spawneado`);
    },
    
    createEnemy(type, position) {
        const enemy = this.enemyPool.get();
        enemy.position.copy(position);
        
        // Configuración simple
        enemy.userData = {
            isTarget: true,
            isEnemy: true,
            isAlive: true,
            type: type,
            health: 50,
            maxHealth: 50,
            speed: 0.02, // Más lento
            damage: 15,
            attackRange: 2,
            detectionRange: 12,
            lastAttack: 0,
            attackCooldown: 3000,
            ai: {
                state: 'patrol',
                target: null,
                lastSeen: 0,
                moveTimer: 0
            },
            takeDamage: (damage) => this.enemyTakeDamage(enemy, damage)
        };
        
        return enemy;
    },
    
    updateEnemies() {
        // Limpiar enemigos muertos primero
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            
            if (!enemy.userData || !enemy.userData.isAlive) {
                this.removeEnemy(i);
                continue;
            }
            
            // IA simplificada
            this.updateSimpleAI(enemy);
        }
    },
    
    updateSimpleAI(enemy) {
        if (!enemy.userData || !enemy.userData.isAlive) return;
        
        const ai = enemy.userData.ai;
        const playerPos = camera.position;
        const enemyPos = enemy.position;
        const distanceToPlayer = enemyPos.distanceTo(playerPos);
        
        ai.moveTimer++;
        
        // IA muy simplificada
        if (distanceToPlayer < enemy.userData.detectionRange) {
            ai.state = 'chase';
            ai.target = playerPos.clone();
            
            if (distanceToPlayer < enemy.userData.attackRange) {
                ai.state = 'attack';
            }
        } else {
            ai.state = 'patrol';
        }
        
        // Ejecutar comportamiento cada varios frames
        if (ai.moveTimer % 5 === 0) {
            switch(ai.state) {
                case 'patrol':
                    this.enemyPatrol(enemy);
                    break;
                case 'chase':
                    this.enemyChase(enemy);
                    break;
                case 'attack':
                    this.enemyAttack(enemy);
                    break;
            }
        }
    },
    
    enemyPatrol(enemy) {
        // Movimiento aleatorio simple
        if (enemy.userData.ai.moveTimer % 30 === 0) {
            const angle = Math.random() * Math.PI * 2;
            const distance = 0.5;
            
            enemy.position.x += Math.cos(angle) * distance;
            enemy.position.z += Math.sin(angle) * distance;
        }
    },
    
    enemyChase(enemy) {
        const ai = enemy.userData.ai;
        if (ai.target) {
            this.moveEnemyTowards(enemy, ai.target, enemy.userData.speed);
        }
    },
    
    enemyAttack(enemy) {
        const now = Date.now();
        
        if (now - enemy.userData.lastAttack > enemy.userData.attackCooldown) {
            this.performSimpleAttack(enemy);
            enemy.userData.lastAttack = now;
        }
    },
    
    moveEnemyTowards(enemy, target, speed) {
        const direction = new THREE.Vector3()
            .subVectors(target, enemy.position)
            .normalize();
        
        direction.multiplyScalar(speed);
        enemy.position.add(direction);
        
        // Rotación simple
        enemy.lookAt(new THREE.Vector3(target.x, enemy.position.y, target.z));
    },
    
    performSimpleAttack(enemy) {
        const distanceToPlayer = enemy.position.distanceTo(camera.position);
        
        if (distanceToPlayer < enemy.userData.attackRange) {
            // Dañar al jugador
            if (PlayerController && PlayerController.takeDamage) {
                PlayerController.takeDamage(enemy.userData.damage);
            }
            
            Utils.log.game(`Ataque enemigo: ${enemy.userData.damage} daño`);
        }
    },
    
    enemyTakeDamage(enemy, damage) {
        enemy.userData.health -= damage;
        
        // Efecto simple de daño
        const body = enemy.children[0];
        if (body) {
            const originalColor = body.material.color.getHex();
            body.material.color.setHex(0xff0000);
            
            setTimeout(() => {
                body.material.color.setHex(originalColor);
            }, 150);
        }
        
        if (enemy.userData.health <= 0) {
            this.killEnemy(enemy);
            return true;
        }
        
        return false;
    },
    
    killEnemy(enemy) {
        enemy.userData.isAlive = false;
        
        // Puntuación simple
        if (UI && UI.addScore) {
            UI.addScore(10);
        }
        
        // Estadísticas
        this.totalKills++;
        this.waveSystem.enemiesKilled++;
        
        Utils.log.game(`Enemigo eliminado`);
    },
    
    removeEnemy(index) {
        const enemy = this.enemies[index];
        
        if (enemy.parent === scene) {
            scene.remove(enemy);
        }
        this.enemyPool.release(enemy);
        this.enemies.splice(index, 1);
    },
    
    checkTargetAnimations() {
        // Animación muy simple para objetivos
        this.staticTargets.forEach(target => {
            const time = Date.now() * 0.001;
            target.rotation.y = Math.sin(time) * 0.05; // Movimiento muy sutil
        });
    },
    
    // Métodos públicos simplificados
    getAllTargets() {
        return [...this.staticTargets, ...this.enemies.filter(e => 
            e.userData && e.userData.isAlive
        )];
    },
    
    onTargetKilled(target) {
        // Lógica simple para objetivos estáticos
        if (target.userData && target.userData.isStatic) {
            // Recrear después de 3 segundos
            setTimeout(() => {
                if (target.userData) {
                    target.userData.health = target.userData.maxHealth;
                }
            }, 3000);
        }
    },
    
    getDebugInfo() {
        return {
            targets: this.staticTargets.length,
            enemies: this.enemies.length,
            aliveEnemies: this.enemies.filter(e => e.userData && e.userData.isAlive).length,
            currentWave: this.waveSystem.currentWave,
            totalKills: this.totalKills
        };
    },
    
    cleanup() {
        // Limpiar enemigos
        this.enemies.forEach(enemy => {
            if (enemy.parent === scene) {
                scene.remove(enemy);
            }
        });
        this.enemies = [];
        
        // Limpiar objetivos estáticos
        this.staticTargets.forEach(target => {
            if (target.parent === scene) {
                scene.remove(target);
            }
        });
        this.staticTargets = [];
        
        // Reset sistema
        this.waveSystem = {
            currentWave: 1,
            enemiesSpawned: 0,
            enemiesKilled: 0,
            waveActive: false,
            nextWaveTimer: 0
        };
        
        this.totalKills = 0;
        this.updateCounter = 0;
        
        Utils.log.info('TargetManager limpiado');
    }
};