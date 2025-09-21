// js/effects.js - Sistema de efectos góticos atmosféricos

const EffectsManager = {
    particleSystems: [],
    activeMuzzleFlashes: [],
    explosions: [],
    bloodSplatters: [],
    bulletHoles: [],
    gothicEffects: [],
    
    // Pool de partículas para optimización
    particlePool: null,
    
    // Configuración gótica
    gothicConfig: {
        rainIntensity: 0.8,
        fogDensity: 0.02,
        lightningChance: 0.05,
        mistParticles: true,
        emberEffects: true,
        bloodEffectsEnhanced: true
    },
    
    init() {
        this.initParticlePool();
        this.initGothicEffects();
        Utils.log.info('EffectsManager gótico iniciado');
    },

    initParticlePool() {
        this.particlePool = new Utils.ObjectPool(
            () => this.createParticle(),
            (particle) => this.resetParticle(particle)
        );
    },

    createParticle() {
        const geometry = new THREE.SphereGeometry(0.015, 6, 6);
        const material = new THREE.MeshLambertMaterial({ 
            color: 0xffffff,
            transparent: true,
            opacity: 1.0
        });
        return new THREE.Mesh(geometry, material);
    },

    resetParticle(particle) {
        particle.position.set(0, 0, 0);
        particle.material.opacity = 1.0;
        particle.material.color.setHex(0xffffff);
        particle.userData = {};
    },

    initGothicEffects() {
        // Iniciar sistemas de efectos góticos
        this.startGothicRain();
        this.startVolumetricFog();
        this.startLightningSystem();
        this.startEmberParticles();
        this.startMistEffects();
    },

    update() {
        this.updateParticleSystems();
        this.updateMuzzleFlashes();
        this.updateExplosions();
        this.updateGothicEffects();
        Utils.Performance.update();
    },

    updateParticleSystems() {
        for (let i = this.particleSystems.length - 1; i >= 0; i--) {
            const system = this.particleSystems[i];
            system.update();
            
            if (system.isDead()) {
                this.removeParticleSystem(system);
            }
        }
    },

    updateMuzzleFlashes() {
        for (let i = this.activeMuzzleFlashes.length - 1; i >= 0; i--) {
            const flash = this.activeMuzzleFlashes[i];
            flash.life--;
            
            // Efecto gótico: flash más dramático
            flash.mesh.material.emissiveIntensity = (flash.life / flash.maxLife) * 2;
            
            if (flash.life <= 0) {
                scene.remove(flash.mesh);
                this.activeMuzzleFlashes.splice(i, 1);
            }
        }
    },

    updateExplosions() {
        for (let i = this.explosions.length - 1; i >= 0; i--) {
            const explosion = this.explosions[i];
            explosion.update();
            
            if (explosion.isDead()) {
                scene.remove(explosion.mesh);
                this.explosions.splice(i, 1);
            }
        }
    },

    updateGothicEffects() {
        for (let i = this.gothicEffects.length - 1; i >= 0; i--) {
            const effect = this.gothicEffects[i];
            if (effect.update) {
                effect.update();
            }
            
            if (effect.isDead && effect.isDead()) {
                this.removeGothicEffect(effect);
            }
        }
    },

    // EFECTOS DE LLUVIA GÓTICA
    startGothicRain() {
        const rainCount = 2000;
        const rainGeometry = new THREE.BufferGeometry();
        const rainPositions = new Float32Array(rainCount * 3);
        const rainVelocities = new Float32Array(rainCount * 3);
        
        for (let i = 0; i < rainCount * 3; i += 3) {
            rainPositions[i] = (Math.random() - 0.5) * 150; // x
            rainPositions[i + 1] = Math.random() * 80 + 20; // y
            rainPositions[i + 2] = (Math.random() - 0.5) * 150; // z
            
            rainVelocities[i] = Math.random() * 0.02 - 0.01; // x drift
            rainVelocities[i + 1] = -0.4 - Math.random() * 0.3; // y velocity
            rainVelocities[i + 2] = Math.random() * 0.02 - 0.01; // z drift
        }
        
        rainGeometry.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
        
        const rainMaterial = new THREE.PointsMaterial({
            color: 0x6c7b95,
            size: 0.15,
            transparent: true,
            opacity: this.gothicConfig.rainIntensity,
            vertexColors: false
        });
        
        const rain = new THREE.Points(rainGeometry, rainMaterial);
        scene.add(rain);
        this.gothicEffects.push({
            type: 'rain',
            mesh: rain,
            velocities: rainVelocities,
            update: () => this.updateRain(rain, rainVelocities)
        });
        
        Utils.log.info('Lluvia gótica iniciada');
    },

    updateRain(rain, velocities) {
        const positions = rain.geometry.attributes.position.array;
        
        for (let i = 0; i < positions.length; i += 3) {
            positions[i] += velocities[i]; // x drift
            positions[i + 1] += velocities[i + 1]; // fall
            positions[i + 2] += velocities[i + 2]; // z drift
            
            // Reset cuando llega al suelo
            if (positions[i + 1] < 0) {
                positions[i + 1] = 80 + Math.random() * 40;
                positions[i] = (Math.random() - 0.5) * 150;
                positions[i + 2] = (Math.random() - 0.5) * 150;
            }
            
            // Wrapping horizontal
            if (Math.abs(positions[i]) > 75) {
                positions[i] = -positions[i] * 0.8;
            }
            if (Math.abs(positions[i + 2]) > 75) {
                positions[i + 2] = -positions[i + 2] * 0.8;
            }
        }
        
        rain.geometry.attributes.position.needsUpdate = true;
    },

    // NIEBLA VOLUMÉTRICA
    startVolumetricFog() {
        const fogCount = 200;
        
        for (let i = 0; i < fogCount; i++) {
            setTimeout(() => {
                this.createVolumeFog();
            }, i * 100); // Espaciar la creación
        }
    },

    createVolumeFog() {
        const fogGeometry = new THREE.SphereGeometry(
            1 + Math.random() * 3, 
            8, 
            6
        );
        
        const fogMaterial = new THREE.MeshLambertMaterial({
            color: new THREE.Color().setHSL(0.6, 0.1, 0.2), // Azul grisáceo
            transparent: true,
            opacity: 0.05 + Math.random() * 0.1,
            fog: false // No afectado por la niebla de la escena
        });
        
        const fogMesh = new THREE.Mesh(fogGeometry, fogMaterial);
        fogMesh.position.set(
            (Math.random() - 0.5) * 120,
            Math.random() * 15 + 2,
            (Math.random() - 0.5) * 120
        );
        
        scene.add(fogMesh);
        
        const fogEffect = {
            type: 'volumeFog',
            mesh: fogMesh,
            life: 1000 + Math.random() * 2000,
            maxLife: 1000 + Math.random() * 2000,
            velocity: {
                x: (Math.random() - 0.5) * 0.01,
                y: Math.random() * 0.005,
                z: (Math.random() - 0.5) * 0.01
            },
            update: function() {
                this.mesh.position.x += this.velocity.x;
                this.mesh.position.y += this.velocity.y;
                this.mesh.position.z += this.velocity.z;
                
                this.mesh.scale.multiplyScalar(1.001);
                this.mesh.material.opacity *= 0.999;
                
                this.life--;
            },
            isDead: function() {
                return this.life <= 0 || this.mesh.material.opacity < 0.01;
            }
        };
        
        this.gothicEffects.push(fogEffect);
    },

    // SISTEMA DE RAYOS
    startLightningSystem() {
        setInterval(() => {
            if (Math.random() < this.gothicConfig.lightningChance) {
                this.triggerLightning();
            }
        }, 8000 + Math.random() * 12000);
    },

    triggerLightning() {
        // Flash principal
        const lightningFlash = new THREE.DirectionalLight(0xaaccff, 4);
        lightningFlash.position.set(
            (Math.random() - 0.5) * 100,
            80,
            (Math.random() - 0.5) * 100
        );
        scene.add(lightningFlash);
        
        // Rayo visible
        this.createLightningBolt();
        
        // Sonido simulado
        console.log('*THUNDER CRASH*');
        
        // Duración variable del flash
        const flashDuration = 100 + Math.random() * 300;
        setTimeout(() => {
            scene.remove(lightningFlash);
        }, flashDuration);
        
        // Segundo flash más débil
        setTimeout(() => {
            if (Math.random() > 0.5) {
                lightningFlash.intensity = 2;
                scene.add(lightningFlash);
                setTimeout(() => {
                    scene.remove(lightningFlash);
                }, 50);
            }
        }, flashDuration + 100);
    },

    createLightningBolt() {
        const boltGeometry = new THREE.BufferGeometry();
        const points = [];
        const segments = 20;
        
        // Crear rayo zigzag
        let currentPos = new THREE.Vector3(
            (Math.random() - 0.5) * 60,
            50,
            (Math.random() - 0.5) * 60
        );
        
        for (let i = 0; i < segments; i++) {
            points.push(currentPos.clone());
            
            currentPos.add(new THREE.Vector3(
                (Math.random() - 0.5) * 8,
                -3 - Math.random() * 2,
                (Math.random() - 0.5) * 8
            ));
        }
        
        boltGeometry.setFromPoints(points);
        
        const boltMaterial = new THREE.LineBasicMaterial({
            color: 0xaaccff,
            linewidth: 3,
            transparent: true,
            opacity: 0.9
        });
        
        const lightningBolt = new THREE.Line(boltGeometry, boltMaterial);
        scene.add(lightningBolt);
        
        // Efecto de desvanecimiento
        let opacity = 0.9;
        const fade = () => {
            opacity -= 0.05;
            lightningBolt.material.opacity = opacity;
            
            if (opacity > 0) {
                requestAnimationFrame(fade);
            } else {
                scene.remove(lightningBolt);
            }
        };
        
        setTimeout(fade, 200);
    },

    // PARTÍCULAS DE BRASAS
    startEmberParticles() {
        if (!this.gothicConfig.emberEffects) return;
        
        setInterval(() => {
            if (Math.random() < 0.3) {
                this.createEmberParticle();
            }
        }, 2000);
    },

    createEmberParticle() {
        const emberGeometry = new THREE.SphereGeometry(0.02, 6, 6);
        const emberMaterial = new THREE.MeshLambertMaterial({
            color: 0xff4400,
            emissive: 0xff2200,
            emissiveIntensity: 0.8,
            transparent: true,
            opacity: 0.8
        });
        
        const ember = new THREE.Mesh(emberGeometry, emberMaterial);
        ember.position.set(
            (Math.random() - 0.5) * 80,
            Math.random() * 3 + 1,
            (Math.random() - 0.5) * 80
        );
        
        scene.add(ember);
        
        const emberEffect = {
            type: 'ember',
            mesh: ember,
            life: 300 + Math.random() * 200,
            velocity: {
                x: (Math.random() - 0.5) * 0.02,
                y: 0.01 + Math.random() * 0.01,
                z: (Math.random() - 0.5) * 0.02
            },
            update: function() {
                this.mesh.position.add(new THREE.Vector3(
                    this.velocity.x,
                    this.velocity.y,
                    this.velocity.z
                ));
                
                // Efecto de parpadeo
                this.mesh.material.emissiveIntensity = 
                    0.4 + Math.sin(Date.now() * 0.01) * 0.4;
                
                // Drift aleatorio
                this.velocity.x += (Math.random() - 0.5) * 0.001;
                this.velocity.z += (Math.random() - 0.5) * 0.001;
                
                this.life--;
                this.mesh.material.opacity = this.life / 500;
            },
            isDead: function() {
                return this.life <= 0;
            }
        };
        
        this.gothicEffects.push(emberEffect);
    },

    // EFECTOS DE NIEBLA/VAPOR
    startMistEffects() {
        if (!this.gothicConfig.mistParticles) return;
        
        setInterval(() => {
            if (Math.random() < 0.2) {
                this.createMistFromSewers();
            }
        }, 3000);
    },

    createMistFromSewers() {
        // Vapor saliendo de alcantarillas
        const mistPositions = [
            {x: -30, z: 0}, {x: 0, z: -30}, {x: 30, z: 0}, {x: 0, z: 30}
        ];
        
        const randomPos = mistPositions[Math.floor(Math.random() * mistPositions.length)];
        
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                const mistGeometry = new THREE.SphereGeometry(0.3, 8, 6);
                const mistMaterial = new THREE.MeshLambertMaterial({
                    color: 0x888888,
                    transparent: true,
                    opacity: 0.2
                });
                
                const mist = new THREE.Mesh(mistGeometry, mistMaterial);
                mist.position.set(
                    randomPos.x + (Math.random() - 0.5) * 4,
                    0.1,
                    randomPos.z + (Math.random() - 0.5) * 4
                );
                
                scene.add(mist);
                
                const mistEffect = {
                    type: 'mist',
                    mesh: mist,
                    life: 200 + Math.random() * 100,
                    update: function() {
                        this.mesh.position.y += 0.02;
                        this.mesh.scale.multiplyScalar(1.02);
                        this.mesh.material.opacity *= 0.98;
                        this.life--;
                    },
                    isDead: function() {
                        return this.life <= 0 || this.mesh.material.opacity < 0.01;
                    }
                };
                
                this.gothicEffects.push(mistEffect);
            }, i * 200);
        }
    },

    // Crear destello de boca de cañón gótico
    createMuzzleFlash(position, direction, weaponType = 'pistol') {
        const flashData = this.getGothicMuzzleFlashData(weaponType);
        
        // Geometría del flash más dramática
        const geometry = new THREE.ConeGeometry(flashData.size, flashData.length, 8);
        const material = new THREE.MeshLambertMaterial({ 
            color: flashData.color,
            emissive: flashData.color,
            emissiveIntensity: 1.5,
            transparent: true,
            opacity: 0.9,
            side: THREE.DoubleSide
        });
        
        const flash = new THREE.Mesh(geometry, material);
        flash.position.copy(position);
        flash.position.add(direction.clone().multiplyScalar(0.4));
        
        // Orientar hacia la dirección de disparo
        flash.lookAt(position.clone().add(direction));
        flash.rotateX(Math.PI / 2);
        
        // Rotación aleatoria
        flash.rotateZ(Math.random() * Math.PI * 2);
        
        scene.add(flash);
        
        this.activeMuzzleFlashes.push({
            mesh: flash,
            life: flashData.duration,
            maxLife: flashData.duration
        });

        // Luz temporal más intensa
        this.createGothicMuzzleLight(position, flashData.color, flashData.lightIntensity);
        
        // Humo adicional
        this.createGothicMuzzleSmoke(position, direction);
    },

    getGothicMuzzleFlashData(weaponType) {
        const flashTypes = {
            pistol: {
                size: 0.12,
                length: 0.2,
                color: 0xff6644,
                duration: 3,
                lightIntensity: 3
            },
            rifle: {
                size: 0.15,
                length: 0.35,
                color: 0xff8844,
                duration: 4,
                lightIntensity: 4
            },
            shotgun: {
                size: 0.25,
                length: 0.5,
                color: 0xffaa44,
                duration: 5,
                lightIntensity: 5
            },
            machinegun: {
                size: 0.18,
                length: 0.4,
                color: 0xff4422,
                duration: 4,
                lightIntensity: 4.5
            }
        };
        
        return flashTypes[weaponType] || flashTypes.pistol;
    },

    createGothicMuzzleLight(position, color, intensity) {
        const light = new THREE.PointLight(color, intensity, 8);
        light.position.copy(position);
        scene.add(light);
        
        // Parpadeo dramático
        let currentIntensity = intensity;
        const flicker = () => {
            currentIntensity *= 0.8;
            light.intensity = currentIntensity;
            
            if (currentIntensity > 0.1) {
                setTimeout(flicker, 20);
            } else {
                scene.remove(light);
            }
        };
        
        setTimeout(flicker, 50);
    },

    createGothicMuzzleSmoke(position, direction) {
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const smokeGeometry = new THREE.SphereGeometry(0.1, 6, 6);
                const smokeMaterial = new THREE.MeshLambertMaterial({
                    color: 0x444444,
                    transparent: true,
                    opacity: 0.6
                });
                
                const smoke = new THREE.Mesh(smokeGeometry, smokeMaterial);
                smoke.position.copy(position);
                smoke.position.add(direction.clone().multiplyScalar(0.2));
                smoke.position.add(new THREE.Vector3(
                    (Math.random() - 0.5) * 0.2,
                    Math.random() * 0.1,
                    (Math.random() - 0.5) * 0.2
                ));
                
                scene.add(smoke);
                
                const smokeEffect = {
                    type: 'muzzleSmoke',
                    mesh: smoke,
                    life: 60,
                    velocity: direction.clone().multiplyScalar(0.01).add(
                        new THREE.Vector3(0, 0.02, 0)
                    ),
                    update: function() {
                        this.mesh.position.add(this.velocity);
                        this.mesh.scale.multiplyScalar(1.05);
                        this.mesh.material.opacity *= 0.95;
                        this.life--;
                    },
                    isDead: function() {
                        return this.life <= 0 || this.mesh.material.opacity < 0.05;
                    }
                };
                
                this.gothicEffects.push(smokeEffect);
            }, i * 50);
        }
    },

    // Efecto de impacto gótico mejorado
    createHitEffect(position, normal, material = 'flesh') {
        const effectData = this.getGothicHitEffectData(material);
        
        // Crear sistema de partículas mejorado
        const particleCount = effectData.particleCount;
        
        for (let i = 0; i < particleCount; i++) {
            const particle = this.particlePool.get();
            particle.position.copy(position);
            particle.material.color.setHex(effectData.color);
            particle.material.opacity = 1.0;
            
            // Velocidad de partícula con más variación
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * effectData.spread,
                Math.random() * effectData.upwardForce + 0.1,
                (Math.random() - 0.5) * effectData.spread
            );
            
            // Si tenemos normal de superficie, rebotar partículas
            if (normal) {
                velocity.reflect(normal);
                velocity.multiplyScalar(1.2); // Más energía en el rebote
            }
            
            particle.userData = {
                velocity: velocity,
                life: effectData.lifetime,
                maxLife: effectData.lifetime,
                gravity: effectData.gravity,
                material: material
            };
            
            scene.add(particle);
            this.particleSystems.push(new GothicParticleSystem(particle));
        }

        // Efectos especiales según material
        if (material === 'flesh') {
            this.createGothicBloodSplatter(position, normal);
        } else if (material === 'metal') {
            this.createSparkEffect(position, normal);
        } else if (material === 'stone') {
            this.createDustCloud(position);
        }
    },

    getGothicHitEffectData(material) {
        const effects = {
            flesh: {
                particleCount: 12,
                color: 0x8B0000,
                spread: 0.4,
                upwardForce: 0.25,
                lifetime: 80,
                gravity: 0.015
            },
            metal: {
                particleCount: 15,
                color: 0xffaa44,
                spread: 0.5,
                upwardForce: 0.35,
                lifetime: 100,
                gravity: 0.012
            },
            stone: {
                particleCount: 20,
                color: 0x666666,
                spread: 0.3,
                upwardForce: 0.2,
                lifetime: 120,
                gravity: 0.018
            },
            wood: {
                particleCount: 8,
                color: 0x8B4513,
                spread: 0.3,
                upwardForce: 0.2,
                lifetime: 90,
                gravity: 0.015
            }
        };
        
        return effects[material] || effects.stone;
    },

    createGothicBloodSplatter(position, normal) {
        if (!this.gothicConfig.bloodEffectsEnhanced) return;
        
        // Salpicadura principal más grande
        const splatterGeometry = new THREE.PlaneGeometry(0.5, 0.5);
        const splatterMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x660000,
            transparent: true,
            opacity: 0.9,
            side: THREE.DoubleSide
        });
        
        const splatter = new THREE.Mesh(splatterGeometry, splatterMaterial);
        splatter.position.copy(position);
        
        if (normal) {
            splatter.lookAt(position.clone().add(normal));
        }
        
        // Rotación aleatoria
        splatter.rotateZ(Math.random() * Math.PI * 2);
        
        scene.add(splatter);
        this.bloodSplatters.push(splatter);
        
        // Salpicaduras secundarias
        for (let i = 0; i < 5; i++) {
            const miniSplatterGeometry = new THREE.PlaneGeometry(0.1, 0.15);
            const miniSplatter = new THREE.Mesh(miniSplatterGeometry, splatterMaterial.clone());
            
            miniSplatter.position.copy(position);
            miniSplatter.position.add(new THREE.Vector3(
                (Math.random() - 0.5) * 1,
                (Math.random() - 0.5) * 0.5,
                (Math.random() - 0.5) * 1
            ));
            
            if (normal) {
                miniSplatter.lookAt(miniSplatter.position.clone().add(normal));
            }
            
            scene.add(miniSplatter);
            this.bloodSplatters.push(miniSplatter);
        }
        
        // Fade out más lento y dramático
        let opacity = 0.9;
        const fadeOut = () => {
            opacity -= 0.002;
            this.bloodSplatters.forEach(splat => {
                if (splat.material) {
                    splat.material.opacity = opacity;
                }
            });
            
            if (opacity > 0) {
                requestAnimationFrame(fadeOut);
            } else {
                this.bloodSplatters.forEach(splat => {
                    scene.remove(splat);
                });
                this.bloodSplatters = [];
            }
        };
        
        setTimeout(fadeOut, 5000);
    },

    createSparkEffect(position, normal) {
        for (let i = 0; i < 8; i++) {
            const sparkGeometry = new THREE.SphereGeometry(0.02, 4, 4);
            const sparkMaterial = new THREE.MeshLambertMaterial({
                color: 0xffff44,
                emissive: 0xffaa00,
                emissiveIntensity: 1.0
            });
            
            const spark = new THREE.Mesh(sparkGeometry, sparkMaterial);
            spark.position.copy(position);
            
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.3,
                Math.random() * 0.2 + 0.1,
                (Math.random() - 0.5) * 0.3
            );
            
            if (normal) {
                velocity.reflect(normal);
            }
            
            scene.add(spark);
            
            const sparkEffect = {
                type: 'spark',
                mesh: spark,
                life: 30 + Math.random() * 20,
                velocity: velocity,
                update: function() {
                    this.mesh.position.add(this.velocity);
                    this.velocity.y -= 0.01; // Gravity
                    
                    // Fade and flicker
                    this.mesh.material.emissiveIntensity = 
                        (this.life / 50) * (0.8 + Math.random() * 0.4);
                    
                    this.life--;
                },
                isDead: function() {
                    return this.life <= 0;
                }
            };
            
            this.gothicEffects.push(sparkEffect);
        }
    },

    createDustCloud(position) {
        const dustCount = 10;
        
        for (let i = 0; i < dustCount; i++) {
            const dustGeometry = new THREE.SphereGeometry(0.05, 6, 6);
            const dustMaterial = new THREE.MeshLambertMaterial({
                color: 0x888888,
                transparent: true,
                opacity: 0.4
            });
            
            const dust = new THREE.Mesh(dustGeometry, dustMaterial);
            dust.position.copy(position);
            dust.position.add(new THREE.Vector3(
                (Math.random() - 0.5) * 0.5,
                Math.random() * 0.2,
                (Math.random() - 0.5) * 0.5
            ));
            
            scene.add(dust);
            
            const dustEffect = {
                type: 'dust',
                mesh: dust,
                life: 100 + Math.random() * 50,
                velocity: new THREE.Vector3(
                    (Math.random() - 0.5) * 0.02,
                    0.01,
                    (Math.random() - 0.5) * 0.02
                ),
                update: function() {
                    this.mesh.position.add(this.velocity);
                    this.mesh.scale.multiplyScalar(1.01);
                    this.mesh.material.opacity *= 0.98;
                    this.life--;
                },
                isDead: function() {
                    return this.life <= 0 || this.mesh.material.opacity < 0.05;
                }
            };
            
            this.gothicEffects.push(dustEffect);
        }
    },

    // Crear explosión gótica
    createExplosion(position, size = 1.0) {
        const explosion = new GothicExplosion(position, size);
        scene.add(explosion.mesh);
        this.explosions.push(explosion);
        
        // Crear partículas de fuego góticas
        this.createGothicFireParticles(position, size);
        
        // Onda de choque
        this.createShockwave(position, size);
        
        // Luz de explosión más dramática
        const light = new THREE.PointLight(0xff4400, 15 * size, 25 * size);
        light.position.copy(position);
        scene.add(light);
        
        // Fade out con parpadeos
        let intensity = 15 * size;
        const fadeLightOut = () => {
            intensity -= 0.8;
            light.intensity = Math.max(0, intensity * (0.8 + Math.random() * 0.4));
            
            if (intensity > 0) {
                requestAnimationFrame(fadeLightOut);
            } else {
                scene.remove(light);
            }
        };
        
        requestAnimationFrame(fadeLightOut);
    },

    createGothicFireParticles(position, size) {
        for (let i = 0; i < 30 * size; i++) {
            const particle = this.particlePool.get();
            particle.position.copy(position);
            
            // Colores de fuego góticos
            const fireColors = [0xff2200, 0xff4400, 0xff6600, 0xaa2200];
            particle.material.color.setHex(
                fireColors[Math.floor(Math.random() * fireColors.length)]
            );
            
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 0.8 * size,
                Math.random() * 0.5 * size,
                (Math.random() - 0.5) * 0.8 * size
            );
            
            particle.userData = {
                velocity: velocity,
                life: 40 + Math.random() * 40,
                maxLife: 80,
                gravity: 0.02,
                fadeRate: 0.025,
                isFireParticle: true
            };
            
            scene.add(particle);
            this.particleSystems.push(new GothicParticleSystem(particle));
        }
    },

    createShockwave(position, size) {
        const shockwaveGeometry = new THREE.RingGeometry(0.1, 0.2, 16);
        const shockwaveMaterial = new THREE.MeshLambertMaterial({
            color: 0xffaa44,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        
        const shockwave = new THREE.Mesh(shockwaveGeometry, shockwaveMaterial);
        shockwave.position.copy(position);
        shockwave.rotation.x = -Math.PI / 2;
        
        scene.add(shockwave);
        
        const maxRadius = 10 * size;
        let currentRadius = 0.1;
        
        const expandShockwave = () => {
            currentRadius += 0.5;
            shockwave.scale.setScalar(currentRadius);
            shockwave.material.opacity = 1 - (currentRadius / maxRadius);
            
            if (currentRadius < maxRadius) {
                requestAnimationFrame(expandShockwave);
            } else {
                scene.remove(shockwave);
            }
        };
        
        expandShockwave();
    },

    removeParticleSystem(system) {
        const index = this.particleSystems.indexOf(system);
        if (index > -1) {
            scene.remove(system.particle);
            this.particlePool.release(system.particle);
            this.particleSystems.splice(index, 1);
        }
    },

    removeGothicEffect(effect) {
        const index = this.gothicEffects.indexOf(effect);
        if (index > -1) {
            if (effect.mesh) {
                scene.remove(effect.mesh);
            }
            this.gothicEffects.splice(index, 1);
        }
    },

    // Limpiar todos los efectos
    cleanup() {
        this.particleSystems.forEach(system => {
            scene.remove(system.particle);
        });
        this.particleSystems = [];
        
        this.activeMuzzleFlashes.forEach(flash => {
            scene.remove(flash.mesh);
        });
        this.activeMuzzleFlashes = [];
        
        this.explosions.forEach(explosion => {
            scene.remove(explosion.mesh);
        });
        this.explosions = [];
        
        this.bloodSplatters.forEach(splatter => {
            scene.remove(splatter);
        });
        this.bloodSplatters = [];
        
        this.gothicEffects.forEach(effect => {
            if (effect.mesh) {
                scene.remove(effect.mesh);
            }
        });
        this.gothicEffects = [];
        
        this.bulletHoles.forEach(hole => {
            scene.remove(hole);
        });
        this.bulletHoles = [];
    }
};

// Clase para sistemas de partículas góticas
class GothicParticleSystem {
    constructor(particle) {
        this.particle = particle;
    }
    
    update() {
        if (!this.particle.userData) return;
        
        const data = this.particle.userData;
        
        // Aplicar velocidad
        this.particle.position.add(data.velocity);
        
        // Aplicar gravedad
        if (data.gravity) {
            data.velocity.y -= data.gravity;
        }
        
        // Efectos especiales para partículas de fuego
        if (data.isFireParticle) {
            // Movimiento ondulante
            data.velocity.x += Math.sin(Date.now() * 0.01 + data.life) * 0.002;
            data.velocity.z += Math.cos(Date.now() * 0.01 + data.life) * 0.002;
            
            // Cambio de color con el tiempo
            const lifeFactor = data.life / data.maxLife;
            if (lifeFactor < 0.5) {
                this.particle.material.color.lerp(new THREE.Color(0x440000), 0.05);
            }
        }
        
        // Reducir vida
        data.life--;
        
        // Fade out
        if (data.fadeRate) {
            this.particle.material.opacity -= data.fadeRate;
        } else {
            const lifeFactor = data.life / data.maxLife;
            this.particle.material.opacity = lifeFactor;
        }
        
        // Variación de tamaño para efectos dramáticos
        if (data.material === 'flesh') {
            const pulse = 1 + Math.sin(Date.now() * 0.02) * 0.1;
            this.particle.scale.setScalar(pulse);
        }
    }
    
    isDead() {
        return !this.particle.userData || 
               this.particle.userData.life <= 0 || 
               this.particle.material.opacity <= 0;
    }
}

// Clase para explosiones góticas
class GothicExplosion {
    constructor(position, size = 1.0) {
        this.size = size;
        this.maxSize = size * 3;
        this.currentSize = 0;
        this.life = 40;
        this.maxLife = 40;
        
        const geometry = new THREE.SphereGeometry(this.currentSize, 12, 12);
        const material = new THREE.MeshLambertMaterial({ 
            color: 0xff2200,
            emissive: 0xff1100,
            emissiveIntensity: 1.0,
            transparent: true,
            opacity: 0.9
        });
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(position);
    }
    
    update() {
        this.life--;
        
        const lifeFactor = this.life / this.maxLife;
        
        // Expandir con pulso
        this.currentSize = Utils.lerp(0, this.maxSize, 1 - lifeFactor);
        this.mesh.scale.setScalar(this.currentSize);
        
        // Cambiar color dramáticamente
        const colors = [
            new THREE.Color(0xff2200), // Rojo intenso
            new THREE.Color(0xff6600), // Naranja
            new THREE.Color(0xffaa00), // Amarillo
            new THREE.Color(0x220000)  // Rojo muy oscuro
        ];
        
        const colorIndex = Math.floor((1 - lifeFactor) * 3);
        this.mesh.material.color = colors[colorIndex] || colors[3];
        
        // Opacidad y brillo pulsante
        this.mesh.material.opacity = lifeFactor * 0.9;
        this.mesh.material.emissiveIntensity = lifeFactor * 2 * (0.8 + Math.sin(Date.now() * 0.1) * 0.3);
    }
    
    isDead() {
        return this.life <= 0;
    }
}