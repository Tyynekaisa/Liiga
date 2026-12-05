import { Router, Request, Response } from 'express'
import { QueryError, RowDataPacket } from 'mysql2'
import { pool } from '../db/pool'
import { Standing } from './Standing'

const router = Router()

router.get('/', (req: Request, res: Response) => {
  const queryStr = `
    SELECT
        j.nimi,
        COUNT(*) AS ottelut,
        SUM(CASE WHEN s.pisteet = 3 THEN 1 ELSE 0 END) AS voitot,
        SUM(CASE WHEN s.pisteet = 1 THEN 1 ELSE 0 END) AS tasapelit,
        SUM(CASE WHEN s.pisteet = 0 THEN 1 ELSE 0 END) AS tappiot,
        SUM(s.tehdyt) AS tehdyt_maalit,
        SUM(s.paastetyt) AS paastetyt_maalit,
        SUM(s.tehdyt - s.paastetyt) AS maaliero,
        SUM(s.pisteet) AS pisteet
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
    ORDER BY pisteet DESC, maaliero DESC;
`

  pool.query<RowDataPacket[]>(queryStr, (error: QueryError | null, rows: RowDataPacket[]) => {
    if (error) {
      console.error(`Error fetching standings: ${error}`)
      res.json([new Standing('Error Team', 0, '0', '0', '0', '0', '0', '0', '0')])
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
          row.tehdyt_maalit,
          row.paastetyt_maalit,
          row.maaliero,
          row.pisteet,
        ),
    )

    console.log('\n*************************************************************')
    console.log('*                      SARJATAULUKKO                        *')
    console.log('*************************************************************')
    console.log()
    console.log('JOUKKUE          O     V     T     H     TM    PM    ME    P')
    console.log('-------------------------------------------------------------')
    standings.forEach((s: Standing) => console.log(s.toString()))
    console.log('-------------------------------------------------------------')
    res.json(standings)
  })
})

export default router
