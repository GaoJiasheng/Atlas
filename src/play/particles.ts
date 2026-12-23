/** Flat round particles on one canvas over the page: flame, dust, hot air. Colours are play tokens. */
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  radius: number;
  grow: number;
  life: number;
  fade: number;
  colour: string;
}

export interface Burst {
  /** Direction in radians (default: all round) and spread around it. */
  angle?: number;
  spread?: number;
  speed?: number;
  /** Size of the area they start from. */
  width?: number;
  gravity?: number;
  radius?: number;
  grow?: number;
  seconds?: number;
  colours: readonly string[];
}

const LIMIT = 420;

export class Particles {
  private readonly pen: CanvasRenderingContext2D;
  private readonly paints = new Map<string, string>();
  private live: Particle[] = [];
  private dirty = false;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.pen = canvas.getContext('2d')!;
    this.fit();
  }

  fit(): void {
    const ratio = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = innerWidth * ratio;
    this.canvas.height = innerHeight * ratio;
    this.pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  private paint(token: string): string {
    const known = this.paints.get(token);
    if (known) return known;
    const value = getComputedStyle(document.documentElement).getPropertyValue(`--play-${token}`).trim();
    this.paints.set(token, value);
    return value;
  }

  burst(x: number, y: number, count: number, b: Burst): void {
    const { angle = 0, spread = 2 * Math.PI, speed = 200, width = 10, gravity = 0, radius = 8, grow = 0, seconds = 0.8, colours } = b;
    for (let i = 0; i < count && this.live.length < LIMIT; i++) {
      const a = angle + (Math.random() - 0.5) * spread;
      const v = speed * (0.4 + Math.random() * 0.8);
      this.live.push({
        x: x + (Math.random() - 0.5) * width,
        y: y + (Math.random() - 0.5) * width,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        gravity,
        radius: radius * (0.5 + Math.random()),
        grow,
        life: 1,
        fade: 1 / seconds,
        colour: this.paint(colours[Math.floor(Math.random() * colours.length)]!),
      });
    }
  }

  clear(): void {
    this.live = [];
  }

  draw(dt: number): void {
    if (this.live.length === 0 && !this.dirty) return;
    const { pen } = this;
    pen.clearRect(0, 0, innerWidth, innerHeight);
    this.live = this.live.filter((p) => (p.life -= dt * p.fade) > 0);
    this.dirty = this.live.length > 0;
    for (const p of this.live) {
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.radius += p.grow * dt;
      pen.globalAlpha = Math.min(1, p.life * 1.6);
      pen.fillStyle = p.colour;
      pen.beginPath();
      pen.arc(p.x, p.y, Math.max(0.1, p.radius * (p.grow ? 1 : p.life)), 0, 2 * Math.PI);
      pen.fill();
    }
    pen.globalAlpha = 1;
  }
}
