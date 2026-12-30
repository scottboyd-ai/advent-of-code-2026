import * as fs from 'fs'


    const now = Date.now()

const input = fs.readFileSync('./input.txt', 'utf8')
const commands = input.split('')

const letterCount: {[key: string]: number} = {
    'r': 0,
    'o': 0,
    'y': 0,
    'g': 0,
    'b': 0,
    'v': 0
}
for (const command of commands) {
    letterCount[command]++
}

console.log((letterCount['r'] * 6) + 5 + ((letterCount['v'] - 1) * 6) + 5 + ((letterCount['b'] - 1) * 6) + 5 + ((letterCount['g'] - 1) * 6) + 5 + ((letterCount['y'] - 1) * 6) + 5 + ((letterCount['o'] - 1) * 6))

    console.log(`time: ${Date.now() - now}`)
