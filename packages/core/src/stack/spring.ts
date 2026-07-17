/**
 * Mola critica (spring) de 1 dimensao, integrada por frame.
 *
 * Usada para animar a "posicao" do stack rumo ao alvo. Da a fisica gostosa de
 * empurrar/acomodar sem depender de duracao fixa — o card acomoda sozinho.
 */
export class Spring {
  value: number;
  target: number;
  velocity = 0;
  stiffness: number;
  damping: number;
  /** Precisao para considerar "parado". */
  private eps = 0.0001;

  constructor(value: number, stiffness: number, damping: number) {
    this.value = value;
    this.target = value;
    this.stiffness = stiffness;
    this.damping = damping;
  }

  /** True se ainda esta' se movendo o suficiente pra valer um frame. */
  get active(): boolean {
    return (
      Math.abs(this.velocity) > this.eps ||
      Math.abs(this.target - this.value) > this.eps
    );
  }

  /** Empurra o alvo instantaneamente (mantendo a fisica). */
  setTarget(t: number): void {
    this.target = t;
  }

  /** Pula pro valor sem animar (ex: resize). */
  snap(v: number): void {
    this.value = v;
    this.target = v;
    this.velocity = 0;
  }

  /** Adiciona velocidade direta (ex: fim de um gesto de arrasto). */
  addVelocity(v: number): void {
    this.velocity += v;
  }

  /**
   * Avanca a simulacao por dt segundos. Sub-passos fixos para estabilidade
   * mesmo com frames longos (aba em background, telas 120Hz etc).
   */
  step(dt: number): number {
    const clamped = Math.min(dt, 0.064);
    const steps = Math.max(1, Math.ceil(clamped / 0.008));
    const h = clamped / steps;
    for (let i = 0; i < steps; i++) {
      const force = -this.stiffness * (this.value - this.target);
      const damp = -this.damping * this.velocity;
      const accel = force + damp;
      this.velocity += accel * h;
      this.value += this.velocity * h;
    }
    return this.value;
  }
}
