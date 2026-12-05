import { Router, Request, Response } from 'express'
import { QueryError, RowDataPacket } from 'mysql2'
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
        console.error(`Error fetching teams: ${error}`)
        res.json([new Team(-1, 'Error Team', 'Error City', 2026, 'Error Arena')])
        return
      }
      const teams: Team[] = rows.map(
        (row: RowDataPacket) => new Team(row.id, row.nimi, row.kotipaikka, row.perustamisvuosi, row.kotikentta),
      )
      console.log('\n********************************************************************')
      console.log('*                            JOUKKUEET                             *')
      console.log('********************************************************************')
      console.log()
      console.log('NIMI         KOTIPAIKKA      PERUSTAMISVUOSI   KOTIKENTTÄ')
      console.log('--------------------------------------------------------------------')
      teams.forEach((t: Team) => console.log(t.toString()))
      console.log('--------------------------------------------------------------------')
      res.json(teams)
    },
  )
})

// GET team by id
router.get('/:id', (req: Request, res: Response) => {
  if (!req.params.id) {
    res.json(new Team(-2, 'NoID', 'NoID', 2026, 'NoID'))
    return
  }
  const teamId: number = Number(req.params.id)
  const queryStr: string = 'SELECT * FROM ?? WHERE id = ?'
  pool.query<RowDataPacket[]>(
    queryStr,
    [process.env.DBTABLE_TEAMS, teamId],
    (error: QueryError | null, rows: RowDataPacket[]) => {
      if (error) {
        console.error(`Error fetching team: ${error}`)
        res.status(500).json({ error: 'Internal server error' })
        return
      }
      if (rows.length > 0) {
        const team: Team = new Team()
        if (rows[0] == null) {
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
        console.log(`*                        JOUKKUE id: ${teamId.toString().padEnd(30)}*`)
        console.log('********************************************************************')
        console.log('\nNIMI         KOTIPAIKKA      PERUSTAMISVUOSI   KOTIKENTTÄ')
        console.log('--------------------------------------------------------------------')
        console.log(team.toString())
        console.log('--------------------------------------------------------------------')
        res.json(team)
      } else {
        console.log('Team not found')
        res.json(new Team(-1, 'NotFound', 'NotFound', 2026, 'NotFound'))
      }
    },
  )
})

export default router
