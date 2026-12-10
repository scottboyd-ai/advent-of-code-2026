import * as fs from 'fs'

let data = fs.readFileSync('input.txt', 'utf-8')

let lines = data.split('\n')

// const instructions: { [key: string]: { x: number, y: number } } = {}
// let cantSolve: string[] = []
// let whatToRead = lines
//
// type Between = { instructionUnknown: boolean, refOneUnknown: boolean, refTwoUnknown: boolean, refs: string[][] }
//
// let allAccountedFor = false
// // const allBetweens: string[][] = []
// const allBetweens: { [key: string]: Between } = {}
// const allFroms: { [key: string]: { [key: string]: { x: number, y: number } } } = {}
// let lastSize = 0
//
// const duplicates: string[][] = []
//
// // When you see key, replace with value
// const replaced: { [key: string]: string } = {}
//
// const needs: { [key: string]: string[] } = {}
//
// // const onlyOne = []
// // const noRef = []
//
enum InstructionTypeEnum {
    AT = 'at',
    FROM = 'from',
    BETWEEN = 'between'
}
//
//
// // type InstructionType = keyof typeof InstructionTypeEnum
//
// type ParsedLine = {
//     type: InstructionTypeEnum,
//     x: number,
//     y: number,
//     relativeX: number,
//     relativeY: number,
//     relativeKey: string
//     refOne: string,
//     refTwo: string
// }
//
// let parsedLines: {[key: string]: ParsedLine[]} = {}
//
// // Key is X(coord)Y(coord), value is first instruction we found with it
// const coordinateMap: { [key: string]: string } = {}
// // Key is InstructionLetter|(coord)(coord), value is first instruction we found with it
// // Make sure to check the inverse as well
// const relativeMap: { [key: string]: string } = {}
//
// // Key is RefOne|RefTwo, value is first instruction we found with it
// // Be sure to check inverse
// const betweenMap: { [key: string]: string } = {}
// const inverseBetweenMap: {[key: string]: string} = {}
//
// let samePoints: {[key: string]: string[]} = {}



// New plan
// For each line, we're going to build up a thing
// If X is dx(A), dy(A) FROM another point A, X.x = A.x + dx(A), and X.y = A.y + dy(A)
// If A is between C and D, A.x = (C.x + D.x)/2, A.y = (C.y + D.y)/2
// We can then substitute that in, so X.x = ((C.x + D.x)/2) + dx(A)
// If we get a position for C, it becomes X.x = ((14 + D.x)/2) + dx(A) (everywhere)

// The trick now is that I may have the math equation, but I'm not sure how to write that in code
// Let's just try writing it out and see what happens


// The numbers end up being in the form of 7 + dx + 0.5·D.x, so we should break it up into its parts
// Constants and coefficients
// constant + sum(coeff * point) = 0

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



