export class Referee {
  constructor(
    public id: number = 0,
    public sukunimi: string = 'Sukunimi',
    public etunimi: string = 'Etunimi',
    public syntymapaiva: Date = new Date(),
  ) {}
  public toString(): string {
    return `${this.sukunimi.padEnd(14)} ${this.etunimi.padEnd(14)} ${this.syntymapaiva.toLocaleDateString('fi-FI')}`
  }
}
