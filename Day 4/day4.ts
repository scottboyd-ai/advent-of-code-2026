import * as fs from 'fs'

let testCount = 0

const main = (data: string[]) => {
    for (const line of data) {
        console.log('here')
        console.log(testCount)
        const colors: { [key: string]: boolean } = {}
        const split = line.split('');
        for (const color of split) {
            if (!colors[color]) {
                colors[color] = true
            }
        }
        delete colors['?']
        let colorCount = Object.keys(colors).length
        if (colorCount === 0) {
            testCount++
            continue
        }
        let solutionFound = false;
        while (!solutionFound) {
            // Bucket line into groups of size colorCount
            const groups: string[][] = [];
            let groupIndex = 0
            for (let s = 0; s < split.length; s++) {
                if (!groups[groupIndex]) {
                    groups[groupIndex] = []
                }
                if (groups[groupIndex].length === colorCount) {
                    groupIndex++
                    groups[groupIndex] = []
                }
                groups[groupIndex].push(split[s])
            }

            if (groups.length === 1) {
                testCount += groups[0].length
                solutionFound = true
            } else {
                let works = true
                let bigBreak = false
                for (let letter = 0; letter < colorCount; letter++) {
                    if (bigBreak) {
                        break
                    }
                    for (let outerGroupCounter = 0; outerGroupCounter < groups.length; outerGroupCounter++) {
                        if (bigBreak) {
                            break
                        }
                        for (let groupCounter = 0; groupCounter < groups.length; groupCounter++) {
                            if (groupCounter === outerGroupCounter) {
                                continue
                            }
                            if (!groups[outerGroupCounter][letter] || !groups[groupCounter][letter]) {
                                continue
                            }
                            if (groups[outerGroupCounter][letter] !== groups[groupCounter][letter] && !(groups[outerGroupCounter][letter] === '?' || groups[groupCounter][letter] === '?')) {
                                // We need to go back and increase the group size by 1
                                works = false;
                                colorCount++;
                                bigBreak = true
                                break
                            }
                        }
                    }
                }
                if (works) {
                    testCount += colorCount
                    solutionFound = true
                }
            }
        }
    }
}


const now = Date.now()

testCount = 0
const realData = fs.readFileSync('./input.txt', 'utf8').split('\n').join('')
main([realData])
console.log(testCount)
console.log(`time: ${Date.now() - now}`)