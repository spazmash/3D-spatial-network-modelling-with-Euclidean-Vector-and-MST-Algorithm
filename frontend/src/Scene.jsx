import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Line, Html, Grid, GizmoHelper, GizmoViewport } from "@react-three/drei";

export const COLORS = { prim: "#0f8b8d", kruskal: "#5b4bdb", hot: "#f28f3b" };

export default function Scene({ points, edges, step, algorithm }) {
  const { pts, radius } = useMemo(() => {
    if (!points.length) return { pts: [], radius: 10 };
    const c = [0, 1, 2].map((i) => points.reduce((s, p) => s + p[i], 0) / points.length);
    const pts = points.map((p) => p.map((v, i) => v - c[i]));
    const radius = Math.max(1, ...pts.map((p) => Math.hypot(...p)));
    return { pts, radius };
  }, [points]);

  const shown = edges.slice(0, step);
  const color = COLORS[algorithm] ?? COLORS.prim;

  return (
    <Canvas camera={{ position: [radius * 1.6, radius * 1.2, radius * 1.6], fov: 50, near: 0.1, far: 5000 }}>
      <color attach="background" args={["#f7f9fb"]} />
      <ambientLight intensity={1.1} />
      <directionalLight position={[10, 20, 10]} intensity={1.2} />
      <Grid position={[0, -radius * 1.05, 0]} args={[radius * 4, radius * 4]} cellSize={radius / 5}
        sectionSize={radius} cellColor="#cfd7e0" sectionColor="#9fb0c3" fadeDistance={radius * 6} infiniteGrid />
      <axesHelper args={[radius * 1.2]} />

      {pts.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[radius * 0.022, 14, 14]} />
          <meshStandardMaterial color="#14213d" />
          {pts.length <= 40 && (
            <Html distanceFactor={radius * 1.5} style={{ pointerEvents: "none" }} position={[0, radius * 0.05, 0]}>
              <span className="text-[10px] font-semibold text-ink/70">{i}</span>
            </Html>
          )}
        </mesh>
      ))}

      {shown.map((e, i) => (
        <Line key={`${e.source}-${e.target}`} points={[pts[e.source], pts[e.target]]}
          color={i === shown.length - 1 ? COLORS.hot : color}
          lineWidth={i === shown.length - 1 ? 4 : 2.5} />
      ))}

      <OrbitControls makeDefault enableDamping />
      <GizmoHelper alignment="bottom-right" margin={[70, 70]}>
        <GizmoViewport labelColor="white" />
      </GizmoHelper>
    </Canvas>
  );
}
