export class Team {
  constructor(
    public id: number = 0,
    public nimi: string = 'Joukkue',
    public kotipaikka: string = 'Kaupunki',
    public perustamisvuosi: number = 2026,
    public kotikentta: string = 'Kenttä',
  ) {}
  public toString(): string {
    return `${this.nimi.padEnd(12)} ${this.kotipaikka.padEnd(15)} ${this.perustamisvuosi.toString().padEnd(17)} ${this.kotikentta}`
  }
}