// const main = () => {
//     while (!allAccountedFor) {
//         let linesCopy: string[] = []
//         allAccountedFor = true;
//         for (const line of lines) {
//             const goodStuff = line.split(' is ');
//             const instructionLetter = goodStuff[0]
//             const defaultInstruction = {
//                 type: [],
//                 x: -1,
//                 y: -1,
//                 refOne: '',
//                 refTwo: '',
//                 relativeKey: '',
//                 relativeX: Infinity,
//                 relativeY: Infinity
//             }
//             const instruction = goodStuff[1]
//             if (instruction.includes(InstructionTypeEnum.AT)) {
//                 const coords = goodStuff[1].split('at ')[1].split(',')
//                 const coordinateMapStr = `X${coords[0]}Y${coords[1]}`
//                 if (!coordinateMap[coordinateMapStr]) {
//                     if (!parsedLines[instructionLetter]) {
//                         parsedLines[instructionLetter] = []
//                     }
//
//                     parsedLines[instructionLetter].push(
//                         {
//                             ...defaultInstruction,
//                             type: InstructionTypeEnum.AT,
//                             x: parseInt(coords[0]),
//                             y: parseInt(coords[1]),
//                         }
//                     );
//                     coordinateMap[coordinateMapStr] = instructionLetter
//                     instructions[instructionLetter] = {x: parseInt(coords[0]), y: parseInt(coords[1])}
//                     allAccountedFor = false
//                 }
//             } else if (instruction.includes(InstructionTypeEnum.FROM)) {
//                 const reference = instruction.split(' from ')[1]
//                 const coords = instruction.split(' from ')[0].split(',')
//                 let x = parseInt(coords[0])
//                 let y = parseInt(coords[1])
//                 const relativeStr = `${reference}|${coords[0]}|${coords[1]}`
//                 const inverseRelativeStr = `${instructionLetter}|${x * -1}|${y * -1}`
//                 if (!(relativeMap[relativeStr] || relativeMap[inverseRelativeStr])) {
//
//                     if (instructions[reference] && !instructions[instructionLetter]) {
//                         instructions[instructionLetter] = {
//                             x: instructions[reference].x + x,
//                             y: instructions[reference].y + y
//                         }
//                     } else if (instructions[instructionLetter] && !instructions[reference]) {
//                         instructions[reference] = {
//                             x: instructions[instructionLetter].x - x,
//                             y: instructions[instructionLetter].y - y
//                         }
//                     }
//                     if (!parsedLines[instructionLetter]) {
//                         parsedLines[instructionLetter] = []
//                     }
//                     parsedLines[instructionLetter].push({
//                         ...defaultInstruction,
//                         type: InstructionTypeEnum.FROM,
//                         relativeX: parseInt(coords[0]),
//                         relativeY: parseInt(coords[1]),
//                         relativeKey: reference
//                     })
//                     relativeMap[relativeStr] = instructionLetter
//                     allAccountedFor = false
//                     linesCopy.push(line)
//                 } else {
//                     // Another letter is the same point as this one
//                     if (relativeMap[relativeStr]) {
//
//                         if (!samePoints[instructionLetter]) {
//                             samePoints[instructionLetter] = [];
//                         }
//
//                         const re = new RegExp(String.raw`\b${relativeMap[relativeStr]}\b`, "g")
//
//                         if (!samePoints[instructionLetter].includes(relativeMap[relativeStr]) && relativeMap[relativeStr] !== instructionLetter && re.test(data)) {
//                             samePoints[instructionLetter].push(relativeMap[relativeStr]);
//                         }
//                     }
//                 }
//
//
//             } else if (instruction.includes(InstructionTypeEnum.BETWEEN)) {
//                 const refOne = instruction.split(' and ')[1]
//                 const refTwo = instruction.split('between ')[1].split(' and ')[0]
//
//                 const betweenMapStr = `${refOne}|${refTwo}`
//                 const inverseBetweenMapStr = `${refTwo}|${refOne}`
//
//                 if (!(betweenMap[betweenMapStr] || betweenMap[inverseBetweenMapStr])) {
//
//                     if (instructions[refOne] && instructions[refTwo] && !instructions[instructionLetter]) {
//                         instructions[instructionLetter] = {
//                             x: (instructions[refOne].x + instructions[refTwo].x) / 2,
//                             y: (instructions[refOne].y + instructions[refTwo].y) / 2
//                         };
//                     } else if (instructions[refOne] && instructions[instructionLetter] && !instructions[refTwo]) {
//                         instructions[refTwo] = {
//                             x: (instructions[instructionLetter].x * 2) - instructions[refOne].x,
//                             y: (instructions[instructionLetter].y * 2) - instructions[refOne].y
//                         };
//                     } else if (instructions[refTwo] && instructions[instructionLetter] && !instructions[refOne]) {
//                         instructions[refOne] = {
//                             x: (instructions[instructionLetter].x * 2) - instructions[refTwo].x,
//                             y: (instructions[instructionLetter].y * 2) - instructions[refTwo].y
//                         };
//
//                     }
//
//                     // Check if there is a FROM containing any of the nodes
//                     // If A is between B and C
//                     // And A is xy from B, then C is xy from A
//                     // Similarly, C is 2x2y from B
//                     const fromParsedLine = parsedLines[instructionLetter]?.find((p) => p.relativeKey !== '')
//                     if (fromParsedLine) {
//                         if (fromParsedLine.refOne === refOne || fromParsedLine.refTwo === refOne) {
//                             console.log('here')
//                         } else if (fromParsedLine.refOne === refTwo || fromParsedLine.refTwo === refTwo) {
//                             console.log('here')
//                         }
//                     }
//
//                     if (!parsedLines[instructionLetter]) {
//                         parsedLines[instructionLetter] = []
//                     }
//                     parsedLines[instructionLetter].push({
//                         ...defaultInstruction,
//                         type: InstructionTypeEnum.BETWEEN,
//                         refOne,
//                         refTwo
//                     });
//                     betweenMap[betweenMapStr] = instructionLetter
//                     allAccountedFor = false
//                     linesCopy.push(line)
//                 }
//             }
//         }
//         lines = linesCopy
//     }
// }
// do {
//     for (const [keyToReplaceWith, keyThatsBeingReplaced] of Object.entries(samePoints)) {
//         const re = new RegExp(String.raw`\b${keyThatsBeingReplaced[0]}\b`, "g")
//         if (re.test(data)) {
//             data = data.replace(re, keyToReplaceWith)
//         }
//     }
//     lines = data.split('\n')
//     samePoints = {}
//     parsedLines = {}
//     allAccountedFor = false
//     main();
// } while (Object.values(samePoints).find((s) => s.length > 0) || Object.entries(parsedLines).length)


// main()





// const updatedRelativeMap = relativeMap
// for (const [key, unsolvedFrom] of Object.entries(relativeMap)) {
//     const parsedKey = key.split('|')[0]
//
//     const froms = parsedLines[unsolvedFrom]
//     for (const from of froms) {
//
//         if (instructions[unsolvedFrom] || instructions[parsedKey]) {
//             delete updatedRelativeMap[unsolvedFrom];
//         } else if (from.relativeKey && instructions[from.relativeKey]) {
//             from.x = instructions[from.relativeKey].x;
//             from.y = instructions[from.relativeKey].y;
//         } else if (parsedLines[parsedKey] && parsedLines[parsedKey].relativeKey && instructions[parsedLines[parsedKey].relativeKey]) {
//             console.log('here');
//         } else if (parsedLines[unsolvedFrom].relativeKey && parsedLines[unsolvedFrom].relativeKey !== parsedKey) {
//             let tempLine = parsedLines[parsedLines[unsolvedFrom].relativeKey];
//             if (tempLine) {
//             let tempKey = tempLine.relativeKey
//                 let hasRelativeKey = !!tempKey;
//                 while (hasRelativeKey) {
//                     console.log('here')
//
//                 }
//                 const relativeKey = parsedLines[parsedLines[unsolvedFrom].relativeKey].relativeKey;
//                 if (instructions[relativeKey]) {
//                     // Is this worth doing?
//                     // A is x1,y1 from B
//                     // B is x2,y2 from C
//                     // A is x1+x2, y1+y2 from C
//                     // Yes
//                     // Except it never happens??
//                     // Hard to believe
//                     console.log('here')
//                 }
//             }
//         } else if (parsedLines[parsedKey] && parsedLines[parsedKey].relativeKey) {
//             console.log('here');
//         }
//     }
//
// }


