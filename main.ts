import {cpSync, mkdirSync, writeFileSync, existsSync} from 'node:fs'
import {join} from 'node:path'
import {buildDossier} from './vendor/makefun-game.ts'

const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output'
for (const folder of ['game','screenshots']) {
  const source = new URL('./'+folder+'/', import.meta.url)
  const destination = join(output,folder)
  mkdirSync(destination,{recursive:true})
  if (existsSync(source)) cpSync(source,destination,{recursive:true})
}
const dossier = buildDossier(output,{
  text_max_bytes:163840, screenshots:{max:4,max_bytes:262144},
  game_max_files:993, game_max_bytes:50331648, game_path_max_bytes:1000
})
writeFileSync(join(output,'dossier.json'), dossier)
