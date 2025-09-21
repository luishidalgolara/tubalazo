// js/weapons.js - Sistema de armas

const WeaponSystem = {
    weapons: {},
    currentWeapon: null,
    currentWeaponIndex: 0,
    isReloading: false,
    reloadIndicator: null,
    lastShotTime: 0,

    init() {
        this.initializeWeapons();
        this.currentWeapon = this.weapons.pistol;
        this.currentWeaponIndex = 0;
        UI.updateAmmo(this.currentWeapon.ammo, this.currentWeapon.maxAmmo);
        UI.showWeaponInfo(this.currentWeapon);
        Utils.log.info('WeaponSystem iniciado');
    },

    initializeWeapons() {
        this.weapons = {
            pistol: {
                name: "Pistola",
                damage: 25,
                fireRate: 300, // ms entre disparos
                maxAmmo: 12,
                ammo: 12,
                reloadTime: 1500,
                accuracy: 0.95,
                range: 50,
                bulletSpeed: 1.0,
                penetration: 1,
                muzzleFlashType: 'pistol',
                sound: 'pistol_shot.mp3',
                reloadSound: 'pistol_reload.mp3',
                emptySound: 'empty_click.mp3'
            },
            
            rifle: {
                name: "Rifle de Asalto",
                damage: 40,
                fireRate: 120, // Más rápido
                maxAmmo: 30,
                ammo: 30,
                reloadTime: 2000,
                accuracy: 0.88,
                range: 100,
                bulletSpeed: 1.5,
                penetration: 2,
                muzzleFlashType: 'rifle',
                sound: 'rifle_shot.mp3',
                reloadSound: 'rifle_reload.mp3',
                emptySound: 'empty_click.mp3'
            },
            
            shotgun: {
                name: "Escopeta",
                damage: 80,
                fireRate: 800, // Más lento
                maxAmmo: 8,
                ammo: 8,
                reloadTime: 2500,
                accuracy: 0.6, // Menos precisa pero más daño
                range: 25,
                bulletSpeed: 0.8,
                penetration: 1,
                pelletsPerShot: 8, // Múltiples proyectiles
                spread: 0.2, // Dispersión
                muzzleFlashType: 'shotgun',
                sound: 'shotgun_shot.mp3',
                reloadSound: 'shotgun_reload.mp3',
                emptySound: 'empty_click.mp3'
            }
        };
    },

    update() {
        // Actualizar sistemas de armas si es necesario
        this.updateRecoil();
    },

    shoot() {
        if (this.isReloading) return false;
        
        const now = Date.now();
        if (now - this.lastShotTime < this.currentWeapon.fireRate) {
            return false; // Demasiado rápido
        }

        if (this.currentWeapon.ammo <= 0) {
            this.playEmptySound();
            return false;
        }

        // Disparar
        this.lastShotTime = now;
        this.currentWeapon.ammo--;
        
        // Actualizar estadísticas
        UI.gameStats.shotsFired++;
        UI.updateAmmo(this.currentWeapon.ammo, this.currentWeapon.maxAmmo);
        UI.updateAccuracy(UI.gameStats.shotsFired, UI.gameStats.shotsHit);

        // Efectos visuales
        this.createMuzzleFlash();
        this.createBulletCasing();
        this.applyRecoil();

        // Raycast para detectar impactos
        this.performRaycast();

        // Sonido de disparo
        this.playShootSound();

        return true;
    },

    performRaycast() {
        const weapon = this.currentWeapon;
        
        if (weapon.name === "Escopeta") {
            // Múltiples rayos para escopeta
            for (let i = 0; i < weapon.pelletsPerShot; i++) {
                this.performSingleRaycast(true);
            }
        } else {
            // Un solo rayo para otras armas
            this.performSingleRaycast(false);
        }
    },

    performSingleRaycast(isShotgun = false) {
        const weapon = this.currentWeapon;
        
        // Calcular dirección con precisión
        let direction = new THREE.Vector2(0, 0);
        
        // Aplicar imprecisión
        const inaccuracy = 1 - weapon.accuracy;
        if (isShotgun) {
            // Mayor dispersión para escopeta
            direction.x = (Math.random() - 0.5) * weapon.spread;
            direction.y = (Math.random() - 0.5) * weapon.spread;
        } else {
            direction.x = (Math.random() - 0.5) * inaccuracy * 0.1;
            direction.y = (Math.random() - 0.5) * inaccuracy * 0.1;
        }

        // Realizar raycast
        raycaster.setFromCamera(direction, camera);
        
        // Obtener todos los objetivos posibles
        const targets = TargetManager.getAllTargets();
        const intersects = raycaster.intersectObjects(targets);

        if (intersects.length > 0) {
            const hit = intersects[0];
            this.processHit(hit, weapon);
        }
    },

    processHit(hit, weapon) {
        const target = hit.object;
        const hitPoint = hit.point;
        const normal = hit.face ? hit.face.normal : null;

        // Determinar tipo de material
        let material = 'concrete';
        if (target.userData.isTarget) {
            material = 'flesh';
        } else if (target.userData.material) {
            material = target.userData.material;
        }

        // Crear efectos de impacto
        EffectsManager.createHitEffect(hitPoint, normal, material);
        EffectsManager.createBulletHole(hitPoint, normal, material);

        // Si es un objetivo
        if (target.userData.isTarget) {
            this.hitTarget(target, weapon, hitPoint);
        }

        // Mostrar indicador de impacto
        UI.showHitMarker();
    },

    hitTarget(target, weapon, hitPoint) {
        // Calcular daño
        let damage = weapon.damage;
        
        // Bonus por headshot (si el impacto está en la parte superior)
        const isHeadshot = hitPoint.y > target.position.y + 0.3;
        if (isHeadshot) {
            damage *= 2;
            UI.showFloatingText('HEADSHOT!', 'headshot');
            Utils.log.game('¡HEADSHOT!');
        }

        // Aplicar daño al objetivo
        if (target.userData.takeDamage) {
            const killed = target.userData.takeDamage(damage);
            if (killed) {
                this.onTargetKilled(target, isHeadshot);
            }
        } else {
            // Objetivo simple (se considera eliminado inmediatamente)
            this.onTargetKilled(target, isHeadshot);
        }

        // Actualizar estadísticas de precisión
        UI.gameStats.shotsHit++;
        UI.updateAccuracy(UI.gameStats.shotsFired, UI.gameStats.shotsHit);
    },

    onTargetKilled(target, isHeadshot) {
        // Puntuación
        let points = 10;
        if (isHeadshot) points *= 2;
        
        UI.addScore(points);
        UI.addKill();

        // Notificar al manager de objetivos
        if (TargetManager.onTargetKilled) {
            TargetManager.onTargetKilled(target);
        }

        Utils.log.game(`Target eliminado. Puntos: ${points}`);
    },

    createMuzzleFlash() {
        const direction = new THREE.Vector3();
        camera.getWorldDirection(direction);
        
        EffectsManager.createMuzzleFlash(
            camera.position, 
            direction, 
            this.currentWeapon.muzzleFlashType
        );
    },

    createBulletCasing() {
        const direction = new THREE.Vector3();
        camera.getWorldDirection(direction);
        
        EffectsManager.createBulletCasing(
            camera.position,
            direction,
            this.currentWeapon.muzzleFlashType
        );
    },

    applyRecoil() {
        if (!PlayerController) return;
        
        // Aplicar retroceso visual
        const recoilStrength = this.getRecoilStrength();
        
        // Mover la cámara ligeramente hacia arriba y atrás
        PlayerController.mouse.y += recoilStrength.vertical;
        PlayerController.mouse.x += (Math.random() - 0.5) * recoilStrength.horizontal;
        
        // Limitar el movimiento del mouse
        PlayerController.mouse.y = Math.max(-Math.PI/2, Math.min(Math.PI/2, PlayerController.mouse.y));
    },

    getRecoilStrength() {
        const weapon = this.currentWeapon;
        const baseRecoil = {
            pistol: { vertical: -0.01, horizontal: 0.005 },
            rifle: { vertical: -0.015, horizontal: 0.008 },
            shotgun: { vertical: -0.025, horizontal: 0.015 }
        };
        
        return baseRecoil[weapon.muzzleFlashType] || baseRecoil.pistol;
    },

    updateRecoil() {
        // Sistema de recuperación de retroceso
        if (PlayerController && Date.now() - this.lastShotTime > 200) {
            // Recuperar gradualmente la posición original
            PlayerController.mouse.y = Utils.lerp(PlayerController.mouse.y, 0, 0.05);
        }
    },

    reload() {
        if (this.isReloading) return false;
        if (this.currentWeapon.ammo === this.currentWeapon.maxAmmo) return false;

        this.isReloading = true;
        this.reloadIndicator = UI.showReloadIndicator();
        
        // Sonido de recarga
        this.playReloadSound();
        
        Utils.log.game(`Recargando ${this.currentWeapon.name}...`);

        setTimeout(() => {
            this.currentWeapon.ammo = this.currentWeapon.maxAmmo;
            this.isReloading = false;
            
            UI.hideReloadIndicator(this.reloadIndicator);
            UI.updateAmmo(this.currentWeapon.ammo, this.currentWeapon.maxAmmo);
            
            Utils.log.game(`${this.currentWeapon.name} recargada`);
        }, this.currentWeapon.reloadTime);

        return true;
    },

    switchWeapon(weaponIndex) {
        if (this.isReloading) return false;

        const weaponKeys = Object.keys(this.weapons);
        if (weaponIndex < 0 || weaponIndex >= weaponKeys.length) return false;

        const newWeaponKey = weaponKeys[weaponIndex];
        const newWeapon = this.weapons[newWeaponKey];

        if (newWeapon === this.currentWeapon) return false;

        // Cambiar arma
        this.currentWeapon = newWeapon;
        this.currentWeaponIndex = weaponIndex;

        // Actualizar UI
        UI.updateAmmo(this.currentWeapon.ammo, this.currentWeapon.maxAmmo);
        UI.showWeaponInfo(this.currentWeapon);
        UI.updateCrosshair(this.currentWeapon.muzzleFlashType);

        // Efecto de cambio
        UI.showFloatingText(this.currentWeapon.name, 'weapon');

        Utils.log.game(`Cambiado a ${this.currentWeapon.name}`);
        return true;
    },

    // Métodos de sonido (simulados)
    playShootSound() {
        // En un juego real, aquí se reproduciría el sonido
        console.log(`*${this.currentWeapon.sound}*`);
    },

    playReloadSound() {
        console.log(`*${this.currentWeapon.reloadSound}*`);
    },

    playEmptySound() {
        console.log(`*${this.currentWeapon.emptySound}*`);
    },

    // Obtener información del arma actual
    getCurrentWeaponInfo() {
        return {
            name: this.currentWeapon.name,
            damage: this.currentWeapon.damage,
            ammo: this.currentWeapon.ammo,
            maxAmmo: this.currentWeapon.maxAmmo,
            fireRate: this.currentWeapon.fireRate,
            isReloading: this.isReloading
        };
    },

    // Añadir munición (para power-ups)
    addAmmo(amount) {
        const oldAmmo = this.currentWeapon.ammo;
        this.currentWeapon.ammo = Math.min(
            this.currentWeapon.maxAmmo, 
            this.currentWeapon.ammo + amount
        );
        
        const ammoAdded = this.currentWeapon.ammo - oldAmmo;
        if (ammoAdded > 0) {
            UI.updateAmmo(this.currentWeapon.ammo, this.currentWeapon.maxAmmo);
            UI.showFloatingText(`+${ammoAdded} AMMO`, 'ammo');
            Utils.log.game(`+${ammoAdded} munición`);
        }
        
        return ammoAdded;
    },

    // Mejorar arma (para power-ups)
    upgradeWeapon(weaponType, upgradeType, amount) {
        const weapon = this.weapons[weaponType];
        if (!weapon) return false;

        switch(upgradeType) {
            case 'damage':
                weapon.damage += amount;
                break;
            case 'fireRate':
                weapon.fireRate = Math.max(50, weapon.fireRate - amount); // Reducir tiempo = más rápido
                break;
            case 'accuracy':
                weapon.accuracy = Math.min(1.0, weapon.accuracy + amount);
                break;
            case 'maxAmmo':
                weapon.maxAmmo += amount;
                break;
        }

        if (weapon === this.currentWeapon) {
            UI.showWeaponInfo(this.currentWeapon);
            UI.showFloatingText(`${upgradeType.toUpperCase()} UPGRADE!`, 'upgrade');
        }

        Utils.log.game(`${weapon.name} mejorada: ${upgradeType} +${amount}`);
        return true;
    },

    // Reset para nuevo juego
    reset() {
        this.initializeWeapons();
        this.currentWeapon = this.weapons.pistol;
        this.currentWeaponIndex = 0;
        this.isReloading = false;
        this.lastShotTime = 0;
        
        if (this.reloadIndicator) {
            UI.hideReloadIndicator(this.reloadIndicator);
            this.reloadIndicator = null;
        }
        
        UI.updateAmmo(this.currentWeapon.ammo, this.currentWeapon.maxAmmo);
        UI.showWeaponInfo(this.currentWeapon);
    },

    // Debug info
    getDebugInfo() {
        return {
            currentWeapon: this.currentWeapon.name,
            ammo: `${this.currentWeapon.ammo}/${this.currentWeapon.maxAmmo}`,
            isReloading: this.isReloading,
            lastShotTime: Date.now() - this.lastShotTime,
            canShoot: !this.isReloading && 
                     this.currentWeapon.ammo > 0 && 
                     (Date.now() - this.lastShotTime) >= this.currentWeapon.fireRate
        };
    }
};