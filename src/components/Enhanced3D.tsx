import { useEffect, useRef } from "react";
import * as THREE from "three";
import "./styles/Enhanced3D.css";

const Enhanced3DBackground = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    containerRef.current.appendChild(renderer.domElement);

    camera.position.z = 5;

    // Create gradient background
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext("2d")!;
    const gradient = ctx.createLinearGradient(0, 0, 512, 512);
    gradient.addColorStop(0, "#0a0e17");
    gradient.addColorStop(0.5, "#1a1f2e");
    gradient.addColorStop(1, "#0f1419");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 512, 512);

    const backgroundTexture = new THREE.CanvasTexture(canvas);
    scene.background = backgroundTexture;

    // Create floating geometric shapes
    const geometries = [
      new THREE.OctahedronGeometry(0.5, 2),
      new THREE.IcosahedronGeometry(0.6, 3),
      new THREE.TorusGeometry(0.4, 0.15, 16, 20),
      new THREE.TetrahedronGeometry(0.5),
    ];

    const colors = [
      0x22d3ee, // cyan
      0x06b6d4, // teal
      0x0891b2, // darker teal
      0x14b8a6, // emerald
    ];

    const shapes: THREE.Mesh[] = [];

    geometries.forEach((geometry, index) => {
      const material = new THREE.MeshPhongMaterial({
        color: colors[index],
        emissive: colors[index],
        emissiveIntensity: 0.3,
        shininess: 100,
        wireframe: false,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.x = (Math.random() - 0.5) * 8;
      mesh.position.y = (Math.random() - 0.5) * 8;
      mesh.position.z = (Math.random() - 0.5) * 4;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      scene.add(mesh);
      shapes.push(mesh);
    });

    // Create particle system
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 100;
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;

      velocities[i * 3] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
    }

    particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute("velocity", new THREE.BufferAttribute(velocities, 3));

    const particleMaterial = new THREE.PointsMaterial({
      color: 0x22d3ee,
      size: 0.05,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.6,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0x22d3ee, 0.8);
    directionalLight.position.set(5, 10, 7);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0x06b6d4, 0.8);
    pointLight.position.set(-5, 5, 5);
    pointLight.castShadow = true;
    scene.add(pointLight);

    // Mouse interaction
    let mouse = { x: 0, y: 0 };
    const onMouseMove = (event: MouseEvent) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    };
    document.addEventListener("mousemove", onMouseMove);

    // Handle resize
    const onWindowResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener("resize", onWindowResize);

    // Animation loop
    let time = 0;
    const animate = () => {
      requestAnimationFrame(animate);
      time += 0.001;

      // Rotate shapes
      shapes.forEach((shape, index) => {
        shape.rotation.x += 0.002 + index * 0.0005;
        shape.rotation.y += 0.003 + index * 0.0008;
        shape.position.y += Math.sin(time * 0.5 + index) * 0.001;
      });

      // Update particles
      const posAttr = particleGeometry.getAttribute("position") as THREE.BufferAttribute;
      const velAttr = particleGeometry.getAttribute("velocity") as THREE.BufferAttribute;
      
      for (let i = 0; i < particleCount; i++) {
        posAttr.array[i * 3] += velAttr.array[i * 3];
        posAttr.array[i * 3 + 1] += velAttr.array[i * 3 + 1];
        posAttr.array[i * 3 + 2] += velAttr.array[i * 3 + 2];

        // Wrap particles
        if (posAttr.array[i * 3] > 10) posAttr.array[i * 3] = -10;
        if (posAttr.array[i * 3] < -10) posAttr.array[i * 3] = 10;
        if (posAttr.array[i * 3 + 1] > 10) posAttr.array[i * 3 + 1] = -10;
        if (posAttr.array[i * 3 + 1] < -10) posAttr.array[i * 3 + 1] = 10;
      }
      posAttr.needsUpdate = true;

      // Camera follows mouse
      camera.position.x += (mouse.x - camera.position.x) * 0.05;
      camera.position.y += (mouse.y - camera.position.y) * 0.05;

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onWindowResize);
      renderer.dispose();
      if (containerRef.current && containerRef.current.contains(renderer.domElement)) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="enhanced-3d-container" />;
};

export default Enhanced3DBackground;
