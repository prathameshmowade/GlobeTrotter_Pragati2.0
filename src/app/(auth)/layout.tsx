import FluidBackground from '@/components/ui/fluid-background';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 bg-slate-950 overflow-hidden select-none">
      {/* Interactive WebGL Fluid Simulation Canvas */}
      <FluidBackground
        transparent={false}
        colorful={true}
        densityDissipation={0.97}
        velocityDissipation={0.98}
        splatRadius={0.3}
        splatForce={6500}
        curl={30}
        bloom={true}
        bloomIntensity={0.6}
        backColor={{ r: 10, g: 15, b: 30 }}
      />

      {/* Subtle Ambient Radial Glow */}
      <div className="fixed inset-0 pointer-events-none z-1 bg-radial from-transparent via-slate-950/20 to-slate-950/70" />

      {/* Auth Content Card */}
      <div className="relative z-10 w-full max-w-md animate-scale-in pointer-events-auto">
        {children}
      </div>
    </div>
  );
}
