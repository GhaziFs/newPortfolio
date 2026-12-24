import { blockPath } from './block';
import { fit, frame, OBJECTS, room, SECTIONS, steps, type Layout, type ObjectId, type SectionId } from './config';
import type { Field, ObjectState } from './engine/field';
import type { Grains } from './engine/grains';

/** live: moving grains. still: the same grains, finished, for reduced motion. images: plain pictures. */
export type Mode = 'live' | 'still' | 'images';

const clamp = (t: number) => Math.min(1, Math.max(0, t));
const out = (t: number) => 1 - (1 - t) ** 3;
const inOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const soft = (t: number) => t * t * (3 - 2 * t);

type Piece = 'block' | 'card1' | 'card' | 'tag' | 'line1' | 'line2' | 'button';
type Ease = (t: number) => number;
type Times = Record<Piece, [from: number, to: number, ease: Ease]>;

// Seconds from the start of a section.
const FIRST: Times = {
  card1: [0.8, 1.3, out], card: [0.95, 1.45, out], block: [0.85, 1.7, inOut], tag: [1.55, 1.73, soft],
  line1: [1.5, 1.9, out], line2: [1.58, 1.98, out], button: [1.75, 2.02, soft],
};
const LATER: Times = {
  card1: [1.97, 2.55, out], card: [2.05, 2.78, out], block: [1.82, 2.76, inOut], tag: [2.74, 2.9, soft],
  line1: [2.78, 3.14, out], line2: [2.86, 3.22, out], button: [3, 3.28, soft],
};
const LEAVE: Times = {
  card1: [0, 0.14, soft], card: [0, 0.14, soft], block: [0.07, 0.32, inOut], tag: [0, 0.1, soft],
  line1: [0, 0.12, soft], line2: [0, 0.12, soft], button: [0, 0.1, soft],
};
const PIECES = Object.keys(FIRST) as Piece[];
const none = (): Record<Piece, number> => ({ block: 0, card1: 0, card: 0, tag: 0, line1: 0, line2: 0, button: 0 });

const LOCK_FIRST = 1400;
const LOCK = 2000;
const GIVE_UP = 3.4; // seconds of an endless wheel before the page moves on
const HERO_WAIT = 2500; // ms the first section waits for its object

type ObjectClock = ObjectState & { fromForm: number; fromLeave: number; startedAt: number | null };

type Options = {
  stage: HTMLElement;
  holder: HTMLElement;
  mode: Mode;
  start: number;
  object: (section: number) => ObjectId;
  /** Another section, asked for by the wheel, a swipe or a key. */
  onSection: (index: number) => void;
  /** Sideways in a section that holds several things: the next one of them. */
  onItem: (step: number) => void;
  onMode: (mode: Mode) => void;
};

const typing = () => !!document.activeElement?.matches('input, textarea, select, [contenteditable]');

/** Runs the page from one clock: sections, the block, the objects, and what the visitor asks for. */
export class Director {
  private o: Options;
  private mode: Mode;
  private field: Field | null = null;
  private sections: { root: HTMLElement; path: SVGPathElement; stack: HTMLElement; parts: [Piece, HTMLElement][]; now: Record<Piece, number>; from: Record<Piece, number>; steps: number[][] }[];
  private skies: HTMLElement[];
  private sky: number[];
  private skyFrom: number[];
  private current: number;
  private changedAt = 0;
  private first = true;
  private begun = false;
  private objects = new Map<ObjectId, ObjectClock>();
  private wanted: ObjectId;
  private objectAt = 0;
  private objectDelay = 0;
  private threadAt = -1;
  private bandAt = Infinity;
  private W = 1;
  private H = 1;
  private u = 1;
  private layout: Layout = 'wide';
  private raf = 0;
  private last = 0;
  private bornAt = performance.now();
  private stop = new AbortController();
  private observer: ResizeObserver;
  private queue: ObjectId[] = [];
  private busy: ObjectId | null = null;
  private failed = new Set<ObjectId>();
  private arrived: { id: ObjectId; grains: Grains }[] = [];
  private worker: Worker | null = null;
  private level = 0;
  private frames: number[] = [];
  private dead = false;