// The plan here is to squash all from chains
// A is xy from B, B is x2y2 from C, therefore, A is x+x2,y+y2 from C, and we can delete B

// while (!allAccountedFor) {
//     allAccountedFor = true;
//     cantSolve = [];
//     for (const line of lines) {
//         const goodStuff = line.split(' is ');
//
//         const thereIsAnother = lines.find((l) => {
//             const test = l.split(' is ')
//             if (test[1] === goodStuff[1] && test[0] !== goodStuff[0]) {
//                 console.log('here')
//                 duplicates.push([goodStuff[0], test[0]])
//             }
//         })
//
//         const instructionLetter = goodStuff[0];
//
//         if (goodStuff[1].includes("at")) {
//             const coords = goodStuff[1].split('at ')[1].split(',')
//             instructions[instructionLetter] = {x: parseInt(coords[0]), y: parseInt(coords[1])}
//         } else if (goodStuff[1].includes("from")) {
//             const reference = goodStuff[1].split(' from ')[1]
//             const coords = goodStuff[1].split(' from ')[0].split(',')
//             let x = parseInt(coords[0])
//             let y = parseInt(coords[1])
//             if (instructions[reference] && !instructions[instructionLetter]) {
//                 instructions[instructionLetter] = {x: instructions[reference].x + x, y: instructions[reference].y + y}
//             } else if (instructions[instructionLetter] && !instructions[reference]) {
//                 instructions[reference] = {
//                     x: instructions[instructionLetter].x - x,
//                     y: instructions[instructionLetter].y - y
//                 }
//             } else {
//                 cantSolve.push(line)
//                 // if (!noRef.includes(instructionLetter)) {
//                 //     noRef.push(instructionLetter);
//                 // }
//                 allAccountedFor = false
//             }
//
//             if (!allFroms[instructionLetter]) {
//                 allFroms[instructionLetter] = {}
//
//             }
//             if (!allFroms[instructionLetter][reference]) {
//                 allFroms[instructionLetter][reference] = {x, y}
//             }
//             // if (!allFroms[reference]) {
//             //     allFroms[reference] = {};
//             // }
//             // if (!allFroms[reference][instructionLetter]) {
//             //     allFroms[reference][instructionLetter] = {x: -x, y: -y};
//             // }
//         } else if (goodStuff[1].includes("between")) {
//             const refOne = goodStuff[1].split(' and ')[1]
//             const refTwo = goodStuff[1].split('between ')[1].split(' and ')[0]
//
//             if (instructions[refOne] && instructions[refTwo] && !instructions[instructionLetter]) {
//                 instructions[instructionLetter] = {
//                     x: (instructions[refOne].x + instructions[refTwo].x) / 2,
//                     y: (instructions[refOne].y + instructions[refTwo].y) / 2
//                 };
//                 // gotANewOne = true
//                 // const cantSolveIndex = lastTime.indexOf(couldntDo)
//                 // lastTime.splice(cantSolveIndex, 1)
//
//             } else if (instructions[refOne] && instructions[instructionLetter] && !instructions[refTwo]) {
//                 instructions[refTwo] = {
//                     x: (instructions[instructionLetter].x * 2) - instructions[refOne].x,
//                     y: (instructions[instructionLetter].y * 2) - instructions[refOne].y
//                 };
//                 // gotANewOne = true
//                 // const cantSolveIndex = lastTime.indexOf(couldntDo)
//                 // lastTime.splice(cantSolveIndex, 1)
//
//             } else if (instructions[refTwo] && instructions[instructionLetter] && !instructions[refOne]) {
//                 // instructions[instructionLetter].x = (x1 + instructions[refTwo].x)/2
//                 // Mult both sides by 2, then subtract by refTwo
//                 instructions[refOne] = {
//                     x: (instructions[instructionLetter].x * 2) - instructions[refTwo].x,
//                     y: (instructions[instructionLetter].y * 2) - instructions[refTwo].y
//                 };
//                 // gotANewOne = true
//                 // const cantSolveIndex = lastTime.indexOf(couldntDo)
//                 // lastTime.splice(cantSolveIndex, 1)
//
//             } else if (instructions[refOne] && instructions[refTwo] && !instructions[instructionLetter]) {
//                 instructions[instructionLetter] = {
//                     x: (instructions[refOne].x + instructions[refTwo].x) / 2,
//                     y: (instructions[refOne].y + instructions[refTwo].y) / 2
//                 };
//             } else {
//                 cantSolve.push(line);
//                 allAccountedFor = false;
//             }
//
//             const refs = [refOne, refTwo]
//             const betweens: Between = {
//                 instructionUnknown: !instructions[instructionLetter],
//                 refOneUnknown: !instructions[refOne],
//                 refTwoUnknown: !instructions[refTwo],
//                 refs: [refs]
//             }
//
//             if (!allBetweens[instructionLetter]) {
//                 allBetweens[instructionLetter] = betweens
//             } else if (!allBetweens[instructionLetter].refs.find((b) => b.join('') === refs.join(''))) {
//                 allBetweens[instructionLetter].refs.push(refs)
//             } else if (allBetweens[instructionLetter]) {
//                 allBetweens[instructionLetter].instructionUnknown = betweens.instructionUnknown
//                 allBetweens[instructionLetter].refOneUnknown = betweens.refOneUnknown
//                 allBetweens[instructionLetter].refTwoUnknown = betweens.refTwoUnknown
//             }
//         }
//
//         // We need to go through the froms to determine if two points are the same distance from one
//         // And the betweens to know if an instruction shares refs with any other instruction
//         // Let's say A is between B and C
//         // And D is also between B and C
//         // A === D
//         // If E is x,y from F
//         // And G is x,y from F
//         // E === G
//         // In either case, take whatever instructionLetter we're on and replace the other one with it
//         // Find all references to D and replace it with A
//         // Find all references to G and replace it with E
//
//         for (const [_fromInstruction, fromValue] of Object.entries(allFroms)) {
//             const fromValues = Object.entries(fromValue)
//             if (fromValues.length > 1) {
//
//                 for (let i = 0; i < fromValues.length; i++) {
//                     const fv = fromValues[i];
//                     const x = fv[1].x
//                     const y = fv[1].y
//
//                     const matchingValues = fromValues.filter((f) => f[1].x === x && f[1].y === y)
//                     if (matchingValues.length > 1) {
//                         const keyToReplaceWith = matchingValues[0][0]
//                         for (let mv = 1; mv < matchingValues.length; mv++) {
//                             const keyThatsBeingReplaced = matchingValues[mv][0]
//                             const re = new RegExp(String.raw`\b${keyThatsBeingReplaced}\b`, "g")
//                             if (!replaced[keyThatsBeingReplaced] && !Object.values(replaced).find((v) => v === keyThatsBeingReplaced)) {
//                                 replaced[keyThatsBeingReplaced] = keyToReplaceWith
//                             }
//                             if (re.test(data) && replaced[keyThatsBeingReplaced]) {
//                                 data = data.replace(re, replaced[keyThatsBeingReplaced])
//                                 lines = data.split('\n')
//                             }
//                         }
//                     }
//                 }
//             }
//         }
//
//         for (const [keyToReplaceWith, betweenValue] of Object.entries(allBetweens)) {
//             const betweenRefs = betweenValue.refs
//             for (const [keyThatsBeingReplaced, compareValue] of Object.entries(allBetweens)) {
//                 if (keyToReplaceWith !== keyThatsBeingReplaced) {
//                     const compareRefs = compareValue.refs
//                     for (const betweenRefSet of betweenRefs) {
//                         for (const compareRefSet of compareRefs) {
//                             if (compareRefSet.includes(betweenRefSet[0]) && compareRefSet.includes(betweenRefSet[1])) {
//                                 const re = new RegExp(String.raw`\b${keyThatsBeingReplaced}\b`, "g")
//                                 if (!replaced[keyThatsBeingReplaced] && !Object.values(replaced).find((v) => v === keyThatsBeingReplaced)) {
//                                     replaced[keyThatsBeingReplaced] = keyToReplaceWith;
//                                 }
//                                 if (re.test(data) && replaced[keyThatsBeingReplaced]) {
//                                     data = data.replace(re, replaced[keyThatsBeingReplaced]);
//                                     lines = data.split('\n');
//                                 }
//                             }
//                         }
//                     }
//                 }
//             }
//         }
//     }
//
//
//     if (Object.values(replaced).length === lastSize) {
//         break
//     }
//     // whatToRead = cantSolve;
//     lastSize = Object.values(replaced).length;
//
//     if (instructions["X"]) {
//         console.log('here')
//     }
// }

