import { Router, Request, Response } from 'express'
import { QueryError, RowDataPacket } from 'mysql2'
import { pool } from '../db/pool'
import { Game } from './Game'

const router = Router()

// GET all games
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
        console.log(`Tapahtui virhe haettaessa otteluita: ${error}`)
        res.status(500).json({ error: 'Internal server error' })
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
  const teamId: number = Number(req.params.teamId)
  if (!teamId) {
    console.log(`Virheellinen ID: ${req.params.teamId}`)
    console.log('ID:n täytyy olla numero!')
    res.status(400).json({ error: 'Invalid id syntax' })
    return
  }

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
      console.error(`Tapahtui virhe haettaessa otteluita joukkueelle ${teamId}: ${error}`)
      res.status(500).json({ error: 'Internal server error' })
      return
    }
    if (rows.length > 0) {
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
    } else {
      console.log('Joukkuetta tai otteluita ei löytynyt.')
      res.status(404).json({ error: 'Team or games not found' })
    }
  })
})

// GET games with home team id
router.get('/home/:teamId', (req: Request, res: Response) => {
  const teamId: number = Number(req.params.teamId)
  if (!teamId) {
    console.log(`Virheellinen ID: ${req.params.teamId}`)
    console.log('ID:n täytyy olla numero!')
    res.status(400).json({ error: 'Invalid id syntax' })
    return
  }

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
      console.error(`Tapahtui virhe haettaessa otteluita joukkueelle ${teamId}: ${error}`)
      res.status(500).json({ error: 'Internal server error' })
      return
    }
    if (rows.length > 0) {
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
    } else {
      console.log('Joukkuetta tai otteluita ei löytynyt.')
      res.status(404).json({ error: 'Team or games not found' })
    }
  })
})

// GET games for specific date
router.get('/date/:date', (req: Request, res: Response) => {
  const date = req.params.date as string
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/

  if (!dateRegex.test(date)) {
    console.error(`Virheellinen päivämäärä: ${req.params.date}`)
    console.log('Päivämäärän täytyy olla muodossa vvvv-kk-pp!')
    res.status(400).json({ error: 'Invalid date syntax' })
    return
  }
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
    WHERE o.pvm = ?
  `
  pool.query<RowDataPacket[]>(queryStr, [date], (error: QueryError | null, rows: RowDataPacket[]) => {
    if (error) {
      console.error(`Tapahtui virhe haettaessa otteluita`)
      res.status(500).json({ error: 'Internal server error' })
      return
    }
    if (rows.length > 0) {
      const [year, month, day] = date.split('-')
      const fiDate = `${day}.${month}.${year}`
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
      console.log('\n**************************************************************************************')
      console.log(`*                                OTTELUT ${fiDate.padEnd(44)}*`)
      console.log('**************************************************************************************')
      console.log()
      console.log('PVM           KOTIJOUKKUE   VIERASJOUKKUE   MAALIT  TULOS   TUOMARI           KATSOJAT')
      console.log('--------------------------------------------------------------------------------------')
      games.forEach((t: Game) => console.log(t.toString()))
      console.log('--------------------------------------------------------------------------------------')
      res.json(games)
    } else {
      console.log('Otteluita ei löytynyt.')
      res.status(404).json({ error: 'Games not found' })
    }
  })
})

// GET games for referee
router.get('/referee/:id', (req: Request, res: Response) => {
  const refId: number = Number(req.params.id)
  if (!refId) {
    console.log(`Virheellinen ID: ${req.params.id}`)
    console.log('ID:n täytyy olla numero!')
    res.status(400).json({ error: 'Invalid id syntax' })
    return
  }
  const queryStr: string = `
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
    WHERE t.id = ?
  `
  pool.query<RowDataPacket[]>(queryStr, [refId], (error: QueryError | null, rows: RowDataPacket[]) => {
    if (error) {
      console.error(`Tapahtui virhe haettaessa otteluita tuomarille ${refId}: ${error}`)
      res.status(500).json({ error: error.code })
      return
    }
    if (rows.length > 0) {
      const refereeName: string = rows.length > 0 ? rows[0]?.tuomari : 'Tuntematon tuomari'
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
      console.log(`*                                    OTTELUT                                         *`)
      console.log(`*                            TUOMARINA ${refereeName.padEnd(46)}*`)
      console.log('**************************************************************************************')
      console.log()
      console.log('PVM           KOTIJOUKKUE   VIERASJOUKKUE   MAALIT  TULOS   TUOMARI           KATSOJAT')
      console.log('--------------------------------------------------------------------------------------')
      sortedGames.forEach((t: Game) => console.log(t.toString()))
      console.log('--------------------------------------------------------------------------------------')
      res.json(sortedGames)
    } else {
      console.log('Tuomaria tai otteluita ei löytynyt.')
      res.status(404).json({ error: 'Referee or games not found' })
    }
  })
})

export default router
