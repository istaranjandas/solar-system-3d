import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Overlay } from './components/ui/Overlay';
import { Controls } from './components/ui/Controls';
import { planets } from './data/planets';
import { useStore } from './store';
import {
  sunVertexShader, sunFragmentShader,
  atmosphereVertexShader, atmosphereFragmentShader,
  starVertexShader, starFragmentShader,
  planetVertexShader, gasPlanetFragmentShader,
  terrestrialFragmentShader, rockyFragmentShader
} from './shaders';

function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const setSelectedPlanet = useStore((state) => state.setSelectedPlanet);

  // Refs for animation loop access
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const planetMeshesRef = useRef<{ mesh: THREE.Mesh, data: any, orbit: THREE.Group, angle: number, material: THREE.ShaderMaterial }[]>([]);
  const sunMaterialRef = useRef<THREE.ShaderMaterial | null>(null);
  const starMaterialRef = useRef<THREE.ShaderMaterial | null>(null);
  const controlsRef = useRef<{ azimuth: number, elevation: number, distance: number, target: THREE.Vector3 }>({
    azimuth: 0, elevation: 0.5, distance: 30, target: new THREE.Vector3(0, 0, 0)
  });
  const isDraggingRef = useRef(false);
  const previousMousePositionRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!containerRef.current) return;

    // --- Setup ---
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 2000); // Increased far plane
    camera.position.set(0, 60, 180); // Moved camera back
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // --- Lights ---
    const ambientLight = new THREE.AmbientLight(0x333333);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0xffffff, 2, 300); // Increased distance
    scene.add(pointLight);

    // --- Sun (Shader) ---
    const sunGeometry = new THREE.SphereGeometry(21.8, 64, 64); // Realistic Sun Size (approx 109x Earth)
    const sunMaterial = new THREE.ShaderMaterial({
      vertexShader: sunVertexShader,
      fragmentShader: sunFragmentShader,
      uniforms: {
        time: { value: 0 }
      }
    });
    sunMaterialRef.current = sunMaterial;
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    scene.add(sun);

    // --- Stars (Shader) ---
    const starsGeometry = new THREE.BufferGeometry();
    const starsCount = 5000;
    const posArray = new Float32Array(starsCount * 3);
    const sizeArray = new Float32Array(starsCount);
    const shiftArray = new Float32Array(starsCount);

    for (let i = 0; i < starsCount; i++) {
      posArray[i * 3] = (Math.random() - 0.5) * 2000; // Increased starfield range
      posArray[i * 3 + 1] = (Math.random() - 0.5) * 2000;
      posArray[i * 3 + 2] = (Math.random() - 0.5) * 2000;
      sizeArray[i] = Math.random() * 2.0;
      shiftArray[i] = Math.random() * 100.0;
    }

    starsGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    starsGeometry.setAttribute('size', new THREE.BufferAttribute(sizeArray, 1));
    starsGeometry.setAttribute('shift', new THREE.BufferAttribute(shiftArray, 1));

    const starsMaterial = new THREE.ShaderMaterial({
      vertexShader: starVertexShader,
      fragmentShader: starFragmentShader,
      uniforms: {
        time: { value: 0 }
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    starMaterialRef.current = starsMaterial;
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);

    // --- Asteroid Belt (InstancedMesh) ---
    const asteroidGeometry = new THREE.DodecahedronGeometry(0.1, 0);
    const asteroidMaterial = new THREE.MeshStandardMaterial({ color: 0x888888, roughness: 0.8 });
    const asteroidCount = 800;
    const asteroids = new THREE.InstancedMesh(asteroidGeometry, asteroidMaterial, asteroidCount);

    const dummy = new THREE.Object3D();
    for (let i = 0; i < asteroidCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 28 + Math.random() * 4;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = (Math.random() - 0.5) * 2;

      dummy.position.set(x, y, z);
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      const scale = 0.5 + Math.random() * 1.5;
      dummy.scale.set(scale, scale, scale);
      dummy.updateMatrix();
      asteroids.setMatrixAt(i, dummy.matrix);
    }
    scene.add(asteroids);

    // --- Planets ---
    const planetMeshes: { mesh: THREE.Mesh, data: any, orbit: THREE.Group, angle: number, material: THREE.ShaderMaterial }[] = [];

    planets.forEach(data => {
      const orbitGroup = new THREE.Group();
      scene.add(orbitGroup);

      // Orbit Path
      const pathGeometry = new THREE.RingGeometry(data.distance - 0.05, data.distance + 0.05, 128);
      const pathMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        opacity: 0.05,
        transparent: true,
        side: THREE.DoubleSide
      });
      const path = new THREE.Mesh(pathGeometry, pathMaterial);
      path.rotation.x = Math.PI / 2;
      scene.add(path);

      // Planet Group
      const planetGroup = new THREE.Group();
      planetGroup.position.x = data.distance;
      orbitGroup.add(planetGroup);

      // Planet Material Selection
      let material: THREE.ShaderMaterial;
      const baseColor = new THREE.Color(data.color);

      if (data.name === 'Earth') {
        material = new THREE.ShaderMaterial({
          vertexShader: planetVertexShader,
          fragmentShader: terrestrialFragmentShader,
          uniforms: {
            time: { value: 0 },
            oceanColor: { value: new THREE.Color(0x1a3b6e) },
            landColor: { value: new THREE.Color(0x2d5a27) }
          }
        });
      } else if (['Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Venus'].includes(data.name)) {
        // Gas Giants (and Venus for thick atmosphere look)
        let colorA = baseColor;
        let colorB = baseColor.clone().multiplyScalar(0.8);
        let colorC = baseColor.clone().multiplyScalar(1.2);

        if (data.name === 'Jupiter') {
          colorA = new THREE.Color(0xd8ca9d);
          colorB = new THREE.Color(0xa59186);
          colorC = new THREE.Color(0xbfb092);
        } else if (data.name === 'Venus') {
          colorA = new THREE.Color(0xe3bb76); // Yellowish
          colorB = new THREE.Color(0xd4a04b);
          colorC = new THREE.Color(0xf5d69f);
        }

        material = new THREE.ShaderMaterial({
          vertexShader: planetVertexShader,
          fragmentShader: gasPlanetFragmentShader,
          uniforms: {
            time: { value: 0 },
            colorA: { value: colorA },
            colorB: { value: colorB },
            colorC: { value: colorC }
          }
        });
      } else {
        // Rocky Planets (Mercury, Mars, Moon)
        material = new THREE.ShaderMaterial({
          vertexShader: planetVertexShader,
          fragmentShader: rockyFragmentShader,
          uniforms: {
            baseColor: { value: baseColor }
          }
        });
      }

      const geometry = new THREE.SphereGeometry(data.radius, 64, 64);
      const mesh = new THREE.Mesh(geometry, material);
      planetGroup.add(mesh);

      // Atmosphere Glow (Earth & Venus)
      if (data.name === 'Earth' || data.name === 'Venus') {
        const atmoGeo = new THREE.SphereGeometry(data.radius * 1.2, 64, 64);
        const atmoMat = new THREE.ShaderMaterial({
          vertexShader: atmosphereVertexShader,
          fragmentShader: atmosphereFragmentShader,
          transparent: true,
          side: THREE.BackSide,
          blending: THREE.AdditiveBlending
        });
        const atmo = new THREE.Mesh(atmoGeo, atmoMat);
        planetGroup.add(atmo);
      }

      // Rings (Saturn)
      if (data.rings) {
        const ringGeo = new THREE.RingGeometry(data.rings.innerRadius, data.rings.outerRadius, 64);
        const ringMat = new THREE.MeshStandardMaterial({
          color: data.rings.color,
          opacity: 0.8,
          transparent: true,
          side: THREE.DoubleSide
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.rotation.y = -Math.PI / 12;
        mesh.add(ring);
      }

      // Moons
      if (data.moons) {
        data.moons.forEach(moonData => {
          const moonGeo = new THREE.SphereGeometry(moonData.radius, 32, 32);
          // Moon uses rocky shader too
          const moonMat = new THREE.ShaderMaterial({
            vertexShader: planetVertexShader,
            fragmentShader: rockyFragmentShader,
            uniforms: {
              baseColor: { value: new THREE.Color(moonData.color) }
            }
          });
          const moon = new THREE.Mesh(moonGeo, moonMat);

          const moonPivot = new THREE.Group();
          mesh.add(moonPivot);

          moon.position.x = moonData.distance;
          moonPivot.add(moon);

          (moonPivot as any).userData = { speed: moonData.speed };
        });
      }

      (mesh as any).userData = { planetData: data };
      planetMeshes.push({ mesh, data, orbit: orbitGroup, angle: Math.random() * Math.PI * 2, material });
    });
    planetMeshesRef.current = planetMeshes;

    // --- Raycaster ---
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onMouseClick = (event: MouseEvent) => {
      if ((event.target as HTMLElement).tagName === 'BUTTON' || (event.target as HTMLElement).tagName === 'INPUT') return;

      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(planetMeshes.map(p => p.mesh));

      if (intersects.length > 0) {
        const object = intersects[0].object;
        const data = (object as any).userData.planetData;
        setSelectedPlanet(data);
      } else {
        setSelectedPlanet(null);
      }
    };

    // --- Camera Controls ---
    const onMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMouseMove = (e: MouseEvent) => {
      if (isDraggingRef.current) {
        const deltaX = e.clientX - previousMousePositionRef.current.x;
        const deltaY = e.clientY - previousMousePositionRef.current.y;

        controlsRef.current.azimuth -= deltaX * 0.005;
        controlsRef.current.elevation -= deltaY * 0.005;
        controlsRef.current.elevation = Math.max(0.1, Math.min(Math.PI / 2 - 0.1, controlsRef.current.elevation));

        previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
      }
    };
    const onMouseUp = () => { isDraggingRef.current = false; };
    const onWheel = (e: WheelEvent) => {
      controlsRef.current.distance += e.deltaY * 0.05;
      controlsRef.current.distance = Math.max(5, Math.min(100, controlsRef.current.distance));
    };

    window.addEventListener('click', onMouseClick);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('wheel', onWheel);

    // --- Animation Loop ---
    const clock = new THREE.Clock();

    const animate = () => {
      requestAnimationFrame(animate);

      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Update Uniforms
      if (sunMaterialRef.current) sunMaterialRef.current.uniforms.time.value = elapsed;
      if (starMaterialRef.current) starMaterialRef.current.uniforms.time.value = elapsed;

      // Update Planet Shader Uniforms
      planetMeshesRef.current.forEach(p => {
        if (p.material.uniforms.time) {
          p.material.uniforms.time.value = elapsed;
        }
      });

      // Rotate Sun
      sun.rotation.y += delta * 0.02;

      // Animate Planets
      planetMeshesRef.current.forEach(p => {
        p.angle += p.data.speed * 0.5;
        p.orbit.rotation.y = p.angle;
        p.mesh.rotation.y += delta * p.data.rotationSpeed;

        p.mesh.children.forEach(child => {
          if (child.type === 'Group' && (child as any).userData.speed) {
            child.rotation.y += delta * (child as any).userData.speed * 5;
          }
        });
      });

      // Camera Logic
      const currentStore = useStore.getState();

      if (currentStore.selectedPlanet) {
        const p = planetMeshesRef.current.find(pm => pm.data.name === currentStore.selectedPlanet?.name);
        if (p) {
          const planetWorldPos = new THREE.Vector3();
          p.mesh.getWorldPosition(planetWorldPos);

          controlsRef.current.target.lerp(planetWorldPos, 0.05);

          const offset = new THREE.Vector3(10, 5, 10);
          const desiredCamPos = planetWorldPos.clone().add(offset);
          camera.position.lerp(desiredCamPos, 0.05);
        }
      } else {
        controlsRef.current.target.lerp(new THREE.Vector3(0, 0, 0), 0.05);

        const x = controlsRef.current.distance * Math.sin(controlsRef.current.elevation) * Math.cos(controlsRef.current.azimuth);
        const y = controlsRef.current.distance * Math.cos(controlsRef.current.elevation);
        const z = controlsRef.current.distance * Math.sin(controlsRef.current.elevation) * Math.sin(controlsRef.current.azimuth);

        const desiredCamPos = new THREE.Vector3(x, y, z);
        camera.position.lerp(desiredCamPos, 0.1);
      }

      camera.lookAt(controlsRef.current.target);
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('click', onMouseClick);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('wheel', onWheel);
      if (containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <ErrorBoundary>
      <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', background: 'black' }}>
        <Overlay />
        <Controls />
        <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
      </div>
    </ErrorBoundary>
  );
}

export default App;
