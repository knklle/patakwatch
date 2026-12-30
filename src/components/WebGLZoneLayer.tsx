import { useEffect, useRef, useState } from 'react';

export interface WebGLPolygon {
  points: number[];
  fill: string;
}

// WebGL renders the actual status areas. SVG above it supplies accessible
// interaction, outlines and text, which WebGL itself does not expose to AT.
export function WebGLZoneLayer({ polygons, onReady }: {
  polygons: WebGLPolygon[];
  onReady: (ready: boolean) => void;
}) {
  const [contextVersion, setContextVersion] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) {
      onReady(false);
      return;
    }

    const resources: WebGLShader[] = [];
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let observer: ResizeObserver | undefined;
    const cleanup = () => {
      observer?.disconnect();
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      resources.forEach((shader) => gl.deleteShader(shader));
    };
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('Cannot create WebGL shader');
      resources.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error('Cannot compile WebGL shader');
      }
      return shader;
    };
    const contextLost = (event: Event) => {
      event.preventDefault();
      onReady(false);
    };
    let disposed = false;
    let draw: () => void = () => {};
    const contextRestored = () => {
      // Let React recreate all GPU resources after restoration.
      if (!disposed) setContextVersion((version) => version + 1);
    };
    try {
      program = gl.createProgram();
      if (!program) throw new Error('Cannot create WebGL program');
      gl.attachShader(program, compile(gl.VERTEX_SHADER, `
        attribute vec2 position;
        void main() {
          gl_Position = vec4(position.x / 380.0 - 1.0, 1.0 - position.y / 255.0, 0.0, 1.0);
        }
      `));
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, `
        precision mediump float;
        uniform vec3 color;
        void main() { gl_FragColor = vec4(color, 1.0); }
      `));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Cannot link WebGL program');
      buffer = gl.createBuffer();
      if (!buffer) throw new Error('Cannot create WebGL buffer');
      const position = gl.getAttribLocation(program, 'position');
      const color = gl.getUniformLocation(program, 'color');
      draw = () => {
        if (gl.isContextLost()) return;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
        canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(position);
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        for (const polygon of polygons) {
          const rgb = polygon.fill.match(/[a-f\d]{2}/gi)!.map((value) => parseInt(value, 16) / 255);
          gl.uniform3f(color, rgb[0], rgb[1], rgb[2]);
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(polygon.points), gl.STATIC_DRAW);
          // The map's zone boundaries are convex, so triangle fans cover them.
          gl.drawArrays(gl.TRIANGLE_FAN, 0, polygon.points.length / 2);
        }
        onReady(true);
      };
      observer = new ResizeObserver(draw);
      observer.observe(canvas);
      canvas.addEventListener('webglcontextlost', contextLost);
      canvas.addEventListener('webglcontextrestored', contextRestored);
      draw();
    } catch {
      onReady(false);
      cleanup();
    }
    return () => {
      disposed = true;
      canvas.removeEventListener('webglcontextlost', contextLost);
      canvas.removeEventListener('webglcontextrestored', contextRestored);
      cleanup();
    };
  }, [polygons, onReady, contextVersion]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" />;
}
