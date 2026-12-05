import express, { Express, Request, Response } from 'express'
import dotenv from 'dotenv'
import teamRoutes from './Team/TeamRoutes'
import refereeRoutes from './Referee/RefereeRoutes'
import gameRoutes from './Game/GameRoutes'
import standingRoutes from './Standing/StandingRoutes'

dotenv.config()

const app: Express = express()

app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Routes
app.use('/api/teams', teamRoutes) // Joukkueet
app.use('/api/referees', refereeRoutes) // Tuomarit
app.use('/api/games', gameRoutes) // Ottelut
app.use('/', standingRoutes) // Sarjataulukko

// Start the server
const port = process.env.SERVERPORT || 3000
app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
})