  constructor(options: Options) {
    this.o = options;
    this.mode = options.mode;
    this.current = options.start;
    this.wanted = options.object(options.start);
    this.sections = [...options.stage.querySelectorAll<HTMLElement>('.sec')].map((root) => ({
      root,
      path: root.querySelector('path')!,
      stack: root.querySelector<HTMLElement>('.stack')!,
      parts: [], now: none(), from: none(), steps: [],
    }));
    this.skies = [...options.stage.querySelectorAll<HTMLElement>('.sky')];
    this.sky = this.skies.map((_, i) => (i === this.current ? 1 : 0));
    this.skyFrom = [...this.sky];
    this.observer = new ResizeObserver(() => this.measure());
    this.observer.observe(options.stage);
    for (const { stack } of this.sections) for (const el of [stack, ...stack.children]) this.observer.observe(el);
    for (const id of Object.keys(OBJECTS) as ObjectId[]) this.clockOf(id);
    this.measure();
    this.listen();
    if (this.mode === 'images') this.begin();
    else void this.boot();
    if (this.moving) this.raf = requestAnimationFrame(this.tick);
  }

  /** Pictures instead of grains still come and go with the clock; reduced motion never moves. */
  private get moving() {
    return this.mode === 'live' || (this.mode === 'images' && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // ---- Objects ----

  private async boot() {
    try {
      const { Field } = await import('./engine/field');
      if (this.dead) return;
      this.field = new Field(() => this.fallBack());
      this.o.holder.append(this.field.canvas);
      this.measure();
      this.want(this.wanted);
    } catch {
      this.fallBack();
    }
  }

  private fallBack() {
    if (this.dead || this.mode === 'images') return;
    this.o.onMode('images');
  }

  /** Builds an object before any other. */
  private want(id: ObjectId) {
    if (!this.field || this.field.has(id) || this.arrived.some((a) => a.id === id)) return;
    this.queue = [id, ...this.queue.filter((q) => q !== id)];
    void this.build();
  }

  private async build(): Promise<void> {
    if (this.busy || !this.field) return;
    const id = this.queue.shift();
    if (!id) return;
    if (this.field.has(id) || this.failed.has(id)) return this.build();
    this.busy = id;
    const { src, count, grains } = OBJECTS[id] as (typeof OBJECTS)['ghazi'];
    const small = Math.min(innerWidth, innerHeight) < 600;
    const options = { ...grains, count: count[small ? 1 : 0] };
    let result: Grains | undefined;
    try {
      result = await this.make(id, new URL(src, location.href).href, options);
    } catch {
      result = undefined;
    }
    if (this.dead) return;
    this.busy = null;
    if (result) this.arrived.push({ id, grains: result });
    else this.failed.add(id);
    // Nothing to show for the section on screen: better a picture than an empty stage.
    if (!result && id === this.wanted) return this.fallBack();
    if (!this.moving) this.drawStill();
    void this.build();
  }

  private async make(id: string, url: string, options: import('./engine/grains').GrainOptions): Promise<Grains | undefined> {
    if (typeof OffscreenCanvas !== 'undefined' && typeof createImageBitmap !== 'undefined') {
      this.worker ??= new Worker(new URL('./engine/worker.ts', import.meta.url), { type: 'module' });
      const worker = this.worker;
      const grains = await new Promise<Grains | undefined>((resolve) => {
        worker.onmessage = ({ data }) => resolve(data.grains);
        worker.onerror = () => resolve(undefined);
        worker.postMessage({ id, url, options });
      });
      if (grains) return grains;
    }
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(image, 0, 0);
    const { makeGrains } = await import('./engine/grains');
    return makeGrains(context.getImageData(0, 0, canvas.width, canvas.height), options);
  }

  /** Hands finished objects to the graphics card: the one being waited for at once, others while nothing moves. */
  private receive(resting: boolean) {
    const index = this.arrived.findIndex((a) => a.id === this.wanted || resting);
    if (index < 0 || !this.field) return;
    const [{ id, grains }] = this.arrived.splice(index, 1);
    this.field.add(id, grains, OBJECTS[id].look);
    this.placeObject(id);
  }

  private clockOf(id: ObjectId): ObjectClock {
    let clock = this.objects.get(id);
    if (!clock) this.objects.set(id, (clock = { form: 0, leave: 0, first: false, fromForm: 0, fromLeave: 0, startedAt: null }));
    return clock;
  }

  private changeObject(id: ObjectId, now: number, quick: boolean) {
    if (id === this.wanted && !quick) return;
    this.wanted = id;
    this.objectAt = now;
    let leaving = false;
    for (const [other, clock] of this.objects) {
      const visible = clock.form > 0 && clock.leave < 1;
      clock.fromForm = visible ? clock.form : 0;
      clock.fromLeave = visible ? clock.leave : 0;
      if (other === id) clock.startedAt = visible ? now : null;
      else leaving ||= visible;
    }
    this.objectDelay = leaving ? (quick ? 0.4 : 0.66) : 0;
    this.threadAt = id === 'typewriter' && this.mode === 'live' ? now : -1;
    this.bandAt = Infinity;
    this.want(id);
  }

  private moveObjects(now: number) {
    const t = (now - this.objectAt) / 1000;
    const wanted = this.clockOf(this.wanted);
    const ready = this.mode === 'images' || !!this.field?.has(this.wanted);
    for (const [id, clock] of this.objects) {
      if (id === this.wanted) {
        if (clock.startedAt === null) {
          clock.form = 0;
          clock.leave = 0;
          clock.first = this.first;
          if (ready && this.begun && t >= this.objectDelay) clock.startedAt = now;
          continue;
        }
        const s = clamp((now - clock.startedAt) / 1000 / (clock.first ? 1.4 : 1.04));
        const part = clock.first ? 0.35 * s + 0.65 * soft(s) : 0.5 * s + 0.5 * soft(s);
        clock.form = clock.fromForm + (1 - clock.fromForm) * part;
        clock.leave = clock.fromLeave * (1 - inOut(s));
        if (clock.form >= 1 && this.bandAt === Infinity && id === 'ghazi') this.bandAt = now + (clock.first ? 1100 : 1500);
      } else if (clock.form > 0) {
        clock.leave = clock.fromLeave + (1 - clock.fromLeave) * clamp((t - 0.1) / 0.62);
        if (clock.leave >= 1) {
          clock.form = clock.leave = 0;
          clock.first = false;
        }
      }
    }
    const band = this.wanted === 'ghazi' && now > this.bandAt ? (((now - this.bandAt) / 1000) % 2.4) / 1.35 : 9;
    for (const [id, clock] of this.objects) {
      this.field?.set(id, clock, id === 'ghazi' && band <= 1.1 ? band * 1.1 - 0.05 : -9);
      const image = this.image(id);
      if (image) image.style.opacity = String(clock.form * (1 - clock.leave));
    }
    if (this.threadAt >= 0 && this.field) {
      const box = this.box('typewriter');
      this.field.setThread(clamp(((now - this.threadAt) / 1000 - 0.6) / 0.62), [this.W * 0.62, -4], [box.x + box.width * 0.42, box.y + box.height * 0.1]);
    }
    return wanted.form;
  }

  private image(id: ObjectId) {
    return this.o.holder.querySelector<HTMLImageElement>(`img[data-object="${id}"]`);
  }

  private box(id: ObjectId) {
    const { u, W, H, layout } = this;
    // Logos belong to the projects; any other object to the section that shows it.
    const own: Partial<Record<ObjectId, SectionId>> = { ghazi: 'about', makkah: 'makkah', keycap: 'testimonials', typewriter: 'contact' };
    const section = own[id] ?? 'projects';
    if (layout === 'tall') {
      const { stack } = this.sections[SECTIONS.findIndex((s) => s.id === section)];
      const bar = this.o.stage.querySelector<HTMLElement>('.nav')!;
      const top = bar.offsetTop + bar.offsetHeight + 8 * u;
      const card = [...stack.children].find((el): el is HTMLElement => (el as HTMLElement).offsetHeight > 0);
      const bottom = Math.max(stack.offsetTop + (card?.offsetTop ?? 0) - 10 * u, top + 90 * u);
      const logo = section === 'projects';
      return fit(id, W / 2, (top + bottom) / 2, (logo ? 0.62 : 0.94) * W, (bottom - top) * (logo ? 0.86 : 1));
    }
    const [cx, cy, w, h] = room(section, layout, W / u, H / u);
    return fit(id, cx * u, cy * u, w * u, h * u);
  }

  private placeObject(id: ObjectId) {
    const box = this.box(id);
    this.field?.place(id, box);
    const image = this.image(id);
    // A plain picture fills its box to a straight edge, where grains fade: it needs room below the top bar.
    if (image && id === 'ghazi') Object.assign(box, { x: box.x + box.width * 0.05, y: box.y + box.height * 0.08, width: box.width * 0.92, height: box.height * 0.92 });
    if (image) Object.assign(image.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.width}px`, height: `${box.height}px` });
  }

  // ---- Frame ----

  private measure() {
    if (this.dead) return;
    const { stage } = this.o;
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    // The keyboard of a phone makes the window shorter: the page keeps its size while someone writes.
    if (!(typing() && W === this.W && H < this.H)) {
      this.W = W;
      this.H = H;
      Object.assign(this, frame(W, H));
    }
    const { u, layout } = this;
    const html = document.documentElement;
    html.style.setProperty('--u', `${u}px`);
    html.dataset.layout = layout;
    this.sections.forEach((s, i) => {
      const units = steps(SECTIONS[i].id, layout, this.W / u);
      s.steps = units.map((step) => step.map((v) => v * u));
      units.forEach(([w, h], k) => {
        s.root.style.setProperty(`--w${k + 1}`, String(w));
        s.root.style.setProperty(`--h${k + 1}`, String(h));
      });
      s.parts = [...s.root.querySelectorAll<HTMLElement>('[data-part]')].map((el) => [el.dataset.part as Piece, el]);
      for (const el of s.root.querySelectorAll<HTMLElement>('[data-scroll]')) {
        const more = el.scrollHeight > el.clientHeight + 2;
        el.toggleAttribute('data-more', more);
        if (more) el.tabIndex = 0;
        else el.removeAttribute('tabindex');
        this.markEnd(el);
      }
    });
    if (this.field) {
      const small = Math.min(innerWidth, innerHeight) < 600;
      const cap = [small ? 1.6 : 1.75, 1.25, 1][this.level];
      this.field.keep([1, 0.7, 0.45][this.level]);
      this.field.resize(this.W, this.H, u, Math.min(devicePixelRatio, cap));
    }
    for (const id of Object.keys(OBJECTS) as ObjectId[]) this.placeObject(id);
    this.paint(true);
    if (!this.moving) this.drawStill();
  }

  /** The fade at the foot of a long text goes once its end is in view. */
  private markEnd(el: HTMLElement) {
    el.toggleAttribute('data-end', el.scrollTop + el.clientHeight > el.scrollHeight - 26);
  }

  /** Puts every piece where the clock says it is. */
  private paint(all = false) {
    this.sections.forEach((s, i) => {
      const shown = PIECES.some((p) => s.now[p] > 0);
      s.root.style.visibility = shown ? 'visible' : 'hidden';
      if (!shown && !all) return;
      s.path.setAttribute('d', blockPath(s.steps, (this.layout === 'tall' ? 20 : 27) * this.u, this.W, this.H, s.now.block, SECTIONS[i].side === 'left'));
      for (const [piece, el] of s.parts) {
        const v = s.now[piece];
        const { style } = el;
        if (piece === 'line1' || piece === 'line2') style.transform = v < 1 ? `translateY(${(1 - v) * 150}%)` : '';
        else if (piece === 'button') style.clipPath = v < 1 ? `inset(0 0 0 ${(1 - v) * 100}%)` : '';
        else {
          style.opacity = v < 1 ? String(v) : '';
          if (piece !== 'tag') style.filter = v < 1 ? `blur(${(1 - v) * 8 * this.u}px)` : '';
        }
      }
    });
    this.skies.forEach((el, i) => {
      el.style.opacity = String(this.sky[i]);
      el.style.visibility = this.sky[i] > 0 ? 'visible' : 'hidden';
    });
  }

  // ---- Clock ----

  private begin() {
    if (this.begun) return;
    this.begun = true;
    this.changedAt = performance.now();
    this.objectAt = this.changedAt;
    this.clockOf(this.wanted);
    if (this.moving) return;
    this.sections[this.current].now = Object.fromEntries(PIECES.map((p) => [p, 1])) as Record<Piece, number>;
    this.paint(true);
    this.drawStill();
  }

  /** Reduced motion: the finished picture, drawn once. */
  private drawStill() {
    if (!this.begun && (this.arrived.length || this.failed.size)) return this.begin();
    if (!this.begun) return;
    while (this.arrived.length) this.receive(true);
    for (const id of Object.keys(OBJECTS) as ObjectId[]) {
      const on = id === this.wanted;
      this.placeObject(id);
      this.field?.set(id, { form: on ? 1 : 0, leave: 0, first: false });
      const image = this.image(id);
      if (image) image.style.opacity = on ? '1' : '0';
    }
    this.field?.render(0, 0);
  }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    const lap = now - this.last;
    this.last = now;
    const t = (now - this.changedAt) / 1000;
    this.receive(this.begun && t > (this.first ? 2.2 : 3.4));
    if (!this.begun) {
      // The first object is on the card, or the network is slow and the words go first.
      if (this.field?.has(this.wanted) || now - this.bornAt > HERO_WAIT) this.begin();
      else return;
    }
    if (t < 3.6) {
      const times = this.first ? FIRST : LATER;
      this.sections.forEach((s, i) => {
        for (const p of PIECES) {
          const [from, to, ease] = i === this.current ? times[p] : LEAVE[p];
          const part = ease(clamp((t - from) / (to - from)));
          s.now[p] = i === this.current ? s.from[p] + (1 - s.from[p]) * part : s.from[p] * (1 - part);
        }
      });
      // The skies lie on top of each other in order, so only the upper of two has to fade.
      const part = inOut(clamp((t - 0.1) / 1.1));
      const above = this.skyFrom.some((v, i) => i > this.current && v > 0);
      this.sky = this.skyFrom.map((v, i) => {
        if (i === this.current) return above ? 1 : v + (1 - v) * part;
        return i > this.current ? v * (1 - part) : part < 1 ? v : 0;
      });
      this.paint();
    }
    this.moveObjects(now);
    this.field?.render(now / 1000, dt);
    if (this.first && t > 3.6 && this.queue.length === 0 && !this.busy) this.prepare();
    this.watchSpeed(lap, t);
  };

  private prepared = false;
  /** The other objects, in the background, once the first section is complete. */
  private prepare() {
    if (this.prepared || !this.field) return;
    this.prepared = true;
    const slim = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    const order: ObjectId[] = ['ghazi', 'makkah', 'knowledgeX', 'keycap', 'typewriter', 'darAlrahmah', 'kerneltics', 'discoverMakkah', 'jathwah', 'quote'];
    if (!slim) this.queue = order.filter((id) => !this.field!.has(id));
    void this.build();
  }

  /** Slow frames: fewer grains and pixels, twice, and then plain pictures. */
  private watchSpeed(lap: number, t: number) {
    if (this.mode !== 'live' || lap > 400 || t < 0.5) return;
    this.frames.push(lap);
    if (this.frames.length < 60) return;
    const middle = [...this.frames].sort((a, b) => a - b)[30];
    this.frames = [];
    this.o.stage.dispatchEvent(new CustomEvent('fps', { detail: { fps: 1000 / middle, level: this.level } }));
    if (middle <= 26) return;
    if (this.level < 2) {
      this.level++;
      this.measure();
    } else if (middle > 50) this.fallBack();
  }

  /** Shows a section, from whatever is on the screen. */
  show(index: number) {
    if (index === this.current) return;
    const now = performance.now();
    this.current = index;
    if (!this.moving) {
      this.sections.forEach((s, i) => PIECES.forEach((p) => (s.now[p] = i === index ? 1 : 0)));
      this.sky = this.skies.map((_, i) => (i === index ? 1 : 0));
      this.wanted = this.o.object(index);
      this.want(this.wanted);
      this.changedAt = now;
      this.begun = true;
      this.paint(true);
      this.drawStill();
      return;
    }
    this.begun = true;
    this.first = false;
    this.changedAt = now;
    this.hold = now;
    for (const s of this.sections) s.from = { ...s.now };
    this.skyFrom = [...this.sky];
    this.changeObject(this.o.object(index), now, false);
  }

  /** Another object in the same section: a project was chosen. */
  swap(id: ObjectId) {
    if (id === this.wanted) return;
    if (!this.moving) {
      this.wanted = id;
      this.want(id);
      this.drawStill();
      return;
    }
    this.first = false;
    this.changeObject(id, performance.now(), true);
  }

  // ---- What the visitor asks for ----

  private hold = 0;
  private wheelAt = 0;
  private wheelSign = 0;
  private wheelAverage = 0;
  private wheelFading = false;

  private free(now: number) {
    return this.begun && now - this.changedAt > (this.moving ? (this.first ? LOCK_FIRST : LOCK) : 250);
  }

  private step(direction: number) {
    this.o.onSection((this.current + direction + SECTIONS.length) % SECTIONS.length);
  }

  /** The text that scrolls under the pointer, if it has further to go that way. */
  private scroller(target: EventTarget | null, direction: number) {
    const el = target instanceof Element ? target.closest<HTMLElement>('[data-more]') : null;
    if (!el) return null;
    const room = direction > 0 ? el.scrollHeight - el.clientHeight - el.scrollTop : el.scrollTop;
    return room > 1 ? el : null;
  }

  private listen() {
    const { signal } = this.stop;
    const { stage } = this.o;

    stage.addEventListener('wheel', (e) => {
      if (e.ctrlKey || typing()) return;
      const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : -e.deltaX; // leftward is onward in Arabic
      if (!raw) return;
      const now = performance.now();
      const size = Math.abs(raw) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      const sign = Math.sign(raw);
      const fresh =
        now - this.wheelAt > 320 || sign !== this.wheelSign ||
        (this.wheelFading && size > 1.35 * this.wheelAverage && size > 12) ||
        now - this.hold > GIVE_UP * 1000;
      this.wheelFading = fresh ? false : this.wheelFading || size < 0.8 * this.wheelAverage;
      this.wheelAverage = fresh ? size : this.wheelAverage * 0.8 + size * 0.2;
      this.wheelAt = now;
      this.wheelSign = sign;
      if (this.scroller(e.target, sign)) {
        this.hold = now; // the rest of this scroll belongs to the text
        return;
      }
      e.preventDefault();
      if (!fresh || !this.free(now)) return;
      this.hold = now;
      this.step(sign);
    }, { passive: false, signal });

    stage.addEventListener('scroll', (e) => e.target instanceof HTMLElement && e.target.matches('[data-scroll]') && this.markEnd(e.target), { capture: true, passive: true, signal });

    let touch: { x: number; y: number; up: boolean; down: boolean } | null = null;
    stage.addEventListener('touchstart', (e) => {
      if (e.touches.length > 1 || typing()) return void (touch = null);
      const { clientX: x, clientY: y } = e.touches[0];
      touch = { x, y, up: !!this.scroller(e.target, -1), down: !!this.scroller(e.target, 1) };
    }, { passive: true, signal });
    stage.addEventListener('touchend', (e) => {
      const from = touch;
      touch = null;
      if (!from || e.touches.length || typing() || (visualViewport?.scale ?? 1) > 1.05) return;
      const dx = e.changedTouches[0].clientX - from.x;
      const dy = e.changedTouches[0].clientY - from.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 36) return;
      if (Math.abs(dx) > Math.abs(dy)) return this.sideways(dx > 0 ? 1 : -1); // rightward is onward in Arabic
      const direction = dy < 0 ? 1 : -1;
      if (direction > 0 ? from.down : from.up) return;
      if (this.free(performance.now())) this.step(direction);
    }, { passive: true, signal });

    window.addEventListener('keydown', (e) => {
      if (e.repeat || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (typing()) {
        if (e.key === 'Escape') (document.activeElement as HTMLElement).blur();
        return;
      }
      const vertical = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
      const sideways = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
      if (vertical) {
        if (this.scroller(document.activeElement, vertical)) return;
        e.preventDefault();
        if (this.free(performance.now())) this.step(vertical);
      } else if (sideways) {
        e.preventDefault();
        this.sideways(sideways);
      }
    }, { signal });

    if (this.mode === 'live') {
      let movedAt = 0;
      stage.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || !this.field) return;
        const box = stage.getBoundingClientRect();
        this.field.mouse(e.clientX - box.left, e.clientY - box.top, Math.min(0.1, (e.timeStamp - movedAt) / 1000));
        movedAt = e.timeStamp;
      }, { passive: true, signal });
      stage.addEventListener('pointerleave', () => this.field?.mouseLeft(), { signal });
    }
    // A phone may shift the page to show a field above its keyboard.
    stage.addEventListener('focusout', () => setTimeout(() => {
      if (typing() || this.dead) return;
      window.scrollTo(0, 0);
      this.measure();
    }, 50), { signal });
    void document.fonts?.ready.then(() => this.measure());
  }

  private sideways(direction: number) {
    const { id } = SECTIONS[this.current];
    if (id === 'projects' || (id === 'testimonials' && this.layout !== 'wide')) this.o.onItem(direction);
    else if (this.free(performance.now())) this.step(direction);
  }

  dispose() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.stop.abort();
    this.observer.disconnect();
    this.worker?.terminate();
    this.field?.dispose();
  }
}
