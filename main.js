/**
 * Main application entry point for Quantum Bloch Sphere Visualization
 */

class BlochVisualization {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.sphere = null;
        this.arrow = null;
        this.raycaster = null;
        this.mouse = new THREE.Vector2();
        this.isInteracting = false;
        this.controls = {
            isMouseDown: false,
            mouseX: 0,
            mouseY: 0,
            targetRotationX: 0,
            targetRotationY: 0,
            currentRotationX: 0,
            currentRotationY: 0
        };
        
        this.init();
    }

    init() {
        this.setupScene();
        this.createBlochSphere();
        this.createAxes();
        this.createArrow();
        this.setupLighting();
        this.setupControls();
        this.setupRaycaster();
        this.startRenderLoop();
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }

    setupScene() {
        // Scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x0a0a0a);

        // Camera
        this.camera = new THREE.PerspectiveCamera(
            35,
            this.container.clientWidth / this.container.clientHeight ,
            0.1,
            1000
        );
        this.camera.position.set(4, 3, 4);
        this.camera.lookAt(0, 0, 0);

        // Renderer
        this.renderer = new THREE.WebGLRenderer({ 
            antialias: true,
            preserveDrawingBuffer: true  // For image export
        });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.container.appendChild(this.renderer.domElement);
    }

    createBlochSphere() {
        // Sphere geometry
        const geometry = new THREE.SphereGeometry(1, 32, 16);
        
        // Transparent material with wireframe overlay
        const material = new THREE.MeshPhongMaterial({
            color: 0x1a1a2e,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });

        this.sphere = new THREE.Mesh(geometry, material);
        this.sphere.receiveShadow = true;
        this.scene.add(this.sphere);

        // Add wireframe
        const wireframe = new THREE.WireframeGeometry(geometry);
        const wireframeMaterial = new THREE.LineBasicMaterial({ 
            color: 0x00FFFF,
            transparent: true,
            opacity: 0.6
        });
        const wireframeMesh = new THREE.LineSegments(wireframe, wireframeMaterial);
        this.scene.add(wireframeMesh);

        // Add grid lines
        this.addGridLines();
    }

    addGridLines() {
        // Meridians (longitude lines)
        for (let i = 0; i < 8; i++) {
            const phi = (i * Math.PI * 2) / 8;
            const points = [];
            for (let j = 0; j <= 32; j++) {
                const theta = (j * Math.PI) / 32;
                const x = Math.sin(theta) * Math.cos(phi);
                const y = Math.sin(theta) * Math.sin(phi);
                const z = Math.cos(theta);
                points.push(new THREE.Vector3(x, y, z));
            }
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const material = new THREE.LineBasicMaterial({ 
                color: 0x0080FF,
                transparent: true,
                opacity: 0.3
            });
            const line = new THREE.Line(geometry, material);
            this.scene.add(line);
        }

        // Parallels (latitude lines)
        for (let i = 1; i < 8; i++) {
            const theta = (i * Math.PI) / 8;
            const points = [];
            const radius = Math.sin(theta);
            const z = Math.cos(theta);
            for (let j = 0; j <= 32; j++) {
                const phi = (j * Math.PI * 2) / 32;
                const x = radius * Math.cos(phi);
                const y = radius * Math.sin(phi);
                points.push(new THREE.Vector3(x, y, z));
            }
            const geometry = new THREE.BufferGeometry().setFromPoints(points);
            const material = new THREE.LineBasicMaterial({ 
                color: 0x0080FF,
                transparent: true,
                opacity: 0.3
            });
            const line = new THREE.Line(geometry, material);
            this.scene.add(line);
        }
    }

    createAxes() {
        const axisLength = 1.5;
        const shaftRadius = 0.02;
        const coneRadius = 0.06;
        const coneHeight = 0.2;
        
        // X-axis (red)
        const xGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-axisLength, 0, 0),
            new THREE.Vector3(axisLength, 0, 0)
        ]);
        const xMaterial = new THREE.LineBasicMaterial({ color: 0xff4444, linewidth: 2 });
        const xAxis = new THREE.Line(xGeometry, xMaterial);
        this.scene.add(xAxis);

        // Y-axis (green)
        const yGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, -axisLength, 0),
            new THREE.Vector3(0, axisLength, 0)
        ]);
        const yMaterial = new THREE.LineBasicMaterial({ color: 0x44ff44, linewidth: 2 });
        const yAxis = new THREE.Line(yGeometry, yMaterial);
        this.scene.add(yAxis);

        // Z-axis (blue)
        const zGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(0, 0, -axisLength),
            new THREE.Vector3(0, 0, axisLength)
        ]);
        const zMaterial = new THREE.LineBasicMaterial({ color: 0x4444ff, linewidth: 2 });
        const zAxis = new THREE.Line(zGeometry, zMaterial);
        this.scene.add(zAxis);

        // Axis labels using simple text sprites
        this.addAxisLabels();
    }

    createAxes() {
    const axisLength = 1.5;
    const shaftRadius = 0.01;
    const coneRadius = 0.03;
    const coneHeight = 0.1;

    const createArrow = (direction, color) => {
        const group = new THREE.Group();

        // Shaft
        const shaftGeometry = new THREE.CylinderGeometry(shaftRadius, shaftRadius, axisLength - coneHeight, 8);
        const shaftMaterial = new THREE.MeshPhongMaterial({ color });
        const shaft = new THREE.Mesh(shaftGeometry, shaftMaterial);
        shaft.position.y = (axisLength - coneHeight) / 2; // move so tail at origin
        group.add(shaft);

        // Cone tip
        const coneGeometry = new THREE.ConeGeometry(coneRadius, coneHeight, 8);
        const coneMaterial = new THREE.MeshPhongMaterial({ color });
        const cone = new THREE.Mesh(coneGeometry, coneMaterial);
        cone.position.y = axisLength - coneHeight / 2;
        group.add(cone);

        // Orient arrow in given direction
        group.quaternion.setFromUnitVectors(
            new THREE.Vector3(0, 1, 0), // default arrow points +Y
            direction.clone().normalize()
        );

        return group;
    };

    // X-axis (red)
    this.scene.add(createArrow(new THREE.Vector3(1, 0, 0), 0xff4444));
    this.scene.add(createArrow(new THREE.Vector3(-1, 0, 0), 0xff4444));
    // Y-axis (green)
    this.scene.add(createArrow(new THREE.Vector3(0, 1, 0), 0x44ff44));
    this.scene.add(createArrow(new THREE.Vector3(0, -1, 0), 0x44ff44));
    // Z-axis (blue)
    this.scene.add(createArrow(new THREE.Vector3(0, 0, 1), 0x4444ff));
    this.scene.add(createArrow(new THREE.Vector3(0, 0, -1), 0x4444ff));

    // Axis labels using simple text sprites
        this.addAxisLabels();
}


    addAxisLabels() {
        // Create text labels using canvas-based sprites
        const createTextSprite = (text, color = '#ffffff') => {
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            canvas.width = 128;
            canvas.height = 64;
            
            context.fillStyle = color;
            context.font = 'Bold 24px Arial';
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.fillText(text, 64, 32);
            
            const texture = new THREE.CanvasTexture(canvas);
            const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
            const sprite = new THREE.Sprite(spriteMaterial);
            sprite.scale.set(0.5, 0.25, 1);
            
            return sprite;
        };

        // X-axis labels
        const xPosLabel = createTextSprite('X', '#ff4444');
        xPosLabel.position.set(1.7, 0, 0);
        this.scene.add(xPosLabel);

        // Y-axis labels
        const yPosLabel = createTextSprite('Y', '#44ff44');
        yPosLabel.position.set(0, 1.7, 0);
        this.scene.add(yPosLabel);

        // Z-axis labels
        const zPosLabel = createTextSprite('Z', '#4444ff');
        zPosLabel.position.set(0, 0, 1.7);
        this.scene.add(zPosLabel);

        // State labels
        const zeroLabel = createTextSprite('|0⟩', '#00FFFF');
        zeroLabel.position.set(0, 0, 1.3);
        this.scene.add(zeroLabel);

        const oneLabel = createTextSprite('|1⟩', '#00FFFF');
        oneLabel.position.set(0, 0, -1.3);
        this.scene.add(oneLabel);
    }

    createArrow() {
        // Arrow shaft - cylinder pointing up along Y-axis initially
        const shaftGeometry = new THREE.CylinderGeometry(0.01, 0.01, 0.8, 8);
        const shaftMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x00FFFF,
            emissive: 0x002222,
            shininess: 100
        });
        const shaft = new THREE.Mesh(shaftGeometry, shaftMaterial);
        shaft.castShadow = true;

        // Arrow head - cone pointing up along Y-axis initially
        const headGeometry = new THREE.ConeGeometry(0.03, 0.1, 8);
        const headMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x00FFFF,
            emissive: 0x002222,
            shininess: 100
        });
        const head = new THREE.Mesh(headGeometry, headMaterial);
        head.position.y = 0.5; // Position at top of shaft
        head.castShadow = true;

        // Combine into arrow group
        this.arrow = new THREE.Group();
        this.arrow.add(shaft);
        this.arrow.add(head);
        
        // Position arrow at origin initially
        this.arrow.position.set(0, 0, 0);
        
        this.scene.add(this.arrow);
        
        // Initialize arrow pointing to |0⟩ state (positive Z direction)
        this.updateArrowOrientation(0, 0, 1, 1);
    }

    updateArrowOrientation(x, y, z, magnitude) {
        if (!this.arrow) return;

        if (magnitude < 0.001) {
            this.arrow.visible = false;
            return;
        }

        this.arrow.visible = true;

        // Create direction vector
        const direction = new THREE.Vector3(x, y, z);
        direction.normalize();

        // Scale the arrow based on magnitude (purity)
        const scale = Math.max(0.1, magnitude);
        this.arrow.scale.set(scale, scale * magnitude, scale);

        // Position arrow 
        this.arrow.position.set(x/2.5, y/2.5, z/2.5);

        // Orient arrow to point in the direction of the Bloch vector
        // We need to rotate from the default Y-up orientation to the target direction
        const up = new THREE.Vector3(0, 1, 0);
        const quaternion = new THREE.Quaternion();
        quaternion.setFromUnitVectors(up, direction);
        this.arrow.setRotationFromQuaternion(quaternion);

        // Update color based on purity - pure states are brighter
        const hue = 0.5; // Cyan hue
        const saturation = 1;
        const lightness = 0.3 + 0.4 * magnitude;
        const color = new THREE.Color().setHSL(hue, saturation, lightness);
        
        // Apply color to both shaft and head
        this.arrow.children[0].material.color = color;
        this.arrow.children[1].material.color = color;
        
        // Update emissive color for glow effect
        const emissiveColor = new THREE.Color().setHSL(hue, saturation, lightness * 0.3);
        this.arrow.children[0].material.emissive = emissiveColor;
        this.arrow.children[1].material.emissive = emissiveColor;
    }

    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        this.scene.add(ambientLight);

        // Main directional light
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 5, 5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        directionalLight.shadow.camera.near = 0.5;
        directionalLight.shadow.camera.far = 500;
        directionalLight.shadow.camera.left = -10;
        directionalLight.shadow.camera.right = 10;
        directionalLight.shadow.camera.top = 10;
        directionalLight.shadow.camera.bottom = -10;
        this.scene.add(directionalLight);

        // Fill light from opposite direction
        const fillLight = new THREE.DirectionalLight(0x4444ff, 0.3);
        fillLight.position.set(-3, -3, -3);
        this.scene.add(fillLight);

        // Point light for better illumination of the sphere
        const pointLight = new THREE.PointLight(0x00FFFF, 0.5, 10);
        pointLight.position.set(0, 0, 3);
        this.scene.add(pointLight);

        // Rim light for dramatic effect
        const rimLight = new THREE.DirectionalLight(0x00FFFF, 0.4);
        rimLight.position.set(-5, 0, -5);
        this.scene.add(rimLight);
    }

    setupControls() {
        const handleMouseDown = (event) => {
            this.controls.isMouseDown = true;
            this.controls.mouseX = event.clientX;
            this.controls.mouseY = event.clientY;
            event.preventDefault();
        };

        const handleMouseMove = (event) => {
            if (!this.controls.isMouseDown) return;

            const deltaX = event.clientX - this.controls.mouseX;
            const deltaY = event.clientY - this.controls.mouseY;

            this.controls.targetRotationY += deltaX * 0.01;
            this.controls.targetRotationX += deltaY * 0.01;

            // Clamp vertical rotation
            this.controls.targetRotationX = Math.max(-Math.PI/2, Math.min(Math.PI/2, this.controls.targetRotationX));

            this.controls.mouseX = event.clientX;
            this.controls.mouseY = event.clientY;
            event.preventDefault();
        };

        const handleMouseUp = (event) => {
            this.controls.isMouseDown = false;
            event.preventDefault();
        };

        // Mouse events
        this.renderer.domElement.addEventListener('mousedown', handleMouseDown);
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);

        // Touch events for mobile
        this.renderer.domElement.addEventListener('touchstart', (event) => {
            if (event.touches.length === 1) {
                const touch = event.touches[0];
                handleMouseDown({ clientX: touch.clientX, clientY: touch.clientY, preventDefault: () => event.preventDefault() });
            }
        });

        document.addEventListener('touchmove', (event) => {
            if (event.touches.length === 1) {
                const touch = event.touches[0];
                handleMouseMove({ clientX: touch.clientX, clientY: touch.clientY, preventDefault: () => event.preventDefault() });
            }
        });

        document.addEventListener('touchend', (event) => {
            handleMouseUp({ preventDefault: () => event.preventDefault() });
        });

        // Mouse wheel for zoom
        this.renderer.domElement.addEventListener('wheel', (event) => {
            const scale = event.deltaY > 0 ? 1.1 : 0.9;
            this.camera.position.multiplyScalar(scale);
            this.camera.position.clampLength(2, 15);
            event.preventDefault();
        });

        // Prevent context menu
        this.renderer.domElement.addEventListener('contextmenu', (event) => {
            event.preventDefault();
        });
    }

    updateCameraPosition() {
        // Smooth camera rotation
        this.controls.currentRotationX += (this.controls.targetRotationX - this.controls.currentRotationX) * 0.1;
        this.controls.currentRotationY += (this.controls.targetRotationY - this.controls.currentRotationY) * 0.1;

        const radius = this.camera.position.length();
        this.camera.position.x = radius * Math.sin(this.controls.currentRotationY) * Math.cos(this.controls.currentRotationX);
        this.camera.position.y = radius * Math.sin(this.controls.currentRotationX);
        this.camera.position.z = radius * Math.cos(this.controls.currentRotationY) * Math.cos(this.controls.currentRotationX);
        this.camera.lookAt(0, 0, 0);
    }

    setupRaycaster() {
        this.raycaster = new THREE.Raycaster();

        const handleClick = (event) => {
            // Prevent click if we were dragging
            if (Math.abs(event.clientX - this.controls.mouseX) > 5 || 
                Math.abs(event.clientY - this.controls.mouseY) > 5) {
                return;
            }

            // Calculate mouse position in normalized device coordinates
            const rect = this.renderer.domElement.getBoundingClientRect();
            this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
            this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

            // Update the picking ray with the camera and mouse position
            this.raycaster.setFromCamera(this.mouse, this.camera);

            // Calculate objects intersecting the picking ray
            const intersects = this.raycaster.intersectObject(this.sphere);

            if (intersects.length > 0) {
                const intersectionPoint = intersects[0].point;
                const normalizedPoint = intersectionPoint.clone().normalize();
                
                // Convert to spherical coordinates
                const theta = Math.acos(Math.max(-1, Math.min(1, normalizedPoint.z)));
                const phi = Math.atan2(normalizedPoint.y, normalizedPoint.x);

                // Update the quantum state
                if (window.uiController) {
                    window.uiController.updateStateFromSphericalCoordinates(theta, phi);
                }
            }
        };

        this.renderer.domElement.addEventListener('click', handleClick);

        // Touch support
        this.renderer.domElement.addEventListener('touchend', (event) => {
            if (event.changedTouches.length === 1) {
                const touch = event.changedTouches[0];
                handleClick({ clientX: touch.clientX, clientY: touch.clientY });
            }
        });
    }

    updateVisualization() {
        if (!this.arrow || !window.quantumState) return;

        const blochVector = window.quantumState.blochVector;
        const magnitude = Math.sqrt(blochVector.x ** 2 + blochVector.y ** 2 + blochVector.z ** 2);

        // Update arrow orientation and visibility
        this.updateArrowOrientation(blochVector.x, blochVector.y, blochVector.z, magnitude);
    }

    startRenderLoop() {
        const animate = () => {
            requestAnimationFrame(animate);
            this.updateCameraPosition();
            this.renderer.render(this.scene, this.camera);
        };
        animate();
    }

    onWindowResize() {
        if (!this.camera || !this.renderer) return;
        
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    // Method to export the current view as an image
    exportImage() {
        return this.renderer.domElement.toDataURL('image/png');
    }
}

