import * as fs from 'fs'

const tests = ['test1', 'test2', 'test3', 'test4', 'test5', 'test6', 'test7', 'test8']
const expected = [1, 1, 1, 1, 6, 6, 5, 196]

const countSquares = (data: string) => {
    const forestLine = data.split('\n')

    const GRID_SIZE = {W: forestLine[0].length, H: forestLine.length}

    let squareCount = 0

    for (let line = 0; line < forestLine.length; line++) {
        const trees = forestLine[line].split('')
        for (let tree = 0; tree < trees.length; tree++) {
            if (trees[tree] === '#') {
                //     These thoughts are not all correct, I'm leaving them to trace my thinking
                //     Check for square
                //     Need to check left, right, up, down, up-left, up-right, down-left, down-right
                //     For each valid square, need to create a way to not double-count it
                //     Something to do with the set of the 4 coordinates of the square
                //

                //     Create loop for max distance in the shortest direction
                //     i.e. if coordinate is (1,1), we can't look further than (0,0) or (2,2)
                //     size = min(length-coord, coord)

                //  How far left we can look
                const leftSearchSize = tree
                // How far right we can look
                const rightSearchSize = GRID_SIZE.W - tree
                // How far up we can look
                // const upSearchSize = line
                //How far down we can look
                const downSearchSize = GRID_SIZE.H - line

                // Start by assuming tree is top left corner
                // Search size is how far right and down we can look
                // Oh, we never need to search using another corner. Every instance will always have a top left

                // For rotation, we can still look at only top-left
                // We should be able to only rotate clockwise up to 90 degrees (-1 rotation, because that would make the
                // target tree the top-right tree)
                // For each rotation tick, the "top-right" tree must move down one
                // The "bottom-left" must also move left one
                // We can add in the leftSearchSize variable to bind the search size of rotation
                // The rotation index must be applied like so:
                // Top-right: x: 0, y: +rotation
                // Bottom-right: x: -rotation, y: +rotation
                // Bottom-left: x: -rotation, y: 0
                let searchSize = Math.min(rightSearchSize, downSearchSize)
                for (let rotation = 0; rotation <= leftSearchSize; rotation++) {
                    for (let searchIndex = 1; searchIndex < searchSize; searchIndex++) {
                        if (line + searchIndex + rotation <= forestLine.length - 1) {
                            if (
                                // Top-right
                                forestLine[line + rotation][tree + searchIndex] === '#'
                                // Bottom-right
                                && forestLine[line + searchIndex + rotation][tree + searchIndex - rotation] === '#'
                                // Bottom-left
                                && forestLine[line + searchIndex][tree - rotation] === '#')
                            {
                                squareCount++;
                            }
                        }
                    }
                }
            }
        }
    }
    return squareCount
}

let testsPass = true

for (let test = 0; test < tests.length; test++) {
    const data = fs.readFileSync(`./${tests[test]}.txt`, `utf8`)
    const squareCount = countSquares(data)
    const passed = expected[test] === squareCount ? 'passed' : 'failed'
    console.log(`Test ${test+1} ${passed}`)
    if (!passed) {
        testsPass = false
    }
}
if (testsPass) {
    const now = Date.now()
    const input = fs.readFileSync('./input.txt', 'utf8')
    const squareCount = countSquares(input)
    console.log(`Square Count: ${squareCount}`)
    console.log(`time: ${Date.now() - now}`)
}


