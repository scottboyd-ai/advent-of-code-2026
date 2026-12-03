import * as fs from 'fs'

const data = fs.readFileSync('./input.txt', 'utf8')

const forestLine = data.split('\n')

const GRID_SIZE = {W: forestLine[0].length, H: forestLine.length}

let squareCount = 0

for (let line = 0; line < forestLine.length; line++) {
    const trees = forestLine[line].split('')
    for (let tree = 0; tree < trees.length; tree++) {
        if (trees[tree] === '#') {
        //     Check for square
        //     Need to check left, right, up, down, up-left, up-right, down-left, down-right
        //     For each valid square, need to create a way to not double-count it
        //     Something to do with the set of the 4 coordinates of the square
        //

        //     Create loop for max distance in the shortest direction
        //     i.e. if coordinate is (1,1), we can't look further than (0,0) or (2,2)
        //     size = min(length-coord, coord)

            //  How far left we can look
            // const leftSearchSize = tree
            // How far right we can look
            const rightSearchSize = GRID_SIZE.W - tree
            // How far up we can look
            // const upSearchSize = line
            //How far down we can look
            const downSearchSize = GRID_SIZE.H - line

            // Start by assuming tree is top left corner
            // Search size is how far right and down we can look
            // Oh, we never need to search using another corner. Every instance will always have a top left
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