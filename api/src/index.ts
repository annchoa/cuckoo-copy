import { createHandler } from './handler'
import { createFileStorage } from './timerStorage'

const port = Number(process.env.PORT ?? 4100)
const timerFile = process.env.TIMER_FILE ?? 'data/timer.json'

Bun.serve({ port, fetch: createHandler(Date.now, createFileStorage(timerFile)) })
console.log(`api listening on port ${port}, timer file ${timerFile}`)
