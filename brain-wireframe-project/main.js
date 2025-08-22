import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

class BrainWireframe {
    constructor() {
        this.container = document.getElementById('container');
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.brainMesh = null;
        this.particleSystem = null;
        
        // Cyan color for the wireframe effect
        this.brainColor = new THREE.Color(0x00ffff);
        
        this.init();
    }
    
    init() {
        this.createScene();
        this.createCamera();
        this.createRenderer();
        this.loadBrainModel();
        this.addEventListeners();
        this.animate();
    }
    
    createScene() {
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0a);
    }
    
    createCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75, 
            window.innerWidth / window.innerHeight, 
            0.1, 
            1000
        );
        this.camera.position.set(0, 0, 1.5);
    }
    
    createRenderer() {
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true, 
            alpha: true 
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.container.appendChild(this.renderer.domElement);
    }
    
    loadBrainModel() {
        const loader = new GLTFLoader();
        
        loader.load('./brain.glb', (gltf) => {
            const brainMesh = gltf.scene.children[0];
            
            if (brainMesh.geometry) {
                this.createWireframeBrain(brainMesh.geometry);
            }
        }, undefined, (error) => {
            console.error('Error loading brain model:', error);
        });
    }
    
    createWireframeBrain(brainGeometry) {
        // Extract vertex positions from the brain geometry
        const positions = brainGeometry.attributes.position.array;
        const numVertices = positions.length / 3;
        
        // Create geometry for particles/points
        const particleGeometry = new THREE.BufferGeometry();
        const particlePositions = new Float32Array(numVertices * 3);
        
        // Copy positions
        for (let i = 0; i < numVertices; i++) {
            const i3 = i * 3;
            particlePositions[i3] = positions[i3];
            particlePositions[i3 + 1] = positions[i3 + 1];
            particlePositions[i3 + 2] = positions[i3 + 2];
        }
        
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
        
        // Create wireframe material with cyan glow
        const particleMaterial = new THREE.PointsMaterial({
            color: this.brainColor,
            size: 0.015,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
        });
        
        // Create particle system
        this.particleSystem = new THREE.Points(particleGeometry, particleMaterial);
        this.scene.add(this.particleSystem);
        
        // Create wireframe lines for brain structure
        this.createWireframeLines(brainGeometry);
        
        // Reset all rotations to zero for clean Y-axis rotation
        if (this.particleSystem) {
            this.particleSystem.rotation.set(0, 0, 0);
        }
        
        // Add glow effect
        this.addGlowEffect();
    }
    
    createWireframeLines(brainGeometry) {
        // Create wireframe from the original geometry
        const wireframeGeometry = new THREE.WireframeGeometry(brainGeometry);
        const wireframeMaterial = new THREE.LineBasicMaterial({
            color: this.brainColor,
            transparent: true,
            opacity: 0.3,
            blending: THREE.AdditiveBlending,
        });
        
        const wireframe = new THREE.LineSegments(wireframeGeometry, wireframeMaterial);
        
        // Reset all rotations to zero for clean Y-axis rotation
        wireframe.rotation.set(0, 0, 0);
        
        this.scene.add(wireframe);
        this.brainMesh = wireframe;
    }
    
    addGlowEffect() {
        // Add ambient light for overall illumination
        const ambientLight = new THREE.AmbientLight(this.brainColor, 0.3);
        this.scene.add(ambientLight);
        
        // Add point light for glow effect
        const pointLight = new THREE.PointLight(this.brainColor, 1, 10);
        pointLight.position.set(0, 0, 2);
        this.scene.add(pointLight);
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        // Simple Y-axis rotation like Earth without tilt
        if (this.brainMesh) {
            this.brainMesh.rotation.y += 0.008;
        }
        
        if (this.particleSystem) {
            this.particleSystem.rotation.y += 0.008;
        }
        
        this.renderer.render(this.scene, this.camera);
    }
    
    addEventListeners() {
        window.addEventListener('resize', () => this.onWindowResize(), false);
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
}

// Initialize the brain wireframe when the page loads
new BrainWireframe();