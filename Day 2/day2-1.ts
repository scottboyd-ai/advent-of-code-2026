import * as fs from 'fs'


    const now = Date.now()

const values: {[key: string]: number} = {
    'r': 0,
    'o': 1,
    'y': 2,
    'g': 3,
    'b': 4,
    'v': 5
}

const distanceToLetter = (startingLetter: string, targetLetter: string) => {
    const startLetterValue = values[startingLetter];
    const targetLetterValue = values[targetLetter];

    if (targetLetterValue <= startLetterValue) {
        return 6 - (startLetterValue - targetLetterValue);
    }
    return targetLetterValue - startLetterValue
}

const input = fs.readFileSync('./input.txt', 'utf8')
const commands = input.split('')
let totalDistance = 0
let startingLetter = 'r'
for (const command of commands) {
    totalDistance += distanceToLetter(startingLetter, command)
    startingLetter = Object.keys(values)[values[command]]
}

console.log(totalDistance)

    console.log(`time: ${Date.now() - now}`)
