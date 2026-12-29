export type ParticleKind = 'spark' | 'ember' | 'steam' | 'droplet' | 'goldleaf' | 'ring';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: ParticleKind;
  gravity: number;
  rotation: number;
  vr: number;
}

export class ParticleSystem {
  public particles: Particle[] = [];

  public clear(): void {
    this.particles = [];
  }

  public spawnSparks(
    x: number,
    y: number,
    count: number,
    speedMin = 120,
    speedMax = 480,
    colors: string[] = ['#fff5cc', '#ffd147', '#ff7b29', '#ff3b14']
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const maxLife = 0.25 + Math.random() * 0.55;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 90,
        size: 1.5 + Math.random() * 3.2,
        life: maxLife,
        maxLife,
        color: colors[Math.floor(Math.random() * colors.length)],
        kind: 'spark',
        gravity: 680,
        rotation: 0,
        vr: 0,
      });
    }
  }

  public spawnEmber(x: number, y: number, spreadX = 40): void {
    const maxLife = 1.6 + Math.random() * 2.2;
    this.particles.push({
      x: x + (Math.random() - 0.5) * spreadX,
      y,
      vx: (Math.random() - 0.5) * 42,
      vy: -(45 + Math.random() * 95),
      size: 1.2 + Math.random() * 2.6,
      life: maxLife,
      maxLife,
      color: Math.random() > 0.35 ? '#ff9436' : '#ffe07a',
      kind: 'ember',
      gravity: -22,
      rotation: 0,
      vr: 0,
    });
  }

  public spawnSteam(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const maxLife = 0.7 + Math.random() * 1.1;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 120,
        y: y + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 160,
        vy: -(80 + Math.random() * 190),
        size: 26 + Math.random() * 52,
        life: maxLife,
        maxLife,
        color: '#e8eff5',
        kind: 'steam',
        gravity: -60,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 1.2,
      });
    }
  }

  public spawnDroplets(x: number, y: number, count: number, dirX = 0): void {
    for (let i = 0; i < count; i++) {
      const maxLife = 0.25 + Math.random() * 0.35;
      this.particles.push({
        x,
        y,
        vx: dirX * (60 + Math.random() * 140) + (Math.random() - 0.5) * 120,
        vy: -(50 + Math.random() * 130),
        size: 1.6 + Math.random() * 2.6,
        life: maxLife,
        maxLife,
        color: Math.random() > 0.4 ? '#d9f4ff' : '#ffffff',
        kind: 'droplet',
        gravity: 520,
        rotation: 0,
        vr: 0,
      });
    }
  }

  public spawnGoldLeaf(x: number, y: number, count: number): void {
    const palette = ['#ffe885', '#f2be38', '#d4af37', '#fff6cc', '#ff8c42'];
    for (let i = 0; i < count; i++) {
      const maxLife = 1.2 + Math.random() * 1.8;
      this.particles.push({
        x: x + (Math.random() - 0.5) * 420,
        y: y + (Math.random() - 0.5) * 180,
        vx: (Math.random() - 0.5) * 280,
        vy: -(120 + Math.random() * 260),
        size: 4 + Math.random() * 8,
        life: maxLife,
        maxLife,
        color: palette[Math.floor(Math.random() * palette.length)],
        kind: 'goldleaf',
        gravity: 210,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 8,
      });
    }
  }

  public spawnRing(x: number, y: number, color = '#ffe08a', size = 28): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      size,
      life: 0.42,
      maxLife: 0.42,
      color,
      kind: 'ring',
      gravity: 0,
      rotation: 0,
      vr: 0,
    });
  }

  public update(dt: number): void {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= safeDt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.rotation += p.vr * safeDt;
      if (p.kind === 'spark' || p.kind === 'droplet') {
        p.vx *= 0.985;
      } else if (p.kind === 'steam') {
        p.size += 38 * safeDt;
        p.vx *= 0.96;
      } else if (p.kind === 'ring') {
        p.size += 540 * safeDt;
      } else if (p.kind === 'goldleaf') {
        p.vx += Math.sin(p.life * 6 + i) * 30 * safeDt;
      }
    }
    // 暴走防止
    if (this.particles.length > 650) {
      this.particles.splice(0, this.particles.length - 650);
    }
  }

  public draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const p of this.particles) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));

      if (p.kind === 'spark') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.032, p.y - p.vy * 0.032);
        ctx.stroke();
      } else if (p.kind === 'ember') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.9;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.4);
        grad.addColorStop(0, '#fff7cc');
        grad.addColorStop(0.4, p.color);
        grad.addColorStop(1, 'rgba(255, 80, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'steam') {
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = alpha * 0.36;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        grad.addColorStop(0, 'rgba(240, 246, 252, 0.9)');
        grad.addColorStop(1, 'rgba(220, 232, 245, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'droplet') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.85;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'goldleaf') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        ctx.restore();
      } else if (p.kind === 'ring') {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.78;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3.5 * alpha + 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

export function drawLightningBolt(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color = '#a8e8ff',
  thickness = 3,
  jitter = 34
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const steps = 10;
  const points: { x: number; y: number }[] = [{ x: x1, y: y1 }];
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    points.push({
      x: x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter * (1 - Math.abs(t - 0.5)),
      y: y1 + (y2 - y1) * t + (Math.random() - 0.5) * (jitter * 0.5),
    });
  }
  points.push({ x: x2, y: y2 });

  const strokePath = (lw: number, stroke: string, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.lineWidth = lw;
    ctx.strokeStyle = stroke;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.stroke();
  };

  strokePath(thickness * 4.5, color, 0.25);
  strokePath(thickness * 2.1, color, 0.65);
  strokePath(thickness * 0.85, '#ffffff', 0.95);
  ctx.restore();
}
