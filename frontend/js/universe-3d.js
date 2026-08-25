/**
 * ==========================================================================
 * CODEFOLIO AI - REAL MOVING 3D UNIVERSE & INTERSTELLAR ENGINE
 * ==========================================================================
 */

class Universe3D {
  constructor() {
    this.container = document.getElementById('universe-canvas-container');
    this.canvas = document.getElementById('universe-canvas');
    if (!this.canvas || !window.THREE) {
      console.warn('Three.js or canvas not found.');
      return;
    }

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    
    // Universe particle systems
    this.stars = null;
    this.starCount = 3800;
    this.starPositions = null;
    this.starColors = null;
    this.starSpeeds = null;
    
    // Nebula Clouds
    this.nebulaMesh = null;
    this.dustParticles = null;
    
    // Meteors / Shooting Stars
    this.meteors = [];
    this.maxMeteors = 3;
    
    // Dynamic Theme Palettes
    this.themes = {
      cosmic: {
        stars: [0xf8fafc, 0x6366f1, 0x22d3ee, 0xa855f7, 0xd946ef, 0x93c5fd],
        nebula: [0x6366f1, 0x8b5cf6, 0xd946ef, 0x22d3ee],
        dust: 0x22d3ee,
        fog: 0x030712
      },
      cyber: {
        stars: [0xf8fafc, 0x06b6d4, 0x10b981, 0x14b8a6, 0x6ee7b7, 0x38bdf8],
        nebula: [0x06b6d4, 0x10b981, 0x14b8a6, 0x0284c7],
        dust: 0x10b981,
        fog: 0x020b14
      },
      supernova: {
        stars: [0xf8fafc, 0xec4899, 0xf43f5e, 0xa855f7, 0xfb7185, 0xf472b6],
        nebula: [0xec4899, 0xf43f5e, 0xa855f7, 0xf97316],
        dust: 0xf43f5e,
        fog: 0x0d0414
      },
      solar: {
        stars: [0xf8fafc, 0xf59e0b, 0xeab308, 0xea580c, 0xfde047, 0xfb923c],
        nebula: [0xf59e0b, 0xea580c, 0xd97706, 0xfbbf24],
        dust: 0xf59e0b,
        fog: 0x0f0b03
      }
    };
    this.currentThemeKey = 'cosmic';

    // Camera & Motion
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    this.windowHalfX = window.innerWidth / 2;
    this.windowHalfY = window.innerHeight / 2;
    this.baseWarpSpeed = 2.4;
    this.warpBoost = 1.0;
    
    this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.isMobile = window.innerWidth <= 768;
    if (this.isMobile) this.starCount = 1800;

    this.clock = new THREE.Clock();
    this.init();
  }

