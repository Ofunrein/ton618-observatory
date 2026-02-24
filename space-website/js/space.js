// Advanced 3D Space Website with TON 618 Black Hole
class SpaceScene {
    constructor() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 10000);
        this.renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('space-canvas'), antialias: true });
        this.clock = new THREE.Clock();
        this.mouse = new THREE.Vector2();
        this.raycaster = new THREE.Raycaster();
        this.blackHole = null;
        this.accretionDisk = null;
        this.particles = [];
        this.stars = null;
        this.soundEnabled = true;
        
        this.init();
        this.createBlackHole();
        this.createAccretionDisk();
        this.createStarField();
        this.createParticleSystem();
        this.setupControls();
        this.setupEventListeners();
        this.animate();
    }

    init() {
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x000000);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        
        this.camera.position.set(0, 50, 200);
        this.camera.lookAt(0, 0, 0);
        
        // Add ambient lighting
        const ambientLight = new THREE.AmbientLight(0x404040, 0.1);
        this.scene.add(ambientLight);
        
        // Add point light for black hole glow
        this.blackHoleLight = new THREE.PointLight(0x00ffff, 2, 500);
        this.blackHoleLight.position.set(0, 0, 0);
        this.scene.add(this.blackHoleLight);
        
        // Hide loading screen
        setTimeout(() => {
            document.getElementById('loading').classList.add('hidden');
        }, 2000);
    }

    createBlackHole() {
        // Event horizon (invisible sphere)
        const eventHorizonGeometry = new THREE.SphereGeometry(15, 32, 32);
        const eventHorizonMaterial = new THREE.MeshBasicMaterial({ 
            color: 0x000000,
            transparent: true,
            opacity: 0.9
        });
        this.eventHorizon = new THREE.Mesh(eventHorizonGeometry, eventHorizonMaterial);
        this.scene.add(this.eventHorizon);

        // Gravitational lensing ring
        const ringGeometry = new THREE.RingGeometry(18, 25, 64);
        const ringMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                opacity: { value: 0.3 }
            },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform float opacity;
                varying vec2 vUv;
                
                void main() {
                    float dist = length(vUv - 0.5);
                    float wave = sin(dist * 20.0 - time * 3.0) * 0.5 + 0.5;
                    float alpha = wave * opacity * (1.0 - dist * 2.0);
                    gl_FragColor = vec4(0.0, 1.0, 1.0, alpha);
                }
            `,
            transparent: true,
            side: THREE.DoubleSide
        });
        
        this.lensingRing = new THREE.Mesh(ringGeometry, ringMaterial);
        this.lensingRing.lookAt(this.camera.position);
        this.scene.add(this.lensingRing);

        this.blackHole = {
            eventHorizon: this.eventHorizon,
            lensingRing: this.lensingRing
        };
    }

    createAccretionDisk() {
        const diskGeometry = new THREE.RingGeometry(25, 100, 128);
        
        const diskMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 },
                innerRadius: { value: 25 },
                outerRadius: { value: 100 }
            },
            vertexShader: `
                varying vec2 vUv;
                varying float vDistance;
                
                void main() {
                    vUv = uv;
                    vDistance = length(position.xy);
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                uniform float innerRadius;
                uniform float outerRadius;
                varying vec2 vUv;
                varying float vDistance;
                
                void main() {
                    float normalizedDistance = (vDistance - innerRadius) / (outerRadius - innerRadius);
                    float angle = atan(vUv.y - 0.5, vUv.x - 0.5);
                    
                    // Spiral pattern
                    float spiral = sin(angle * 8.0 + normalizedDistance * 10.0 - time * 2.0);
                    
                    // Temperature gradient (hotter = bluer, cooler = redder)
                    float temp = 1.0 - normalizedDistance;
                    vec3 hotColor = vec3(0.0, 0.5, 1.0); // Blue-white
                    vec3 coolColor = vec3(1.0, 0.3, 0.0); // Red-orange
                    vec3 color = mix(coolColor, hotColor, temp);
                    
                    // Add spiral brightness variation
                    float brightness = (spiral * 0.3 + 0.7) * (1.0 - normalizedDistance * 0.5);
                    color *= brightness;
                    
                    // Fade edges
                    float alpha = (1.0 - normalizedDistance) * 0.8;
                    
                    gl_FragColor = vec4(color, alpha);
                }
            `,
            transparent: true,
            side: THREE.DoubleSide
        });
        
        this.accretionDisk = new THREE.Mesh(diskGeometry, diskMaterial);
        this.accretionDisk.rotation.x = Math.PI / 2;
        this.scene.add(this.accretionDisk);
    }

    createStarField() {
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 5000;
        const positions = new Float32Array(starCount * 3);
        const colors = new Float32Array(starCount * 3);
        const sizes = new Float32Array(starCount);

        for (let i = 0; i < starCount; i++) {
            // Random sphere distribution
            const radius = Math.random() * 2000 + 500;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);
            
            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi);
            
            // Star colors (white, blue, red, yellow)
            const colorType = Math.random();
            if (colorType < 0.7) {
                colors[i * 3] = 1; colors[i * 3 + 1] = 1; colors[i * 3 + 2] = 1; // White
            } else if (colorType < 0.85) {
                colors[i * 3] = 0.5; colors[i * 3 + 1] = 0.7; colors[i * 3 + 2] = 1; // Blue
            } else if (colorType < 0.95) {
                colors[i * 3] = 1; colors[i * 3 + 1] = 0.3; colors[i * 3 + 2] = 0.2; // Red
            } else {
                colors[i * 3] = 1; colors[i * 3 + 1] = 1; colors[i * 3 + 2] = 0.3; // Yellow
            }
            
            sizes[i] = Math.random() * 3 + 1;
        }

        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        starGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        starGeometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

        const starMaterial = new THREE.ShaderMaterial({
            uniforms: {
                time: { value: 0 }
            },
            vertexShader: `
                attribute float size;
                varying vec3 vColor;
                uniform float time;
                
                void main() {
                    vColor = color;
                    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                    float twinkle = sin(time * 5.0 + position.x * 0.01) * 0.5 + 0.5;
                    gl_PointSize = size * (300.0 / -mvPosition.z) * (0.5 + twinkle * 0.5);
                    gl_Position = projectionMatrix * mvPosition;
                }
            `,
            fragmentShader: `
                varying vec3 vColor;
                
                void main() {
                    float dist = length(gl_PointCoord - vec2(0.5));
                    if (dist > 0.5) discard;
                    
                    float alpha = 1.0 - (dist * 2.0);
                    gl_FragColor = vec4(vColor, alpha);
                }
            `,
            vertexColors: true,
            transparent: true
        });

        this.stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(this.stars);
    }

    createParticleSystem() {
        // Cosmic dust particles
        const dustGeometry = new THREE.BufferGeometry();
        const dustCount = 2000;
        const dustPositions = new Float32Array(dustCount * 3);
        const dustVelocities = new Float32Array(dustCount * 3);
        
        for (let i = 0; i < dustCount; i++) {
            const radius = Math.random() * 300 + 100;
            const angle = Math.random() * Math.PI * 2;
            const height = (Math.random() - 0.5) * 50;
            
            dustPositions[i * 3] = Math.cos(angle) * radius;
            dustPositions[i * 3 + 1] = height;
            dustPositions[i * 3 + 2] = Math.sin(angle) * radius;
            
            // Orbital velocity
            const speed = 0.001 / (radius * 0.01);
            dustVelocities[i * 3] = -Math.sin(angle) * speed;
            dustVelocities[i * 3 + 1] = 0;
            dustVelocities[i * 3 + 2] = Math.cos(angle) * speed;
        }
        
        dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
        dustGeometry.setAttribute('velocity', new THREE.BufferAttribute(dustVelocities, 3));
        
        const dustMaterial = new THREE.PointsMaterial({
            color: 0x888888,
            size: 1,
            transparent: true,
            opacity: 0.6
        });
        
        this.cosmicDust = new THREE.Points(dustGeometry, dustMaterial);
        this.scene.add(this.cosmicDust);
        
        this.particles.push({
            mesh: this.cosmicDust,
            positions: dustPositions,
            velocities: dustVelocities
        });
    }

    setupControls() {
        this.controls = {
            mouseX: 0,
            mouseY: 0,
            targetX: 0,
            targetY: 0
        };
    }

    setupEventListeners() {
        // Mouse movement for camera control
        document.addEventListener('mousemove', (event) => {
            this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
            
            this.controls.targetX = (event.clientX - window.innerWidth / 2) * 0.0005;
            this.controls.targetY = (event.clientY - window.innerHeight / 2) * 0.0005;
        });

        // Mouse click interactions
        document.addEventListener('click', (event) => {
            this.raycaster.setFromCamera(this.mouse, this.camera);
            const intersects = this.raycaster.intersectObjects([this.eventHorizon, this.accretionDisk]);
            
            if (intersects.length > 0) {
                this.createWaveEffect(intersects[0].point);
            }
        });

        // Button controls
        document.getElementById('toggle-info').addEventListener('click', () => {
            const panel = document.getElementById('info-panel');
            panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
        });

        document.getElementById('toggle-sound').addEventListener('click', () => {
            this.soundEnabled = !this.soundEnabled;
            document.getElementById('toggle-sound').textContent = this.soundEnabled ? 'Sound' : 'Muted';
        });

        document.getElementById('reset-camera').addEventListener('click', () => {
            this.camera.position.set(0, 50, 200);
            this.camera.lookAt(0, 0, 0);
        });

        // Window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    createWaveEffect(position) {
        const waveGeometry = new THREE.RingGeometry(1, 20, 32);
        const waveMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        
        const wave = new THREE.Mesh(waveGeometry, waveMaterial);
        wave.position.copy(position);
        wave.lookAt(this.camera.position);
        this.scene.add(wave);
        
        // Animate wave expansion and fade
        const startTime = Date.now();
        const animateWave = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / 1000;
            
            if (progress < 1) {
                wave.scale.setScalar(1 + progress * 5);
                waveMaterial.opacity = 0.8 * (1 - progress);
                requestAnimationFrame(animateWave);
            } else {
                this.scene.remove(wave);
            }
        };
        animateWave();
    }

    updateParticles() {
        this.particles.forEach(particle => {
            const positions = particle.positions;
            const velocities = particle.velocities;
            
            for (let i = 0; i < positions.length; i += 3) {
                positions[i] += velocities[i];
                positions[i + 1] += velocities[i + 1];
                positions[i + 2] += velocities[i + 2];
                
                // Keep particles in orbital motion
                const x = positions[i];
                const z = positions[i + 2];
                const distance = Math.sqrt(x * x + z * z);
                
                if (distance > 400) {
                    const angle = Math.atan2(z, x);
                    positions[i] = Math.cos(angle) * 150;
                    positions[i + 2] = Math.sin(angle) * 150;
                }
            }
            
            particle.mesh.geometry.attributes.position.needsUpdate = true;
        });
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        
        const elapsedTime = this.clock.getElapsedTime();
        
        // Update shader uniforms
        if (this.accretionDisk) {
            this.accretionDisk.material.uniforms.time.value = elapsedTime;
            this.accretionDisk.rotation.z += 0.005;
        }
        
        if (this.lensingRing) {
            this.lensingRing.material.uniforms.time.value = elapsedTime;
            this.lensingRing.lookAt(this.camera.position);
        }
        
        if (this.stars) {
            this.stars.material.uniforms.time.value = elapsedTime;
            this.stars.rotation.y += 0.0001;
        }
        
        // Update camera with smooth mouse following
        this.controls.mouseX += (this.controls.targetX - this.controls.mouseX) * 0.05;
        this.controls.mouseY += (this.controls.targetY - this.controls.mouseY) * 0.05;
        
        this.camera.position.x += this.controls.mouseX * 50;
        this.camera.position.y -= this.controls.mouseY * 50;
        this.camera.lookAt(0, 0, 0);
        
        // Update particles
        this.updateParticles();
        
        // Render
        this.renderer.render(this.scene, this.camera);
    }
}

// Initialize the space scene when page loads
window.addEventListener('load', () => {
    new SpaceScene();
});