// for (const duplicate of duplicates) {
//     if (data.includes(duplicate[0]) && data.includes(duplicate[1])) {
//         const re = new RegExp(String.raw`\b${duplicate[1]}\b`, "g")
//         replaced[duplicate[1]] = duplicate[0]
//         data = data.replace(re, replaced[duplicate[0]]);
//         lines = data.split('\n');
//         console.log('problem')
//     }
// }

// for (const line of lines) {
//     const goodStuff = line.split(' is ');
//     const instructionLetter = goodStuff[0];
//     if (!needs[instructionLetter]) {
//         needs[instructionLetter] = []
//     }
//     if (goodStuff[1].includes("from")) {
//         const reference = goodStuff[1].split(' from ')[1];
//         if (!needs[reference]) {
//             needs[reference] = []
//         }
//         needs[reference].push(instructionLetter)
//         needs[instructionLetter].push(reference);
//     } else if (goodStuff[1].includes("between")) {
//         const refOne = goodStuff[1].split(' and ')[1];
//         const refTwo = goodStuff[1].split('between ')[1].split(' and ')[0];
//
//         if (!needs[refOne]) {
//             needs[refOne] = []
//         }
//         if (!needs[refTwo]) {
//             needs[refTwo] = []
//         }
//
//         needs[instructionLetter].push(refOne);
//         needs[instructionLetter].push(refTwo)
//         needs[refOne].push(instructionLetter)
//         needs[refOne].push(refTwo)
//         needs[refTwo].push(instructionLetter)
//         needs[refTwo].push(refOne)
//     }
// }


// let noLuck = 0
// let someLuck = 0
// for (const onlyOneOfThem of onlyOne) {
//     if (!instructions[onlyOneOfThem]) {
//         noLuck++
//         console.log('still no luck')
//     } else {
//         someLuck++
//         console.log('found it eventually')
//     }
// }
//
//
// let noLuck2 = 0
// let someLuck2 = 0
// for (const r of noRef) {
//     if (!instructions[r]) {``
//         noLuck2++
//     } else {
//         someLuck2++
//     }
// }

