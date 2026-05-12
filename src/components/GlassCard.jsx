import { useRef } from 'react';
import { useTilt } from '../hooks/useTilt.js';

export function GlassCard({ children, className = '', style, ...rest }) {
  const ref = useRef(null);
  useTilt(ref);
  return (
    <div ref={ref} className={`glass${className ? ` ${className}` : ''}`} style={style} {...rest}>
      {children}
    </div>
  );
}
