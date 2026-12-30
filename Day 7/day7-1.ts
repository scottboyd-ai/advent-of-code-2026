import * as fs from 'fs'

const now = Date.now()

const data = fs.readFileSync('input.txt', 'utf-8')

const lines = data.split('\n')

const instructions: { [key: string]: { x: number, y: number } } = {}
let cantSolve: string[] = []
let whatToRead = lines

let allAccountedFor = false

while (!allAccountedFor) {
    allAccountedFor = true
    cantSolve = []
    for (const line of whatToRead) {
        const goodStuff = line.split(' is ');

        const instructionLetter = goodStuff[0];

        if (goodStuff[1].includes("at")) {
            const coords = goodStuff[1].split('at ')[1].split(',')
            instructions[instructionLetter] = {x: parseInt(coords[0]), y: parseInt(coords[1])}
        } else if (goodStuff[1].includes("from")) {
            const reference = goodStuff[1].split(' from ')[1]
            if (instructions[reference]) {
                const coords = goodStuff[1].split(' from ')[0].split(',')
                let x = parseInt(coords[0])
                let y = parseInt(coords[1])
                instructions[instructionLetter] = {x: instructions[reference].x + x, y: instructions[reference].y + y}
            } else {
                cantSolve.push(line)
                allAccountedFor = false
            }
        } else if (goodStuff[1].includes("between")) {
            const refOne = goodStuff[1].split(' and ')[1]
            const refTwo = goodStuff[1].split('between ')[1].split(' and ')[0]

            if (instructions[refOne] && instructions[refTwo]) {
                instructions[instructionLetter] = {
                    x: (instructions[refOne].x + instructions[refTwo].x) / 2,
                    y: (instructions[refOne].y + instructions[refTwo].y) / 2
                }
            } else {
                cantSolve.push(line)
                allAccountedFor = false
            }
        }
    }
    whatToRead = cantSolve

    if (instructions["SHOVEL"]) {
        break
    }
}

if (instructions["SHOVEL"]) {
    console.log(instructions["SHOVEL"])
} else {
    console.log('whoops')
}

console.log(`time: ${Date.now() - now}`)
