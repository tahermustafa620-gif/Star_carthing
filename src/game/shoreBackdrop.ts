import { GraphicsQuality, LevelTheme } from './types';

interface AmbientParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  kind: 'spray' | 'magic';
  color: string;
  life: number;
  maxLife: number;
  phase: number;
}

interface WreckDef {
  baseX: number;
  y: number;
  depth: number; // parallax factor
  scale: number;
  tilt: number;
  hasLantern: boolean;
}

function makeOffscreen(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

export class BrokenShoreBackdrop {
  private viewW: number;
  private viewH: number;
  private elapsed = 0;

  private farWreckSprite: HTMLCanvasElement;
  private midWreckSprite: HTMLCanvasElement;
  private prowWreckSprite: HTMLCanvasElement;
  private cloudSprites: HTMLCanvasElement[];

  private wrecks: WreckDef[] = [
    { baseX: 115, y: 174, depth: 0.14, scale: 0.78, tilt: -0.09, hasLantern: false },
    { baseX: 295, y: 162, depth: 0.19, scale: 1.0, tilt: 0.05, hasLantern: true },
    { baseX: 520, y: 178, depth: 0.16, scale: 0.85, tilt: -0.14, hasLantern: true },
    { baseX: 740, y: 166, depth: 0.21, scale: 1.05, tilt: 0.07, hasLantern: false },
  ];

  private particles: AmbientParticle[] = [];
  private readonly maxParticles = 64;

  constructor(viewW: number, viewH: number) {
    this.viewW = viewW;
    this.viewH = viewH;

    this.farWreckSprite = this.buildWreckSprite(92, 68, '#140F20', '#1E1730', true);
    this.midWreckSprite = this.buildWreckSprite(118, 86, '#181226', '#261D3D', false);
    this.prowWreckSprite = this.buildProwWreckSprite();
    this.cloudSprites = [
      this.buildCloudSprite(76, 16, 'rgba(13, 10, 22, 0.72)'),
      this.buildCloudSprite(58, 13, 'rgba(23, 17, 36, 0.58)'),
    ];

    // Pre-seed ambient sea spray and magical dust particles
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push(this.createParticle(i % 2 === 0 ? 'spray' : 'magic', true));
    }
  }

  private buildWreckSprite(
    w: number,
    h: number,
    hullColor: string,
    sailColor: string,
    brokenMast: boolean
  ): HTMLCanvasElement {
    const [c, ctx] = makeOffscreen(w, h);
    const cy = h - 18;

    // Curved pirate galleon hull
    ctx.fillStyle = hullColor;
    ctx.beginPath();
    ctx.moveTo(10, cy);
    ctx.lineTo(w - 14, cy - 2);
    ctx.lineTo(w - 24, cy + 16);
    ctx.lineTo(20, cy + 16);
    ctx.closePath();
    ctx.fill();

    // Stern cabin & bowsprit
    ctx.fillRect(10, cy - 12, 20, 12);
    ctx.fillRect(12, cy - 15, 14, 3);
    ctx.fillRect(w - 18, cy - 8, 17, 2);

    // Main mast & foremast
    const mainX = Math.floor(w * 0.44);
    const foreX = Math.floor(w * 0.68);
    ctx.fillRect(mainX, 8, 3, cy - 8);
    ctx.fillRect(foreX, brokenMast ? 24 : 16, 2, cy - (brokenMast ? 24 : 16));

    // Yardarms
    ctx.fillRect(mainX - 18, 20, 38, 2);
    ctx.fillRect(mainX - 14, 34, 30, 2);
    if (!brokenMast) {
      ctx.fillRect(foreX - 12, 26, 26, 2);
    }

    // Tattered pixel sails
    ctx.fillStyle = sailColor;
    ctx.fillRect(mainX - 15, 22, 14, 11);
    ctx.fillRect(mainX + 4, 22, 12, 9);
    ctx.fillRect(mainX - 12, 36, 11, 12);
    ctx.fillRect(mainX + 4, 36, 9, 10);
    if (!brokenMast) {
      ctx.fillRect(foreX - 9, 28, 10, 11);
      ctx.fillRect(foreX + 3, 28, 8, 9);
    }

    // Rigging lines
    ctx.fillStyle = 'rgba(167, 162, 181, 0.16)';
    ctx.fillRect(mainX - 8, 10, 1, cy - 12);
    ctx.fillRect(mainX + 10, 10, 1, cy - 12);
    return c;
  }

  private buildProwWreckSprite(): HTMLCanvasElement {
    const [c, ctx] = makeOffscreen(80, 64);
    ctx.fillStyle = '#151022';
    // Half-sunken broken bow sticking out of dark tide
    ctx.beginPath();
    ctx.moveTo(8, 56);
    ctx.lineTo(44, 26);
    ctx.lineTo(66, 30);
    ctx.lineTo(58, 58);
    ctx.closePath();
    ctx.fill();
    // Snapped mast & torn pennant
    ctx.fillRect(38, 10, 3, 26);
    ctx.fillStyle = '#2A1D3E';
    ctx.fillRect(41, 11, 14, 5);
    ctx.fillRect(45, 16, 7, 3);
    return c;
  }

  private buildCloudSprite(w: number, h: number, color: string): HTMLCanvasElement {
    const [c, ctx] = makeOffscreen(w, h);
    ctx.fillStyle = color;
    ctx.fillRect(6, h - 7, w - 12, 6);
    ctx.fillRect(14, h - 11, w - 28, 5);
    ctx.fillRect(24, h - 14, w - 48, 4);
    return c;
  }

  private createParticle(kind: 'spray' | 'magic', randomAge = false): AmbientParticle {
    const isSpray = kind === 'spray';
    const maxLife = isSpray ? 1.1 + Math.random() * 1.1 : 2.6 + Math.random() * 2.4;
    const sprayColors = ['#A3F0E7', '#C9C3D8', '#779C9B'];
    const magicColors = ['#9A78F5', '#C7385B', '#D6C4FF'];

    return {
      x: Math.random() * this.viewW,
      y: isSpray ? 202 + Math.random() * 34 : 36 + Math.random() * (this.viewH - 60),
      vx: isSpray ? -16 - Math.random() * 18 : -6 + Math.random() * 12,
      vy: isSpray ? -14 - Math.random() * 20 : -5 - Math.random() * 8,
      size: isSpray ? 1 : Math.random() > 0.72 ? 2 : 1,
      kind,
      color: isSpray
        ? sprayColors[Math.floor(Math.random() * sprayColors.length)]
        : magicColors[Math.floor(Math.random() * magicColors.length)],
      life: randomAge ? Math.random() * maxLife : maxLife,
      maxLife,
      phase: Math.random() * Math.PI * 2,
    };
  }

  public update(dt: number, camDeltaX: number, quality: GraphicsQuality) {
    this.elapsed += dt;
    if (quality === 'low') return;

    const activeCap = quality === 'high' ? this.maxParticles : 28;
    for (let i = 0; i < activeCap; i++) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles[i] = this.createParticle(i % 2 === 0 ? 'spray' : 'magic', false);
        continue;
      }
      if (p.kind === 'spray') {
        p.vy += 26 * dt; // sea spray arc gravity
        p.x += (p.vx - camDeltaX * 0.25) * dt;
        p.y += p.vy * dt;
      } else {
        // Swirling magical dust motes
        p.x += (p.vx + Math.sin(this.elapsed * 1.6 + p.phase) * 7 - camDeltaX * 0.18) * dt;
        p.y += (p.vy + Math.cos(this.elapsed * 1.3 + p.phase) * 4) * dt;
      }

      if (p.x < -8) p.x += this.viewW + 12;
      if (p.x > this.viewW + 8) p.x -= this.viewW + 12;
    }
  }

  public renderBackground(
    ctx: CanvasRenderingContext2D,
    camX: number,
    theme: LevelTheme,
    quality: GraphicsQuality
  ) {
    // Layer 0: Deep Dark Fantasy Theme Sky
    const skyGrad = ctx.createLinearGradient(0, 0, 0, this.viewH);
    if (theme === 'citadel') {
      skyGrad.addColorStop(0, '#090509');
      skyGrad.addColorStop(0.45, '#1D0C16');
      skyGrad.addColorStop(0.78, '#361322');
      skyGrad.addColorStop(1, '#260E18');
    } else if (theme === 'silent_kingdom') {
      skyGrad.addColorStop(0, '#06080F');
      skyGrad.addColorStop(0.45, '#0F1624');
      skyGrad.addColorStop(0.8, '#1A2438');
      skyGrad.addColorStop(1, '#121A2B');
    } else if (theme === 'void_throne') {
      skyGrad.addColorStop(0, '#05040A');
      skyGrad.addColorStop(0.45, '#120C24');
      skyGrad.addColorStop(0.78, '#241442');
      skyGrad.addColorStop(1, '#140C28');
    } else if (theme === 'final_tide') {
      skyGrad.addColorStop(0, '#060309');
      skyGrad.addColorStop(0.42, '#1C091F');
      skyGrad.addColorStop(0.76, '#3B112B');
      skyGrad.addColorStop(1, '#17081C');
    } else {
      skyGrad.addColorStop(0, '#07060B');
      skyGrad.addColorStop(0.42, '#130F1D');
      skyGrad.addColorStop(0.76, '#211730');
      skyGrad.addColorStop(1, '#2B1834');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // Twinkling Stars (0.03x parallax)
    ctx.fillStyle = theme === 'citadel' ? '#F7B4B4' : theme === 'silent_kingdom' ? '#A3F0E7' : '#C9C3D8';
    for (let i = 0; i < 38; i++) {
      const sx = ((i * 79) - Math.floor(camX * 0.03)) % this.viewW;
      const sy = (i * 31) % 124;
      ctx.globalAlpha = 0.18 + ((i + Math.floor(this.elapsed * 2.2)) % 4) * 0.15;
      ctx.fillRect(sx < 0 ? sx + this.viewW : sx, sy, i % 5 === 0 ? 2 : 1, 1);
    }
    ctx.globalAlpha = 1;

    // Moon / Eclipsed Tide Orb + Atmospheric Halo (0.035x parallax)
    const moonX = Math.round(355 - camX * 0.035);
    const moonY = 45;
    const isBloodMoon = theme === 'citadel' || theme === 'final_tide';
    ctx.fillStyle = isBloodMoon ? 'rgba(199, 56, 91, 0.14)' : 'rgba(154, 120, 245, 0.09)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, theme === 'final_tide' ? 56 : 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = isBloodMoon ? 'rgba(255, 107, 139, 0.2)' : 'rgba(217, 211, 230, 0.16)';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme === 'final_tide' ? '#FF6B8B' : theme === 'citadel' ? '#E8A4B4' : '#E5DFEF';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 15, 0, Math.PI * 2);
    ctx.fill();
    if (theme === 'final_tide') {
      ctx.fillStyle = '#09060D';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#C2BAD1';
      ctx.fillRect(moonX + 3, moonY - 5, 4, 3);
      ctx.fillRect(moonX + 5, moonY + 4, 3, 2);
      ctx.fillStyle = theme === 'citadel' ? '#1D0C16' : '#151021';
      ctx.beginPath();
      ctx.arc(moonX - 5, moonY - 2, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    // Volumetric Moonlight Shafts & Storm Lightning Glow
    if (quality === 'high') {
      const beamAlpha = 0.032 + Math.sin(this.elapsed * 0.8) * 0.01;
      ctx.fillStyle = isBloodMoon
        ? `rgba(255, 107, 139, ${beamAlpha.toFixed(3)})`
        : `rgba(195, 178, 240, ${beamAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(moonX - 10, moonY + 14);
      ctx.lineTo(moonX - 95, 206);
      ctx.lineTo(moonX - 38, 206);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(moonX + 6, moonY + 14);
      ctx.lineTo(moonX + 20, 206);
      ctx.lineTo(moonX + 78, 206);
      ctx.closePath();
      ctx.fill();

      if (theme === 'ship' || theme === 'final_tide') {
        const flashPhase = Math.sin(this.elapsed * 0.9) * Math.sin(this.elapsed * 3.7);
        if (flashPhase > 0.84) {
          ctx.fillStyle =
            theme === 'final_tide'
              ? `rgba(255, 107, 139, ${((flashPhase - 0.84) * 0.8).toFixed(3)})`
              : `rgba(154, 120, 245, ${((flashPhase - 0.84) * 0.75).toFixed(3)})`;
          ctx.fillRect(0, 0, this.viewW, 185);
        }
      }
    }

    // Drifting Storm Clouds (0.05x parallax + wind)
    for (let c = 0; c < 6; c++) {
      const sprite = this.cloudSprites[c % this.cloudSprites.length];
      const clX =
        ((c * 130 - camX * 0.055 - this.elapsed * (4.5 + (c % 3) * 1.4)) % (this.viewW + 160)) - 80;
      const clY = 20 + (c % 3) * 24;
      ctx.drawImage(sprite, Math.round(clX), clY);
    }

    // Layer 1: Distant Jagged Cliffs, Cathedral Spires, Citadel Towers, or Void Pillars (0.09x parallax)
    ctx.fillStyle = theme === 'citadel' ? '#170B13' : theme === 'silent_kingdom' ? '#0D1322' : '#110D1C';
    for (let i = -1; i < 6; i++) {
      const mx = i * 150 - (Math.floor(camX * 0.09) % 150);
      if (theme === 'silent_kingdom') {
        // Sunken Gothic cathedral towers & broken arches
        ctx.fillRect(mx + 14, 108, 22, 100);
        ctx.fillRect(mx + 19, 86, 12, 24);
        ctx.fillRect(mx + 23, 74, 4, 14);
        ctx.fillRect(mx + 74, 124, 34, 84);
        ctx.fillStyle = 'rgba(163, 240, 231, 0.14)';
        ctx.fillRect(mx + 22, 120, 6, 14);
        ctx.fillRect(mx + 86, 138, 8, 16);
        ctx.fillStyle = '#0D1322';
      } else if (theme === 'citadel') {
        // Naval Fortress battlements & smoking towers
        ctx.fillRect(mx + 10, 96, 32, 112);
        ctx.fillRect(mx + 6, 92, 8, 6);
        ctx.fillRect(mx + 22, 92, 8, 6);
        ctx.fillRect(mx + 36, 92, 8, 6);
        ctx.fillRect(mx + 62, 132, 54, 76);
        ctx.fillStyle = 'rgba(255, 107, 139, 0.25)';
        ctx.fillRect(mx + 24, 112, 4, 10);
        ctx.fillStyle = '#170B13';
      } else if (theme === 'void_throne' || theme === 'final_tide') {
        // Floating shattered royal obelisks
        const fy = Math.round(Math.sin(this.elapsed * 0.9 + i) * 6);
        ctx.fillRect(mx + 20, 88 + fy, 16, 72);
        ctx.fillRect(mx + 84, 104 - fy, 20, 64);
        ctx.fillStyle = theme === 'final_tide' ? 'rgba(255, 107, 139, 0.28)' : 'rgba(154, 120, 245, 0.26)';
        ctx.fillRect(mx + 26, 100 + fy, 4, 12);
        ctx.fillRect(mx + 92, 114 - fy, 4, 12);
        ctx.fillStyle = '#110D1C';
      } else {
        ctx.beginPath();
        ctx.moveTo(mx, this.viewH);
        ctx.lineTo(mx + 35, 138);
        ctx.lineTo(mx + 68, 152);
        ctx.lineTo(mx + 104, 120);
        ctx.lineTo(mx + 160, this.viewH);
        ctx.fill();
      }
    }

    // Landmark (Lighthouse / Giant Clockwheel / Citadel Spire)
    const lhX = Math.round(405 - camX * 0.1);
    if (theme === 'silent_kingdom') {
      // Giant Frozen Clocktower Wheel in distance
      const gearCx = lhX + 8;
      const gearCy = 104;
      ctx.strokeStyle = 'rgba(163, 240, 231, 0.22)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(gearCx, gearCy, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(154, 120, 245, 0.24)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(gearCx, gearCy, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#191F33';
      ctx.fillRect(lhX + 2, 132, 12, 76);
    } else {
      ctx.fillStyle = theme === 'citadel' ? '#24111B' : '#191326';
      ctx.fillRect(lhX, 90, 16, 118);
      ctx.fillRect(lhX - 3, 88, 22, 4);
      ctx.fillRect(lhX + 2, 76, 12, 12);
      ctx.fillRect(lhX + 4, 70, 8, 6);
      ctx.fillStyle = theme === 'void_throne' ? '#9A78F5' : '#C7385B';
      ctx.fillRect(lhX + 6, 80, 4, 4);
      if (quality !== 'low') {
        const sweep = Math.sin(this.elapsed * 0.65) * 58;
        ctx.fillStyle = theme === 'void_throne' ? 'rgba(154, 120, 245, 0.08)' : 'rgba(199, 56, 91, 0.08)';
        ctx.beginPath();
        ctx.moveTo(lhX + 8, 82);
        ctx.lineTo(lhX - 135 + sweep, 44);
        ctx.lineTo(lhX - 135 + sweep, 108);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Layer 2: Distant Wrecked Ships Fleet (0.14x - 0.21x parallax)
    const shipCount = theme === 'shore' || theme === 'citadel' ? this.wrecks.length : 2;
    for (let i = 0; i < shipCount; i++) {
      const w = this.wrecks[i];
      const screenX = Math.round(w.baseX - camX * w.depth);
      if (screenX < -130 || screenX > this.viewW + 130) continue;

      const sprite =
        i % 3 === 0 ? this.farWreckSprite : i % 3 === 1 ? this.midWreckSprite : this.prowWreckSprite;
      const bobY = Math.round(Math.sin(this.elapsed * 1.1 + i * 1.7) * 1.5);

      ctx.save();
      ctx.translate(screenX, w.y + bobY);
      ctx.rotate(w.tilt + Math.sin(this.elapsed * 0.8 + i) * 0.015);
      ctx.scale(w.scale, w.scale);
      ctx.drawImage(sprite, -sprite.width / 2, -sprite.height / 2);

      // Flickering crimson stern lantern on selected wrecks
      if (w.hasLantern) {
        const flicker = Math.sin(this.elapsed * 6 + i) > -0.3;
        ctx.fillStyle = flicker ? '#C7385B' : '#711E36';
        ctx.fillRect(-sprite.width / 2 + 6, 4, 2, 3);
      }
      ctx.restore();
    }

    // Layer 3: Mid-Horizon Drifting Fog Bank (behind ocean surf)
    if (quality !== 'low') {
      const midFogCount = quality === 'high' ? 4 : 2;
      for (let i = 0; i < midFogCount; i++) {
        const fx =
          ((i * 150 - camX * 0.22 - this.elapsed * (6 + i * 2)) % (this.viewW + 180)) - 90;
        const fy = 192 + Math.sin(this.elapsed * 0.9 + i) * 4;
        const grad = ctx.createRadialGradient(fx, fy, 8, fx, fy, 95);
        grad.addColorStop(
          0,
          theme === 'citadel' || theme === 'final_tide'
            ? 'rgba(113, 30, 54, 0.24)'
            : theme === 'silent_kingdom'
            ? 'rgba(56, 108, 122, 0.2)'
            : 'rgba(73, 52, 119, 0.22)'
        );
        grad.addColorStop(1, 'rgba(23, 19, 33, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 140, this.viewW, 90);
      }
    }

    // Layer 4: Animated Moonlit Reflective Ocean & Surf (0.30x parallax)
    const oceanGrad = ctx.createLinearGradient(0, 204, 0, this.viewH);
    oceanGrad.addColorStop(0, theme === 'citadel' ? '#17090F' : theme === 'silent_kingdom' ? '#0A121C' : '#0D0A17');
    oceanGrad.addColorStop(0.55, theme === 'citadel' ? '#240D18' : theme === 'silent_kingdom' ? '#111C2E' : '#130E22');
    oceanGrad.addColorStop(1, '#08070C');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 204, this.viewW, this.viewH - 204);

    // Horizon spectral seam + crimson beacon water reflection
    ctx.fillStyle = 'rgba(154, 120, 245, 0.24)';
    ctx.fillRect(0, 204, this.viewW, 1);
    if (quality !== 'low') {
      const rw = 10 + Math.sin(this.elapsed * 4) * 3;
      ctx.fillStyle = 'rgba(199, 56, 91, 0.14)';
      ctx.fillRect(Math.round(lhX + 8 - rw / 2), 206, Math.round(rw), 18);
    }

    // Moon shimmer column
    for (let row = 0; row < 12; row++) {
      const rw = 30 - row * 1.6 + Math.sin(this.elapsed * 3.1 + row) * 3.5;
      ctx.fillStyle = row % 2 === 0 ? 'rgba(229, 223, 239, 0.22)' : 'rgba(154, 120, 245, 0.16)';
      ctx.fillRect(Math.round(moonX - rw / 2), 207 + row * 4, Math.max(4, Math.round(rw)), 1);
    }

    // Rolling wave crests & teal sea-foam glints
    for (let w = 0; w < 22; w++) {
      const wx =
        (((w * 29 - camX * 0.3 + Math.sin(this.elapsed * 1.9 + w) * 8) % this.viewW) +
          this.viewW) %
        this.viewW;
      ctx.fillStyle = w % 4 === 0 ? 'rgba(163, 240, 231, 0.2)' : 'rgba(167, 162, 181, 0.18)';
      ctx.fillRect(Math.round(wx), 208 + (w % 4) * 6, w % 3 === 0 ? 18 : 12, 1);
    }

    // Sea Spray & Magical Dust Particles (behind terrain/foreground)
    if (quality !== 'low') {
      const activeCap = quality === 'high' ? this.maxParticles : 28;
      for (let i = 0; i < activeCap; i++) {
        const p = this.particles[i];
        const alpha = Math.min(1, p.life / p.maxLife) * (p.kind === 'spray' ? 0.55 : 0.65);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      ctx.globalAlpha = 1;
    }
  }

  public renderForegroundFog(ctx: CanvasRenderingContext2D, camX: number, quality: GraphicsQuality) {
    if (quality === 'low') return;

    const fogCount = quality === 'high' ? 5 : 2;
    for (let i = 0; i < fogCount; i++) {
      const fx =
        ((i * 145 - camX * (0.32 + i * 0.05) - this.elapsed * (11 + i * 3)) % (this.viewW + 190)) -
        95;
      const fy = this.viewH - 32 + Math.sin(this.elapsed * 1.1 + i) * 6;
      const grad = ctx.createRadialGradient(fx, fy, 10, fx, fy, 110);
      grad.addColorStop(0, 'rgba(73, 52, 119, 0.22)');
      grad.addColorStop(0.55, 'rgba(41, 32, 61, 0.1)');
      grad.addColorStop(1, 'rgba(23, 19, 33, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, this.viewH - 110, this.viewW, 110);
    }

    // Soft dark-fantasy vignette
    const vig = ctx.createRadialGradient(
      this.viewW / 2,
      this.viewH / 2,
      this.viewH * 0.44,
      this.viewW / 2,
      this.viewH / 2,
      this.viewW * 0.66
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(7,6,11,0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.viewW, this.viewH);
  }
}
