// Variables globales
let scene, camera, renderer, controls;
let fractalGroup = new THREE.Group();
let animationId;
let mouseX = 0, mouseY = 0;
let settings = {
    iterations: 2,
    scale: 0.5,
    rotationSpeed: 1,
    colorScheme: 'rainbow'
};

// Inicialización
function init() {
    // Configurar escena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    // Configurar cámara
    const canvas = document.getElementById('fractal-canvas');
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 5;

    // Configurar renderer
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Añadir luces
    const ambientLight = new THREE.AmbientLight(0x404040);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);

    // Crear grupo para el fractal
    scene.add(fractalGroup);

    // Generar fractal inicial
    generateFractal();

    // Configurar eventos
    setupEventListeners();

    // Iniciar animación
    animate();
}

// Generar fractal de cubos
function generateFractal() {
    // Limpiar grupo fractal anterior
    while (fractalGroup.children.length > 0) {
        fractalGroup.remove(fractalGroup.children[0]);
    }

    // Crear cubo inicial
    createCube(fractalGroup, new THREE.Vector3(0, 0, 0), 1, 0);
}

// Función recursiva para crear cubos
function createCube(parent, position, size, depth) {
    // Detener recursión si alcanzamos el nivel máximo
    if (depth > settings.iterations) return;

    // Crear geometría y material del cubo
    const geometry = new THREE.BoxGeometry(size, size, size);
    
    // Aplicar esquema de color
    let material;
    if (settings.colorScheme === 'rainbow') {
        const hue = (depth / settings.iterations) * 0.8 + 0.1;
        const color = new THREE.Color().setHSL(hue, 0.8, 0.5);
        material = new THREE.MeshPhongMaterial({ 
            color: color, 
            transparent: true, 
            opacity: 0.9,
            specular: 0xffffff,
            shininess: 30
        });
    } else if (settings.colorScheme === 'monochrome') {
        const brightness = 0.2 + (depth / settings.iterations) * 0.6;
        material = new THREE.MeshPhongMaterial({ 
            color: new THREE.Color(brightness, brightness, brightness),
            transparent: true, 
            opacity: 0.9
        });
    } else { // gradient
        const startColor = new THREE.Color(0x4fc3f7);
        const endColor = new THREE.Color(0x7b1fa2);
        const mixRatio = depth / settings.iterations;
        const color = new THREE.Color().lerpColors(startColor, endColor, mixRatio);
        material = new THREE.MeshPhongMaterial({ 
            color: color, 
            transparent: true, 
            opacity: 0.9,
            specular: 0xffffff,
            shininess: 30
        });
    }

    // Crear malla
    const cube = new THREE.Mesh(geometry, material);
    cube.position.copy(position);
    parent.add(cube);

    // Calcular nuevo tamaño para subcubos
    const newSize = size * settings.scale;
    const offset = size / 2 - newSize / 2;

    // Posiciones para los 8 subcubos en las esquinas
    const positions = [
        new THREE.Vector3(-offset, -offset, -offset),
        new THREE.Vector3(offset, -offset, -offset),
        new THREE.Vector3(-offset, offset, -offset),
        new THREE.Vector3(offset, offset, -offset),
        new THREE.Vector3(-offset, -offset, offset),
        new THREE.Vector3(offset, -offset, offset),
        new THREE.Vector3(-offset, offset, offset),
        new THREE.Vector3(offset, offset, offset)
    ];

    // Crear subcubos recursivamente
    positions.forEach(pos => {
        const newPos = new THREE.Vector3().addVectors(position, pos);
        createCube(parent, newPos, newSize, depth + 1);
    });
}

// Configurar event listeners
function setupEventListeners() {
    // Controles de UI
    document.getElementById('iterations').addEventListener('input', function(e) {
        settings.iterations = parseInt(e.target.value);
        document.getElementById('iterations-value').textContent = settings.iterations;
        generateFractal();
    });

    document.getElementById('scale').addEventListener('input', function(e) {
        settings.scale = parseFloat(e.target.value);
        document.getElementById('scale-value').textContent = settings.scale.toFixed(1);
        generateFractal();
    });

    document.getElementById('rotation-speed').addEventListener('input', function(e) {
        settings.rotationSpeed = parseFloat(e.target.value);
        document.getElementById('rotation-speed-value').textContent = settings.rotationSpeed.toFixed(1);
    });

    document.getElementById('color-scheme').addEventListener('change', function(e) {
        settings.colorScheme = e.target.value;
        generateFractal();
    });

    document.getElementById('randomize').addEventListener('click', randomizeSettings);
    document.getElementById('reset').addEventListener('click', resetSettings);

    // Interacción con el mouse
    const canvas = document.getElementById('fractal-canvas');
    canvas.addEventListener('mousemove', function(e) {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    // Zoom con rueda del mouse
    canvas.addEventListener('wheel', function(e) {
        e.preventDefault();
        camera.position.z += e.deltaY * 0.01;
        camera.position.z = Math.max(2, Math.min(10, camera.position.z));
    });

    // Ajustar tamaño al cambiar ventana
    window.addEventListener('resize', function() {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });
}

// Aleatorizar configuración
function randomizeSettings() {
    settings.iterations = Math.floor(Math.random() * 5);
    settings.scale = (Math.random() * 0.4 + 0.3).toFixed(1);
    settings.rotationSpeed = (Math.random() * 3 + 0.5).toFixed(1);
    
    const colorSchemes = ['rainbow', 'monochrome', 'gradient'];
    settings.colorScheme = colorSchemes[Math.floor(Math.random() * colorSchemes.length)];
    
    // Actualizar UI
    document.getElementById('iterations').value = settings.iterations;
    document.getElementById('iterations-value').textContent = settings.iterations;
    
    document.getElementById('scale').value = settings.scale;
    document.getElementById('scale-value').textContent = settings.scale;
    
    document.getElementById('rotation-speed').value = settings.rotationSpeed;
    document.getElementById('rotation-speed-value').textContent = settings.rotationSpeed;
    
    document.getElementById('color-scheme').value = settings.colorScheme;
    
    // Regenerar fractal
    generateFractal();
}

// Restablecer configuración predeterminada
function resetSettings() {
    settings.iterations = 2;
    settings.scale = 0.5;
    settings.rotationSpeed = 1;
    settings.colorScheme = 'rainbow';
    
    // Actualizar UI
    document.getElementById('iterations').value = settings.iterations;
    document.getElementById('iterations-value').textContent = settings.iterations;
    
    document.getElementById('scale').value = settings.scale;
    document.getElementById('scale-value').textContent = settings.scale;
    
    document.getElementById('rotation-speed').value = settings.rotationSpeed;
    document.getElementById('rotation-speed-value').textContent = settings.rotationSpeed;
    
    document.getElementById('color-scheme').value = settings.colorScheme;
    
    // Regenerar fractal
    generateFractal();
}

// Función de animación
function animate() {
    animationId = requestAnimationFrame(animate);
    
    // Rotar fractal
    fractalGroup.rotation.x += 0.002 * settings.rotationSpeed;
    fractalGroup.rotation.y += 0.003 * settings.rotationSpeed;
    
    // Interacción con el mouse
    fractalGroup.rotation.x += mouseY * 0.01;
    fractalGroup.rotation.y += mouseX * 0.01;
    
    renderer.render(scene, camera);
}

// Iniciar aplicación cuando se carga la página
window.addEventListener('load', init);