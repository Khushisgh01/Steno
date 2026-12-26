import { env } from './config/env.js'
import app from './app.js'

app.listen(env.port, () => {
  console.log(`Steno server [${env.nodeEnv}] running on http://localhost:${env.port}`)
})
