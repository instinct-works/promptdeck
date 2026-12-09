import type { CSSProperties, ReactNode } from 'react';

export default function GlassCard({ children, style, className = '' }: { children: ReactNode; style?: CSSProperties; className?: string }) {
  return (
    <div className={`glass card ${className}`} style={style}>
      {children}
    </div>
  );
}
