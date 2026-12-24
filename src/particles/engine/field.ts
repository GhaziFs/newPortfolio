import {
  BufferAttribute, BufferGeometry, Camera, CustomBlending, DataTexture, DataUtils, HalfFloatType, LinearFilter,
  OneFactor, OneMinusSrcAlphaFactor, Points, RGBAFormat, Scene, ShaderMaterial, Vector2, Vector3, Vector4, WebGLRenderer,
} from 'three';
import type { Grains } from './grains';
import { fragment, threadVertex, vertex } from './shaders';

export type Box = { x: number; y: number; width: number; height: number };
export type ObjectState = { form: number; leave: number; first: boolean };
export type Look = { up?: boolean; foot?: number; haze: readonly [number, number, number]; sparkle?: number };

const COLUMNS = 112;
const ROWS = 72;

/** A WebGL context, or nothing where drawing would be done by the processor. */
function context(canvas: HTMLCanvasElement) {
  return canvas.getContext('webgl2', {
    alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false,
    failIfMajorPerformanceCaveat: true, powerPreference: 'high-performance',
  });
}

/** The canvas and everything drawn on it. The director says what is where, and how far along. */
export class Field {
  readonly canvas = document.createElement('canvas');
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new Camera();
  private objects = new Map<string, Points<BufferGeometry, ShaderMaterial>>();
  private thread: Points<BufferGeometry, ShaderMaterial>;
  private grid = new Uint16Array(COLUMNS * ROWS * 4);
  private offsets = new Float32Array(COLUMNS * ROWS * 2);
  private gridTexture = new DataTexture(this.grid, COLUMNS, ROWS, RGBAFormat, HalfFloatType);
  private gridAwake = false;
  private energy = 0;
  private speed = 0;
  private shared = {
    uStage: { value: new Vector2(1, 1) },
    uU: { value: 1 },
    uDpr: { value: 1 },
    uTime: { value: 0 },
    uKeep: { value: 1 },
    uMouse: { value: new Vector2(-9999, -9999) },
    uEnergy: { value: 0 },
    uGrid: { value: this.gridTexture },
  };

  constructor(onLost: () => void) {
    const gl = context(this.canvas);
    if (!gl) throw new Error('No WebGL');
    this.renderer = new WebGLRenderer({ canvas: this.canvas, context: gl });
    this.renderer.setClearColor(0, 0);
    this.renderer.sortObjects = false; // the thread is added first, so it stays behind
    this.canvas.addEventListener('webglcontextlost', onLost);
    this.gridTexture.minFilter = this.gridTexture.magFilter = LinearFilter;
    this.gridTexture.needsUpdate = true;

    const count = 5200;
    const geometry = new BufferGeometry();
    const along = new Float32Array(count * 3).map((_, i) => (i % 3 ? 0 : i / 3 / count));
    geometry.setAttribute('position', new BufferAttribute(along, 3));
    geometry.setAttribute('aRandom', new BufferAttribute(new Uint8Array(count * 4).map(() => Math.random() * 256), 4, true));
    this.thread = new Points(geometry, this.material(threadVertex, {
      uFrom: { value: new Vector2() }, uTo: { value: new Vector2() }, uHead: { value: 0 }, uTail: { value: 0 },
    }));
    this.thread.frustumCulled = false;
    this.thread.visible = false;
    this.scene.add(this.thread);
  }

  private material(vertexShader: string, uniforms: Record<string, { value: unknown }>) {
    return new ShaderMaterial({
      vertexShader, fragmentShader: fragment, uniforms: { ...this.shared, ...uniforms },
      transparent: true, depthTest: false, depthWrite: false,
      blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    });
  }

  has(id: string) {
    return this.objects.has(id);
  }

