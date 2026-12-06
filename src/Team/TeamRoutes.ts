import { Router, Request, Response } from 'express'
import { QueryError, ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../db/pool'
import { Team } from './Team'

const router = Router()

// GET all teams
router.get('/', (req: Request, res: Response) => {
  const queryStr: string = 'SELECT * FROM ??'
  pool.query<RowDataPacket[]>(
    queryStr,
    [process.env.DBTABLE_TEAMS],
    (error: QueryError | null, rows: RowDataPacket[]) => {
      if (error) {
        console.error(`Tapahtui virhe haettaessa joukkueita: ${error}`)
        res.status(500).json({ error: 'Internal server error' })
        return
      }
      const teams: Team[] = rows.map(
        (row: RowDataPacket) => new Team(row.id, row.nimi, row.kotipaikka, row.perustamisvuosi, row.kotikentta),
      )
      const sortedTeams = [...teams].sort((a, b) => a.nimi.localeCompare(b.nimi, 'fi'))
      console.log('\n********************************************************************')
      console.log('*                            JOUKKUEET                             *')
      console.log('********************************************************************')
      console.log()
      console.log('NIMI         KOTIPAIKKA      PERUSTAMISVUOSI   KOTIKENTTÄ')
      console.log('--------------------------------------------------------------------')
      sortedTeams.forEach((t: Team) => console.log(t.toString()))
      console.log('--------------------------------------------------------------------')
      res.json(teams)
    },
  )
})

// GET team by name
router.get('/:teamName', (req: Request, res: Response) => {
  const teamName = req.params.teamName as string

  const queryStr: string = 'SELECT * FROM ?? WHERE nimi = ?'
  pool.query<RowDataPacket[]>(
    queryStr,
    [process.env.DBTABLE_TEAMS, teamName],
    (error: QueryError | null, rows: RowDataPacket[]) => {
      if (error) {
        console.log(`Tapahtui virhe haettaessa joukkuetta ${teamName}: ${error}`)
        res.status(500).json({ error: 'Internal server error' })
        return
      }
      if (rows.length > 0) {
        const team: Team = new Team()
        if (rows[0] == null) {
          console.log('Joukkuetta ei löytynyt')
          res.status(404).json({ error: 'Team not found' })
          return
        }
        const row = rows[0]
        team.id = row.id
        team.nimi = row.nimi
        team.kotipaikka = row.kotipaikka
        team.perustamisvuosi = row.perustamisvuosi
        team.kotikentta = row.kotikentta
        console.log('\n********************************************************************')
        console.log(`*                    JOUKKUEEN TIEDOT: ${teamName.padEnd(28)}*`)
        console.log('********************************************************************')
        console.log('\nNIMI         KOTIPAIKKA      PERUSTAMISVUOSI   KOTIKENTTÄ')
        console.log('--------------------------------------------------------------------')
        console.log(team.toString())
        console.log('--------------------------------------------------------------------')
        res.json(team)
      } else {
        console.log('Joukkuetta ei löytynyt')
        res.status(404).json({ error: 'Team not found' })
      }
    },
  )
})

// POST new team
router.post('/', (req: Request, res: Response) => {
  const { nimi, kotipaikka, perustamisvuosi, kotikentta } = req.body
  if (!nimi || !kotipaikka || !perustamisvuosi || !kotikentta) {
    console.log('Uuden joukkueen lisääminen ei onnistunut, tietoja puuttui.')
    console.log(
      `Kentät: nimi(${nimi ? nimi : 'puuttuu'}), kotipaikka(${kotipaikka ? kotipaikka : 'puuttuu'}), perustamisvuosi(${perustamisvuosi ? perustamisvuosi : 'puuttuu'}), kotikentta(${kotikentta ? kotikentta : 'puuttuu'})`,
    )
    res.status(400).json({ error: 'Missing required fields' })
    return
  }
  const queryStr: string = 'INSERT INTO ?? (??, ??, ??, ??) VALUES (?, ?, ?, ?)'
  pool.query<ResultSetHeader>(
    queryStr,
    [
      process.env.DBTABLE_TEAMS,
      'nimi',
      'kotipaikka',
      'perustamisvuosi',
      'kotikentta',
      nimi,
      kotipaikka,
      perustamisvuosi,
      kotikentta,
    ],
    (error: QueryError | null, result: ResultSetHeader) => {
      if (error) {
        console.log(`Tapahtui virhe lisättäessä uutta joukkuetta: ${error}`)
        res.status(500).json({ error: 'Internal server error' })
        return
      }
      console.log(`\nUusi joukkue lisätty:`)
      console.log(
        `ID: ${result.insertId}, Nimi: ${nimi}, Kotipaikka: ${kotipaikka}, Perustamisvuosi: ${perustamisvuosi}, Kotikenttä: ${kotikentta}`,
      )
      res.status(201).json({ id: result.insertId, nimi, kotipaikka, perustamisvuosi, kotikentta })
    },
  )
})

// PUT update team by id
router.put('/:id', (req: Request, res: Response) => {
  const teamId: number = Number(req.params.id)
  if (!teamId) {
    console.log(`Virheellinen ID: ${req.params.id}`)
    console.log('ID:n täytyy olla numero!')
    res.status(400).json({ error: 'Invalid team ID' })
    return
  }
  const { nimi, kotipaikka, perustamisvuosi, kotikentta } = req.body
  if (!nimi || !kotipaikka || !perustamisvuosi || !kotikentta) {
    console.log(
      `Kentät: nimi(${nimi ? nimi : 'puuttuu'}), kotipaikka(${kotipaikka ? kotipaikka : 'puuttuu'}), perustamisvuosi(${perustamisvuosi ? perustamisvuosi : 'puuttuu'}), kotikentta(${kotikentta ? kotikentta : 'puuttuu'})`,
    )
    res.status(400).json({ error: 'Missing required fields' })
    return
  }

  const queryStr: string = 'UPDATE ?? SET ?? = ?, ?? = ?, ?? = ?, ?? = ? WHERE id = ?'
  pool.query<ResultSetHeader>(
    queryStr,
    [
      process.env.DBTABLE_TEAMS,
      'nimi',
      nimi,
      'kotipaikka',
      kotipaikka,
      'perustamisvuosi',
      perustamisvuosi,
      'kotikentta',
      kotikentta,
      teamId,
    ],
    (error: QueryError | null, result: ResultSetHeader) => {
      if (error) {
        console.error(`Joukkueen päivityksessä tapahtui virhe: ${error}`)
        res.status(500).json({ error: 'Internal server error' })
        return
      }
      if (result.affectedRows > 0) {
        console.log(`\nJoukkueen tiedot päivitetty:`)
        console.log(
          `ID: ${teamId}, Nimi: ${nimi}, Kotipaikka: ${kotipaikka}, Perustamisvuosi: ${perustamisvuosi}, Kotikenttä: ${kotikentta}`,
        )
        res.json({ id: teamId, nimi, kotipaikka, perustamisvuosi, kotikentta })
      } else {
        console.log(`Joukkuetta (ID: ${teamId}) ei löydy`)
        res.status(404).json({ error: 'Team not found' })
      }
    },
  )
})

// DELETE a team by id
router.delete('/:id', (req: Request, res: Response) => {
  const teamId: number = Number(req.params.id)
  if (!teamId) {
    console.log(`Virheellinen ID: ${req.params.id}`)
    console.log('ID:n täytyy olla numero!')
    res.status(400).json({ error: 'Invalid id syntax' })
    return
  }

  const queryStr: string = 'DELETE FROM ?? WHERE id = ?'

  pool.query<ResultSetHeader>(
    queryStr,
    [process.env.DBTABLE_TEAMS, teamId],
    (error: QueryError | null, result: ResultSetHeader) => {
      if (error) {
        console.error(`Joukkueen poistamisessa tapahtui virhe.`)
        res.status(500).json({ error: error.code })
        return
      }
      if (result.affectedRows > 0) {
        console.log(`Joukkue ID: ${teamId} poistettu!`)
        res.status(200).json({ message: 'Team deleted successfully' })
      } else {
        console.log(`Joukkuetta (ID: ${teamId}) ei löydy.`)
        res.status(404).json({ error: 'Team not found' })
      }
    },
  )
})

export default router
