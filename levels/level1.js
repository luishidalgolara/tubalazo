// levels/level1.js - Gotham Gothic City

const Level1 = {
    name: "Gotham Heights",
    description: "Distrito gótico de Gotham City en la oscura noche",
    
    // Configuración gótica
    config: {
        fogColor: 0x1a1a2e, // Azul muy oscuro
        fogNear: 5,
        fogFar: 60,
        ambientLightColor: 0x2c2c54,
        ambientLightIntensity: 0.15, // Muy tenue
        directionalLightColor: 0x6c7b95,
        directionalLightIntensity: 0.4,
        directionalLightPosition: { x: -30, y: 40, z: 20 },
        playerStartPosition: { x: 0, y: 2, z: 5 },
        boundaries: { x: 40, z: 70 }
    },
    
    objectives: {
        primary: "Controla las calles góticas de Gotham",
        secondary: "Elimina 100 criminales",
        bonus: "Sobrevive hasta el amanecer"
    },
    
    worldElements: [],
    
    load() {
        console.log(`🦇 Cargando nivel: ${this.name}`);
        
        this.setupGothicEnvironment();
        this.createGothicTerrain();
        this.createGothicBuildings();
        this.createGothicObstacles();
        this.createPowerUps();
        this.setupDramaticLighting();
        this.setupBoundaries();
        this.startEnvironmentalEffects();
        
        Utils.log.info(`Nivel gótico ${this.name} cargado correctamente`);
    },
    
    // AMBIENTE GÓTICO
    setupGothicEnvironment() {
        // Niebla densa estilo Gotham
        scene.fog = new THREE.FogExp2(this.config.fogColor, 0.015);
        
        // Cielo nocturno gótico
        scene.background = new THREE.Color(0x0f0f23);
    },
    
    // TERRENO GÓTICO - Calles adoquinadas húmedas
    createGothicTerrain() {
        // Base de piedra oscura
        const streetGeometry = new THREE.PlaneGeometry(140, 140);
        const streetMaterial = new THREE.MeshLambertMaterial({
            color: 0x1a1a1a,
            transparent: false
        });
        
        const street = new THREE.Mesh(streetGeometry, streetMaterial);
        street.rotation.x = -Math.PI / 2;
        street.receiveShadow = true;
        street.userData.material = 'stone';
        scene.add(street);
        this.worldElements.push(street);
        
        // Adoquines húmedos con reflejos
        this.createCobblestones();
        
        // Canales de drenaje góticos
        this.createDrainageChannels();
        
        // Plazas góticas circulares
        this.createGothicPlazas();
    },
    
    createCobblestones() {
        // Patrón de adoquines con variaciones
        for (let x = -60; x < 60; x += 4) {
            for (let z = -60; z < 60; z += 4) {
                if (Math.random() > 0.7) { // Solo algunos adoquines para variación
                    const cobbleGeometry = new THREE.BoxGeometry(3.5, 0.1, 3.5);
                    const cobbleMaterial = new THREE.MeshLambertMaterial({
                        color: 0x2a2a2a + Math.random() * 0x111111 // Variación de grises
                    });
                    
                    const cobble = new THREE.Mesh(cobbleGeometry, cobbleMaterial);
                    cobble.position.set(
                        x + (Math.random() - 0.5) * 2,
                        0.02,
                        z + (Math.random() - 0.5) * 2
                    );
                    cobble.receiveShadow = true;
                    
                    scene.add(cobble);
                    this.worldElements.push(cobble);
                }
            }
        }
    },
    
    createDrainageChannels() {
        // Canales de drenaje cruzando las calles
        const channelPositions = [-30, 0, 30];
        
        channelPositions.forEach(z => {
            const channelGeometry = new THREE.BoxGeometry(100, 0.3, 1.5);
            const channelMaterial = new THREE.MeshLambertMaterial({ color: 0x111111 });
            
            const channel = new THREE.Mesh(channelGeometry, channelMaterial);
            channel.position.set(0, -0.1, z);
            channel.receiveShadow = true;
            
            scene.add(channel);
            this.worldElements.push(channel);
            
            // Rejillas de drenaje
            this.createDrainGrates(z);
        });
    },
    
    createDrainGrates(z) {
        for (let x = -40; x < 40; x += 20) {
            const grateGeometry = new THREE.PlaneGeometry(2, 1);
            const grateMaterial = new THREE.MeshLambertMaterial({ 
                color: 0x333333,
                transparent: true,
                opacity: 0.8
            });
            
            const grate = new THREE.Mesh(grateGeometry, grateMaterial);
            grate.rotation.x = -Math.PI / 2;
            grate.position.set(x, 0.01, z);
            
            scene.add(grate);
            this.worldElements.push(grate);
        }
    },
    
    createGothicPlazas() {
        const plazaPositions = [
            { x: -25, z: -25, radius: 8 },
            { x: 25, z: 25, radius: 10 }
        ];
        
        plazaPositions.forEach(plaza => {
            const plazaGeometry = new THREE.CylinderGeometry(plaza.radius, plaza.radius, 0.1, 12);
            const plazaMaterial = new THREE.MeshLambertMaterial({ color: 0x2a2a3a });
            
            const plazaMesh = new THREE.Mesh(plazaGeometry, plazaMaterial);
            plazaMesh.position.set(plaza.x, 0.03, plaza.z);
            plazaMesh.receiveShadow = true;
            
            scene.add(plazaMesh);
            this.worldElements.push(plazaMesh);
            
            // Fuente gótica en el centro
            this.createGothicFountain(plaza.x, plaza.z);
        });
    },
    
    createGothicFountain(x, z) {
        const fountainGroup = new THREE.Group();
        
        // Base circular
        const baseGeometry = new THREE.CylinderGeometry(3, 3, 0.5, 12);
        const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x404040 });
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.position.y = 0.25;
        base.castShadow = true;
        fountainGroup.add(base);
        
        // Columna central
        const columnGeometry = new THREE.CylinderGeometry(0.5, 0.8, 2, 8);
        const columnMaterial = new THREE.MeshLambertMaterial({ color: 0x505050 });
        const column = new THREE.Mesh(columnGeometry, columnMaterial);
        column.position.y = 1.5;
        column.castShadow = true;
        fountainGroup.add(column);
        
        // Gárgola en la punta
        this.createGargoyle(fountainGroup, 0, 2.8, 0);
        
        fountainGroup.position.set(x, 0, z);
        scene.add(fountainGroup);
        this.worldElements.push(fountainGroup);
    },
    
    // EDIFICIOS GÓTICOS
    createGothicBuildings() {
        // Catedrales góticas
        this.createGothicCathedrals();
        
        // Torres de vigilancia
        this.createGothicTowers();
        
        // Edificios art déco
        this.createArtDecoBuildings();
        
        // Mansiones góticas
        this.createGothicManors();
        
        // Puentes góticos
        this.createGothicBridges();
    },
    
    createGothicCathedrals() {
        const cathedralPositions = [
            { x: -35, z: -40, scale: 1.2 },
            { x: 35, z: 30, scale: 1.0 }
        ];
        
        cathedralPositions.forEach(pos => {
            const cathedral = this.createCathedral(pos);
            scene.add(cathedral);
            this.worldElements.push(cathedral);
        });
    },
    
    createCathedral(config) {
        const cathedralGroup = new THREE.Group();
        
        // Nave central
        const naveGeometry = new THREE.BoxGeometry(15 * config.scale, 20 * config.scale, 25 * config.scale);
        const naveMaterial = new THREE.MeshLambertMaterial({ color: 0x3a3a3a });
        const nave = new THREE.Mesh(naveGeometry, naveMaterial);
        nave.position.set(config.x, 10 * config.scale, config.z);
        nave.castShadow = true;
        nave.receiveShadow = true;
        cathedralGroup.add(nave);
        
        // Torres gemelas
        for (let i = 0; i < 2; i++) {
            const towerGeometry = new THREE.BoxGeometry(4 * config.scale, 35 * config.scale, 4 * config.scale);
            const tower = new THREE.Mesh(towerGeometry, naveMaterial);
            tower.position.set(
                config.x + (i === 0 ? -8 : 8) * config.scale,
                17.5 * config.scale,
                config.z + 10 * config.scale
            );
            tower.castShadow = true;
            cathedralGroup.add(tower);
            
            // Tejados góticos puntiagudos
            const roofGeometry = new THREE.ConeGeometry(3 * config.scale, 8 * config.scale, 4);
            const roofMaterial = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });
            const roof = new THREE.Mesh(roofGeometry, roofMaterial);
            roof.position.set(
                config.x + (i === 0 ? -8 : 8) * config.scale,
                39 * config.scale,
                config.z + 10 * config.scale
            );
            roof.castShadow = true;
            cathedralGroup.add(roof);
        }
        
        // Rosetón circular
        this.createRoseWindow(cathedralGroup, config);
        
        // Arbotantes (contrafuertes)
        this.createFlyingButtresses(cathedralGroup, config);
        
        // Gárgolas
        this.createCathedralGargoyles(cathedralGroup, config);
        
        // Vidrieras góticas
        this.createStainedGlassWindows(cathedralGroup, config);
        
        return cathedralGroup;
    },
    
    createRoseWindow(cathedralGroup, config) {
        const roseGeometry = new THREE.RingGeometry(1 * config.scale, 3 * config.scale, 12);
        const roseMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x4a4aaa,
            transparent: true,
            opacity: 0.8,
            emissive: 0x221144
        });
        
        const rose = new THREE.Mesh(roseGeometry, roseMaterial);
        rose.position.set(config.x, 15 * config.scale, config.z + 12.6 * config.scale);
        rose.rotation.y = Math.PI;
        
        cathedralGroup.add(rose);
    },
    
    createFlyingButtresses(cathedralGroup, config) {
        for (let i = 0; i < 4; i++) {
            const buttressGeometry = new THREE.BoxGeometry(2 * config.scale, 12 * config.scale, 1 * config.scale);
            const buttressMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
            const buttress = new THREE.Mesh(buttressGeometry, buttressMaterial);
            
            const side = i < 2 ? -1 : 1;
            const zOffset = (i % 2) * 10 * config.scale - 5 * config.scale;
            
            buttress.position.set(
                config.x + side * 10 * config.scale,
                6 * config.scale,
                config.z + zOffset
            );
            buttress.rotation.z = side * Math.PI / 6; // Inclinación
            buttress.castShadow = true;
            
            cathedralGroup.add(buttress);
        }
    },
    
    createCathedralGargoyles(cathedralGroup, config) {
        const gargoylePositions = [
            { x: -8, y: 25, z: 12 },
            { x: 8, y: 25, z: 12 },
            { x: -12, y: 15, z: 0 },
            { x: 12, y: 15, z: 0 }
        ];
        
        gargoylePositions.forEach(pos => {
            this.createGargoyle(
                cathedralGroup, 
                config.x + pos.x * config.scale, 
                pos.y * config.scale, 
                config.z + pos.z * config.scale
            );
        });
    },
    
    createGargoyle(parentGroup, x, y, z) {
        const gargoyleGroup = new THREE.Group();
        
        // Cuerpo
        const bodyGeometry = new THREE.BoxGeometry(0.8, 1.2, 0.6);
        const bodyMaterial = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0.6;
        body.castShadow = true;
        gargoyleGroup.add(body);
        
        // Cabeza
        const headGeometry = new THREE.BoxGeometry(0.6, 0.6, 0.5);
        const head = new THREE.Mesh(headGeometry, bodyMaterial);
        head.position.y = 1.5;
        head.castShadow = true;
        gargoyleGroup.add(head);
        
        // Alas extendidas
        for (let i = 0; i < 2; i++) {
            const wingGeometry = new THREE.BoxGeometry(1.5, 0.1, 1);
            const wing = new THREE.Mesh(wingGeometry, bodyMaterial);
            wing.position.set(i === 0 ? -1.2 : 1.2, 1, -0.3);
            wing.rotation.y = (i === 0 ? 1 : -1) * Math.PI / 4;
            wing.rotation.z = (i === 0 ? 1 : -1) * Math.PI / 6;
            wing.castShadow = true;
            gargoyleGroup.add(wing);
        }
        
        gargoyleGroup.position.set(x, y, z);
        parentGroup.add(gargoyleGroup);
    },
    
    createStainedGlassWindows(cathedralGroup, config) {
        // Ventanas laterales altas y estrechas
        for (let i = 0; i < 6; i++) {
            const windowGeometry = new THREE.PlaneGeometry(1.5 * config.scale, 8 * config.scale);
            const colors = [0x4444aa, 0xaa4444, 0x44aa44, 0xaa44aa, 0x44aaaa, 0xaaaa44];
            const windowMaterial = new THREE.MeshLambertMaterial({ 
                color: colors[i],
                transparent: true,
                opacity: 0.7,
                emissive: colors[i],
                emissiveIntensity: 0.2
            });
            
            const window = new THREE.Mesh(windowGeometry, windowMaterial);
            window.position.set(
                config.x + (i < 3 ? -7.6 : 7.6) * config.scale,
                12 * config.scale,
                config.z + ((i % 3) - 1) * 8 * config.scale
            );
            
            if (i >= 3) window.rotation.y = Math.PI;
            
            cathedralGroup.add(window);
        }
    },
    
    createGothicTowers() {
        const towerPositions = [
            { x: -20, z: 20, height: 30 },
            { x: 20, z: -30, height: 35 },
            { x: -45, z: -15, height: 25 },
            { x: 45, z: 15, height: 28 }
        ];
        
        towerPositions.forEach(pos => {
            const tower = this.createGothicTower(pos);
            scene.add(tower);
            this.worldElements.push(tower);
        });
    },
    
    createGothicTower(config) {
        const towerGroup = new THREE.Group();
        
        // Base octagonal
        const baseGeometry = new THREE.CylinderGeometry(4, 5, config.height * 0.7, 8);
        const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x404040 });
        const base = new THREE.Mesh(baseGeometry, baseMaterial);
        base.position.set(config.x, config.height * 0.35, config.z);
        base.castShadow = true;
        base.receiveShadow = true;
        towerGroup.add(base);
        
        // Parte superior cónica
        const topGeometry = new THREE.CylinderGeometry(2, 4, config.height * 0.3, 8);
        const top = new THREE.Mesh(topGeometry, baseMaterial);
        top.position.set(config.x, config.height * 0.85, config.z);
        top.castShadow = true;
        towerGroup.add(top);
        
        // Tejado cónico puntiagudo
        const roofGeometry = new THREE.ConeGeometry(2.5, 8, 8);
        const roofMaterial = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });
        const roof = new THREE.Mesh(roofGeometry, roofMaterial);
        roof.position.set(config.x, config.height + 4, config.z);
        roof.castShadow = true;
        towerGroup.add(roof);
        
        // Ventanas góticas
        this.createGothicTowerWindows(towerGroup, config);
        
        // Reloj si la torre es suficientemente alta
        if (config.height > 30) {
            this.createClockFace(towerGroup, config);
        }
        
        return towerGroup;
    },
    
    createGothicTowerWindows(towerGroup, config) {
        const floors = Math.floor(config.height / 5);
        
        for (let floor = 2; floor < floors; floor++) {
            for (let side = 0; side < 4; side++) {
                const windowGeometry = new THREE.PlaneGeometry(0.8, 2);
                const windowMaterial = new THREE.MeshLambertMaterial({ 
                    color: Math.random() > 0.6 ? 0xffffaa : 0x222222,
                    transparent: true,
                    opacity: 0.8,
                    emissive: Math.random() > 0.6 ? 0x444422 : 0x000000
                });
                
                const window = new THREE.Mesh(windowGeometry, windowMaterial);
                const angle = (side / 4) * Math.PI * 2;
                window.position.set(
                    config.x + Math.cos(angle) * 4.1,
                    floor * 5,
                    config.z + Math.sin(angle) * 4.1
                );
                window.rotation.y = angle;
                
                towerGroup.add(window);
            }
        }
    },
    
    createClockFace(towerGroup, config) {
        const clockGeometry = new THREE.CylinderGeometry(2, 2, 0.2, 12);
        const clockMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xeeeeee,
            emissive: 0x222222
        });
        
        const clock = new THREE.Mesh(clockGeometry, clockMaterial);
        clock.position.set(config.x, config.height * 0.8, config.z + 4.2);
        clock.rotation.x = Math.PI / 2;
        clock.castShadow = true;
        
        towerGroup.add(clock);
        
        // Manecillas del reloj
        this.createClockHands(towerGroup, config);
    },
    
    createClockHands(towerGroup, config) {
        // Manecilla de horas
        const hourHandGeometry = new THREE.BoxGeometry(0.1, 1.2, 0.05);
        const handMaterial = new THREE.MeshLambertMaterial({ color: 0x111111 });
        const hourHand = new THREE.Mesh(hourHandGeometry, handMaterial);
        hourHand.position.set(config.x, config.height * 0.8 + 0.12, config.z + 4.2);
        hourHand.rotation.x = Math.PI / 2;
        hourHand.rotation.z = Math.PI / 3; // 2 o'clock
        
        // Manecilla de minutos
        const minuteHandGeometry = new THREE.BoxGeometry(0.05, 1.6, 0.05);
        const minuteHand = new THREE.Mesh(minuteHandGeometry, handMaterial);
        minuteHand.position.set(config.x, config.height * 0.8 + 0.13, config.z + 4.2);
        minuteHand.rotation.x = Math.PI / 2;
        minuteHand.rotation.z = Math.PI / 6; // 30 minutes
        
        towerGroup.add(hourHand);
        towerGroup.add(minuteHand);
    },
    
    createArtDecoBuildings() {
        const artDecoPositions = [
            { x: -15, z: -35, height: 25, width: 8 },
            { x: 15, z: 35, height: 30, width: 10 },
            { x: -35, z: 10, height: 20, width: 6 }
        ];
        
        artDecoPositions.forEach(pos => {
            const building = this.createArtDecoBuilding(pos);
            scene.add(building);
            this.worldElements.push(building);
        });
    },
    
    createArtDecoBuilding(config) {
        const buildingGroup = new THREE.Group();
        
        // Estructura escalonada característica del Art Déco
        const levels = 4;
        for (let level = 0; level < levels; level++) {
            const levelHeight = config.height / levels;
            const levelWidth = config.width * (1 - level * 0.15);
            
            const levelGeometry = new THREE.BoxGeometry(levelWidth, levelHeight, levelWidth);
            const levelMaterial = new THREE.MeshLambertMaterial({ 
                color: 0x3a3a4a + level * 0x111111 // Gradación de color
            });
            
            const levelMesh = new THREE.Mesh(levelGeometry, levelMaterial);
            levelMesh.position.set(
                config.x,
                levelHeight / 2 + level * levelHeight,
                config.z
            );
            levelMesh.castShadow = true;
            levelMesh.receiveShadow = true;
            
            buildingGroup.add(levelMesh);
            
            // Ventanas art déco
            this.createArtDecoWindows(buildingGroup, config, level, levelWidth, levelHeight);
        }
        
        // Antenas y equipos en la azotea
        this.createArtDecoRooftop(buildingGroup, config);
        
        return buildingGroup;
    },
    
    createArtDecoWindows(buildingGroup, config, level, width, height) {
        const windowsPerSide = Math.floor(width / 2);
        
        for (let side = 0; side < 4; side++) {
            for (let w = 0; w < windowsPerSide; w++) {
                const windowGeometry = new THREE.PlaneGeometry(0.8, 1.5);
                const isLit = Math.random() > 0.4;
                const windowMaterial = new THREE.MeshLambertMaterial({
                    color: isLit ? 0xffffaa : 0x222222,
                    transparent: true,
                    opacity: 0.8,
                    emissive: isLit ? 0x444422 : 0x000000
                });
                
                const window = new THREE.Mesh(windowGeometry, windowMaterial);
                
                let x, z, rotY;
                switch(side) {
                    case 0: x = config.x + width/2 + 0.1; z = config.z + (w - windowsPerSide/2) * 2; rotY = Math.PI/2; break;
                    case 1: x = config.x - width/2 - 0.1; z = config.z + (w - windowsPerSide/2) * 2; rotY = -Math.PI/2; break;
                    case 2: x = config.x + (w - windowsPerSide/2) * 2; z = config.z + width/2 + 0.1; rotY = 0; break;
                    case 3: x = config.x + (w - windowsPerSide/2) * 2; z = config.z - width/2 - 0.1; rotY = Math.PI; break;
                }
                
                window.position.set(x, height/2 + level * height, z);
                window.rotation.y = rotY;
                
                buildingGroup.add(window);
            }
        }
    },
    
    createArtDecoRooftop(buildingGroup, config) {
        // Aguja central art déco
        const spireGeometry = new THREE.ConeGeometry(0.5, 6, 6);
        const spireMaterial = new THREE.MeshLambertMaterial({ color: 0x6a6a6a });
        const spire = new THREE.Mesh(spireGeometry, spireMaterial);
        spire.position.set(config.x, config.height + 3, config.z);
        spire.castShadow = true;
        
        buildingGroup.add(spire);
        
        // Luces de aviación
        const beaconGeometry = new THREE.SphereGeometry(0.2, 8, 8);
        const beaconMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xff4444,
            emissive: 0x442222
        });
        const beacon = new THREE.Mesh(beaconGeometry, beaconMaterial);
        beacon.position.set(config.x, config.height + 6, config.z);
        
        buildingGroup.add(beacon);
    },
    
    createGothicManors() {
        const manorPositions = [
            { x: -50, z: 25, scale: 0.8 },
            { x: 50, z: -20, scale: 1.0 }
        ];
        
        manorPositions.forEach(pos => {
            const manor = this.createGothicManor(pos);
            scene.add(manor);
            this.worldElements.push(manor);
        });
    },
    
    createGothicManor(config) {
        const manorGroup = new THREE.Group();
        
        // Edificio principal
        const mainGeometry = new THREE.BoxGeometry(12 * config.scale, 8 * config.scale, 18 * config.scale);
        const mainMaterial = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });
        const main = new THREE.Mesh(mainGeometry, mainMaterial);
        main.position.set(config.x, 4 * config.scale, config.z);
        main.castShadow = true;
        main.receiveShadow = true;
        manorGroup.add(main);
        
        // Torres de esquina
        const towerPositions = [
            {x: -5, z: -8}, {x: 5, z: -8}, {x: -5, z: 8}, {x: 5, z: 8}
        ];
        
        towerPositions.forEach(pos => {
            const towerGeometry = new THREE.CylinderGeometry(1.5 * config.scale, 1.5 * config.scale, 12 * config.scale, 8);
            const tower = new THREE.Mesh(towerGeometry, mainMaterial);
            tower.position.set(
                config.x + pos.x * config.scale,
                6 * config.scale,
                config.z + pos.z * config.scale
            );
            tower.castShadow = true;
            manorGroup.add(tower);
            
            // Tejados cónicos
            const roofGeometry = new THREE.ConeGeometry(2 * config.scale, 4 * config.scale, 8);
            const roofMaterial = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
            const roof = new THREE.Mesh(roofGeometry, roofMaterial);
            roof.position.set(
                config.x + pos.x * config.scale,
                14 * config.scale,
                config.z + pos.z * config.scale
            );
            roof.castShadow = true;
            manorGroup.add(roof);
        });
        
        // Entrada gótica con arco apuntado
        this.createGothicEntrance(manorGroup, config);
        
        return manorGroup;
    },
    
    createGothicEntrance(manorGroup, config) {
        // Arco apuntado
        const archGeometry = new THREE.RingGeometry(1.5 * config.scale, 2 * config.scale, 8, 1, 0, Math.PI);
        const archMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
        const arch = new THREE.Mesh(archGeometry, archMaterial);
        arch.position.set(config.x, 3 * config.scale, config.z + 9.1 * config.scale);
        arch.rotation.z = Math.PI;
        
        manorGroup.add(arch);
        
        // Puerta de madera
        const doorGeometry = new THREE.BoxGeometry(2.5 * config.scale, 4 * config.scale, 0.3 * config.scale);
        const doorMaterial = new THREE.MeshLambertMaterial({ color: 0x3d2914 });
        const door = new THREE.Mesh(doorGeometry, doorMaterial);
        door.position.set(config.x, 2 * config.scale, config.z + 9.2 * config.scale);
        door.castShadow = true;
        
        manorGroup.add(door);
    },
    
    createGothicBridges() {
        // Puente conectando dos edificios
        const bridgeGroup = new THREE.Group();
        
        // Estructura principal del puente
        const bridgeGeometry = new THREE.BoxGeometry(30, 2, 4);
        const bridgeMaterial = new THREE.MeshLambertMaterial({ color: 0x3a3a3a });
        const bridge = new THREE.Mesh(bridgeGeometry, bridgeMaterial);
        bridge.position.set(0, 15, -10);
        bridge.castShadow = true;
        bridge.receiveShadow = true;
        bridgeGroup.add(bridge);
        
        // Arcos de soporte
        for (let i = 0; i < 3; i++) {
            const archGeometry = new THREE.RingGeometry(1, 2, 8, 1, 0, Math.PI);
            const arch = new THREE.Mesh(archGeometry, bridgeMaterial);
            arch.position.set(-10 + i * 10, 13, -10);
            arch.rotation.z = Math.PI;
            bridgeGroup.add(arch);
        }
        
        scene.add(bridgeGroup);
        this.worldElements.push(bridgeGroup);
    },
    
    // OBSTÁCULOS GÓTICOS
    createGothicObstacles() {
        this.createGothicVehicles();
        this.createOrnateStreetLights();
        this.createGothicStatues();
        this.createCryptEntrances();
        this.createGothicFurniture();
    },
    
    createGothicVehicles() {
        const vehiclePositions = [
            { x: -25, z: 8, type: 'hearse' },
            { x: 25, z: -15, type: 'police' },
            { x: -35, z: -25, type: 'taxi' },
            { x: 35, z: 20, type: 'luxury' }
        ];
        
        vehiclePositions.forEach(pos => {
            const vehicle = this.createGothicVehicle(pos);
            scene.add(vehicle);
            this.worldElements.push(vehicle);
        });
    },
    
    createGothicVehicle(config) {
        const vehicleGroup = new THREE.Group();
        
        // Diferentes tipos de vehículos góticos
        let bodyColor, bodySize;
        switch(config.type) {
            case 'hearse':
                bodyColor = 0x111111;
                bodySize = { width: 2.2, height: 2, length: 6 };
                break;
            case 'police':
                bodyColor = 0x001133;
                bodySize = { width: 2, height: 1.6, length: 4.8 };
                break;
            case 'taxi':
                bodyColor = 0x444400;
                bodySize = { width: 1.8, height: 1.5, length: 4.2 };
                break;
            case 'luxury':
                bodyColor = 0x2a2a2a;
                bodySize = { width: 2.4, height: 1.4, length: 5.5 };
                break;
        }
        
        // Carrocería
        const bodyGeometry = new THREE.BoxGeometry(bodySize.width, bodySize.height, bodySize.length);
        const bodyMaterial = new THREE.MeshLambertMaterial({ color: bodyColor });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.set(config.x, bodySize.height/2 + 0.3, config.z);
        body.castShadow = true;
        body.receiveShadow = true;
        vehicleGroup.add(body);
        
        // Ruedas
        for (let i = 0; i < 4; i++) {
            const wheelGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.3, 8);
            const wheelMaterial = new THREE.MeshLambertMaterial({ color: 0x222222 });
            const wheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
            
            wheel.position.set(
                config.x + (i % 2 === 0 ? -bodySize.width/2 + 0.2 : bodySize.width/2 - 0.2),
                0.4,
                config.z + (i < 2 ? -bodySize.length/2 + 0.5 : bodySize.length/2 - 0.5)
            );
            wheel.rotation.z = Math.PI / 2;
            wheel.castShadow = true;
            vehicleGroup.add(wheel);
        }
        
        // Detalles especiales según tipo
        if (config.type === 'hearse') {
            this.createHearseDetails(vehicleGroup, config, bodySize);
        } else if (config.type === 'police') {
            this.createPoliceDetails(vehicleGroup, config, bodySize);
        }
        
        return vehicleGroup;
    },
    
    createHearseDetails(vehicleGroup, config, bodySize) {
        // Ataúd visible a través del cristal
        const coffinGeometry = new THREE.BoxGeometry(0.8, 0.5, 2);
        const coffinMaterial = new THREE.MeshLambertMaterial({ color: 0x3d2914 });
        const coffin = new THREE.Mesh(coffinGeometry, coffinMaterial);
        coffin.position.set(config.x, bodySize.height/2 + 0.8, config.z - 0.5);
        coffin.castShadow = true;
        vehicleGroup.add(coffin);
        
        // Cortinas
        const curtainGeometry = new THREE.PlaneGeometry(bodySize.length - 1, bodySize.height - 0.5);
        const curtainMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x440044,
            transparent: true,
            opacity: 0.8
        });
        const curtain = new THREE.Mesh(curtainGeometry, curtainMaterial);
        curtain.position.set(config.x, bodySize.height/2 + 0.3, config.z + bodySize.width/2 + 0.01);
        curtain.rotation.y = Math.PI / 2;
        vehicleGroup.add(curtain);
    },
    
    createPoliceDetails(vehicleGroup, config, bodySize) {
        // Luces de policía
        for (let i = 0; i < 2; i++) {
            const lightGeometry = new THREE.BoxGeometry(0.3, 0.2, 0.3);
            const lightColor = i === 0 ? 0xff0000 : 0x0000ff;
            const lightMaterial = new THREE.MeshLambertMaterial({ 
                color: lightColor,
                emissive: lightColor,
                emissiveIntensity: 0.5
            });
            
            const light = new THREE.Mesh(lightGeometry, lightMaterial);
            light.position.set(
                config.x + (i === 0 ? -0.3 : 0.3),
                bodySize.height + 0.6,
                config.z
            );
            vehicleGroup.add(light);
        }
    },
    
    createOrnateStreetLights() {
        const lightPositions = [-40, -20, 0, 20, 40];
        
        lightPositions.forEach(z => {
            const leftLight = this.createOrnateStreetLight();
            leftLight.position.set(-28, 0, z);
            scene.add(leftLight);
            this.worldElements.push(leftLight);
            
            const rightLight = this.createOrnateStreetLight();
            rightLight.position.set(28, 0, z);
            scene.add(rightLight);
            this.worldElements.push(rightLight);
        });
    },
    
    createOrnateStreetLight() {
        const lightGroup = new THREE.Group();
        
        // Poste ornamentado
        const poleGeometry = new THREE.CylinderGeometry(0.12, 0.15, 6, 8);
        const poleMaterial = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });
        const pole = new THREE.Mesh(poleGeometry, poleMaterial);
        pole.position.y = 3;
        pole.castShadow = true;
        lightGroup.add(pole);
        
        // Detalles ornamentales en el poste
        for (let i = 1; i < 6; i++) {
            const ornamentGeometry = new THREE.TorusGeometry(0.2, 0.05, 4, 8);
            const ornament = new THREE.Mesh(ornamentGeometry, poleMaterial);
            ornament.position.y = i;
            ornament.rotation.x = Math.PI / 2;
            lightGroup.add(ornament);
        }
        
        // Lámpara gótica
        const lampGeometry = new THREE.SphereGeometry(0.5, 8, 8);
        const lampMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x444400,
            transparent: true,
            opacity: 0.8,
            emissive: 0x444400,
            emissiveIntensity: 0.3
        });
        const lamp = new THREE.Mesh(lampGeometry, lampMaterial);
        lamp.position.y = 6.5;
        lightGroup.add(lamp);
        
        // Luz real
        const pointLight = new THREE.PointLight(0x444400, 0.8, 12);
        pointLight.position.set(0, 6.5, 0);
        pointLight.castShadow = true;
        lightGroup.add(pointLight);
        
        return lightGroup;
    },
    
    createGothicStatues() {
        const statuePositions = [
            { x: -30, z: -30, type: 'angel' },
            { x: 30, z: 30, type: 'gargoyle' },
            { x: -40, z: 15, type: 'knight' },
            { x: 40, z: -10, type: 'demon' }
        ];
        
        statuePositions.forEach(pos => {
            const statue = this.createStatue(pos);
            scene.add(statue);
            this.worldElements.push(statue);
        });
    },
    
    createStatue(config) {
        const statueGroup = new THREE.Group();
        
        // Pedestal
        const pedestalGeometry = new THREE.CylinderGeometry(1.5, 2, 2, 8);
        const pedestalMaterial = new THREE.MeshLambertMaterial({ color: 0x404040 });
        const pedestal = new THREE.Mesh(pedestalGeometry, pedestalMaterial);
        pedestal.position.set(config.x, 1, config.z);
        pedestal.castShadow = true;
        pedestal.receiveShadow = true;
        statueGroup.add(pedestal);
        
        // Estatua según tipo
        let statueGeometry, statueMaterial;
        const baseMaterial = new THREE.MeshLambertMaterial({ color: 0x555555 });
        
        switch(config.type) {
            case 'angel':
                // Cuerpo del ángel
                statueGeometry = new THREE.CylinderGeometry(0.8, 1, 3, 8);
                break;
            case 'gargoyle':
                statueGeometry = new THREE.BoxGeometry(1.5, 2.5, 1);
                break;
            case 'knight':
                statueGeometry = new THREE.BoxGeometry(1, 3, 0.8);
                break;
            case 'demon':
                statueGeometry = new THREE.ConeGeometry(1, 3, 6);
                break;
        }
        
        const statue = new THREE.Mesh(statueGeometry, baseMaterial);
        statue.position.set(config.x, 3.5, config.z);
        statue.castShadow = true;
        statueGroup.add(statue);
        
        // Detalles específicos
        if (config.type === 'angel') {
            this.createAngelWings(statueGroup, config);
        } else if (config.type === 'knight') {
            this.createKnightDetails(statueGroup, config);
        }
        
        return statueGroup;
    },
    
    createAngelWings(statueGroup, config) {
        for (let i = 0; i < 2; i++) {
            const wingGeometry = new THREE.BoxGeometry(0.2, 2, 1.5);
            const wingMaterial = new THREE.MeshLambertMaterial({ color: 0x666666 });
            const wing = new THREE.Mesh(wingGeometry, wingMaterial);
            wing.position.set(
                config.x + (i === 0 ? -1.2 : 1.2),
                3.5,
                config.z - 0.3
            );
            wing.rotation.y = (i === 0 ? 1 : -1) * Math.PI / 4;
            wing.rotation.z = (i === 0 ? 1 : -1) * Math.PI / 6;
            wing.castShadow = true;
            statueGroup.add(wing);
        }
    },
    
    createKnightDetails(statueGroup, config) {
        // Escudo
        const shieldGeometry = new THREE.BoxGeometry(0.8, 1.5, 0.2);
        const shieldMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
        const shield = new THREE.Mesh(shieldGeometry, shieldMaterial);
        shield.position.set(config.x - 0.6, 3.2, config.z);
        shield.castShadow = true;
        statueGroup.add(shield);
        
        // Espada
        const swordGeometry = new THREE.BoxGeometry(0.1, 2.5, 0.1);
        const swordMaterial = new THREE.MeshLambertMaterial({ color: 0x666666 });
        const sword = new THREE.Mesh(swordGeometry, swordMaterial);
        sword.position.set(config.x + 0.6, 3.8, config.z);
        sword.castShadow = true;
        statueGroup.add(sword);
    },
    
    createCryptEntrances() {
        const cryptPositions = [
            { x: -45, z: -45 },
            { x: 45, z: 45 }
        ];
        
        cryptPositions.forEach(pos => {
            const crypt = this.createCryptEntrance(pos);
            scene.add(crypt);
            this.worldElements.push(crypt);
        });
    },
    
    createCryptEntrance(config) {
        const cryptGroup = new THREE.Group();
        
        // Estructura principal semienterrada
        const cryptGeometry = new THREE.BoxGeometry(6, 3, 8);
        const cryptMaterial = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });
        const crypt = new THREE.Mesh(cryptGeometry, cryptMaterial);
        crypt.position.set(config.x, 0.5, config.z);
        crypt.castShadow = true;
        crypt.receiveShadow = true;
        cryptGroup.add(crypt);
        
        // Entrada con escaleras
        const stairsGeometry = new THREE.BoxGeometry(3, 0.5, 4);
        for (let i = 0; i < 3; i++) {
            const step = new THREE.Mesh(stairsGeometry, cryptMaterial);
            step.position.set(config.x, -i * 0.3, config.z + 2 + i * 0.5);
            step.castShadow = true;
            cryptGroup.add(step);
        }
        
        // Puerta de hierro
        const doorGeometry = new THREE.PlaneGeometry(2, 2.5);
        const doorMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x111111,
            transparent: true,
            opacity: 0.9
        });
        const door = new THREE.Mesh(doorGeometry, doorMaterial);
        door.position.set(config.x, 1.2, config.z + 4.1);
        cryptGroup.add(door);
        
        // Cruz en la parte superior
        const crossGroup = this.createCross();
        crossGroup.position.set(config.x, 2.5, config.z);
        cryptGroup.add(crossGroup);
        
        return cryptGroup;
    },
    
    createCross() {
        const crossGroup = new THREE.Group();
        const crossMaterial = new THREE.MeshLambertMaterial({ color: 0x666666 });
        
        // Vertical
        const verticalGeometry = new THREE.BoxGeometry(0.2, 2, 0.2);
        const vertical = new THREE.Mesh(verticalGeometry, crossMaterial);
        vertical.position.y = 1;
        crossGroup.add(vertical);
        
        // Horizontal
        const horizontalGeometry = new THREE.BoxGeometry(1.2, 0.2, 0.2);
        const horizontal = new THREE.Mesh(horizontalGeometry, crossMaterial);
        horizontal.position.y = 1.5;
        crossGroup.add(horizontal);
        
        return crossGroup;
    },
    
    createGothicFurniture() {
        // Bancos góticos
        const benchPositions = [
            { x: -35, z: 25 },
            { x: 35, z: -25 }
        ];
        
        benchPositions.forEach(pos => {
            const bench = this.createGothicBench(pos);
            scene.add(bench);
            this.worldElements.push(bench);
        });
    },
    
    createGothicBench(config) {
        const benchGroup = new THREE.Group();
        
        // Asiento de piedra
        const seatGeometry = new THREE.BoxGeometry(3, 0.3, 1);
        const seatMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
        const seat = new THREE.Mesh(seatGeometry, seatMaterial);
        seat.position.set(config.x, 0.6, config.z);
        seat.castShadow = true;
        seat.receiveShadow = true;
        benchGroup.add(seat);
        
        // Respaldo ornamentado
        const backGeometry = new THREE.BoxGeometry(3, 1.5, 0.2);
        const back = new THREE.Mesh(backGeometry, seatMaterial);
        back.position.set(config.x, 1.3, config.z - 0.4);
        back.castShadow = true;
        benchGroup.add(back);
        
        // Soportes laterales ornamentados
        for (let i = 0; i < 2; i++) {
            const supportGeometry = new THREE.BoxGeometry(0.3, 1.2, 1);
            const support = new THREE.Mesh(supportGeometry, seatMaterial);
            support.position.set(config.x + (i === 0 ? -1.2 : 1.2), 0.6, config.z);
            support.castShadow = true;
            benchGroup.add(support);
        }
        
        return benchGroup;
    },
    
    // ILUMINACIÓN DRAMÁTICA
    setupDramaticLighting() {
        // Luz ambiental muy tenue
        const ambientLight = new THREE.AmbientLight(
            this.config.ambientLightColor,
            this.config.ambientLightIntensity
        );
        scene.add(ambientLight);
        this.worldElements.push(ambientLight);
        
        // Luz direccional principal (luna)
        const moonLight = new THREE.DirectionalLight(
            this.config.directionalLightColor,
            this.config.directionalLightIntensity
        );
        moonLight.position.set(
            this.config.directionalLightPosition.x,
            this.config.directionalLightPosition.y,
            this.config.directionalLightPosition.z
        );
        moonLight.castShadow = true;
        moonLight.shadow.mapSize.width = 2048;
        moonLight.shadow.mapSize.height = 2048;
        moonLight.shadow.camera.near = 0.5;
        moonLight.shadow.camera.far = 100;
        moonLight.shadow.camera.left = -50;
        moonLight.shadow.camera.right = 50;
        moonLight.shadow.camera.top = 50;
        moonLight.shadow.camera.bottom = -50;
        scene.add(moonLight);
        this.worldElements.push(moonLight);
        
        // Luces dramáticas específicas
        this.createDramaticSpotlights();
        this.createColoredAtmosphere();
        this.createLightningEffects();
    },
    
    createDramaticSpotlights() {
        const spotlightPositions = [
            { x: -20, y: 25, z: -30, color: 0x4444ff, target: {x: 0, y: 0, z: 0} },
            { x: 30, y: 20, z: 20, color: 0xff4444, target: {x: -10, y: 0, z: -10} },
            { x: -40, y: 30, z: 10, color: 0x44ff44, target: {x: 20, y: 0, z: -5} }
        ];
        
        spotlightPositions.forEach(spot => {
            const spotlight = new THREE.SpotLight(spot.color, 1, 50, Math.PI / 6, 0.5, 2);
            spotlight.position.set(spot.x, spot.y, spot.z);
            
            const target = new THREE.Object3D();
            target.position.set(spot.target.x, spot.target.y, spot.target.z);
            scene.add(target);
            spotlight.target = target;
            
            spotlight.castShadow = true;
            spotlight.shadow.mapSize.width = 1024;
            spotlight.shadow.mapSize.height = 1024;
            
            scene.add(spotlight);
            this.worldElements.push(spotlight);
            this.worldElements.push(target);
        });
    },
    
    createColoredAtmosphere() {
        // Luces de atmósfera coloreada en edificios
        const atmosphericLights = [
            { x: -35, y: 20, z: -40, color: 0x6600cc, intensity: 0.8 }, // Púrpura catedral
            { x: 35, y: 25, z: 30, color: 0xcc6600, intensity: 0.6 }, // Naranja catedral
            { x: 0, y: 15, z: 0, color: 0x0066cc, intensity: 0.5 }, // Azul centro
            { x: -20, y: 30, z: 20, color: 0xcc0066, intensity: 0.7 }, // Rosa torre
            { x: 20, y: 28, z: -30, color: 0x00cc66, intensity: 0.6 } // Verde torre
        ];
        
        atmosphericLights.forEach(light => {
            const pointLight = new THREE.PointLight(light.color, light.intensity, 25);
            pointLight.position.set(light.x, light.y, light.z);
            scene.add(pointLight);
            this.worldElements.push(pointLight);
        });
    },
    
    createLightningEffects() {
        // Efectos de rayos ocasionales
        setInterval(() => {
            if (Math.random() < 0.1) { // 10% chance cada 5 segundos
                this.triggerLightningFlash();
            }
        }, 5000);
    },
    
    triggerLightningFlash() {
        // Crear flash de relámpago
        const lightningLight = new THREE.DirectionalLight(0xaaccff, 3);
        lightningLight.position.set(
            Math.random() * 60 - 30,
            50,
            Math.random() * 60 - 30
        );
        scene.add(lightningLight);
        
        // Remover después del flash
        setTimeout(() => {
            scene.remove(lightningLight);
        }, 100 + Math.random() * 200);
    },
    
    // EFECTOS AMBIENTALES
    startEnvironmentalEffects() {
        // Iniciar lluvia
        this.startRain();
        
        // Partículas de niebla
        this.startFogParticles();
        
        // Efectos de viento
        this.startWindEffects();
    },
    
    startRain() {
        const rainCount = 1000;
        const rainGeometry = new THREE.BufferGeometry();
        const rainPositions = new Float32Array(rainCount * 3);
        const rainVelocities = new Float32Array(rainCount * 3);
        
        for (let i = 0; i < rainCount * 3; i += 3) {
            rainPositions[i] = (Math.random() - 0.5) * 100; // x
            rainPositions[i + 1] = Math.random() * 50 + 20; // y
            rainPositions[i + 2] = (Math.random() - 0.5) * 100; // z
            
            rainVelocities[i] = 0; // x velocity
            rainVelocities[i + 1] = -0.3 - Math.random() * 0.2; // y velocity (falling)
            rainVelocities[i + 2] = 0; // z velocity
        }
        
        rainGeometry.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
        
        const rainMaterial = new THREE.PointsMaterial({
            color: 0xaaaaaa,
            size: 0.1,
            transparent: true,
            opacity: 0.6
        });
        
        const rain = new THREE.Points(rainGeometry, rainMaterial);
        scene.add(rain);
        this.worldElements.push(rain);
        
        // Animar lluvia
        const animateRain = () => {
            const positions = rain.geometry.attributes.position.array;
            
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] += rainVelocities[i + 1]; // Caer
                
                // Reset cuando llega al suelo
                if (positions[i + 1] < 0) {
                    positions[i + 1] = 50 + Math.random() * 20;
                    positions[i] = (Math.random() - 0.5) * 100;
                    positions[i + 2] = (Math.random() - 0.5) * 100;
                }
            }
            
            rain.geometry.attributes.position.needsUpdate = true;
            requestAnimationFrame(animateRain);
        };
        
        animateRain();
    },
    
    startFogParticles() {
        setInterval(() => {
            if (Math.random() < 0.3) {
                this.createFogParticle();
            }
        }, 2000);
    },
    
    createFogParticle() {
        const fogGeometry = new THREE.SphereGeometry(0.5, 8, 8);
        const fogMaterial = new THREE.MeshLambertMaterial({
            color: 0x888888,
            transparent: true,
            opacity: 0.1
        });
        
        const fog = new THREE.Mesh(fogGeometry, fogMaterial);
        fog.position.set(
            (Math.random() - 0.5) * 80,
            Math.random() * 3,
            (Math.random() - 0.5) * 80
        );
        
        scene.add(fog);
        
        // Animar y eliminar
        let life = 0;
        const animateFog = () => {
            life++;
            fog.position.x += (Math.random() - 0.5) * 0.02;
            fog.position.z += (Math.random() - 0.5) * 0.02;
            fog.scale.multiplyScalar(1.01);
            fog.material.opacity *= 0.98;
            
            if (life < 300 && fog.material.opacity > 0.01) {
                requestAnimationFrame(animateFog);
            } else {
                scene.remove(fog);
            }
        };
        
        animateFog();
    },
    
    startWindEffects() {
        // Papeles y hojas volando
        setInterval(() => {
            if (Math.random() < 0.2) {
                this.createWindDebris();
            }
        }, 3000);
    },
    
    createWindDebris() {
        const debrisTypes = ['paper', 'leaf'];
        const type = debrisTypes[Math.floor(Math.random() * debrisTypes.length)];
        
        let geometry, material;
        if (type === 'paper') {
            geometry = new THREE.PlaneGeometry(0.2, 0.3);
            material = new THREE.MeshLambertMaterial({ 
                color: 0xdddddd,
                transparent: true,
                opacity: 0.8
            });
        } else {
            geometry = new THREE.PlaneGeometry(0.15, 0.15);
            material = new THREE.MeshLambertMaterial({ 
                color: 0x3d5a23,
                transparent: true,
                opacity: 0.7
            });
        }
        
        const debris = new THREE.Mesh(geometry, material);
        debris.position.set(
            -60 + Math.random() * 10,
            Math.random() * 8 + 1,
            (Math.random() - 0.5) * 80
        );
        
        scene.add(debris);
        
        // Animar con viento
        const windSpeed = 0.05 + Math.random() * 0.03;
        const animateDebris = () => {
            debris.position.x += windSpeed;
            debris.position.y += Math.sin(Date.now() * 0.01 + debris.position.x) * 0.01;
            
            debris.rotation.x += 0.02;
            debris.rotation.y += 0.015;
            debris.rotation.z += 0.01;
            
            if (debris.position.x < 60) {
                requestAnimationFrame(animateDebris);
            } else {
                scene.remove(debris);
            }
        };
        
        animateDebris();
    },
    
    createPowerUps() {
        // Health packs góticos
        for (let i = 0; i < 3; i++) {
            const healthPack = this.createGothicHealthPack();
            healthPack.position.set(
                Utils.randomBetween(-35, 35),
                0.5,
                Utils.randomBetween(-40, 40)
            );
            scene.add(healthPack);
            this.worldElements.push(healthPack);
        }
        
        // Ammo packs
        for (let i = 0; i < 4; i++) {
            const ammoPack = this.createGothicAmmoPack();
            ammoPack.position.set(
                Utils.randomBetween(-40, 40),
                0.3,
                Utils.randomBetween(-45, 45)
            );
            scene.add(ammoPack);
            this.worldElements.push(ammoPack);
        }
        
        // Weapon upgrades místicos
        const weaponUpgrade = this.createMysticWeaponUpgrade();
        weaponUpgrade.position.set(0, 1, -20);
        scene.add(weaponUpgrade);
        this.worldElements.push(weaponUpgrade);
    },
    
    createGothicHealthPack() {
        const group = new THREE.Group();
        
        // Cáliz gótico
        const chaliceGeometry = new THREE.CylinderGeometry(0.4, 0.2, 0.8, 8);
        const chaliceMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x444444,
            emissive: 0x440044,
            emissiveIntensity: 0.2
        });
        const chalice = new THREE.Mesh(chaliceGeometry, chaliceMaterial);
        chalice.position.y = 0.4;
        group.add(chalice);
        
        // Líquido rojo brillante
        const liquidGeometry = new THREE.CylinderGeometry(0.35, 0.35, 0.1, 8);
        const liquidMaterial = new THREE.MeshLambertMaterial({ 
            color: 0xff0000,
            emissive: 0x440000,
            emissiveIntensity: 0.5
        });
        const liquid = new THREE.Mesh(liquidGeometry, liquidMaterial);
        liquid.position.y = 0.75;
        group.add(liquid);
        
        // Configurar power-up
        group.userData = {
            isPowerUp: true,
            type: 'health',
            value: 50,
            onPickup: (player) => {
                if (PlayerController) {
                    PlayerController.heal(50);
                    UI.showFloatingText('+50 HEALTH', 'health');
                }
                scene.remove(group);
                const index = this.worldElements.indexOf(group);
                if (index > -1) {
                    this.worldElements.splice(index, 1);
                }
            }
        };
        
        // Animación mística
        const animate = () => {
            group.rotation.y += 0.02;
            group.position.y = 0.5 + Math.sin(Date.now() * 0.004) * 0.1;
            liquid.material.emissiveIntensity = 0.3 + Math.sin(Date.now() * 0.01) * 0.2;
            requestAnimationFrame(animate);
        };
        animate();
        
        return group;
    },
    
    createGothicAmmoPack() {
        const group = new THREE.Group();
        
        // Cofre de munición gótico
        const chestGeometry = new THREE.BoxGeometry(0.8, 0.5, 0.6);
        const chestMaterial = new THREE.MeshLambertMaterial({ color: 0x2a2a2a });
        const chest = new THREE.Mesh(chestGeometry, chestMaterial);
        group.add(chest);
        
        // Detalles metálicos
        const bandGeometry = new THREE.BoxGeometry(0.85, 0.1, 0.65);
        const bandMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
        
        const band1 = new THREE.Mesh(bandGeometry, bandMaterial);
        band1.position.y = 0.2;
        const band2 = new THREE.Mesh(bandGeometry, bandMaterial);
        band2.position.y = -0.2;
        
        group.add(band1);
        group.add(band2);
        
        // Configurar power-up
        group.userData = {
            isPowerUp: true,
            type: 'ammo',
            value: 30,
            onPickup: (player) => {
                if (WeaponSystem) {
                    WeaponSystem.addAmmo(30);
                }
                scene.remove(group);
                const index = this.worldElements.indexOf(group);
                if (index > -1) {
                    this.worldElements.splice(index, 1);
                }
            }
        };
        
        // Animación
        const animate = () => {
            group.rotation.y += 0.025;
            group.position.y = 0.3 + Math.sin(Date.now() * 0.005) * 0.05;
            requestAnimationFrame(animate);
        };
        animate();
        
        return group;
    },
    
    createMysticWeaponUpgrade() {
        const group = new THREE.Group();
        
        // Altar místico
        const altarGeometry = new THREE.CylinderGeometry(1.2, 1.2, 0.3, 8);
        const altarMaterial = new THREE.MeshLambertMaterial({ color: 0x444444 });
        const altar = new THREE.Mesh(altarGeometry, altarMaterial);
        group.add(altar);
        
        // Cristal flotante
        const crystalGeometry = new THREE.OctahedronGeometry(0.5);
        const crystalMaterial = new THREE.MeshLambertMaterial({ 
            color: 0x4444ff,
            emissive: 0x2222aa,
            emissiveIntensity: 0.4,
            transparent: true,
            opacity: 0.8
        });
        const crystal = new THREE.Mesh(crystalGeometry, crystalMaterial);
        crystal.position.y = 1;
        group.add(crystal);
        
        // Configurar power-up
        group.userData = {
            isPowerUp: true,
            type: 'weapon_upgrade',
            onPickup: (player) => {
                if (WeaponSystem) {
                    WeaponSystem.upgradeWeapon('pistol', 'damage', 15);
                    WeaponSystem.upgradeWeapon('rifle', 'damage', 20);
                    WeaponSystem.upgradeWeapon('shotgun', 'damage', 25);
                }
                UI.showFloatingText('MYSTIC UPGRADE!', 'upgrade');
                scene.remove(group);
                const index = this.worldElements.indexOf(group);
                if (index > -1) {
                    this.worldElements.splice(index, 1);
                }
            }
        };
        
        // Animación mística especial
        const animate = () => {
            group.rotation.y += 0.01;
            crystal.rotation.x += 0.02;
            crystal.rotation.z += 0.015;
            crystal.position.y = 1 + Math.sin(Date.now() * 0.006) * 0.2;
            
            // Pulsación de intensidad
            crystal.material.emissiveIntensity = 0.2 + Math.sin(Date.now() * 0.008) * 0.3;
            
            requestAnimationFrame(animate);
        };
        animate();
        
        return group;
    },
    
    setupBoundaries() {
        const boundaryMaterial = new THREE.MeshLambertMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0
        });
        
        const boundaries = [
            { size: [this.config.boundaries.x * 2, 15, 1], pos: [0, 7.5, this.config.boundaries.z] },
            { size: [this.config.boundaries.x * 2, 15, 1], pos: [0, 7.5, -this.config.boundaries.z] },
            { size: [1, 15, this.config.boundaries.z * 2], pos: [this.config.boundaries.x, 7.5, 0] },
            { size: [1, 15, this.config.boundaries.z * 2], pos: [-this.config.boundaries.x, 7.5, 0] }
        ];
        
        boundaries.forEach(boundary => {
            const wallGeometry = new THREE.BoxGeometry(...boundary.size);
            const wall = new THREE.Mesh(wallGeometry, boundaryMaterial);
            wall.position.set(...boundary.pos);
            wall.userData.isBoundary = true;
            scene.add(wall);
            this.worldElements.push(wall);
        });
    },
    
    update() {
        this.checkPowerUpCollisions();
        this.updateDynamicLighting();
        this.updateWeatherEffects();
    },
    
    checkPowerUpCollisions() {
        if (!camera) return;
        
        const playerPos = camera.position;
        this.worldElements.forEach(element => {
            if (element.userData && element.userData.isPowerUp) {
                const distance = playerPos.distanceTo(element.position);
                if (distance < 2.5) {
                    if (element.userData.onPickup) {
                        element.userData.onPickup(PlayerController);
                    }
                }
            }
        });
    },
    
    updateDynamicLighting() {
        // Hacer parpadear ocasionalmente las luces de las farolas
        if (Math.random() < 0.01) {
            this.worldElements.forEach(element => {
                if (element.isPointLight && element.color.getHex() === 0x444400) {
                    const originalIntensity = element.intensity;
                    element.intensity = 0;
                    setTimeout(() => {
                        element.intensity = originalIntensity;
                    }, 50 + Math.random() * 150);
                }
            });
        }
    },
    
    updateWeatherEffects() {
        // Intensificar ocasionalmente los efectos climáticos
        if (Math.random() < 0.005) {
            this.intensifyWeather();
        }
    },
    
    intensifyWeather() {
        // Aumentar temporalmente la niebla
        if (scene.fog) {
            const originalDensity = scene.fog.density;
            scene.fog.density = originalDensity * 2;
            
            setTimeout(() => {
                scene.fog.density = originalDensity;
            }, 3000 + Math.random() * 5000);
        }
    },
    
    cleanup() {
        this.worldElements.forEach(element => {
            scene.remove(element);
        });
        this.worldElements = [];
        Utils.log.info(`Nivel gótico ${this.name} limpiado`);
    },
    
    getDebugInfo() {
        return {
            name: this.name,
            elements: this.worldElements.length,
            objectives: this.objectives,
            boundaries: this.config.boundaries,
            theme: "Gothic Gotham City"
        };
    }
};