  add(id: string, grains: Grains, look: Look) {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(grains.position, 2));
    geometry.setAttribute('aColor', new BufferAttribute(grains.color, 4, true));
    geometry.setAttribute('aRandom', new BufferAttribute(grains.random, 4, true));
    const points = new Points(geometry, this.material(vertex, {
      uBox: { value: new Vector4(0, 0, 1, 1) }, uFine: { value: 2 }, uBase: { value: 2 }, uForm: { value: 0 }, uLeave: { value: 0 },
      uFirst: { value: 0 }, uBand: { value: -9 }, uUp: { value: look.up ? 1 : 0 }, uFoot: { value: look.foot ?? 0.5 },
      uSparkle: { value: look.sparkle ?? 0 }, uHaze: { value: new Vector3(...look.haze).divideScalar(255) },
    }));
    points.frustumCulled = false;
    points.userData = { fine: grains.fine, base: grains.base, fresh: true };
    this.objects.set(id, points);
    this.scene.add(points);
  }

  resize(width: number, height: number, u: number, dpr: number) {
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    this.shared.uStage.value.set(width, height);
    this.shared.uU.value = u;
    this.shared.uDpr.value = dpr;
  }

  /** Fewer grains, each a little larger, for a device that cannot keep up. */
  keep(part: number) {
    this.shared.uKeep.value = part;
  }

  place(id: string, box: Box) {
    const points = this.objects.get(id);
    if (!points) return;
    const { uniforms } = points.material;
    uniforms.uBox.value.set(box.x, box.y, box.width, box.height);
    // The size that covers the picture a few times over, so that little shows between the grains.
    const u = this.shared.uU.value;
    const size = ({ count, area }: Grains['fine'], times: number) =>
      Math.sqrt((times * 1.27 * area * (box.width / u) * (box.height / u)) / (count * this.shared.uKeep.value));
    const { fine, base } = points.userData as Grains;
    uniforms.uFine.value = Math.min(5, Math.max(1.2, size(fine, base.count ? 1.3 : 3)));
    uniforms.uBase.value = base.count ? Math.min(11, size(base, 5)) : 2;
  }

  set(id: string, { form, leave, first }: ObjectState, band = -9) {
    const points = this.objects.get(id);
    if (!points) return;
    // A new object is drawn once, unseen, so its data reaches the graphics card while nothing moves.
    points.visible = points.userData.fresh || (form > 0 && leave < 1);
    points.userData.fresh = false;
    const { uniforms } = points.material;
    uniforms.uForm.value = form;
    uniforms.uLeave.value = leave;
    uniforms.uFirst.value = first ? 1 : 0;
    uniforms.uBand.value = band;
  }

  setThread(progress: number, from: [number, number], to: [number, number]) {
    this.thread.visible = progress > 0 && progress < 1;
    if (!this.thread.visible) return;
    const { uniforms } = this.thread.material;
    uniforms.uFrom.value.set(...from);
    uniforms.uTo.value.set(...to);
    uniforms.uHead.value = Math.min(1, progress / 0.6);
    uniforms.uTail.value = Math.max(0, (progress - 0.4) / 0.6);
  }

  /** The mouse moved, in px of the stage. Movement is the only thing that pushes. */
  mouse(x: number, y: number, seconds: number) {
    const last = this.shared.uMouse.value;
    if (last.x > -999 && seconds > 0) this.speed = Math.max(this.speed, Math.hypot(x - last.x, y - last.y) / seconds);
    last.set(x, y);
    this.gridAwake = true;
  }

  mouseLeft() {
    this.shared.uMouse.value.set(-9999, -9999);
    this.speed = 0;
  }

  private push(dt: number) {
    if (!this.gridAwake) return;
    const u = this.shared.uU.value;
    const { x: width, y: height } = this.shared.uStage.value;
    const mouse = this.shared.uMouse.value;
    const target = Math.min(1, this.speed / (650 * u));
    this.speed *= Math.exp(-dt * 14);
    this.energy += (target - this.energy) * (1 - Math.exp(-dt * (target > this.energy ? 16 : 7)));
    this.shared.uEnergy.value = this.energy;
    const rise = 1 - Math.exp(-dt * 13);
    const fall = 1 - Math.exp(-dt * 3.6);
    let most = this.energy;
    for (let j = 0, i = 0; j < ROWS; j++) {
      for (let k = 0; k < COLUMNS; k++, i++) {
        const dx = ((k + 0.5) / COLUMNS) * width - mouse.x;
        const dy = ((j + 0.5) / ROWS) * height - mouse.y;
        const distance = Math.hypot(dx, dy) || 1;
        const q = distance / (105 * u);
        const strength = q < 1 ? 20 * this.energy * 6.75 * q * (1 - q) * (1 - q) : 0;
        const tx = (dx / distance) * strength;
        const ty = (dy / distance) * strength;
        const ox = this.offsets[i * 2];
        const oy = this.offsets[i * 2 + 1];
        const ease = strength > Math.hypot(ox, oy) ? rise : fall;
        const nx = ox + (tx - ox) * ease;
        const ny = oy + (ty - oy) * ease;
        this.offsets[i * 2] = nx;
        this.offsets[i * 2 + 1] = ny;
        most = Math.max(most, Math.abs(nx), Math.abs(ny));
        this.grid[i * 4] = DataUtils.toHalfFloat(nx);
        this.grid[i * 4 + 1] = DataUtils.toHalfFloat(ny);
      }
    }
    this.gridTexture.needsUpdate = true;
    if (most < 0.02) {
      this.offsets.fill(0);
      this.grid.fill(0);
      this.energy = this.shared.uEnergy.value = 0;
      this.gridAwake = false;
    }
  }

  render(time: number, dt: number) {
    this.shared.uTime.value = time;
    this.push(dt);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    for (const { geometry, material } of [...this.objects.values(), this.thread]) {
      geometry.dispose();
      material.dispose();
    }
    this.gridTexture.dispose();
    this.renderer.dispose();
    this.canvas.remove();
  }
}
