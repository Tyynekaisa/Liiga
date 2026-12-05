import { Router, Request, Response } from 'express'
import { QueryError, RowDataPacket } from 'mysql2'
import { pool } from '../db/pool'
import { Game } from './Game'

const router = Router()

// GET all games with all data
router.get('/', (req: Request, res: Response) => {
  const queryStr = `
    SELECT
        o.id,
        o.pvm,
        kj.nimi AS kotijoukkue,
        vj.nimi AS vierasjoukkue,
        o.maalit_koti,
        o.maalit_vieras,
        o.tulos,
        CONCAT(t.etunimi, ' ', t.sukunimi) AS tuomari,
        o.katsojat
    FROM Ottelut o
    JOIN Joukkueet kj ON o.kotijoukkue_id = kj.id
    JOIN Joukkueet vj ON o.vierasjoukkue_id = vj.id
    JOIN Tuomarit t ON o.tuomari_id = t.id
  `
  pool.query<RowDataPacket[]>(
    queryStr,
    [process.env.DBTABLE_GAMES],
    (error: QueryError | null, rows: RowDataPacket[]) => {
      if (error) {
        console.error(`Error fetching games: ${error}`)
        res.json([new Game(-1, new Date(), '', '', 0, 0, 'K', '', 0)])
        return
      }
      const games: Game[] = rows.map(
        (row: RowDataPacket) =>
          new Game(
            row.id,
            row.pvm,
            row.kotijoukkue,
            row.vierasjoukkue,
            row.maalit_koti,
            row.maalit_vieras,
            row.tulos,
            row.tuomari,
            row.katsojat,
          ),
      )
      const sortedGames = games.sort((a, b) => a.pvm.getTime() - b.pvm.getTime())
      console.log('\n**************************************************************************************')
      console.log('*                                      OTTELUT                                       *')
      console.log('**************************************************************************************')
      console.log()
      console.log('PVM           KOTIJOUKKUE   VIERASJOUKKUE   MAALIT  TULOS   TUOMARI           KATSOJAT')
      console.log('--------------------------------------------------------------------------------------')
      sortedGames.forEach((t: Game) => console.log(t.toString()))
      console.log('--------------------------------------------------------------------------------------')
      res.json(sortedGames)
    },
  )
})

// GET games with team id
router.get('/:teamId', (req: Request, res: Response) => {
  if (!req.params.teamId) {
    console.error('Missing team ID')
    res.json([new Game(-1, new Date(), '', '', 0, 0, 'K', '', 0)])
    return
  }
  const teamId: number = Number(req.params.teamId)
  const queryStr = `
    SELECT
        o.id,
        o.pvm,
        kj.nimi AS kotijoukkue,
        vj.nimi AS vierasjoukkue,
        j.nimi AS joukkue,
        o.maalit_koti,
        o.maalit_vieras,
        o.tulos,
        CONCAT(t.etunimi, ' ', t.sukunimi) AS tuomari,
        o.katsojat
    FROM Ottelut o
    JOIN Joukkueet kj ON o.kotijoukkue_id = kj.id
    JOIN Joukkueet vj ON o.vierasjoukkue_id = vj.id
    JOIN Joukkueet j ON j.id = ?
    JOIN Tuomarit t ON o.tuomari_id = t.id
    WHERE o.kotijoukkue_id = ? OR o.vierasjoukkue_id = ?
  `
  pool.query<RowDataPacket[]>(queryStr, [teamId, teamId, teamId], (error: QueryError | null, rows: RowDataPacket[]) => {
    if (error) {
      console.error(`Error fetching games for team ${teamId}: ${error}`)
      res.json([new Game(-1, new Date(), '', '', 0, 0, 'K', '', 0)])
      return
    }
    const teamName: string = rows.length > 0 ? rows[0]?.joukkue : 'Unknown Team'
    const games: Game[] = rows.map(
      (row: RowDataPacket) =>
        new Game(
          row.id,
          row.pvm,
          row.kotijoukkue,
          row.vierasjoukkue,
          row.maalit_koti,
          row.maalit_vieras,
          row.tulos,
          row.tuomari,
          row.katsojat,
        ),
    )
    const sortedGames = games.sort((a, b) => a.pvm.getTime() - b.pvm.getTime())
    console.log('\n**************************************************************************************')
    console.log(`*                           OTTELUT JOUKKUEELLE ${teamName.padEnd(37)}*`)
    console.log('**************************************************************************************')
    console.log()
    console.log('PVM           KOTIJOUKKUE   VIERASJOUKKUE   MAALIT  TULOS   TUOMARI           KATSOJAT')
    console.log('--------------------------------------------------------------------------------------')
    sortedGames.forEach((t: Game) => console.log(t.toString()))
    console.log('--------------------------------------------------------------------------------------')
    res.json(sortedGames)
  })
})

// GET games with home team id
router.get('/home/:teamId', (req: Request, res: Response) => {
  if (!req.params.teamId) {
    console.error('Missing team ID')
    res.json([new Game(-1, new Date(), '', '', 0, 0, 'K', '', 0)])
    return
  }
  const teamId: number = Number(req.params.teamId)
  const queryStr = `
    SELECT
        o.id,
        o.pvm,
        kj.nimi AS kotijoukkue,
        vj.nimi AS vierasjoukkue,
        j.nimi AS joukkue,
        o.maalit_koti,
        o.maalit_vieras,
        o.tulos,
        CONCAT(t.etunimi, ' ', t.sukunimi) AS tuomari,
        o.katsojat
    FROM Ottelut o
    JOIN Joukkueet kj ON o.kotijoukkue_id = kj.id
    JOIN Joukkueet vj ON o.vierasjoukkue_id = vj.id
    JOIN Joukkueet j ON j.id = ?
    JOIN Tuomarit t ON o.tuomari_id = t.id
    WHERE o.kotijoukkue_id = ?
  `
  pool.query<RowDataPacket[]>(queryStr, [teamId, teamId], (error: QueryError | null, rows: RowDataPacket[]) => {
    if (error) {
      console.error(`Error fetching games for team ${teamId}: ${error}`)
      res.json([new Game(-1, new Date(), '', '', 0, 0, 'K', '', 0)])
      return
    }
    const teamName: string = rows.length > 0 ? rows[0]?.joukkue : 'Unknown Team'
    const games: Game[] = rows.map(
      (row: RowDataPacket) =>
        new Game(
          row.id,
          row.pvm,
          row.kotijoukkue,
          row.vierasjoukkue,
          row.maalit_koti,
          row.maalit_vieras,
          row.tulos,
          row.tuomari,
          row.katsojat,
        ),
    )
    const sortedGames = games.sort((a, b) => a.pvm.getTime() - b.pvm.getTime())
    console.log('\n**************************************************************************************')
    console.log(`*                                      ${teamName.padEnd(46)}*`)
    console.log('*                                    KOTIOTTELUT                                     *')
    console.log('**************************************************************************************')
    console.log()
    console.log('PVM           KOTIJOUKKUE   VIERASJOUKKUE   MAALIT  TULOS   TUOMARI           KATSOJAT')
    console.log('--------------------------------------------------------------------------------------')
    sortedGames.forEach((t: Game) => console.log(t.toString()))
    console.log('--------------------------------------------------------------------------------------')
    res.json(sortedGames)
  })
})

export default router
