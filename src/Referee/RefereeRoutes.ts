import { Router } from 'express'
import { QueryError, ResultSetHeader, RowDataPacket } from 'mysql2'
import { pool } from '../db/pool'
import { Referee } from './Referee'

const router = Router()

// GET all referees
router.get('/', (req, res) => {
  const queryStr: string = 'SELECT * FROM ??'
  pool.query<RowDataPacket[]>(
    queryStr,
    [process.env.DBTABLE_REF],
    (error: QueryError | null, rows: RowDataPacket[]) => {
      if (error) {
        console.error(`Error fetching referees: ${error}`)
        res.status(500).json({ error: 'Internal server error' })
        return
      }
      const referees: Referee[] = rows.map(
        (row: RowDataPacket) => new Referee(row.id, row.sukunimi, row.etunimi, row.syntymapaiva),
      )
      console.log('\n*******************************************')
      console.log('*                TUOMARIT                 *')
      console.log('*******************************************')
      console.log()
      console.log('SUKUNIMI       ETUNIMI        SYNTYMÄAIKA')
      console.log('------------------------------------------')
      referees.forEach((r: Referee) => console.log(r.toString()))
      console.log('------------------------------------------')
      res.json(referees)
    },
  )
})

// GET a referee by ID
router.get('/:id', (req, res) => {
  if (!req.params.id) {
    res.status(400).json({ error: 'Missing referee ID' })
    return
  }
  const refereeId: number = Number(req.params.id)
  const queryStr: string = 'SELECT * FROM ?? WHERE id = ?'
  pool.query<RowDataPacket[]>(
    queryStr,
    [process.env.DBTABLE_REF, refereeId],
    (error: QueryError | null, rows: RowDataPacket[]) => {
      if (error) {
        console.error(`Error fetching referee: ${error}`)
        res.status(500).json({ error: 'Internal server error' })
        return
      }
      if (rows.length > 0) {
        const referee: Referee = new Referee()
        if (rows[0] == null) {
          res.status(404).json({ error: 'Referee not found' })
          return
        }
        const row = rows[0]
        referee.id = row.id
        referee.sukunimi = row.sukunimi
        referee.etunimi = row.etunimi
        referee.syntymapaiva = row.syntymapaiva
        console.log('\n*******************************************')
        console.log(`*               TUOMARI id: ${refereeId.toString().padEnd(14)}*`)
        console.log('*******************************************')
        console.log('\nSUKUNIMI       ETUNIMI        SYNTYMÄAIKA')
        console.log('------------------------------------------')
        console.log(referee.toString())
        console.log('------------------------------------------')
        res.json(referee)
      } else {
        console.log('Referee not found')
        res.status(404).json(new Referee(-1, 'NotFound', 'NotFound', new Date()))
      }
    },
  )
})

// POST a new referee
router.post('/', (req, res) => {
  const { sukunimi, etunimi, syntymapaiva } = req.body
  if (!sukunimi || !etunimi || !syntymapaiva) {
    console.log(
      `Missing field(s): sukunimi(${sukunimi ? sukunimi : 'missing'}), etunimi(${etunimi ? etunimi : 'missing'}), syntymapaiva(${syntymapaiva ? syntymapaiva : 'missing'})`,
    )
    res.status(400).json({ error: 'Missing required fields' })
    return
  }
  const queryStr: string = 'INSERT INTO ?? (??, ??, ??) VALUES (?, ?, ?)'
  pool.query<ResultSetHeader>(
    queryStr,
    [process.env.DBTABLE_REF, 'sukunimi', 'etunimi', 'syntymapaiva', sukunimi, etunimi, syntymapaiva],
    (error: QueryError | null, result: ResultSetHeader) => {
      if (error) {
        console.error(`Error adding referee: ${error}`)
        res.status(500).json({ error: error.code })
        return
      }
      console.log(
        `${result.affectedRows ? 'Inserted' : 'Did not insert'} a referee, affected rows: ${result.affectedRows}`,
      )
      res.status(201).json({ id: result.insertId, sukunimi, etunimi, syntymapaiva })
    },
  )
})

// PUT (update) a referee by ID
router.put('/:id', (req, res) => {
  const refereeId: number = Number(req.params.id)
  const { sukunimi, etunimi, syntymapaiva } = req.body

  if (!sukunimi || !etunimi || !syntymapaiva) {
    console.log(
      `Missing field(s): sukunimi(${sukunimi ? sukunimi : 'missing'}), etunimi(${etunimi ? etunimi : 'missing'}), syntymapaiva(${syntymapaiva ? syntymapaiva : 'missing'})`,
    )
    res.status(400).json({ error: 'Missing required fields' })
    return
  }

  const queryStr: string = 'UPDATE ?? SET ?? = ?, ?? = ?, ?? = ? WHERE id = ?'
  pool.query<ResultSetHeader>(
    queryStr,
    [process.env.DBTABLE_REF, 'sukunimi', sukunimi, 'etunimi', etunimi, 'syntymapaiva', syntymapaiva, refereeId],
    (error: QueryError | null, result: ResultSetHeader) => {
      if (error) {
        console.error(`Error updating referee: ${error}`)
        res.status(500).json({ error: 'Internal server error' })
        return
      }
      if (result.affectedRows > 0) {
        console.log(`Referee updated with ID: ${refereeId}`)
        res.status(200).json({ id: refereeId, sukunimi, etunimi, syntymapaiva })
      } else {
        console.log(`Referee not found with ID: ${refereeId}`)
        res.status(404).json({ error: 'Referee not found' })
      }
    },
  )
})

// DELETE a referee by ID
router.delete('/:id', (req, res) => {
  const refereeId: number = Number(req.params.id)
  const queryStr: string = 'DELETE FROM ?? WHERE id = ?'

  pool.query<ResultSetHeader>(
    queryStr,
    [process.env.DBTABLE_REF, refereeId],
    (error: QueryError | null, result: ResultSetHeader) => {
      if (error) {
        console.error(`Error deleting referee: ${error}`)
        res.status(500).json({ error: error.code })
        return
      }
      if (result.affectedRows > 0) {
        console.log(`Referee deleted with ID: ${refereeId}`)
        res.status(200).json({ message: 'Referee deleted successfully' })
      } else {
        console.log(`Referee not found with ID: ${refereeId}`)
        res.status(404).json({ error: 'Referee not found' })
      }
    },
  )
})

export default router