  init() {
    try {
      // 1. Scene & Fog
      this.scene = new THREE.Scene();
      this.scene.fog = new THREE.FogExp2(this.themes[this.currentThemeKey].fog, 0.00065);

      // 2. Perspective Camera
      this.camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        1,
        3500
      );
      this.camera.position.z = 1000;

      // 3. WebGL Renderer
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        alpha: true,
        antialias: !this.isMobile,
        powerPreference: 'high-performance'
      });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.setClearColor(this.themes[this.currentThemeKey].fog, 1);

      // 4. Create Moving Celestial Elements
      this.createWarpStarfield();
      this.createNebulaLayers();
      this.createCosmicDustRings();
      this.initMeteorEngine();

      // 5. Window & Interaction Listeners
      window.addEventListener('resize', this.onWindowResize.bind(this));
      if (!this.isReducedMotion) {
        document.addEventListener('mousemove', this.onMouseMove.bind(this));
        // Slight warp acceleration on scroll
        window.addEventListener('scroll', () => {
          this.warpBoost = 2.2;
          clearTimeout(this.scrollTimeout);
          this.scrollTimeout = setTimeout(() => {
            this.warpBoost = 1.0;
          }, 300);
        }, { passive: true });
      }

      // 6. Start 60fps Loop
      this.animate();
    } catch (e) {
      console.warn('WebGL initialization error:', e);
    }
  }

  // Real moving 3D Starfield flying through deep space
  createWarpStarfield() {
    const geometry = new THREE.BufferGeometry();
    this.starPositions = new Float32Array(this.starCount * 3);
    this.starColors = new Float32Array(this.starCount * 3);
    this.starSpeeds = new Float32Array(this.starCount);

    const palette = this.themes[this.currentThemeKey].stars.map(c => new THREE.Color(c));

    for (let i = 0; i < this.starCount; i++) {
      const i3 = i * 3;
      // Cylinder / Frustum distribution spanning Z depth
      this.starPositions[i3] = (Math.random() - 0.5) * 2800;
      this.starPositions[i3 + 1] = (Math.random() - 0.5) * 2400;
      this.starPositions[i3 + 2] = Math.random() * 2600 - 1300;

      const col = palette[Math.floor(Math.random() * palette.length)];
      this.starColors[i3] = col.r;
      this.starColors[i3 + 1] = col.g;
      this.starColors[i3 + 2] = col.b;

      // Variable warp flight speed per star
      this.starSpeeds[i] = Math.random() * 1.8 + 0.8;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(this.starPositions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(this.starColors, 3));

    const material = new THREE.PointsMaterial({
      size: this.isMobile ? 2.5 : 3.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.stars = new THREE.Points(geometry, material);
    this.scene.add(this.stars);
  }

  // Volumetric procedural nebula cloud clusters
  createNebulaLayers() {
    const cloudCount = this.isMobile ? 120 : 360;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(cloudCount * 3);
    const colors = new Float32Array(cloudCount * 3);

    const nebulaPalette = this.themes[this.currentThemeKey].nebula.map(c => new THREE.Color(c));

    for (let i = 0; i < cloudCount; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 2200;
      positions[i3 + 1] = (Math.random() - 0.5) * 2000;
      positions[i3 + 2] = (Math.random() - 0.5) * 1600;

      const col = nebulaPalette[Math.floor(Math.random() * nebulaPalette.length)];
      colors[i3] = col.r;
      colors[i3 + 1] = col.g;
      colors[i3 + 2] = col.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: this.isMobile ? 60 : 110,
      vertexColors: true,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.nebulaMesh = new THREE.Points(geometry, material);
    this.scene.add(this.nebulaMesh);
  }

  createCosmicDustRings() {
    const dustCount = this.isMobile ? 300 : 800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(dustCount * 3);

    for (let i = 0; i < dustCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 600 + Math.random() * 1200;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 500;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: new THREE.Color(this.themes[this.currentThemeKey].dust),
      size: 2.2,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.dustParticles = new THREE.Points(geometry, material);
    this.scene.add(this.dustParticles);
  }

  // Shooting star / Meteor Engine
  initMeteorEngine() {
    setInterval(() => {
      if (this.meteors.length < this.maxMeteors && Math.random() > 0.3) {
        this.spawnMeteor();
      }
    }, 2800);
  }

  spawnMeteor() {
    const length = 20;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(length * 3);
    const colors = new Float32Array(length * 3);

    const startX = (Math.random() - 0.5) * 1600;
    const startY = 600 + Math.random() * 400;
    const startZ = 200 + Math.random() * 600;

    const dirX = -(Math.random() * 12 + 10);
    const dirY = -(Math.random() * 10 + 8);
    const dirZ = -(Math.random() * 6 + 4);

    const meteorColor = new THREE.Color(this.themes[this.currentThemeKey].dust);

    for (let i = 0; i < length; i++) {
      const i3 = i * 3;
      positions[i3] = startX + dirX * i * 2;
      positions[i3 + 1] = startY + dirY * i * 2;
      positions[i3 + 2] = startZ + dirZ * i * 2;

      const alpha = 1 - (i / length);
      colors[i3] = meteorColor.r * alpha;
      colors[i3 + 1] = meteorColor.g * alpha;
      colors[i3 + 2] = meteorColor.b * alpha;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });

    const line = new THREE.Line(geometry, material);
    this.scene.add(line);

    this.meteors.push({
      mesh: line,
      velocityX: dirX * 3.5,
      velocityY: dirY * 3.5,
      velocityZ: dirZ * 3.5,
      life: 1.0
    });
  }

  // Dynamic Theme Palette Switcher
  setTheme(themeKey) {
    if (!this.themes[themeKey]) return;
    this.currentThemeKey = themeKey;
    const theme = this.themes[themeKey];

    // 1. Update Fog & Clear Color
    if (this.scene && this.scene.fog) {
      this.scene.fog.color.setHex(theme.fog);
    }
    if (this.renderer) {
      this.renderer.setClearColor(theme.fog, 1);
    }

    // 2. Re-color stars
    if (this.stars) {
      const palette = theme.stars.map(c => new THREE.Color(c));
      const colors = this.stars.geometry.attributes.color.array;
      for (let i = 0; i < this.starCount; i++) {
        const i3 = i * 3;
        const col = palette[Math.floor(Math.random() * palette.length)];
        colors[i3] = col.r;
        colors[i3 + 1] = col.g;
        colors[i3 + 2] = col.b;
      }
      this.stars.geometry.attributes.color.needsUpdate = true;
    }

    // 3. Re-color nebulae
    if (this.nebulaMesh) {
      const nebPalette = theme.nebula.map(c => new THREE.Color(c));
      const nebColors = this.nebulaMesh.geometry.attributes.color.array;
      const count = nebColors.length / 3;
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const col = nebPalette[Math.floor(Math.random() * nebPalette.length)];
        nebColors[i3] = col.r;
        nebColors[i3 + 1] = col.g;
        nebColors[i3 + 2] = col.b;
      }
      this.nebulaMesh.geometry.attributes.color.needsUpdate = true;
    }

    // 4. Re-color dust
    if (this.dustParticles && this.dustParticles.material) {
      this.dustParticles.material.color.setHex(theme.dust);
    }
  }

  onMouseMove(event) {
    this.targetMouseX = (event.clientX - this.windowHalfX) * 0.00035;
    this.targetMouseY = (event.clientY - this.windowHalfY) * 0.00035;
  }

  onWindowResize() {
    this.windowHalfX = window.innerWidth / 2;
    this.windowHalfY = window.innerHeight / 2;
    this.isMobile = window.innerWidth <= 768;

    if (this.camera && this.renderer) {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
  }

  animate() {
    requestAnimationFrame(this.animate.bind(this));

    const delta = this.clock.getDelta();
    const time = this.clock.getElapsedTime();

    // 1. Mouse Camera Steering with Damping
    if (!this.isReducedMotion) {
      this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
      this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

      this.camera.position.x = this.mouseX * 350;
      this.camera.position.y = -this.mouseY * 350;
      this.camera.lookAt(0, 0, -200);
    }

    // 2. Real Moving Starfield Flight / Warp Motion
    if (this.stars) {
      const positions = this.stars.geometry.attributes.position.array;
      const speedMultiplier = this.baseWarpSpeed * this.warpBoost;

      for (let i = 0; i < this.starCount; i++) {
        const i3 = i * 3;
        // Move star forward toward viewer (increasing Z)
        positions[i3 + 2] += this.starSpeeds[i] * speedMultiplier;

        // Wrap around when star passes camera plane
        if (positions[i3 + 2] > 1200) {
          positions[i3 + 2] = -1400;
          positions[i3] = (Math.random() - 0.5) * 2800;
          positions[i3 + 1] = (Math.random() - 0.5) * 2400;
        }
      }
      this.stars.geometry.attributes.position.needsUpdate = true;
    }

    // 3. Ambient Nebulae slow rotation & gentle pulse
    if (this.nebulaMesh) {
      this.nebulaMesh.rotation.z = time * 0.015;
      this.nebulaMesh.rotation.y = time * 0.008;
      // Gentle cosmic breathing
      this.nebulaMesh.material.opacity = 0.22 + Math.sin(time * 0.8) * 0.05;
    }

    // 4. Orbiting Cosmic Dust Ring
    if (this.dustParticles) {
      this.dustParticles.rotation.y = time * 0.035;
      this.dustParticles.rotation.x = Math.sin(time * 0.02) * 0.15;
    }

    // 5. Update Shooting Stars (Meteors)
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const meteor = this.meteors[i];
      meteor.mesh.position.x += meteor.velocityX;
      meteor.mesh.position.y += meteor.velocityY;
      meteor.mesh.position.z += meteor.velocityZ;
      meteor.life -= delta * 1.4;
      meteor.mesh.material.opacity = Math.max(0, meteor.life);

      if (meteor.life <= 0) {
        this.scene.remove(meteor.mesh);
        meteor.mesh.geometry.dispose();
        meteor.mesh.material.dispose();
        this.meteors.splice(i, 1);
      }
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }
}

// Global instantiation
window.addEventListener('DOMContentLoaded', () => {
  window.universeEngine = new Universe3D();
});
