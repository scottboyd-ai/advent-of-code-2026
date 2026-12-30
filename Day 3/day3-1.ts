import * as fs from 'fs'

const now = Date.now()

const data = fs.readFileSync('./input.txt', 'utf8')

const forestLine = data.split('\n')

const GRID_SIZE = {W: forestLine[0].length, H: forestLine.length}

let squareCount = 0

for (let line = 0; line < forestLine.length; line++) {
    const trees = forestLine[line].split('')
    for (let tree = 0; tree < trees.length; tree++) {
        if (trees[tree] === '#') {
            const rightSearchSize = GRID_SIZE.W - tree
            const downSearchSize = GRID_SIZE.H - line

            let searchSize = Math.min(rightSearchSize, downSearchSize)
            for (let searchIndex = 1; searchIndex < searchSize; searchIndex++) {
                if (forestLine[line][tree + searchIndex] === '#' && forestLine[line + searchIndex][tree] === '#' && forestLine[line + searchIndex][tree + searchIndex] === '#') {
                    squareCount++
                }
            }
        }
    }
}

console.log(squareCount)

console.log(`time: ${Date.now() - now}`)