// console.log('here')

// I'm guessing these next instructions will need more than one instruction to solve
// If X is +69,-326 from WJSJP, and we've broken out because we're out of instructions that can be solved immediately
// Then WJSJP doesn't have an instruction
// Interestingly, that instruction isn't even in the list of ones that would be instructionLetters
// Maybe let's trace it back?

// const importantLetters = []
// lastSize = 0
// allAccountedFor = false
// let nextRound = []
// while (!allAccountedFor) {
//     nextRound = cantSolve
//     for (let i = 0; i < cantSolve.length; i++){
//         const couldntDo = cantSolve[i];
//         if (couldntDo.includes("X") || importantLetters.includes(couldntDo.split(' '))) {
//             if (couldntDo.includes("from")) {
//                 importantLetters.push(couldntDo.split('from ')[1])
//             } else if (couldntDo.includes("between")) {
//                 const cut = couldntDo.split(' is ')[1]
//                 const letters = cut.split(' between ')
//                 importantLetters.push(letters[0])
//                 importantLetters.push(letters[1])
//             }
//             nextRound.splice(i, 1)
//         }
//     }
//     cantSolve = nextRound
// }

// Let's instead go through all the remaining instructions and set important letters for each instruction letter
// const remainingInstructions: { [key: string]: { referencing: string[], referencedBy: string[] }; } = {}
// for (const couldntDo of cantSolve) {
//     const goodStuff = couldntDo.split(' is ');
//
//     const instructionLetter = goodStuff[0];
//     if (!remainingInstructions[instructionLetter]) {
//         remainingInstructions[instructionLetter] = {referencing: [], referencedBy: []}
//     }
//
//     if (couldntDo.includes("from")) {
//         const otherInstruction = couldntDo.split('from ')[1]
//         remainingInstructions[instructionLetter].referencing.push(otherInstruction)
//         if (!remainingInstructions[otherInstruction]) {
//             remainingInstructions[otherInstruction] = {referencing: [], referencedBy: [instructionLetter]}
//         } else {
//             remainingInstructions[otherInstruction].referencedBy.push(instructionLetter)
//         }
//
//     } else if (couldntDo.includes("between")) {
//         const cut = couldntDo.split(' is ')[1]
//         const letters = cut.split('between ')[1].split(' and ')
//
//         remainingInstructions[instructionLetter].referencing.push(letters[0])
//         if (!remainingInstructions[letters[0]]) {
//             remainingInstructions[letters[0]] = {referencing: [], referencedBy: [instructionLetter]}
//         } else {
//             remainingInstructions[letters[0]].referencedBy.push(instructionLetter)
//         }
//
//         remainingInstructions[instructionLetter].referencing.push(letters[1]);
//         if (!remainingInstructions[letters[1]]) {
//             remainingInstructions[letters[1]] = {referencing: [], referencedBy: [instructionLetter]}
//         } else {
//             remainingInstructions[letters[1]].referencedBy.push(instructionLetter)
//         }
//     }
// }


// The problem with the solution below is that the next relevant instruction also isn't an instructionLetter
// It's a different reference in a different instruction
// The same is true for the third iteration

// What am I doing here
// I'm trying to look at the stuff that X mentions
// Then look at the stuff those mentions mention
// And eventually find something with a known location
// Then use that location to solve all its mentions
// Wait, can't I just iterate over the ones with answers better?
// At some point, something has to be concrete

// I measured the number of instructionLetters that have only one of the between values concrete
// As well as the ones with a "from" instruction, but whose reference instruction is not defined

// Let's start with trying to figure out the "between" instructions
// If I have just one, "B is between A and C" and I have A, but not C, then if I get "C is between B and D"
// Then I know B is between A and C, but not exactly where.
// Right?
// Let's put this on a line with only one coordinate
// We have A and C with a gap of at least 1, and B is somewhere in there
// We have B and D with a gap of at least 1 and C is somewhere in there
// From this we know that it must go A - B - C - D, but not where their points are
// If we get C, for instance at (3), then we know it is the halfway point for B and D
// Which is great in one dimension, but in two, we have no idea what direction B and D are from C
// But we can create a radius, and we know that B and D must sit on that circle
// But we don't know the length of the radius, only that there is one
// If we get a second point, such as A
// Let's say at (1), well, then we know B, and this is useless
// Let's say instead we get B at (2), well then we know A and C, and the rest is also useless to figure this out

// Maybe we need a more complex scenario
// 5 points, one dimension
// A, B, C, D, E
// Same rules: "B b/w A + C", "C b/w B+D"
// And if I get the location of E, I'm not really helped, am I?
// Maybe let's change the second rule: "C b/w B+E"
// I'm not sure this is helping

// I have no idea what I'm doing
// Ok, let's work this out
// I need to trace the instructions from X back to some anchor point, something that has a coordinate
// Probably more than once
// I know that X has a single mention, and it's a "from" line
// Which means that if I find the coordinates of that "from" point, I win
// So where is that "from" point? (Let's call it A)
// Well, it's not anywhere
// But there is another point that is also "from" A. Let's call it B.
// B is referenced as having C be between B and D
// This means that if I find the location of B and D, I know the point of C.
// So now the goal is to find B and D. I need them both
// B is some distance from E
// D is some distance from F
// So now the goals are E and F
// I'm going to go ahead and guess this cascades way beyond what I can manage by writing it down like this
// So each letter is either A: Solved, B: From somewhere, or C: Between two places
// If a letter is from somewhere, we can set the letter we need to that other somewhere.
// If a letter is between somewheres, we need both somewheres to proceed
// If I were to create a tree of some sort, the leaf nodes of that tree would be all the letters I need in order to win
// So how do I get those?
// I'm thinking the whole "referencing"/"referencedBy" isn't going to be enough
// Well, we know the root node is "X"
// "X" needs "A"
// So let's start there

