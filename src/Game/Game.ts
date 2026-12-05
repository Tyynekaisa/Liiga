export class Game {
  constructor(
    public id: number = 0,
    public pvm: Date = new Date(),
    public kotijoukkue: string = '',
    public vierasjoukkue: string = '',
    public maalit_koti: number = 0,
    public maalit_vieras: number = 0,
    public tulos: string = 'K',
    public tuomari: string = '',
    public katsojat: number = 0,
  ) {}
  public toString(): string {
    return `${this.pvm.toLocaleDateString('fi-FI').padEnd(13)} ${this.kotijoukkue.padEnd(13)} ${this.vierasjoukkue.padEnd(15)} ${this.maalit_koti.toString()}-${this.maalit_vieras.toString().padEnd(5)} ${this.tulos.padEnd(7)} ${this.tuomari.padEnd(20)} ${this.katsojat}`
  }
}