const sidebar = document.querySelector(".sidebar");
const handle = document.querySelector(".resize-handle");
const visualization = document.querySelector(".visualization");
let isResizing = false;

handle.addEventListener("mousedown", () => {
    isResizing = true;
    document.body.style.cursor = "ew-resize";
});

document.addEventListener("mousemove", (e) => {
    if (!isResizing) return;

    const newWidth = Math.min(Math.max(e.clientX, 200), 860); // clamp between 200 and 500px
    sidebar.style.width = `${newWidth}px`;

    // Trigger visualization resize
    updateVisualizationSize();
});

document.addEventListener("mouseup", () => {
    isResizing = false;
    document.body.style.cursor = "default";
});

// This function updates the Three.js renderer size
function updateVisualizationSize() {
    const container = document.getElementById("threejs-container");
    const width = visualization.clientWidth;
    const height = visualization.clientHeight;

    if (window.renderer && window.camera) {
        renderer.setSize(width, height);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    try {
        // Initialize quantum state
        window.quantumState = new QuantumState();
        
        // Initialize visualization
        const container = document.getElementById('threejs-container');
        if (!container) {
            console.error('Three.js container not found!');
            return;
        }
        
        const visualization = new BlochVisualization(container);
        
        // Initialize UI controller
        window.uiController = new UIController(window.quantumState, visualization);
        
        // Store visualization reference globally for UI controller
        window.visualization = visualization;
        
        console.log('Quantum Bloch Sphere Visualization initialized successfully!');
        
        // Set initial state to |0⟩
        window.uiController.loadPresetState('zero');
        
    } catch (error) {
        console.error('Failed to initialize application:', error);
    }
});