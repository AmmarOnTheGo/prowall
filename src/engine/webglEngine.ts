import { WallpaperCategory, WallpaperConfig } from '../types/wallpaper';
import {
  GEOMETRIC_FRAGMENT_SHADER,
  MESH_FRAGMENT_SHADER,
  SPACE_FRAGMENT_SHADER,
  VERTEX_SHADER_SOURCE,
  WAVES_FRAGMENT_SHADER,
} from './shaders';
import {
  ARCHITECTURE_FRAGMENT_SHADER,
  EDITORIAL3D_FRAGMENT_SHADER,
  FILM_FRAGMENT_SHADER,
  LANDSCAPES_FRAGMENT_SHADER,
  MATTE_FRAGMENT_SHADER,
  OLED_FRAGMENT_SHADER,
  SWISS_BG_FRAGMENT_SHADER,
} from './designerShaders';
import {
  ABSTRACT_FRAGMENT_SHADER,
  FUN_BG_FRAGMENT_SHADER,
  SCENERY_FRAGMENT_SHADER,
} from './sceneryFunShaders';
import { renderSwissPosterOverlay } from './swissOverlay';
import { renderFunOverlay } from './funVectorOverlay';
import { renderCanvas2DFallback } from './canvas2dFallback';

interface CompiledProgram {
  program: WebGLProgram;
  uniforms: {
    u_resolution: WebGLUniformLocation | null;
    u_seed: WebGLUniformLocation | null;
    u_variant: WebGLUniformLocation | null;
    u_bg: WebGLUniformLocation | null;
    u_primary: WebGLUniformLocation | null;
    u_secondary: WebGLUniformLocation | null;
    u_accent: WebGLUniformLocation | null;
    u_complexity: WebGLUniformLocation | null;
    u_distortion: WebGLUniformLocation | null;
    u_grain: WebGLUniformLocation | null;
    u_time: WebGLUniformLocation | null;
  };
}