// We go through the cantSolves
// For each one, we first check if it's X, and if so, we add what it needs to its array
// Each item will only have one or two needs

// So we've got a way to get things going, but only for "from". Not sure what to do with the "between"s

// I'm so close here. I feel like I'm in a gridlock, though. Going through the lines isn't getting me anywhere
// I need to be able to extract information from chains of "betweens"
// G is between A and Z
// F is between B and W
// Eventually, these are going to form a ring of some kind
// There will be loops, right?

// What if I were to keep an array of the points in their "order"
// In the above example, we'd have [A,G,Z] and [B,F,W]
// As we add more things that reference one of the arrays, then we would splice in the letter as needed
// Z is between R and Q
// [A,G,R,Z,Q]
// Oh, but I don't know that R is actually between G and Z
// It could be [A,G,Q,Z,R]
// So the alternative is just to keep a list of all the betweens
// [A,G,Z], [R,Z,Q], [B,F,W]
// When they're all compiled, what do we have?
// Well, we have a big ole list
// If we move this list compiler to the top and do it during the first runthrough, we get a slightly longer list, but
// this is likely more helpful.
// If we sort the arrays, what do we find?
// We have two arrays fairly early in the list that share these same refOne value.
// Albeit the refOne/refTwo is arbitrary. So perhaps a better arrangement would be a map where the key is the instructionLetter
// and the refs are the values?
// Ok, have that now, and most of the betweens, unsurprisingly, only have one instance where the instruction letter is the key
// I'm tempted to find which of these betweens have values, but I'm not sure what I'd do with them if I did.
// If A is halfway between B and C, but also halfway between D and E, I don't know anything about B, C, D, or E
// except that they intersect at A.
// But I don't know what angle, what size, etc.
// Wait, if I have the halfway point between two unknown points, I at least know the length of the line.
// It forms a radius around that point that those two ref points must sit on.
// If I have the same radius from another point that shares a coordinate, I now have two circles that must touch on at least one point
// which is the shared point (could be two points if the instructionLetter points are close enough and the radius long enough)
// Wait, I don't know the radius of the circle, I just know that there is one
// In that case, then yes, the two circle touch at exactly one point, which is the shared point
// One circle could be very small, one could be very large, or whatever
// Let's say we form a loop of these circles.
// We iterate through and find a circle where one ref point is shared with another between, then we look at that between
// and find one that shares a ref with its other ref and so on.
// It's possible for there to be multiple rings
// And for one line of these to not close

// We can also delete any deadends, to simplify things a little.
// If there's an instruction as a between whose refs are not instructions nor are they other instruction's refs, the node is useless

