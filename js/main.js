// js/main.js - Motor principal del juego

// Variables globales del motor
let scene, camera, renderer, raycaster, clock;
let gameState = {
    isPlaying: false,
    isPaused: false,
    level: 1,
    mode: 'singleplayer', // singleplayer, multiplayer, training
    difficulty: 'normal', // easy, normal, hard, nightmare
    startTime: 0,
    currentSession: null
};

// Configuración del motor
const GameConfig = {
    renderer: {
        antialias: true,
        shadowMapEnabled: true,
        shadowMapType: THREE.PCFSoftShadowMap,
        gammaOutput: true,
        gammaFactor: 2.2
    },
    physics: {
        gravity: -9.81,
        timeStep: 1/60
    },
    audio: {
        masterVolume: 0.8,
        sfxVolume: 1.0,
        musicVolume: 0.6
    },
    graphics: {
        maxFPS: 60,
        vsync: true,
        particleQuality: 'high', // low, medium, high, ultra
        shadowQuality: 'high'
    },
    gameplay: {
        mouseSensitivity: 1.0,
        fovMultiplier: 1.0,
        autosave: true,
        autosaveInterval: 300000 // 5 minutos
    }
};

// Estadísticas de rendimiento
const PerformanceStats = {
    fps: 0,
    frameTime: 0,
    drawCalls: 0,
    triangles: 0,
    memory: 0,
    lastUpdate: 0
};

// Inicialización principal
async function init() {
    try {
        Utils.log.info('🎮 Iniciando FPS Shooter...');
        showLoadingScreen();
        
        // Crear sistemas principales
        await createCoreComponents();
        
        // Inicializar sistemas de juego
        await initializeGameSystems();
        
        // Cargar nivel inicial
        await loadInitialLevel();
        
        // Configurar eventos globales
        setupGlobalEvents();
        
        // Iniciar bucle de juego
        startGameLoop();
        
        hideLoadingScreen();
        Utils.log.info('✅ Juego iniciado correctamente');
        
    } catch (error) {
        Utils.log.error('❌ Error al inicializar el juego:', error);
        showErrorScreen(error);
    }
}

async function createCoreComponents() {
    // Crear escena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    scene.fog = new THREE.Fog(0x87CEEB, 10, 100);
    
    // Crear cámara
    camera = new THREE.PerspectiveCamera(
        75, 
        window.innerWidth / window.innerHeight, 
        0.1, 
        1000
    );
    camera.position.set(0, 2, 5);
    
    // Crear renderer
    renderer = new THREE.WebGLRenderer({ 
        antialias: GameConfig.renderer.antialias,
        powerPreference: "high-performance"
    });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Limitar para rendimiento
    
    // Configurar sombras
    if (GameConfig.renderer.shadowMapEnabled) {
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = GameConfig.renderer.shadowMapType;
    }
    
    // Configurar gamma
    if (GameConfig.renderer.gammaOutput) {
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.0;
    }
    
    // Añadir al DOM
    const gameContainer = document.getElementById('gameContainer');
    if (!gameContainer) {
        document.body.appendChild(renderer.domElement);
    } else {
        gameContainer.appendChild(renderer.domElement);
    }
    
    // Crear raycaster
    raycaster = new THREE.Raycaster();
    
    // Crear reloj para timing
    clock = new THREE.Clock();
    
    Utils.log.info('🎨 Componentes principales creados');
}

async function initializeGameSystems() {
    const systems = [
        { name: 'Utils', init: () => Promise.resolve() }, // Ya inicializado
        { name: 'UI', init: () => UI.init() },
        { name: 'EffectsManager', init: () => EffectsManager.init() },
        { name: 'WeaponSystem', init: () => WeaponSystem.init() },
        { name: 'TargetManager', init: () => TargetManager.init() },
        { name: 'PlayerController', init: () => PlayerController.init() }
    ];
    
    for (const system of systems) {
        try {
            await system.init();
            Utils.log.info(`✅ ${system.name} inicializado`);
        } catch (error) {
            Utils.log.error(`❌ Error inicializando ${system.name}:`, error);
            throw error;
        }
    }
}

async function loadInitialLevel() {
    try {
        Level1.load();
        gameState.currentLevel = Level1;
        Utils.log.info('🏟️ Nivel inicial cargado');
    } catch (error) {
        Utils.log.error('❌ Error cargando nivel:', error);
        throw error;
    }
}

