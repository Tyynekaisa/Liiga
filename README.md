# Finnish Hockey League Backend

**Course**: AT00BY21 Palvelintekniikat  
**Author**: Kaisa Juhola  
**Updated**: 6.12.2026  
**Github repository**: [League](https://github.com/Tyynekaisa/Liiga)

## Installation

```bash
npm install
```

## Project structure

```bash
.
│
├── src/
│   ├── db/
│   │   └── pool.ts
│   ├── Game/
│   │   ├── Game.ts
│   │   └── GameRoutes.ts
│   ├── Referee/
│   │   ├── Referee.ts
│   │   └── RefereeRoutes.ts
│   ├── Standing/
│   │   ├── Standing.ts
│   │   └── StandingRoutes.ts
│   ├── Team/
│   │   ├── Team.ts
│   │   └── TeamRoutes.ts
│   └── App.ts
│
├── test/
│   ├── test_games.http
│   ├── test_referees.http
│   ├── test_standings.http
│   └── test_teams.http
│
├── LICENSE
├── package-lock.json
├── package.json
├── README.md
└── tsconfig.json
```

## Queries

- Game
  - GET all games
  - GET games with team id
  - GET games with home team id
  - GET games with date
  - GET games with referee id
- Referee
  - GET all referees
  - GET a referee by id
  - POST a new referee
  - PUT (update) a referee
  - DELETE a referee
- Standing
  - GET standings
  - GET a row from the standings with team name
- Team
  - GET all teams
  - GET a team by name
  - POST a new team
  - PUT (update) a team
  - DELETE a team

## Standings

![standigs](/img/standings.png)

## Teams

![teams](/img/teams.png)
