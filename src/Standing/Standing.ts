export class Standing {
  constructor(
    public nimi: string,
    public ottelut: number,
    public voitot: string,
    public tasapelit: string,
    public tappiot: string,
    public lisapisteet: string,
    public tehdyt_maalit: string,
    public paastetyt_maalit: string,
    public maaliero: string,
    public pisteet: string,
    public sijoitus: number,
  ) {}
  public toString(): string {
    return `${this.sijoitus.toString().padStart(2, ' ')} ${this.nimi.padEnd(13)} ${this.ottelut.toString().padEnd(5)} ${this.voitot.padEnd(5)} ${this.tasapelit.padEnd(5)} ${this.tappiot.padEnd(5)} ${this.lisapisteet.padEnd(5)} ${this.tehdyt_maalit.padEnd(5)} ${this.paastetyt_maalit.padEnd(5)} ${this.maaliero.padEnd(5)} ${this.pisteet.padEnd(5)}`
  }
}