function setupGlobalEvents() {
    // Botón de inicio
    const startButton = document.getElementById('startButton');
    if (startButton) {
        startButton.addEventListener('click', startGame);
    }
    
    // Eventos de ventana
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('visibilitychange', onVisibilityChange);
    
    // Eventos de teclado globales
    document.addEventListener('keydown', onGlobalKeyDown);
    
    // Control de errores
    window.addEventListener('error', onGlobalError);
    
    // Performance monitoring
    if (window.performance && window.performance.memory) {
        setInterval(updatePerformanceStats, 1000);
    }
    
    Utils.log.info('🎛️ Eventos globales configurados');
}

function startGameLoop() {
    // Inicializar estadísticas
    PerformanceStats.lastUpdate = performance.now();
    
    // Iniciar bucle principal
    animate();
    
    Utils.log.info('🔄 Bucle de juego iniciado');
}

// Bucle principal del juego
function animate() {
    requestAnimationFrame(animate);
    
    const deltaTime = clock.getDelta();
    const elapsedTime = clock.getElapsedTime();
    
    // Actualizar estadísticas de rendimiento
    updateFrameStats();
    
    // Solo actualizar si el juego está activo
    if (gameState.isPlaying && !gameState.isPaused) {
        updateGameSystems(deltaTime, elapsedTime);
    }
    
    // Renderizar siempre (para menús, etc.)
    renderFrame();
    
    // Limpieza de memoria periódica
    if (elapsedTime % 30 < deltaTime) { // Cada 30 segundos
        performGarbageCollection();
    }
}

function updateGameSystems(deltaTime, elapsedTime) {
    try {
        // Actualizar sistemas principales
        PlayerController.update();
        WeaponSystem.update();
        TargetManager.update();
        EffectsManager.update();
        
        // Actualizar nivel actual
        if (gameState.currentLevel && gameState.currentLevel.update) {
            gameState.currentLevel.update();
        }
        
        // Actualizar física global
        updatePhysics(deltaTime);
        
        // Actualizar audio (futuro)
        updateAudio(deltaTime);
        
    } catch (error) {
        Utils.log.error('Error actualizando sistemas:', error);
        pauseGame('Error en sistema de juego');
    }
}

function renderFrame() {
    try {
        renderer.render(scene, camera);
        
        // Actualizar estadísticas de renderizado
        PerformanceStats.drawCalls = renderer.info.render.calls;
        PerformanceStats.triangles = renderer.info.render.triangles;
        
    } catch (error) {
        Utils.log.error('Error renderizando frame:', error);
    }
}

function updatePhysics(deltaTime) {
    // Física básica global
    // (La física específica se maneja en cada sistema)
}

function updateAudio(deltaTime) {
    // Sistema de audio global (futuro)
}

// Control del juego - VERSIÓN CORREGIDA
function startGame() {
    if (gameState.isPlaying) return;
    
    try {
        gameState.isPlaying = true;
        gameState.isPaused = false;
        gameState.startTime = Date.now();
        
        // Ocultar menú de inicio
        const startButton = document.getElementById('startButton');
        const startScreen = document.getElementById('startScreen');
        if (startButton) {
            startButton.style.display = 'none';
        }
        if (startScreen) {
            startScreen.style.display = 'none';
        }
        
        // Mostrar UI del juego
        const gameUI = document.getElementById('gameUI');
        if (gameUI) {
            gameUI.style.display = 'block';
        }
        
        // Mostrar crosshair
        const crosshair = document.getElementById('crosshair');
        if (crosshair) {
            crosshair.style.display = 'block';
        }
        
        // Bloquear cursor con manejo de errores mejorado
        requestPointerLockSafely();
        
        // Inicializar sesión de juego
        initializeGameSession();
        
        Utils.log.game('🚀 Juego iniciado!');
        
    } catch (error) {
        Utils.log.error('Error iniciando juego:', error);
        showErrorMessage('Error al iniciar el juego');
    }
}

// Nueva función para manejar pointer lock de forma segura
function requestPointerLockSafely() {
    const canvas = renderer.domElement;
    
    // Verificar si pointer lock está disponible
    if (!canvas.requestPointerLock) {
        Utils.log.warn('Pointer Lock no soportado en este navegador');
        return;
    }
    
    // Hacer click en el canvas primero para asegurar interacción del usuario
    const clickHandler = () => {
        canvas.requestPointerLock()
            .then(() => {
                Utils.log.info('Cursor bloqueado exitosamente');
            })
            .catch(err => {
                Utils.log.warn('No se pudo bloquear el cursor:', err.message);
                showPointerLockInstructions();
            });
        
        // Remover el listener después del primer click
        canvas.removeEventListener('click', clickHandler);
    };
    
    // Mostrar instrucciones y esperar click del usuario
    showPointerLockInstructions();
    canvas.addEventListener('click', clickHandler);
    
    // Timeout de seguridad
    setTimeout(() => {
        canvas.removeEventListener('click', clickHandler);
    }, 5000);
}

