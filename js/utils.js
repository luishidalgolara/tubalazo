// js/utils.js - Utilidades góticas del juego

const Utils = {
    // Generar número aleatorio entre min y max
    randomBetween(min, max) {
        return Math.random() * (max - min) + min;
    },

    // Generar entero aleatorio
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    // Calcular distancia entre dos puntos 3D
    distance3D(pos1, pos2) {
        const dx = pos1.x - pos2.x;
        const dy = pos1.y - pos2.y;
        const dz = pos1.z - pos2.z;
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    },

    // Interpolar entre dos valores con curvas góticas
    lerp(a, b, t) {
        return a + (b - a) * t;
    },

    // Interpolación suave gótica
    smoothLerp(a, b, t) {
        // Usar función de suavizado cúbica para efectos más dramáticos
        const smoothT = t * t * (3 - 2 * t);
        return a + (b - a) * smoothT;
    },

    // Clamp valor entre min y max
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },

    // Convertir grados a radianes
    degToRad(degrees) {
        return degrees * (Math.PI / 180);
    },

    // Convertir radianes a grados
    radToDeg(radians) {
        return radians * (180 / Math.PI);
    },

    // Generar color gótico aleatorio
    randomGothicColor() {
        const gothicPalette = [
            0x6c1fd4, // Púrpura gótico
            0xe94560, // Rojo dramático
            0x533465, // Púrpura oscuro
            0x1a1a2e, // Azul muy oscuro
            0x16213e, // Azul nocturno
            0x4a4e69, // Gris azulado
            0x9a8c98  // Gris rosado
        ];
        return new THREE.Color(gothicPalette[Math.floor(Math.random() * gothicPalette.length)]);
    },

    // Generar color hex gótico aleatorio
    randomGothicHexColor() {
        const gothicColors = [0x6c1fd4, 0xe94560, 0x533465, 0x1a1a2e, 0x16213e, 0x4a4e69, 0x9a8c98];
        return gothicColors[Math.floor(Math.random() * gothicColors.length)];
    },

    // Formatear tiempo en MM:SS con estilo gótico
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    },

    // Debounce function para optimizar eventos góticos
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Pool de objetos mejorado para efectos góticos
    ObjectPool: class {
        constructor(createFn, resetFn, initialSize = 50) {
            this.createFn = createFn;
            this.resetFn = resetFn;
            this.pool = [];
            this.totalCreated = 0;
            
            // Crear pool inicial
            for (let i = 0; i < initialSize; i++) {
                this.pool.push(this.createFn());
            }
        }

        get() {
            if (this.pool.length > 0) {
                return this.pool.pop();
            }
            this.totalCreated++;
            return this.createFn();
        }

        release(obj) {
            this.resetFn(obj);
            this.pool.push(obj);
        }

        getStats() {
            return {
                poolSize: this.pool.length,
                totalCreated: this.totalCreated,
                inUse: this.totalCreated - this.pool.length
            };
        }
    },

    // Sistema de eventos mejorado para efectos góticos
    EventEmitter: class {
        constructor() {
            this.events = {};
            this.maxListeners = 50;
        }

        on(event, callback) {
            if (!this.events[event]) {
                this.events[event] = [];
            }
            
            if (this.events[event].length >= this.maxListeners) {
                console.warn(`Event '${event}' has reached max listeners (${this.maxListeners})`);
            }
            
            this.events[event].push(callback);
        }

        off(event, callback) {
            if (this.events[event]) {
                this.events[event] = this.events[event].filter(cb => cb !== callback);
            }
        }

        emit(event, ...args) {
            if (this.events[event]) {
                this.events[event].forEach(callback => {
                    try {
                        callback(...args);
                    } catch (error) {
                        console.error(`Error in event handler for '${event}':`, error);
                    }
                });
            }
        }

        clear(event) {
            if (event) {
                delete this.events[event];
            } else {
                this.events = {};
            }
        }
    },

    // Vectores útiles para efectos góticos
    Vectors: {
        forward: new THREE.Vector3(0, 0, -1),
        back: new THREE.Vector3(0, 0, 1),
        left: new THREE.Vector3(-1, 0, 0),
        right: new THREE.Vector3(1, 0, 0),
        up: new THREE.Vector3(0, 1, 0),
        down: new THREE.Vector3(0, -1, 0),
        zero: new THREE.Vector3(0, 0, 0)
    },

    // Paleta de colores góticos
    GothicColors: {
        // Colores primarios góticos
        primaryPurple: 0x6c1fd4,
        dramaticRed: 0xe94560,
        darkBlue: 0x1a1a2e,
        nightBlue: 0x16213e,
        shadowPurple: 0x533465,
        
        // Colores secundarios
        bloodRed: 0x8B0000,
        moonsilver: 0xc0c0c0,
        fogGray: 0x708090,
        stormGray: 0x4a4e69,
        
        // Colores de efectos
        lightning: 0xaaccff,
        fire: 0xff4400,
        ember: 0xff6600,
        mist: 0x888888,
        
        // Colores clásicos (mantenidos por compatibilidad)
        red: 0xff0000,
        green: 0x00ff00,
        blue: 0x0000ff,
        yellow: 0xffff00,
        orange: 0xff8800,
        purple: 0x8800ff,
        white: 0xffffff,
        black: 0x000000,
        gray: 0x808080
    },

    // Crear material gótico avanzado
    createGothicMaterial(color, options = {}) {
        const defaultOptions = {
            transparent: false,
            opacity: 1.0,
            emissive: 0x000000,
            emissiveIntensity: 0,
            roughness: 0.8,
            metalness: 0.2,
            ...options
        };

        // Usar MeshStandardMaterial para efectos más realistas
        return new THREE.MeshStandardMaterial({
            color: color,
            transparent: defaultOptions.transparent,
            opacity: defaultOptions.opacity,
            emissive: defaultOptions.emissive,
            emissiveIntensity: defaultOptions.emissiveIntensity,
            roughness: defaultOptions.roughness,
            metalness: defaultOptions.metalness,
            fog: defaultOptions.fog !== false // Por defecto afectado por niebla
        });
    },

    // Crear material básico (compatibilidad)
    createMaterial(color, options = {}) {
        return new THREE.MeshLambertMaterial({
            color: color,
            transparent: options.transparent || false,
            opacity: options.opacity || 1.0,
            emissive: options.emissive || 0x000000,
            ...options
        });
    },

    // Funciones de geometría gótica
    createGothicArch(width = 2, height = 4, depth = 0.3) {
        // Crear arco apuntado gótico usando ExtrudeGeometry
        const archShape = new THREE.Shape();
        
        // Dibujar la forma del arco gótico
        const halfWidth = width / 2;
        const radius = width * 0.6;
        
        archShape.moveTo(-halfWidth, 0);
        archShape.lineTo(-halfWidth, height * 0.6);
        archShape.arc(radius * 0.5, 0, radius, Math.PI, Math.PI * 0.7, false);
        archShape.arc(-radius * 0.5, 0, radius, Math.PI * 0.3, 0, false);
        archShape.lineTo(halfWidth, 0);
        
        const extrudeSettings = {
            depth: depth,
            bevelEnabled: true,
            bevelSegments: 2,
            steps: 2,
            bevelSize: 0.1,
            bevelThickness: 0.1
        };
        
        return new THREE.ExtrudeGeometry(archShape, extrudeSettings);
    },

    // Crear rosetón gótico
    createGothicRose(radius = 1, segments = 12) {
        const roseShape = new THREE.Shape();
        
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const r = radius * (0.7 + 0.3 * Math.sin(angle * 3)); // Forma de rosa
            const x = Math.cos(angle) * r;
            const y = Math.sin(angle) * r;
            
            if (i === 0) {
                roseShape.moveTo(x, y);
            } else {
                roseShape.lineTo(x, y);
            }
        }
        
        return new THREE.ShapeGeometry(roseShape);
    },

    // Crear columna gótica
    createGothicColumn(radius = 0.5, height = 8, flutes = 8) {
        const columnGeometry = new THREE.CylinderGeometry(
            radius * 0.8, // Top radius (slight taper)
            radius,        // Bottom radius
            height,
            flutes * 2,    // Segments for fluted effect
            1
        );
        
        return columnGeometry;
    },

    // Geometrías básicas (compatibilidad)
    createBox(width = 1, height = 1, depth = 1) {
        return new THREE.BoxGeometry(width, height, depth);
    },

    createSphere(radius = 1, segments = 16) {
        return new THREE.SphereGeometry(radius, segments, segments);
    },

    createCylinder(radiusTop = 1, radiusBottom = 1, height = 1, segments = 8) {
        return new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments);
    },

    // Sistema de iluminación gótica avanzada
    createGothicSpotlight(color = 0x6c1fd4, intensity = 2, distance = 30) {
        const spotlight = new THREE.SpotLight(
            color,
            intensity,
            distance,
            Math.PI / 6,  // angle
            0.5,          // penumbra
            2             // decay
        );
        
        spotlight.castShadow = true;
        spotlight.shadow.mapSize.width = 1024;
        spotlight.shadow.mapSize.height = 1024;
        spotlight.shadow.camera.near = 0.5;
        spotlight.shadow.camera.far = 50;
        
        return spotlight;
    },

    // Luz direccional gótica (luna)
    createMoonlight(color = 0x6c7b95, intensity = 0.8) {
        const moonlight = new THREE.DirectionalLight(color, intensity);
        moonlight.castShadow = true;
        moonlight.shadow.mapSize.width = 2048;
        moonlight.shadow.mapSize.height = 2048;
        moonlight.shadow.camera.near = 0.5;
        moonlight.shadow.camera.far = 100;
        moonlight.shadow.camera.left = -50;
        moonlight.shadow.camera.right = 50;
        moonlight.shadow.camera.top = 50;
        moonlight.shadow.camera.bottom = -50;
        
        return moonlight;
    },

    // Crear luz direccional (compatibilidad)
    createDirectionalLight(color = 0xffffff, intensity = 1, position = { x: 10, y: 10, z: 5 }) {
        const light = new THREE.DirectionalLight(color, intensity);
        light.position.set(position.x, position.y, position.z);
        light.castShadow = true;
        light.shadow.mapSize.width = 2048;
        light.shadow.mapSize.height = 2048;
        return light;
    },

    // Crear luz ambiental gótica
    createGothicAmbientLight(color = 0x2c2c54, intensity = 0.15) {
        return new THREE.AmbientLight(color, intensity);
    },

    // Crear luz ambiental (compatibilidad)
    createAmbientLight(color = 0x404040, intensity = 0.4) {
        return new THREE.AmbientLight(color, intensity);
    },

    // Sistema de logging mejorado con colores góticos
    log: {
        info: (message) => console.log(`%c[INFO] ${message}`, 'color: #6c1fd4; font-weight: bold'),
        warn: (message) => console.log(`%c[WARN] ${message}`, 'color: #e94560; font-weight: bold'),
        error: (message) => console.log(`%c[ERROR] ${message}`, 'color: #ff0000; font-weight: bold'),
        debug: (message) => console.log(`%c[DEBUG] ${message}`, 'color: #533465; font-weight: bold'),
        game: (message) => console.log(`%c[GAME] ${message}`, 'color: #16213e; font-weight: bold'),
        gothic: (message) => console.log(`%c[GOTHIC] ${message}`, 'color: #9a8c98; font-weight: bold; text-shadow: 0 0 5px #6c1fd4')
    },

    // Monitor de rendimiento mejorado
    Performance: {
        frameTime: 0,
        fps: 0,
        lastTime: 0,
        fpsHistory: [],
        maxHistorySize: 60,

        update() {
            const now = performance.now();
            this.frameTime = now - this.lastTime;
            this.fps = Math.round(1000 / this.frameTime);
            this.lastTime = now;
            
            // Mantener historial de FPS
            this.fpsHistory.push(this.fps);
            if (this.fpsHistory.length > this.maxHistorySize) {
                this.fpsHistory.shift();
            }
        },

        getFPS() {
            return this.fps;
        },

        getAverageFPS() {
            if (this.fpsHistory.length === 0) return 0;
            const sum = this.fpsHistory.reduce((a, b) => a + b, 0);
            return Math.round(sum / this.fpsHistory.length);
        },

        getFrameTime() {
            return this.frameTime;
        },

        isPerformanceLow() {
            return this.getAverageFPS() < 30;
        },

        getPerformanceLevel() {
            const avgFPS = this.getAverageFPS();
            if (avgFPS >= 60) return 'excellent';
            if (avgFPS >= 45) return 'good';
            if (avgFPS >= 30) return 'acceptable';
            return 'poor';
        }
    },

    // Utilidades matemáticas góticas
    GothicMath: {
        // Función de ease-in-out cúbica para animaciones dramáticas
        easeInOutCubic(t) {
            return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        },

        // Función de ease-out elástica para efectos rebote
        easeOutElastic(t) {
            const c4 = (2 * Math.PI) / 3;
            return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
        },

        // Función de pulse para efectos pulsantes
        pulse(time, frequency = 1, amplitude = 1) {
            return amplitude * (0.5 + 0.5 * Math.sin(time * frequency));
        },

        // Función de ruido simple para efectos aleatorios suaves
        simpleNoise(x, y = 0, scale = 1) {
            const scaledX = x * scale;
            const scaledY = y * scale;
            return (Math.sin(scaledX) * Math.cos(scaledY) + Math.sin(scaledX * 2.1) * Math.cos(scaledY * 2.3)) * 0.5;
        },

        // Función para crear ondas complejas
        wave(time, amplitude = 1, frequency = 1, phase = 0, harmonics = 3) {
            let result = 0;
            for (let i = 1; i <= harmonics; i++) {
                result += (amplitude / i) * Math.sin(frequency * i * time + phase * i);
            }
            return result;
        }
    },

    // Sistema LOD (Level of Detail) para optimización
    LODSystem: {
        // Distancias para diferentes niveles de detalle
        distances: {
            high: 20,    // Detalle alto < 20 unidades
            medium: 50,  // Detalle medio 20-50 unidades
            low: 100     // Detalle bajo > 50 unidades
        },

        // Obtener nivel de detalle basado en distancia a la cámara
        getLODLevel(objectPosition, cameraPosition) {
            const distance = Utils.distance3D(objectPosition, cameraPosition);
            
            if (distance < this.distances.high) return 'high';
            if (distance < this.distances.medium) return 'medium';
            if (distance < this.distances.low) return 'low';
            return 'culled'; // Muy lejos, no renderizar
        },

        // Crear geometrías con diferentes niveles de detalle
        createLODGeometry(type, level) {
            const geometries = {
                sphere: {
                    high: new THREE.SphereGeometry(1, 32, 16),
                    medium: new THREE.SphereGeometry(1, 16, 8),
                    low: new THREE.SphereGeometry(1, 8, 4)
                },
                cylinder: {
                    high: new THREE.CylinderGeometry(1, 1, 2, 32),
                    medium: new THREE.CylinderGeometry(1, 1, 2, 16),
                    low: new THREE.CylinderGeometry(1, 1, 2, 8)
                }
            };
            
            return geometries[type] ? geometries[type][level] : null;
        }
    },

    // Utilidades de audio (preparado para futuras implementaciones)
    Audio: {
        // Configuración de audio gótico
        config: {
            masterVolume: 0.8,
            sfxVolume: 1.0,
            musicVolume: 0.6,
            reverbEnabled: true,
            reverbLevel: 0.3
        },

        // Simular efectos de sonido góticos
        playGothicSound(type, volume = 1.0) {
            const sounds = {
                thunder: '*GOTHIC THUNDER*',
                wind: '*EERIE WIND*',
                bell: '*CHURCH BELL*',
                chain: '*RATTLING CHAINS*',
                footstep: '*ECHOING FOOTSTEP*',
                door: '*CREAKING DOOR*',
                ambient: '*DARK AMBIENCE*'
            };
            
            const sound = sounds[type] || '*UNKNOWN SOUND*';
            console.log(`🔊 ${sound} (Volume: ${Math.round(volume * 100)}%)`);
        },

        // Crear contexto de audio espacial
        createSpatialAudio(position) {
            return {
                position: position.clone(),
                volume: 1.0,
                range: 20,
                play: function(soundType) {
                    // Calcular volumen basado en distancia
                    if (camera) {
                        const distance = Utils.distance3D(this.position, camera.position);
                        const volumeMultiplier = Math.max(0, 1 - distance / this.range);
                        Utils.Audio.playGothicSound(soundType, this.volume * volumeMultiplier);
                    }
                }
            };
        }
    },

    // Utilidades de texto gótico
    GothicText: {
        // Formatear texto con estilo gótico
        formatGothicText(text, style = 'normal') {
            const styles = {
                title: text.toUpperCase(),
                subtitle: text.toLowerCase().replace(/\b\w/g, l => l.toUpperCase()),
                whisper: text.toLowerCase(),
                shout: text.toUpperCase() + '!',
                normal: text
            };
            
            return styles[style] || text;
        },

        // Añadir efectos de texto
        addTextEffect(text, effect = 'none') {
            const effects = {
                glow: `✨ ${text} ✨`,
                shadow: `🌑 ${text}`,
                blood: `🩸 ${text}`,
                magic: `🔮 ${text}`,
                fire: `🔥 ${text}`,
                ice: `❄️ ${text}`,
                none: text
            };
            
            return effects[effect] || text;
        }
    },

    // Utilidades de debug mejoradas
    Debug: {
        enabled: false,
        
        enable() {
            this.enabled = true;
            Utils.log.gothic('Debug mode enabled');
        },
        
        disable() {
            this.enabled = false;
            Utils.log.gothic('Debug mode disabled');
        },
        
        drawWireframe(object, color = 0x00ff00) {
            if (!this.enabled) return;
            
            const wireframe = new THREE.WireframeGeometry(object.geometry);
            const line = new THREE.LineSegments(wireframe);
            line.material.color.setHex(color);
            line.position.copy(object.position);
            line.rotation.copy(object.rotation);
            line.scale.copy(object.scale);
            
            scene.add(line);
            
            // Auto-remove after 5 seconds
            setTimeout(() => {
                scene.remove(line);
            }, 5000);
        },
        
        logObjectInfo(object, name = 'Object') {
            if (!this.enabled) return;
            
            Utils.log.debug(`${name} Info:`);
            Utils.log.debug(`- Position: (${object.position.x.toFixed(2)}, ${object.position.y.toFixed(2)}, ${object.position.z.toFixed(2)})`);
            Utils.log.debug(`- Rotation: (${object.rotation.x.toFixed(2)}, ${object.rotation.y.toFixed(2)}, ${object.rotation.z.toFixed(2)})`);
            Utils.log.debug(`- Scale: (${object.scale.x.toFixed(2)}, ${object.scale.y.toFixed(2)}, ${object.scale.z.toFixed(2)})`);
        },
        
        showPerformanceStats() {
            if (!this.enabled) return;
            
            const stats = {
                FPS: Utils.Performance.getFPS(),
                'Avg FPS': Utils.Performance.getAverageFPS(),
                'Frame Time': Utils.Performance.getFrameTime().toFixed(2) + 'ms',
                'Performance': Utils.Performance.getPerformanceLevel()
            };
            
            Utils.log.debug('Performance Stats:', stats);
        }
    }
};