import * as fs from 'fs'

let data = fs.readFileSync('input.txt', 'utf-8')

let lines = data.split('\n')

const InstructionTypeEnum = {
    AT: 'at',
    FROM: 'from',
    BETWEEN: 'between'
}

const now = Date.now()

type Coefficient = {[key: string]: number}
type Vector = {constant: number, coefficient: Coefficient}
const points: {[key: string]: {x: Vector, y: Vector}} = {}

const formVector = (constant: number, coefficients: [string, number][]) => {
    const coefficient: Coefficient = {}
    for (const c of coefficients) {
        coefficient[c[0]] = c[1]
    }
    return {constant, coefficient}
}

for (const line of lines) {
    const firstSplit = line.split(' is ')
    const instructionLetter = firstSplit[0]
    const details = firstSplit[1]
    if (details.includes(InstructionTypeEnum.AT)) {
        const coords = details.split(`${InstructionTypeEnum.AT} `)[1].split(',')
        points[line] = {
            x: formVector(parseInt(coords[0]), [[instructionLetter, -1]]),
            y: formVector(parseInt(coords[1]), [[instructionLetter, -1]])
        }
    } else if (details.includes(InstructionTypeEnum.FROM)) {
        const secondSplit = details.split(` ${InstructionTypeEnum.FROM} `)
        const coords = secondSplit[0].split(',')
        const reference = secondSplit[1]
        points[line] = {
            x: formVector(parseInt(coords[0]), [[reference, 1], [instructionLetter, -1]]),
            y: formVector(parseInt(coords[1]), [[reference, 1], [instructionLetter, -1]])
        }
    } else if (details.includes(InstructionTypeEnum.BETWEEN)) {
        const secondSplit = details.split(`${InstructionTypeEnum.BETWEEN} `)[1]
        const refs = secondSplit.split(' and ')
        const refOne = refs[0]
        const refTwo = refs[1]
        points[line] = {
            x: formVector(0, [[refOne, 0.5], [refTwo, 0.5], [instructionLetter, -1]]),
            y: formVector(0, [[refOne, 0.5], [refTwo, 0.5], [instructionLetter, -1]])
        }

    }

}

const removePoint = (target: Vector, source: Vector, key: string) => {
    const mult = target.coefficient[key] / source.coefficient[key]
    target.constant = target.constant - (mult * source.constant)
    for (const k of Object.keys(source.coefficient)) {
        target.coefficient[k] = (target.coefficient[k] ? target.coefficient[k] : 0) - (mult * source.coefficient[k])
        if (target.coefficient[k] === 0) {
            delete target.coefficient[k]
        }
    }
    delete target.coefficient[key]

}

// For each point, we want to look at all the coefficients, then determine if those coefficients are found somewhere else
for (const [line, point] of Object.entries(points)) {
    // Each point may have multiple coefficients
    const pointKeys = Object.keys(point.x.coefficient)
    if (!pointKeys.length) {
        continue
    }
    const firstKey = pointKeys[0]

    // Loop over the points (ignore if it's the same line)
    for (const [cLine, cPoint] of Object.entries(points)) {
        if (cLine !== line && cPoint.x.coefficient[firstKey]) {
            // When we have a match, we want to substitute the new key for the old one
            removePoint(cPoint.x, point.x, firstKey)
            removePoint(cPoint.y, point.y, firstKey)
        }

    }

}

for (const line of Object.values(points)) {
    if (line.x.coefficient["X"]) {
        console.log(`${line.x.constant},${line.y.constant}`)
        break
    }
}


console.log(Date.now() - now)

