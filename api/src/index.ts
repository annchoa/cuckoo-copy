import { createHandler } from './handler'

const port = Number(process.env.PORT ?? 4100)

Bun.serve({ port, fetch: createHandler(Date.now) })
console.log(`api listening on port ${port}`)
