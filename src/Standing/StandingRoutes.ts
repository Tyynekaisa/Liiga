import { Router, Request, Response } from 'express'
import { QueryError, RowDataPacket } from 'mysql2'
import { pool } from '../db/pool'
import { Standing } from './Standing'

const router = Router()

// GET sarjataulukko
router.get('/', (req: Request, res: Response) => {
  const queryStr = `
    SELECT
        j.nimi,
        COUNT(*) AS ottelut,
        SUM(CASE WHEN s.pisteet = 3 THEN 1 ELSE 0 END) AS voitot,
        SUM(CASE WHEN s.pisteet IN (1, 2) THEN 1 ELSE 0 END) AS tasapelit,
        SUM(CASE WHEN s.pisteet = 0 THEN 1 ELSE 0 END) AS tappiot,
        SUM(CASE WHEN s.pisteet = 2 THEN 1 ELSE 0 END) AS lisapisteet,
        SUM(s.tehdyt) AS tehdyt_maalit,
        SUM(s.paastetyt) AS paastetyt_maalit,
        SUM(s.tehdyt - s.paastetyt) AS maaliero,
        SUM(s.pisteet) AS pisteet,
        ROW_NUMBER() OVER (
          ORDER BY pisteet DESC,
             voitot DESC,
             maaliero DESC,
             tehdyt_maalit DESC
        ) AS sijoitus
    FROM Joukkueet j
    JOIN (
        SELECT
            kotijoukkue_id AS joukkue_id,
            maalit_koti AS tehdyt,
            maalit_vieras AS paastetyt,
            CASE
                WHEN tulos = 'K' THEN 3
                WHEN tulos IN ('KJ', 'RLK') THEN 2
                WHEN tulos IN ('VJ', 'RLV') THEN 1
                ELSE 0
            END AS pisteet
        FROM Ottelut

        UNION ALL

        SELECT
            vierasjoukkue_id AS joukkue_id,
            maalit_vieras AS tehdyt,
            maalit_koti AS paastetyt,
            CASE
                WHEN tulos = 'V' THEN 3
                WHEN tulos IN ('VJ', 'RLV') THEN 2
                WHEN tulos IN ('KJ', 'RLK') THEN 1
                ELSE 0
            END AS pisteet
        FROM Ottelut
    ) s ON j.id = s.joukkue_id
    GROUP BY j.id, j.nimi
    ORDER BY pisteet DESC, voitot DESC, maaliero DESC, tehdyt_maalit DESC;
`
  pool.query<RowDataPacket[]>(queryStr, (error: QueryError | null, rows: RowDataPacket[]) => {
    if (error) {
      console.log(`Tapahtui virhe haettaessa sarjataulukkoa: ${error}`)
      res.status(500).json({ error: 'Internal server error' })
      return
    }
    const standings: Standing[] = rows.map(
      (row: RowDataPacket) =>
        new Standing(
          row.nimi,
          row.ottelut,
          row.voitot,
          row.tasapelit,
          row.tappiot,
          row.lisapisteet,
          row.tehdyt_maalit,
          row.paastetyt_maalit,
          row.maaliero,
          row.pisteet,
          row.sijoitus,
        ),
    )

    console.log('\n*******************************************************************')
    console.log('*                         SARJATAULUKKO                           *')
    console.log('*******************************************************************')
    console.log()
    console.log('   JOUKKUE        O     V     T     H    LP    TM    PM    ME    P')
    console.log('-------------------------------------------------------------------')
    standings.forEach((s: Standing) => console.log(s.toString()))
    console.log('-------------------------------------------------------------------')
    res.json(standings)
  })
})

// GET sarjataulukon rivi yksittäisen joukkueen mukaan
router.get('/:teamName', (req: Request, res: Response) => {
  const teamName = req.params.teamName as string

  const queryStr = `
    SELECT * FROM (
      SELECT
          j.nimi,
          COUNT(*) AS ottelut,
          SUM(CASE WHEN s.pisteet = 3 THEN 1 ELSE 0 END) AS voitot,
          SUM(CASE WHEN s.pisteet IN (1, 2) THEN 1 ELSE 0 END) AS tasapelit,
          SUM(CASE WHEN s.pisteet = 0 THEN 1 ELSE 0 END) AS tappiot,
          SUM(CASE WHEN s.pisteet = 2 THEN 1 ELSE 0 END) AS lisapisteet,
          SUM(s.tehdyt) AS tehdyt_maalit,
          SUM(s.paastetyt) AS paastetyt_maalit,
          SUM(s.tehdyt - s.paastetyt) AS maaliero,
          SUM(s.pisteet) AS pisteet,
          ROW_NUMBER() OVER (
            ORDER BY pisteet DESC,
              voitot DESC,
              maaliero DESC,
              tehdyt_maalit DESC
          ) AS sijoitus
      FROM Joukkueet j
      JOIN (
          SELECT
              kotijoukkue_id AS joukkue_id,
              maalit_koti AS tehdyt,
              maalit_vieras AS paastetyt,
              CASE
                  WHEN tulos = 'K' THEN 3
                  WHEN tulos IN ('KJ', 'RLK') THEN 2
                  WHEN tulos IN ('VJ', 'RLV') THEN 1
                  ELSE 0
              END AS pisteet
          FROM Ottelut

          UNION ALL

          SELECT
              vierasjoukkue_id AS joukkue_id,
              maalit_vieras AS tehdyt,
              maalit_koti AS paastetyt,
              CASE
                  WHEN tulos = 'V' THEN 3
                  WHEN tulos IN ('VJ', 'RLV') THEN 2
                  WHEN tulos IN ('KJ', 'RLK') THEN 1
                  ELSE 0
              END AS pisteet
          FROM Ottelut
      ) s ON j.id = s.joukkue_id
      GROUP BY j.id, j.nimi
    ) AS standings
    WHERE nimi = ?;
  `

  pool.query<RowDataPacket[]>(queryStr, [teamName], (error: QueryError | null, rows: RowDataPacket[]) => {
    if (error) {
      console.log(`Tapahtui virhe haettaessa sarjattilannetta: ${error}`)
      res.status(500).json({ error: 'Internal server error' })
      return
    }
    if (rows.length > 0) {
      const standings: Standing[] = rows.map(
        (row: RowDataPacket) =>
          new Standing(
            row.nimi,
            row.ottelut,
            row.voitot,
            row.tasapelit,
            row.tappiot,
            row.lisapisteet,
            row.tehdyt_maalit,
            row.paastetyt_maalit,
            row.maaliero,
            row.pisteet,
            row.sijoitus,
          ),
      )

      console.log('\n*******************************************************************')
      console.log(`*                       SARJATILANNE ${teamName.padEnd(29)}*`)
      console.log('*******************************************************************')
      console.log()
      console.log('SIJOITUS          O     V     T     H     LP    TM    PM    ME    P')
      console.log('-------------------------------------------------------------------')
      console.log(standings[0]?.toString() || `Team with name ${teamName} not found.`)
      console.log('-------------------------------------------------------------------')
      res.json(standings)
    } else {
      console.log('Joukkuetta tai sarjatilannetietoja ei löytynyt.')
      res.status(404).json({ error: 'Team or standings not found' })
    }
  })
})

export default router