// let updatedBetweens = allBetweens
// for (const [betweenInstruction, betweenValue] of Object.entries(allBetweens)) {
//     for (const ref of betweenValue.refs) {
//         for (const refref of ref) {
//             if (!instructions[refref]
//                 && !allBetweens[refref]
//                 && !Object.entries(allBetweens).find(([i, v]) =>
//                     v.refs.find((vv) =>
//                         vv.includes(refref) && i !== betweenInstruction))
//                 && !allFroms[refref]
//                 && !Object.values(allFroms).find((a) => !!a[refref])
//             ) {
//                 delete updatedBetweens[betweenInstruction]
//             }
//         }
//     }
// }
//
//
// const knowSomething = Object.entries(updatedBetweens).filter(([_i, v]) => !v.instructionUnknown || !v.refOneUnknown || !v.refTwoUnknown)
// const knowEverything = knowSomething.filter((v => (v[1].instructionUnknown ? 0 : 1) + (v[1].refOneUnknown ? 0 : 1) + (v[1].refTwoUnknown ? 0 : 1) === 3))
// const missingSomething = knowSomething.filter((v => (v[1].instructionUnknown ? 0 : 1) + (v[1].refOneUnknown ? 0 : 1) + (v[1].refTwoUnknown ? 0 : 1) < 3))
// const knowNothing = knowSomething.filter((v => (v[1].instructionUnknown ? 0 : 1) + (v[1].refOneUnknown ? 0 : 1) + (v[1].refTwoUnknown ? 0 : 1) === 0))
// const missingTwo = knowSomething.filter((v => (v[1].instructionUnknown ? 0 : 1) + (v[1].refOneUnknown ? 0 : 1) + (v[1].refTwoUnknown ? 0 : 1) == 1))
// const missingOne = knowSomething.filter((v => (v[1].instructionUnknown ? 0 : 1) + (v[1].refOneUnknown ? 0 : 1) + (v[1].refTwoUnknown ? 0 : 1) == 2))
// // const sorted = Object.entries(updatedBetweens).sort(([a, _aa], [b, _bb]) => a > b ? 1 : -1)
// console.log('here')
//
//
// // Need a way to stop the back and forth
// // Keep track of A --> B, so don't set B --> A
// // Similarly, A --> B + C, so don't set C --> A + B or B --> C + A
// const setFrom: { [key: string]: string[] } = {}
// let lastNeeds = 0
// let lookingFor = ["X"]
// let blah = false
// let count = 0
// let gotANewOne = false
// let lastTime: string[] = cantSolve
// while (!blah) {
//     count++
//     gotANewOne = false
//     for (const couldntDo of cantSolve) {
//         if (!lookingFor.filter((l) => couldntDo.includes(l)).length) {
//             continue
//         }
//
//         const goodStuff = couldntDo.split(' is ');
//
//         const instructionLetter = goodStuff[0];
//
//         if (!setFrom[instructionLetter]) {
//             setFrom[instructionLetter] = []
//         }
//
//         if (!needs[instructionLetter]) {
//             needs[instructionLetter] = []
//         }
//
//         if (goodStuff[1].includes("from")) {
//             const reference = goodStuff[1].split(' from ')[1];
//             if (!setFrom[reference]) {
//                 setFrom[reference] = []
//             }
//             if (!needs[reference]) {
//                 needs[reference] = []
//             }
//
//             needs[reference].push(instructionLetter)
//             needs[instructionLetter].push(reference);
//
//             const lookingForIndex = lookingFor.indexOf(instructionLetter);
//             if (lookingForIndex >= 0 && !setFrom[reference].includes(instructionLetter) && !setFrom[instructionLetter].includes(reference)) {
//                 lookingFor[lookingForIndex] = reference
//                 setFrom[instructionLetter] = [reference]
//                 if (instructions[reference] && !instructions[instructionLetter]) {
//                     const coords = goodStuff[1].split(' from ')[0].split(',')
//                     const x = parseInt(coords[0])
//                     const y = parseInt(coords[1])
//                     instructions[instructionLetter] = {x, y}
//
//                     const cantSolveIndex = lastTime.indexOf(couldntDo)
//                     lastTime.splice(cantSolveIndex, 1)
//
//                     gotANewOne = true
//                 }
//                 break
//             } else {
//                 const referenceIndex = lookingFor.indexOf(reference)
//                 if (referenceIndex >= 0 && !setFrom[reference].includes(instructionLetter) && !setFrom[instructionLetter].includes(reference)) {
//                     lookingFor[referenceIndex] = instructionLetter;
//                     setFrom[reference] = [instructionLetter]
//
//                     if (instructions[instructionLetter] && !instructions[reference]) {
//                         // reference is -(x,y) from instruction letter
//                         const coords = goodStuff[1].split(' from ')[0].split(',')
//                         let x = parseInt(coords[0])
//                         let y = parseInt(coords[1])
//                         instructions[reference] = {
//                             x: instructions[instructionLetter].x - x,
//                             y: instructions[instructionLetter].y - y
//                         }
//                         gotANewOne = true
//                         const cantSolveIndex = lastTime.indexOf(couldntDo)
//                         lastTime.splice(cantSolveIndex, 1)
//                     }
//                     break
//                 }
//             }
//
//         } else if (goodStuff[1].includes("between")) {
//             const refOne = goodStuff[1].split(' and ')[1];
//             const refTwo = goodStuff[1].split('between ')[1].split(' and ')[0];
//
//             if (!setFrom[refOne]) {
//                 setFrom[refOne] = [];
//             }
//             if (!setFrom[refTwo]) {
//                 setFrom[refTwo] = []
//             }
//             if (!needs[refOne]) {
//                 needs[refOne] = []
//             }
//             if (!needs[refTwo]) {
//                 needs[refTwo] = []
//             }
//
//             needs[instructionLetter].push(refOne);
//             needs[instructionLetter].push(refTwo)
//             needs[refOne].push(instructionLetter)
//             needs[refOne].push(refTwo)
//             needs[refTwo].push(instructionLetter)
//             needs[refTwo].push(refOne)
//
//             if (instructions[refOne] && instructions[refTwo] && !instructions[instructionLetter]) {
//                 instructions[instructionLetter] = {
//                     x: (instructions[refOne].x + instructions[refTwo].x) / 2,
//                     y: (instructions[refOne].y + instructions[refTwo].y) / 2
//                 }
//                 gotANewOne = true
//                 const cantSolveIndex = lastTime.indexOf(couldntDo)
//                 lastTime.splice(cantSolveIndex, 1)
//
//             } else if (instructions[refOne] && instructions[instructionLetter] && !instructions[refTwo]) {
//                 instructions[refTwo] = {
//                     x: (instructions[instructionLetter].x * 2) - instructions[refOne].x,
//                     y: (instructions[instructionLetter].y * 2) - instructions[refOne].y
//                 }
//                 gotANewOne = true
//                 const cantSolveIndex = lastTime.indexOf(couldntDo)
//                 lastTime.splice(cantSolveIndex, 1)
//
//             } else if (instructions[refTwo] && instructions[instructionLetter] && !instructions[refOne]) {
//                 // instructions[instructionLetter].x = (x1 + instructions[refTwo].x)/2
//                 // Mult both sides by 2, then subtract by refTwo
//                 instructions[refOne] = {
//                     x: (instructions[instructionLetter].x * 2) - instructions[refTwo].x,
//                     y: (instructions[instructionLetter].y * 2) - instructions[refTwo].y
//                 }
//                 gotANewOne = true
//                 const cantSolveIndex = lastTime.indexOf(couldntDo)
//                 lastTime.splice(cantSolveIndex, 1)
//
//             }
//
//             const lookingForIndex = lookingFor.indexOf(instructionLetter);
//             if (lookingForIndex >= 0 && !setFrom[refOne].includes(instructionLetter) && !setFrom[instructionLetter].includes(refOne) && !setFrom[refTwo].includes(instructionLetter) && !setFrom[instructionLetter].includes(refTwo)) {
//                 // This smells wrong
//                 lookingFor.splice(lookingForIndex, 1)
//                 if (!lookingFor.includes(refOne)) {
//                     lookingFor.push(refOne)
//                     setFrom[instructionLetter].push(refOne)
//                 }
//                 if (!lookingFor.includes(refTwo)) {
//                     lookingFor.push(refTwo)
//                     setFrom[instructionLetter].push(refTwo)
//                 }
//                 break
//             } else {
//                 const refOneIndex = lookingFor.indexOf(refOne)
//                 if (refOneIndex >= 0 && !setFrom[refOne].includes(instructionLetter) && !setFrom[instructionLetter].includes(refOne) && !setFrom[refTwo].includes(instructionLetter) && !setFrom[instructionLetter].includes(refTwo)) {
//                     lookingFor.splice(refOneIndex, 1)
//                     if (!lookingFor.includes(instructionLetter)) {
//                         lookingFor.push(instructionLetter)
//                         setFrom[refOne].push(instructionLetter)
//                     }
//                     if (!lookingFor.includes(refTwo)) {
//                         lookingFor.push(refTwo)
//                         setFrom[refOne].push(refTwo)
//                     }
//                     break
//                 } else {
//                     const refTwoIndex = lookingFor.indexOf(refTwo)
//                     if (refTwoIndex >= 0 && !setFrom[refOne].includes(instructionLetter) && !setFrom[instructionLetter].includes(refOne) && !setFrom[refTwo].includes(instructionLetter) && !setFrom[instructionLetter].includes(refTwo)) {
//                         lookingFor.splice(refTwoIndex, 1)
//                         if (!lookingFor.includes(instructionLetter)) {
//                             lookingFor.push(instructionLetter)
//                             setFrom[refTwo].push(instructionLetter)
//                         }
//                         if (!lookingFor.includes(refOne)) {
//                             lookingFor.push(refOne)
//                             setFrom[refTwo].push(refOne)
//                         }
//                         break
//                     }
//                 }
//             }
//             console.log('here');
//         }
//
//     }
//
//     if (cantSolve.length === lastTime.length && Object.values(needs).length === lastNeeds) {
//         break
//     } else {
//         cantSolve = lastTime
//         lastNeeds = Object.values(needs).length
//     }
//     if (instructions["X"]) {
//         blah = true;
//     }
// }
//
// const howManyLeft = Object.values(instructions).filter((i) => i.x === -1)
// console.log('asdf')