// Función para mostrar instrucciones de pointer lock
function showPointerLockInstructions() {
    // Evitar mostrar múltiples instrucciones
    if (document.getElementById('pointerLockInstructions')) return;
    
    const instructionsDiv = document.createElement('div');
    instructionsDiv.id = 'pointerLockInstructions';
    instructionsDiv.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 0, 0, 0.9);
        color: white;
        padding: 30px;
        border-radius: 10px;
        text-align: center;
        z-index: 9999;
        font-family: Arial, sans-serif;
        border: 2px solid #ff4444;
    `;
    
    instructionsDiv.innerHTML = `
        <div style="font-size: 24px; margin-bottom: 15px;">🎯 CLICK PARA JUGAR</div>
        <div style="font-size: 16px; margin-bottom: 20px;">Haz click en la pantalla para bloquear el cursor</div>
        <div style="font-size: 14px; color: #ccc;">
            Esto es necesario para los controles del juego.<br>
            Presiona ESC en cualquier momento para salir.
        </div>
    `;
    
    document.body.appendChild(instructionsDiv);
    
    // Remover instrucciones cuando se bloquee el cursor
    const pointerLockChangeHandler = () => {
        if (document.pointerLockElement === renderer.domElement) {
            instructionsDiv.remove();
            document.removeEventListener('pointerlockchange', pointerLockChangeHandler);
        }
    };
    
    document.addEventListener('pointerlockchange', pointerLockChangeHandler);
    
    // Auto-remover después de 10 segundos
    setTimeout(() => {
        if (instructionsDiv.parentNode) {
            instructionsDiv.remove();
        }
        document.removeEventListener('pointerlockchange', pointerLockChangeHandler);
    }, 10000);
}

function pauseGame(reason = 'Manual') {
    if (!gameState.isPlaying) return;
    
    gameState.isPaused = true;
    
    // Liberar cursor
    if (document.exitPointerLock) {
        document.exitPointerLock();
    }
    
    // Mostrar menú de pausa
    if (UI && UI.showPauseMenu) {
        UI.showPauseMenu();
    }
    
    Utils.log.game(`⏸️ Juego pausado: ${reason}`);
}

function resumeGame() {
    if (!gameState.isPlaying || !gameState.isPaused) return;
    
    gameState.isPaused = false;
    
    // Bloquear cursor nuevamente
    requestPointerLockSafely();
    
    // Ocultar menú de pausa
    if (UI && UI.hidePauseMenu) {
        UI.hidePauseMenu();
    }
    
    Utils.log.game('▶️ Juego reanudado');
}

function endGame(reason = 'Game Over') {
    gameState.isPlaying = false;
    gameState.isPaused = false;
    
    // Liberar cursor
    if (document.exitPointerLock) {
        document.exitPointerLock();
    }
    
    // Guardar estadísticas
    saveGameSession();
    
    Utils.log.game(`🏁 Juego terminado: ${reason}`);
}

function restartGame() {
    try {
        // Limpiar estado actual
        cleanup();
        
        // Resetear sistemas
        PlayerController.reset();
        WeaponSystem.reset();
        TargetManager.cleanup();
        EffectsManager.cleanup();
        UI.reset ? UI.reset() : null;
        
        // Recargar nivel
        if (gameState.currentLevel) {
            gameState.currentLevel.cleanup();
            gameState.currentLevel.load();
        }
        
        // Resetear estado del juego
        gameState.isPlaying = false;
        gameState.isPaused = false;
        
        Utils.log.game('🔄 Juego reiniciado');
        
    } catch (error) {
        Utils.log.error('Error reiniciando juego:', error);
        location.reload(); // Fallback: recargar página
    }
}

// Gestión de sesiones
function initializeGameSession() {
    gameState.currentSession = {
        id: generateSessionId(),
        startTime: Date.now(),
        level: gameState.level,
        difficulty: gameState.difficulty,
        stats: {
            kills: 0,
            deaths: 0,
            shots: 0,
            hits: 0,
            score: 0,
            timeAlive: 0
        }
    };
}

function saveGameSession() {
    if (!gameState.currentSession) return;
    
    const session = gameState.currentSession;
    session.endTime = Date.now();
    session.duration = session.endTime - session.startTime;
    
    // Guardar en localStorage
    try {
        const savedSessions = JSON.parse(localStorage.getItem('fpsSessions') || '[]');
        savedSessions.push(session);
        
        // Mantener solo las últimas 10 sesiones
        if (savedSessions.length > 10) {
            savedSessions.splice(0, savedSessions.length - 10);
        }
        
        localStorage.setItem('fpsSessions', JSON.stringify(savedSessions));
        Utils.log.info('📊 Sesión guardada');
        
    } catch (error) {
        Utils.log.error('Error guardando sesión:', error);
    }
}

function generateSessionId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Eventos globales
function onWindowResize() {
    if (!camera || !renderer) return;
    
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    
    renderer.setSize(width, height);
    
    // Actualizar UI si es necesario
    if (UI && UI.onResize) {
        UI.onResize(width, height);
    }
    
    Utils.log.info(`📱 Ventana redimensionada: ${width}x${height}`);
}

function onBeforeUnload(event) {
    if (gameState.isPlaying) {
        // Guardar progreso
        saveGameSession();
        
        // Mostrar confirmación
        const message = '¿Estás seguro de que quieres salir? Se perderá el progreso no guardado.';
        event.returnValue = message;
        return message;
    }
}

function onVisibilityChange() {
    if (document.hidden && gameState.isPlaying && !gameState.isPaused) {
        pauseGame('Ventana oculta');
    }
}

function onGlobalKeyDown(event) {
    // Teclas globales que funcionan siempre
    switch(event.code) {
        case 'F11':
            toggleFullscreen();
            event.preventDefault();
            break;
        case 'F12':
            toggleDebugMode();
            event.preventDefault();
            break;
        case 'Escape':
            if (gameState.isPlaying && !gameState.isPaused) {
                pauseGame('ESC presionado');
            } else if (gameState.isPaused) {
                resumeGame();
            }
            break;
    }
}

function onGlobalError(event) {
    Utils.log.error('Error global:', event.error);
    
    // Intentar recuperación automática
    if (gameState.isPlaying) {
        pauseGame('Error detectado');
    }
    
    showErrorMessage('Se produjo un error. El juego ha sido pausado.');
}

// Utilidades
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            Utils.log.error('Error activando fullscreen:', err);
        });
    } else {
        document.exitFullscreen().catch(err => {
            Utils.log.error('Error saliendo de fullscreen:', err);
        });
    }
}

function toggleDebugMode() {
    // Alternar información de debug
    const debugInfo = document.getElementById('debugInfo');
    if (!debugInfo) {
        createDebugOverlay();
    } else {
        debugInfo.style.display = debugInfo.style.display === 'none' ? 'block' : 'none';
    }
}

function createDebugOverlay() {
    const debugDiv = document.createElement('div');
    debugDiv.id = 'debugInfo';
    debugDiv.style.cssText = `
        position: absolute;
        top: 10px;
        right: 10px;
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 10px;
        font-family: monospace;
        font-size: 12px;
        z-index: 1000;
        border-radius: 5px;
        max-width: 300px;
    `;
    
    document.body.appendChild(debugDiv);
    
    // Actualizar información de debug
    setInterval(updateDebugInfo, 100);
}

function updateDebugInfo() {
    const debugDiv = document.getElementById('debugInfo');
    if (!debugDiv || debugDiv.style.display === 'none') return;
    
    const info = {
        FPS: Math.round(PerformanceStats.fps),
        'Frame Time': Math.round(PerformanceStats.frameTime * 100) / 100 + 'ms',
        'Draw Calls': PerformanceStats.drawCalls,
        'Triangles': PerformanceStats.triangles,
        'Memory': Math.round(PerformanceStats.memory) + 'MB',
        'Position': PlayerController.getPlayerStats ? 
            `${PlayerController.getPlayerStats().position.x}, ${PlayerController.getPlayerStats().position.y}, ${PlayerController.getPlayerStats().position.z}` : 'N/A',
        'Targets': TargetManager.getDebugInfo ? TargetManager.getDebugInfo().targets : 0,
        'Enemies': TargetManager.getDebugInfo ? TargetManager.getDebugInfo().enemies : 0,
        'Weapon': WeaponSystem.getDebugInfo ? WeaponSystem.getDebugInfo().currentWeapon : 'N/A'
    };
    
    debugDiv.innerHTML = Object.entries(info)
        .map(([key, value]) => `${key}: ${value}`)
        .join('<br>');
}

// Estadísticas de rendimiento
function updateFrameStats() {
    const now = performance.now();
    PerformanceStats.frameTime = now - PerformanceStats.lastUpdate;
    PerformanceStats.fps = 1000 / PerformanceStats.frameTime;
    PerformanceStats.lastUpdate = now;
}

function updatePerformanceStats() {
    if (window.performance && window.performance.memory) {
        PerformanceStats.memory = window.performance.memory.usedJSHeapSize / 1048576; // MB
    }
}

function performGarbageCollection() {
    // Limpiar objetos no utilizados
    if (EffectsManager && EffectsManager.cleanup) {
        // La limpieza específica se maneja en cada sistema
    }
    
    // Sugerir garbage collection si está disponible
    if (window.gc) {
        window.gc();
    }
}

// Pantallas del juego
function showLoadingScreen() {
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loadingScreen';
    loadingDiv.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(45deg, #1a1a1a, #333);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        color: white;
        font-family: Arial, sans-serif;
    `;
    
    loadingDiv.innerHTML = `
        <div style="font-size: 24px; margin-bottom: 20px;">🎮 FPS SHOOTER</div>
        <div style="font-size: 16px; margin-bottom: 30px;">Cargando...</div>
        <div style="width: 200px; height: 4px; background: #555; border-radius: 2px;">
            <div id="loadingBar" style="width: 0%; height: 100%; background: #ff4444; border-radius: 2px; transition: width 0.3s;"></div>
        </div>
    `;
    
    document.body.appendChild(loadingDiv);
    
    // Simular progreso de carga
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
        }
        
        const loadingBar = document.getElementById('loadingBar');
        if (loadingBar) {
            loadingBar.style.width = progress + '%';
        }
    }, 100);
}

function hideLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) {
        loadingScreen.style.opacity = '0';
        loadingScreen.style.transition = 'opacity 0.5s';
        setTimeout(() => {
            loadingScreen.remove();
        }, 500);
    }
}

function showErrorScreen(error) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(255, 0, 0, 0.8);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        z-index: 10000;
        color: white;
        font-family: Arial, sans-serif;
        text-align: center;
        padding: 20px;
    `;
    
    errorDiv.innerHTML = `
        <h1 style="font-size: 32px; margin-bottom: 20px;">❌ ERROR</h1>
        <p style="font-size: 18px; margin-bottom: 20px;">Se produjo un error al inicializar el juego</p>
        <p style="font-size: 14px; background: rgba(0,0,0,0.5); padding: 15px; border-radius: 5px; max-width: 600px;">${error.message || error}</p>
        <button onclick="location.reload()" style="margin-top: 30px; padding: 15px 30px; font-size: 16px; background: #fff; color: #000; border: none; border-radius: 5px; cursor: pointer;">
            RECARGAR PÁGINA
        </button>
    `;
    
    document.body.appendChild(errorDiv);
}

function showErrorMessage(message) {
    // Mostrar mensaje de error temporal
    const errorMsg = document.createElement('div');
    errorMsg.style.cssText = `
        position: absolute;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        background: rgba(255, 0, 0, 0.9);
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        z-index: 9999;
        font-family: Arial, sans-serif;
    `;
    
    errorMsg.textContent = message;
    document.body.appendChild(errorMsg);
    
    setTimeout(() => {
        errorMsg.remove();
    }, 5000);
}

// Limpieza
function cleanup() {
    // Limpiar sistemas
    if (EffectsManager) EffectsManager.cleanup();
    if (TargetManager) TargetManager.cleanup();
    
    // Limpiar eventos
    window.removeEventListener('resize', onWindowResize);
    window.removeEventListener('beforeunload', onBeforeUnload);
    
    // Limpiar overlays
    ['loadingScreen', 'debugInfo', 'lowHealthOverlay'].forEach(id => {
        const element = document.getElementById(id);
        if (element) element.remove();
    });
}

// Exportar referencias globales para compatibilidad
window.GameGlobals = {
    scene,
    camera,
    renderer,
    raycaster,
    gameState,
    GameConfig,
    startGame,
    pauseGame,
    resumeGame,
    endGame,
    restartGame
};

// Auto-inicializar cuando cargue la página
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}