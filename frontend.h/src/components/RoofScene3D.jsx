import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * Interactive Three.js 3D Building & Rooftop Solar Visualization.
 * Renders parametric building geometry, parapet walls, rooftop obstacles,
 * solar panels with tilt/framing, edge dimensions, and dynamic directional sun shadows.
 */
export function RoofScene3D({
  building,
  panelLayout,
  showPanels = true,
  showObstacles = true,
  showShadows = true,
  viewMode = 'architectural', // 'architectural' | 'irradiance' | 'blueprint'
  sunHour = 13,
  resetSignal = 0,
}) {
  const containerRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const sunLightRef = useRef(null);
  const rendererRef = useRef(null);

  const widthM = building.roof.dimensions.widthM;
  const depthM = building.roof.dimensions.depthM;
  const heightM = building.roof.dimensions.heightM;
  const parapetM = building.roof.dimensions.parapetM;

  // Initialize Three.js scene whenever geometry/visibility/mode changes
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(viewMode === 'blueprint' ? '#07101F' : '#080D18');
    scene.fog = new THREE.Fog('#080D18', 110, 260);

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 400);
    const maxDim = Math.max(widthM, depthM);
    camera.position.set(maxDim * 0.9, maxDim * 0.72, maxDim * 0.95);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = showShadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 18;
    controls.maxDistance = 175;
    controls.target.set(0, heightM * 0.65, 0);
    controls.update();
    controlsRef.current = controls;

    // Ground Grid
    const grid = new THREE.GridHelper(180, 45, 0x38bdf8, 0x1e293b);
    grid.material.opacity = 0.35;
    grid.material.transparent = true;
    scene.add(grid);

    const groundPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 240),
      new THREE.MeshStandardMaterial({
        color: 0x09101d,
        roughness: 0.95,
        metalness: 0.05,
      })
    );
    groundPlane.rotation.x = -Math.PI / 2;
    groundPlane.position.y = -0.02;
    groundPlane.receiveShadow = true;
    scene.add(groundPlane);

    // Ambient + Hemisphere + Sun Directional Light
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.75);
    scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.9);
    sunLight.castShadow = showShadows;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 10;
    sunLight.shadow.camera.far = 200;
    const shadowBound = maxDim * 0.9;
    sunLight.shadow.camera.left = -shadowBound;
    sunLight.shadow.camera.right = shadowBound;
    sunLight.shadow.camera.top = shadowBound;
    sunLight.shadow.camera.bottom = -shadowBound;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);
    sunLightRef.current = sunLight;

    // Position sun initially based on sunHour
    const normalizedHour = (sunHour - 6) / 12; // 0 to 1
    const sunAngle = normalizedHour * Math.PI;
    sunLight.position.set(
      Math.cos(sunAngle) * -65,
      Math.max(16, Math.sin(sunAngle) * 72),
      32
    );

    const buildingGroup = new THREE.Group();
    scene.add(buildingGroup);

    // Main Building Mass
    const isBlueprint = viewMode === 'blueprint';
    const isIrradiance = viewMode === 'irradiance';

    const bodyGeo = new THREE.BoxGeometry(widthM, heightM, depthM);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: isBlueprint ? 0x0f2744 : 0x172235,
      roughness: 0.75,
      metalness: 0.15,
      wireframe: isBlueprint,
      transparent: isBlueprint,
      opacity: isBlueprint ? 0.55 : 1,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
    bodyMesh.position.y = heightM / 2;
    bodyMesh.castShadow = showShadows;
    bodyMesh.receiveShadow = true;
    buildingGroup.add(bodyMesh);

    // Building Crisp Edges
    const edges = new THREE.EdgesGeometry(bodyGeo);
    const edgeLines = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({
        color: isBlueprint ? 0x38bdf8 : 0x64748b,
        transparent: true,
        opacity: isBlueprint ? 0.9 : 0.45,
      })
    );
    edgeLines.position.y = heightM / 2;
    buildingGroup.add(edgeLines);

    // Roof Membrane Surface
    const roofSurfaceGeo = new THREE.PlaneGeometry(widthM - 0.6, depthM - 0.6);
    const roofSurfaceMat = new THREE.MeshStandardMaterial({
      color: isIrradiance ? 0x7c2d12 : isBlueprint ? 0x0b1a30 : 0x1e293b,
      emissive: isIrradiance ? 0x92400e : 0x000000,
      emissiveIntensity: isIrradiance ? 0.35 : 0,
      roughness: 0.85,
      metalness: 0.1,
    });
    const roofSurface = new THREE.Mesh(roofSurfaceGeo, roofSurfaceMat);
    roofSurface.rotation.x = -Math.PI / 2;
    roofSurface.position.y = heightM + 0.03;
    roofSurface.receiveShadow = true;
    buildingGroup.add(roofSurface);

    // Parapet Walls
    const parapetThickness = 0.4;
    const parapetMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.6,
      wireframe: isBlueprint,
    });

    const northSouthGeo = new THREE.BoxGeometry(widthM, parapetM, parapetThickness);
    const eastWestGeo = new THREE.BoxGeometry(parapetThickness, parapetM, depthM);

    const northParapet = new THREE.Mesh(northSouthGeo, parapetMat);
    northParapet.position.set(0, heightM + parapetM / 2, -depthM / 2 + parapetThickness / 2);
    northParapet.castShadow = showShadows;
    buildingGroup.add(northParapet);

    const southParapet = new THREE.Mesh(northSouthGeo, parapetMat);
    southParapet.position.set(0, heightM + parapetM / 2, depthM / 2 - parapetThickness / 2);
    southParapet.castShadow = showShadows;
    buildingGroup.add(southParapet);

    const westParapet = new THREE.Mesh(eastWestGeo, parapetMat);
    westParapet.position.set(-widthM / 2 + parapetThickness / 2, heightM + parapetM / 2, 0);
    westParapet.castShadow = showShadows;
    buildingGroup.add(westParapet);

    const eastParapet = new THREE.Mesh(eastWestGeo, parapetMat);
    eastParapet.position.set(widthM / 2 - parapetThickness / 2, heightM + parapetM / 2, 0);
    eastParapet.castShadow = showShadows;
    buildingGroup.add(eastParapet);

    // Obstacles
    if (showObstacles) {
      building.roof.obstacles.forEach((obs) => {
        const obsColor =
          obs.type === 'Skylight'
            ? 0x38bdf8
            : obs.type === 'HVAC'
              ? 0x94a3b8
              : obs.type === 'Tank'
                ? 0xf59e0b
                : 0x64748b;

        const obsGeo = new THREE.BoxGeometry(obs.widthM, obs.heightM, obs.depthM);
        const obsMat = new THREE.MeshStandardMaterial({
          color: obsColor,
          roughness: obs.type === 'Skylight' ? 0.2 : 0.65,
          metalness: obs.type === 'Skylight' ? 0.4 : 0.35,
          transparent: obs.type === 'Skylight',
          opacity: obs.type === 'Skylight' ? 0.72 : 1,
          wireframe: isBlueprint,
        });
        const obsMesh = new THREE.Mesh(obsGeo, obsMat);
        obsMesh.position.set(obs.xM, heightM + obs.heightM / 2, obs.zM);
        obsMesh.castShadow = showShadows;
        obsMesh.receiveShadow = true;
        buildingGroup.add(obsMesh);

        const obsEdges = new THREE.LineSegments(
          new THREE.EdgesGeometry(obsGeo),
          new THREE.LineBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.55 })
        );
        obsEdges.position.copy(obsMesh.position);
        buildingGroup.add(obsEdges);
      });
    }

    // Solar Panels (using InstancedMesh for silky-smooth performance even with 1000+ panels!)
    if (showPanels && panelLayout?.placedPanels?.length > 0) {
      const panels = panelLayout.placedPanels;
      const sample = panels[0];
      const panelThickness = 0.08;
      const tiltRad = THREE.MathUtils.degToRad(Math.max(8, building.roof.tiltDeg || 12));

      const panelGeo = new THREE.BoxGeometry(sample.widthM, panelThickness, sample.depthM);
      const panelMat = new THREE.MeshStandardMaterial({
        color: isIrradiance ? 0xf5b942 : isBlueprint ? 0x38bdf8 : 0x0f294a,
        emissive: isIrradiance ? 0xb45309 : 0x0c4a6e,
        emissiveIntensity: isIrradiance ? 0.45 : 0.22,
        roughness: 0.22,
        metalness: 0.72,
        wireframe: isBlueprint,
      });

      const instancedPanels = new THREE.InstancedMesh(panelGeo, panelMat, panels.length);
      instancedPanels.castShadow = showShadows;
      instancedPanels.receiveShadow = true;

      const dummy = new THREE.Object3D();
      panels.forEach((p, idx) => {
        dummy.position.set(p.xM, heightM + 0.36, p.zM);
        dummy.rotation.set(tiltRad, 0, 0);
        dummy.updateMatrix();
        instancedPanels.setMatrixAt(idx, dummy.matrix);
      });
      instancedPanels.instanceMatrix.needsUpdate = true;
      buildingGroup.add(instancedPanels);

      // Frame outline accent on panels (subtle aluminum edge)
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.5,
        metalness: 0.8,
      });
      const frameGeo = new THREE.BoxGeometry(sample.widthM + 0.04, 0.03, sample.depthM + 0.04);
      const instancedFrames = new THREE.InstancedMesh(frameGeo, frameMat, panels.length);
      panels.forEach((p, idx) => {
        dummy.position.set(p.xM, heightM + 0.33, p.zM);
        dummy.rotation.set(tiltRad, 0, 0);
        dummy.updateMatrix();
        instancedFrames.setMatrixAt(idx, dummy.matrix);
      });
      instancedFrames.instanceMatrix.needsUpdate = true;
      buildingGroup.add(instancedFrames);
    }

    // Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    const resizeObs = new ResizeObserver(handleResize);
    resizeObs.observe(container);

    let frameId;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObs.disconnect();
      controls.dispose();
      renderer.dispose();
    };
  }, [
    building,
    panelLayout,
    showPanels,
    showObstacles,
    showShadows,
    viewMode,
    widthM,
    depthM,
    heightM,
    parapetM,
  ]);

  // Update sun position smoothly without recreating the whole scene
  useEffect(() => {
    if (!sunLightRef.current) return;
    const normalizedHour = (sunHour - 6) / 12;
    const sunAngle = normalizedHour * Math.PI;
    sunLightRef.current.position.set(
      Math.cos(sunAngle) * -65,
      Math.max(16, Math.sin(sunAngle) * 72),
      32
    );
  }, [sunHour]);

  // Reset camera position when triggered
  useEffect(() => {
    if (resetSignal === 0 || !cameraRef.current || !controlsRef.current) return;
    const maxDim = Math.max(widthM, depthM);
    cameraRef.current.position.set(maxDim * 0.9, maxDim * 0.72, maxDim * 0.95);
    controlsRef.current.target.set(0, heightM * 0.65, 0);
    controlsRef.current.update();
  }, [resetSignal, widthM, depthM, heightM]);

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D rooftop solar model"
    />
  );
}

export default RoofScene3D;