function hexToRgbNorm(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [0.04, 0.04, 0.06];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

const FRAGMENT_SOURCES: Record<WallpaperCategory, string> = {
  // Original 4 engines (preserved untouched)
  mesh: MESH_FRAGMENT_SHADER,
  waves: WAVES_FRAGMENT_SHADER,
  geometric: GEOMETRIC_FRAGMENT_SHADER,
  space: SPACE_FRAGMENT_SHADER,
  // 7 curated designer engines
  architecture: ARCHITECTURE_FRAGMENT_SHADER,
  matte: MATTE_FRAGMENT_SHADER,
  landscapes: LANDSCAPES_FRAGMENT_SHADER,
  editorial3d: EDITORIAL3D_FRAGMENT_SHADER,
  swiss: SWISS_BG_FRAGMENT_SHADER,
  oled: OLED_FRAGMENT_SHADER,
  film: FILM_FRAGMENT_SHADER,
  // 3 curated Scenery, Fresh Abstract & Fun/Playful engines
  scenery: SCENERY_FRAGMENT_SHADER,
  abstract: ABSTRACT_FRAGMENT_SHADER,
  fun: FUN_BG_FRAGMENT_SHADER,
};

function needsVectorOverlay(config: WallpaperConfig): boolean {
  return (
    config.category === 'swiss' ||
    (config.category === 'fun' &&
      (config.variant === 0 || config.variant === 3 || config.variant === 4))
  );
}

function applyVectorOverlay(
  ctx: CanvasRenderingContext2D,
  config: WallpaperConfig,
  width: number,
  height: number
): void {
  if (config.category === 'swiss') {
    renderSwissPosterOverlay(ctx, config, width, height);
  } else if (config.category === 'fun') {
    renderFunOverlay(ctx, config, width, height);
  }
}

/**
 * Shared Hardware-Accelerated WebGL2 Procedural Renderer Singleton.
 *
 * Uses a single off-screen WebGL2 context to render unlimited gallery thumbnails,
 * real-time 60fps Studio previews, and native MacBook Retina (3456x2234 / 3024x1964)
 * & 4K UHD (3840x2160) PNG exports without ever hitting browser WebGL context limits.
 */
class WebGLWallpaperEngine {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private programs: Partial<Record<WallpaperCategory, CompiledProgram>> = {};
  private vao: WebGLVertexArrayObject | null = null;
  private maxRenderSize = 4096;
  private ready = false;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.initContext();
  }

  private initContext(): void {
    const gl = this.canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      this.gl = null;
      this.ready = false;
      return;
    }

    this.gl = gl;
    this.maxRenderSize = Math.min(
      gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096,
      gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) || 4096
    );
    this.vao = gl.createVertexArray();
    this.programs = {};

    const vs = this.compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    if (!vs) {
      this.ready = false;
      return;
    }

    let compiledCount = 0;
    (Object.keys(FRAGMENT_SOURCES) as WallpaperCategory[]).forEach((category) => {
      const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SOURCES[category]);
      if (!fs) {
        console.error(`[ProWall WebGL2] Failed compiling shader for ${category}`);
        return;
      }
      const program = gl.createProgram();
      if (!program) {
        gl.deleteShader(fs);
        return;
      }
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      gl.deleteShader(fs);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error(`[ProWall WebGL2] Link error (${category}):`, gl.getProgramInfoLog(program));
        gl.deleteProgram(program);
        return;
      }

      compiledCount += 1;
      this.programs[category] = {
        program,
        uniforms: {
          u_resolution: gl.getUniformLocation(program, 'u_resolution'),
          u_seed: gl.getUniformLocation(program, 'u_seed'),
          u_variant: gl.getUniformLocation(program, 'u_variant'),
          u_bg: gl.getUniformLocation(program, 'u_bg'),
          u_primary: gl.getUniformLocation(program, 'u_primary'),
          u_secondary: gl.getUniformLocation(program, 'u_secondary'),
          u_accent: gl.getUniformLocation(program, 'u_accent'),
          u_complexity: gl.getUniformLocation(program, 'u_complexity'),
          u_distortion: gl.getUniformLocation(program, 'u_distortion'),
          u_grain: gl.getUniformLocation(program, 'u_grain'),
          u_time: gl.getUniformLocation(program, 'u_time'),
        },
      };
    });

    gl.deleteShader(vs);
    this.ready = compiledCount > 0;

    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.ready = false;
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.initContext();
    });
  }

  private compileShader(
    gl: WebGL2RenderingContext,
    type: number,
    source: string
  ): WebGLShader | null {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('[ProWall WebGL2] Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  public isWebGL2Available(): boolean {
    return this.ready && this.gl !== null;
  }

  public getMaxResolution(): number {
    return this.maxRenderSize;
  }

  private drawInternal(
    config: WallpaperConfig,
    width: number,
    height: number,
    time = 0
  ): boolean {
    if (!this.ready || !this.gl) return false;
    const gl = this.gl;
    const compiled = this.programs[config.category];
    if (!compiled) return false;

    const safeW = Math.max(1, Math.min(Math.round(width), this.maxRenderSize));
    const safeH = Math.max(1, Math.min(Math.round(height), this.maxRenderSize));

    if (this.canvas.width !== safeW || this.canvas.height !== safeH) {
      this.canvas.width = safeW;
      this.canvas.height = safeH;
    }

    gl.viewport(0, 0, safeW, safeH);
    gl.useProgram(compiled.program);
    if (this.vao) gl.bindVertexArray(this.vao);

    const bg = hexToRgbNorm(config.colors.background);
    const primary = hexToRgbNorm(config.colors.primary);
    const secondary = hexToRgbNorm(config.colors.secondary);
    const accent = hexToRgbNorm(config.colors.accent);

    const { uniforms } = compiled;
    gl.uniform2f(uniforms.u_resolution, safeW, safeH);
    gl.uniform1f(uniforms.u_seed, config.seed);
    gl.uniform1i(uniforms.u_variant, config.variant);
    gl.uniform3f(uniforms.u_bg, bg[0], bg[1], bg[2]);
    gl.uniform3f(uniforms.u_primary, primary[0], primary[1], primary[2]);
    gl.uniform3f(uniforms.u_secondary, secondary[0], secondary[1], secondary[2]);
    gl.uniform3f(uniforms.u_accent, accent[0], accent[1], accent[2]);
    gl.uniform1f(uniforms.u_complexity, config.complexity);
    gl.uniform1f(uniforms.u_distortion, config.distortion);
    gl.uniform1f(uniforms.u_grain, config.grain);
    gl.uniform1f(uniforms.u_time, time);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }

  /**
   * Renders the procedural wallpaper at exact dimensions and copies it
   * onto a visible 2D canvas element (with vector pass for Swiss posters).
   */
  public renderToCanvas(
    target: HTMLCanvasElement,
    config: WallpaperConfig,
    width: number,
    height: number,
    time = 0
  ): void {
    const safeW = Math.max(1, Math.round(width));
    const safeH = Math.max(1, Math.round(height));

    if (target.width !== safeW || target.height !== safeH) {
      target.width = safeW;
      target.height = safeH;
    }

    const ctx = target.getContext('2d', { alpha: false });
    if (!ctx) return;

    if (this.drawInternal(config, safeW, safeH, time)) {
      ctx.drawImage(this.canvas, 0, 0, safeW, safeH);
      if (needsVectorOverlay(config)) {
        applyVectorOverlay(ctx, config, safeW, safeH);
      }
    } else {
      renderCanvas2DFallback(ctx, config, safeW, safeH);
    }
  }

  /**
   * Off-screen true native multi-resolution PNG export
   * (Standard HD 1920x1080, MacBook Retina 3024x1964 / 3456x2234, 4K UHD 3840x2160).
   */
  public async exportToPngBlob(
    config: WallpaperConfig,
    width: number,
    height: number,
    time = 0
  ): Promise<{ blob: Blob; renderMs: number }> {
    const start = performance.now();

    if (this.drawInternal(config, width, height, time)) {
      this.gl?.finish();

      // For Swiss Posters & illustrated Fun themes, composite crisp native-resolution vectors onto 2D canvas
      if (needsVectorOverlay(config)) {
        const composite = document.createElement('canvas');
        composite.width = width;
        composite.height = height;
        const ctx = composite.getContext('2d', { alpha: false });
        if (!ctx) throw new Error('2D Canvas context unavailable');
        ctx.drawImage(this.canvas, 0, 0, width, height);
        applyVectorOverlay(ctx, config, width, height);

        const blob = await new Promise<Blob>((resolve, reject) => {
          composite.toBlob(
            (result) => {
              if (result) resolve(result);
              else reject(new Error('Failed to encode composite frame to PNG'));
            },
            'image/png',
            1.0
          );
        });
        return { blob, renderMs: Math.round(performance.now() - start) };
      }

      const blob = await new Promise<Blob>((resolve, reject) => {
        this.canvas.toBlob(
          (result) => {
            if (result) resolve(result);
            else reject(new Error('Failed to encode WebGL2 frame to PNG'));
          },
          'image/png',
          1.0
        );
      });
      return { blob, renderMs: Math.round(performance.now() - start) };
    }

    // Fallback: native 2D canvas off-screen render at exact resolution
    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const ctx = offscreen.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('2D Canvas context unavailable');
    renderCanvas2DFallback(ctx, config, width, height);

    const blob = await new Promise<Blob>((resolve, reject) => {
      offscreen.toBlob(
        (result) => {
          if (result) resolve(result);
          else reject(new Error('Failed to encode Canvas frame to PNG'));
        },
        'image/png',
        1.0
      );
    });
    return { blob, renderMs: Math.round(performance.now() - start) };
  }
}

let engineInstance: WebGLWallpaperEngine | null = null;

export function getWallpaperEngine(): WebGLWallpaperEngine {
  if (!engineInstance) {
    engineInstance = new WebGLWallpaperEngine();
  }
  return engineInstance;
}