// let helpfulInstructions = []
// let foundSomething = true
// const alreadySearched: {[key: string]: boolean} = {}
// while (foundSomething) {
//     foundSomething = false
//     for (const [instructionLetter, remainingInstruction] of Object.entries(remainingInstructions)) {
//         if (remainingInstruction.referencedBy.includes("X") || remainingInstruction.referencing.includes("X")) {
//             helpfulInstructions.push(...remainingInstruction.referencing.filter((r) => r !== "X" && !helpfulInstructions.includes(r)));
//             helpfulInstructions.push(...remainingInstruction.referencedBy.filter((r) => r !== "X" && !helpfulInstructions.includes(r)));
//             foundSomething = true;
//         } else {
//             for (const hi of helpfulInstructions) {
//                 if (alreadySearched[hi]) {
//                     continue
//                 }
//                 if (instructions[hi]) {
//                     console.log('anchor!')
//                     foundSomething = true
//                 } else if (instructionLetter === hi) {
//                     helpfulInstructions.push(...remainingInstruction.referencedBy.filter((r) => !helpfulInstructions.includes(r)))
//                     helpfulInstructions.push(...remainingInstruction.referencing.filter((r) => !helpfulInstructions.includes(r)))
//                     foundSomething = true
//                     console.log('1')
//                 } else if (remainingInstruction.referencedBy.includes(hi) || remainingInstruction.referencing.includes(hi)) {
//                     helpfulInstructions.push(...remainingInstruction.referencedBy.filter((r) => !helpfulInstructions.includes(r)))
//                     helpfulInstructions.push(...remainingInstruction.referencing.filter((r) => !helpfulInstructions.includes(r)))
//                     foundSomething = true
//                     console.log('2')
//                 }
//
//             }
//         }
//     }
// }


// let xHasCoords = false
// let instructionsToFollow:{ [key: string]: { referencing: string[], referencedBy: string[] } } = {"X": {referencedBy: [], referencing: ["WJSJP"]}}
// let nextInstructions = []
// while (!xHasCoords) {
//     for (const [instructionLetter, {referencing: instructionLetterReferencing, referencedBy: instructionLetterReferencedBy}] of Object.entries(remainingInstructions)) {
//         if (instructions[instructionLetter]) {
//             console.log('here')
//         } else if (instructionsToFollow["X"].referencing.includes(instructionLetter) || instructionsToFollow["X"].referencedBy.includes(instructionLetter) ) {
//             nextInstructions.push(...instructionLetterReferencing, ...instructionLetterReferencedBy)
//         }
//     }
//     instructionsToFollow = nextInstructions
//     if (instructions['X']) {
//         xHasCoords = true;
//         break;
//     }
// }
//
// if (instructions["X"]) {
//     console.log(instructions["X"]);
// } else {
//     console.log('whoops');
// }

