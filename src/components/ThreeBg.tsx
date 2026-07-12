import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { useTheme } from "../theme";

export const ThreeBg: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    if (!mountRef.current) return;

    // Dimensions
    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.z = 25;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mountRef.current.appendChild(renderer.domElement);

    // Dynamic Symbol Texture Generator
    const createCoinTexture = (symbol: string, color: string, textColor: string) => {
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Gold/Metallic circle background
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(64, 64, 60, 0, Math.PI * 2);
        ctx.fill();

        // Shimmering border
        ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
        ctx.lineWidth = 4;
        ctx.stroke();

        // Icon/Text Symbol
        ctx.fillStyle = textColor;
        ctx.font = "bold 64px 'Vazirmatn', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(symbol, 64, 64);
      }
      const texture = new THREE.CanvasTexture(canvas);
      return texture;
    };

    // Coin Types and configurations
    const goldColor = "#c5a028";
    const darkGold = "#8a6d1c";
    const coinConfig = [
      { char: "₿", bg: goldColor, text: "#000000" },
      { char: "⟠", bg: "#627eea", text: "#ffffff" },
      { char: "◎", bg: "#14f195", text: "#000000" },
      { char: "🥇", bg: "#ffd700", text: "#ffffff" },
      { char: "$", bg: "#85bb65", text: "#000000" },
    ];

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const goldLight = new THREE.DirectionalLight(0xc5a028, 1.5);
    goldLight.position.set(5, 5, 5);
    scene.add(goldLight);

    const blueLight = new THREE.DirectionalLight(0x00f0ff, 0.8);
    blueLight.position.set(-5, -5, 5);
    scene.add(blueLight);

    // Coins meshes container
    const coins: Array<{
      mesh: THREE.Mesh;
      speedY: number;
      rotSpeedX: number;
      rotSpeedY: number;
      rotSpeedZ: number;
      amplitude: number;
      frequency: number;
      initialY: number;
      initialX: number;
    }> = [];

    const coinCount = 20;

    for (let i = 0; i < coinCount; i++) {
      const config = coinConfig[i % coinConfig.length];
      const texture = createCoinTexture(config.char, config.bg, config.text);

      // Create a nice thick golden Dodecahedron
      const geometry = new THREE.DodecahedronGeometry(1.5, 0);
      const material = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 0.2,
        metalness: 0.8,
        bumpScale: 0.1,
      });

      const mesh = new THREE.Mesh(geometry, material);

      // Random Position
      const x = (Math.random() - 0.5) * 50;
      const y = (Math.random() - 0.5) * 30;
      const z = (Math.random() - 0.5) * 15;
      mesh.position.set(x, y, z);

      // Scale variation
      const scale = 0.5 + Math.random() * 0.75;
      mesh.scale.set(scale, scale, scale);

      scene.add(mesh);

      // Store animation properties
      coins.push({
        mesh,
        speedY: 0.005 + Math.random() * 0.01,
        rotSpeedX: (Math.random() - 0.5) * 0.015,
        rotSpeedY: (Math.random() - 0.5) * 0.015,
        rotSpeedZ: (Math.random() - 0.5) * 0.015,
        amplitude: 1 + Math.random() * 2,
        frequency: 0.2 + Math.random() * 0.5,
        initialY: y,
        initialX: x,
      });
    }

    // Adjust theme color accents
    const updateThemeColors = () => {
      if (theme === "luxury" || theme === "gold") {
        goldLight.color.setHex(0xc5a028);
        goldLight.intensity = 2.0;
        blueLight.color.setHex(0xffaa00);
      } else if (theme === "fantasy") {
        goldLight.color.setHex(0xec4899);
        goldLight.intensity = 1.5;
        blueLight.color.setHex(0xa855f7);
      } else if (theme === "night") {
        goldLight.color.setHex(0x06b6d4);
        goldLight.intensity = 1.2;
        blueLight.color.setHex(0x3b82f6);
      } else {
        // Day
        goldLight.color.setHex(0xf59e0b);
        goldLight.intensity = 1.0;
        blueLight.color.setHex(0xd97706);
      }
    };

    updateThemeColors();

    // Animation variables
    let clock = new THREE.Clock();

    // Animation loop
    let animationFrameId: number;

    const animate = () => {
      const elapsedTime = clock.getElapsedTime();

      coins.forEach((coin) => {
        // Rotation
        coin.mesh.rotation.x += coin.rotSpeedX;
        coin.mesh.rotation.y += coin.rotSpeedY;
        coin.mesh.rotation.z += coin.rotSpeedZ;

        // Floating zero-gravity effect (sine-wave Y position & slight horizontal shift)
        coin.mesh.position.y = coin.initialY + Math.sin(elapsedTime * coin.frequency) * coin.amplitude;
        coin.mesh.position.x = coin.initialX + Math.cos(elapsedTime * coin.frequency * 0.5) * (coin.amplitude * 0.3);
      });

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!mountRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;

      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      renderer.setSize(w, h);
    };

    // Resize Observer to handle dynamic container resizing (e.g. sidebar toggle or window changes)
    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(mountRef.current);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      // Dispose resources
      coins.forEach((c) => {
        c.mesh.geometry.dispose();
        if (Array.isArray(c.mesh.material)) {
          c.mesh.material.forEach((mat) => mat.dispose());
        } else {
          c.mesh.material.dispose();
        }
      });
    };
  }, [theme]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0 opacity-45"
    />
  );
};
