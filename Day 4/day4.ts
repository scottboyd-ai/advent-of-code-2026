import * as fs from 'fs'

let testCount = 0

// const checkSequence = (line: string) => {
//     let sequence = ''
//     const letters = line.split('')
//     for (const letter of letters) {
//         sequence = sequence.concat(letter)
//         const sequenceSplit = line.split(RegExp(sequence))
//         const nonEmpty = sequenceSplit.filter((b) => b.length !== 0)
//         const lastSection = nonEmpty[nonEmpty.length - 1]
//         const lastSectionLetters = lastSection.split('')
//         let stillGood = true
//         for (let lsl = 0; lsl < lastSectionLetters.length; lsl++) {
//             if (!(lastSectionLetters[lsl] === sequence[lsl] || lastSectionLetters[lsl] === '?' || sequence[lsl] === '.')) {
//                 stillGood = false
//                 break
//             }
//         }
//
//         if (stillGood || sequenceSplit.every((subSequence: string) => subSequence.length === 0)) {
//             return {result: true, length: sequence.length}
//         }
//     }
//     return {result: false, length: -1}
// }

// for (const line of lines) {
//     const letters = line.split('')
//
//     let smallestMissing = Infinity
//     let missingStart = -1
//     let missingEnd = -1
//     for (let letter = 0; letter < letters.length; letter++) {
//         if (missingStart === -1 && letters[letter] === '?') {
//             missingStart = letter
//         } else if (letters[letter] !== '?' && letters.length >= letter + 2 && letters[letter+1] === '?') {
//             missingStart = letter+1;
//         }
//         if (letters[letter] === '?' && letters.length >= letter + 2 && letters[letter+1] !== '?') {
//             missingEnd = letter+1;
//         } else if (letters[letter] === '?' && letters.length <= letter + 2) {
//             missingEnd = letter;
//         }
//
//         if (letter === letters.length - 1 && missingEnd === -1 && missingStart !== -1) {
//             missingEnd = letters.length - missingStart;
//         }
//
//         if (missingStart !== -1 && missingEnd !== -1 && missingEnd - missingStart < smallestMissing && missingEnd - missingStart > 0) {
//             smallestMissing = missingEnd - missingStart;
//             missingEnd = -1;
//             missingStart = -1;
//         } else if (missingStart !== -1 && missingEnd !== -1 && missingEnd - missingStart >= smallestMissing) {
//             missingEnd = -1
//             missingStart= -1
//         }
//     }
//
//     console.log(smallestMissing)
//
//     if (smallestMissing === Infinity || smallestMissing === 1) {
//         testCount += checkSequence(line).length
//     } else {
//         let modifiedLine = line
//         let sequenceWorks = false
//         let numberCount = 1
//         while (!sequenceWorks) {
//             const nonMissingCharacters = line.replace(/\?/g, '')
//             const replacerCandidate = nonMissingCharacters.split('')[numberCount]
//             let replacer = ''
//             if (replacerCandidate.length) {
//                 replacer = replacerCandidate[replacerCandidate.length - 1]
//                 numberCount++;
//                 modifiedLine = modifiedLine.replace('?', replacer)
//                 console.log(modifiedLine)
//                 const results = checkSequence(modifiedLine)
//                 if (results.result) {
//                     testCount += results.length
//                     sequenceWorks = true
//                 }
//             } else {
//                 // There are no more letters in the sequence
//                 console.log('shrug')
//             }
//         }
//     }

/*
    Find the smallest set of ? between non-?
    If there are no ?, do the thing below, I guess.
    Add the second letter in the place of the first ? in the sequence.
    Check if it completes the pattern.
    If not, add the third letter as the second ? in the sequence.
    Check if it completes the pattern.
    Keep going until pattern fits
*/
// }

/*    What if I'm going about this the wrong way?
    Instead, count the non-? characters.
    We know the sequence has to be at least that long.
    If the count === 0, return 1
    If the count === 1, return 1
    If the count is 2 or more...well, we still need to know if there's any ?s.
    This makes me think I have this all wrong

    What if we just swap in each next non-? in the place of the ?
    So for lines that have no ?, nothing happens, we just do the regular sequence check.
    For ?rv, we swap in r, check the sequence. That doesn't work, so we swap in v. That works
    For o??v???y, we swap in o first, so oo?v???y, that doesn't work, so we swap in v, so ov?v???y.
    That also doesn't work, and this is starting to get a little out of hand.*/

/* Let's go from the bottom of the examples, then
 If we have ???, then there are no constraints.
 If we have ??b?????, there is only 1 constraint, the single b.
 That b must fit into the remaining pattern.
 It does because as a single letter, it can fit into any gap
 For ??bg?v??, we have two constraints, right?
 We have bg, and v. But we also have bg?v.
 But there's no real competition between the bg and the v.
 So really, we need a pattern to fit into the ?? at the start, at first
 If we look ahead of the bg, we find ?v??, which is just a single constraint
 So we can replace everything after the v and just have ?v
 This fits into the ?? at the start, so we have ?vbg. This pattern also fits into the rest of the line.
 We can have ?vbg?vbg.
 Ok, so let's look at o??v???y
 We have 3 constraints. No ? at the start, so we begin with o and ??v???y
 The v is really ??v, and the y is ???y
 No, the v is ???y
 But there is 3 ? in the y, and only 2 before v, so we can't just do yyyyv, since that would break the v pattern.
 We could do vyvy for y, which would fit the pre-v pattern (vyv) but would not fit ??v???y (vyvyvyy)
 So that would have to be vyvvvyy.
 Which is just the whole sequence.*/

/*Ok, did some thinking, here's what I have
o??v???y is very interesting, as the second, fifth, and seventh characters can be anything and the barcode is
still considered valid. But the third and sixth spot need to be y and o respectively. So the actual barcode is
 o?yv?o?y. The o?y repeats, so the real smallest is o?yv?. What I'm struggling to understand is how to do that process
 automatically and generically. Similarly, the ??bg?v?? barcode is actually ?vbg?vbg which is obviously simplified
 to ?vbg*/

/*It's around this time that I usually try to come up with additional test cases, so let's do that*/
// roy?gro => anything in the ? and the simplest instruction is roy?g
// o?y?o?r?o => o?y?o?r? interesting that you can cut off the end, just like the rgb one
// o??yy?? => o??yy again, the ending ?? can be ignored because they can always just be the start of the next cycle
// Ok, so that means that the ??b???? can easily be simplified to ??b first
// oyoyr? => oyoyr? Can't ignore the last one because the start of the pattern can't fit
// Even if it was oyoyro it would still need to repeat to oyoyr
// Nevermind, no it doesn't. The last ? can still be ignored

// Ok, so first step is to cut off the ? after the last non-?
// Only real example for that I have is ??bg?v?? which becomes ??bg?v. We can then take the last two characters
// Which is from the fact that there's two ?? in front and swap them out
// So we go ??bg?v => ?vbg
// So what if it was ???bg?v??
// Let's do the process
// ???bg?v?? => ???bg?v => g?vb and there ya go
// This swaps the three, not just 2
// Ok, let's take a more complex example
// ?v??b => bv?? => cut off last ??, answer is bv

// Some shortcuts:
// If there are no non-?, answer is 1
// If the number unique non-? is 1, answer is 1

// Still need to figure out how to handle no ?

// Ok, so ??bg?v?? is solved, as the value is just the number of characters in that string
// But I'm still stuck on o??v???y
// I have neither trailing nor leading ?
// The pattern must start with o, since that's the start of the barcode
// Maybe we take from the back?
// o??v???y => o?yv?? But if we then cut off the tail of the ?? we are left with o?yv, which isn't right
// Bring to the back?
// o??v???y => vo??y maybe then spin it to make the o in front again?
// o??v???y => vo??y => o??yv this also isn't right

// Something to do with two ??
// o?yv? (I accidentally added a second ? to the end of my first attempt)
// This is the right answer

// Let's test
// o??y??v => o?vy yep
// o????y???vb (typo, but let's go with it)
// o????y???vb => ovb??y??? => ovb??y??
// o????y???vb => o??vby? => o??vby I think this is valid because of the trailing r on the rgb
// So if the ? count after the first letter is even, bring over that many characters from the end?
// What about odd?
// o???y???vb => o?vby? Need the last ? because it wasn't transferred
// What about this
// o??y???v??r???g => o?gy???v??r? => need to cut out o?g from start => y???v??r? => y???v??r => y??rv => o?gy??rv NOPE
// o??y???v??r???g => o?gy???v??r? => take out o?gy => ???v??r? => ???v??r => ??rv => o?gy??rv NOPE
// What if it really is just o??gy???v??r?
// Ok, what about o??y???v??r???o
// o??y???v??r??o => o?oy???v??r

// Back to o??v???y
// Two ? after first letter, so take last two character and replace the ? with them
// o??v???y => o?yv?

// What this train of thought led to:
// for (const line of data) {
//     // First cut off tail of ?
//     let modifiedLine = line
//     const letters: {[key: string]: boolean} = {'?': false}
//     let foundLetter = false
//     let foundSecondLetter = false
//     let startingUnknownCount = 0
//     let firstUnknownCount = 0
//     modifiedLine.split('').forEach((char) => {
//         if (!letters[char]) {
//             letters[char] = true;
//         }
//         if (char === '?' && !foundLetter) {
//             startingUnknownCount++
//         } else if (char === '?' && foundLetter && !foundSecondLetter) {
//             firstUnknownCount++
//         } else if (char !== '?' && !foundLetter) {
//             foundLetter = true
//         } else if (char !== '?' && !foundSecondLetter) {
//             foundSecondLetter = true
//         }
//     })
//
//     if (Object.keys(letters).length === 1 || Object.keys(letters).length === 2) {
//         console.log('1')
//         testCount++
//         continue
//     }
//
//     if (!letters['?']) {
//         // No ?, need to find smallest repeating set
//         let sequence = ''
//         const letters = modifiedLine.split('')
//         for (const letter of letters) {
//             sequence = sequence.concat(letter)
//             const sequenceSplit = line.split(RegExp(sequence))
//             const nonEmpty = sequenceSplit.filter((b) => b.length !== 0)
//             const lastSection = nonEmpty[nonEmpty.length - 1]
//             if (!lastSection) {
//                 console.log(line.length)
//                 testCount += line.length
//                 break
//             }
//             const lastSectionLetters = lastSection.split('')
//             let stillGood = true
//             for (let lsl = 0; lsl < lastSectionLetters.length; lsl++) {
//                 if (!(lastSectionLetters[lsl] === sequence[lsl] || lastSectionLetters[lsl] === '?' || sequence[lsl] === '.')) {
//                     stillGood = false
//                     break
//                 }
//             }
//
//             if (stillGood || sequenceSplit.every((subSequence: string) => subSequence.length === 0)) {
//                 console.log(sequence.length)
//                 testCount += sequence.length
//                 break
//             }
//         }
//         continue
//     }
//
//     const noUnknowns = modifiedLine.replace(/\?/g, ' ');
//
//     const cutOffEnd = noUnknowns.trimEnd()
//     modifiedLine = cutOffEnd.replace(/ /g, '?')
//
//     let split = modifiedLine.split('')
//     let splitCopy = split
//
//     if (startingUnknownCount === 0 && firstUnknownCount !== 0) {
//         // Take firstUnknownCount + 1 characters from back and splice them into the front
//         for (let s = 0; s <= firstUnknownCount; s++) {
//             const letterToGet = split.length - firstUnknownCount - 1 + s
//             if (splitCopy[s] !== '?' && split[letterToGet] === '?') {
//                 // Do nothing
//             } else if (splitCopy[s] === '?') {
//                 splitCopy[s] = split[letterToGet];
//             }
//             splitCopy[letterToGet] = '';
//         }
//     } else {
//         for (let s = 0; s < startingUnknownCount; s++) {
//             splitCopy[s] = split[split.length - startingUnknownCount + s];
//             splitCopy[split.length - startingUnknownCount + s] = '';
//         }
//     }
//
//     modifiedLine = split.join('')
//     console.log(modifiedLine.length)
//     testCount += modifiedLine.length
// }

// This produced mostly right answers, but failed on ones like this:
// ????r?o?
// o???b?g
// This makes sense
// ????r?o? => ????r?o => ?r?o which is 4
// o???b?g => ob?g This isn't even the right solution from the algorithm, let alone the right answer

// Look at characters until a repeat is found
// rgbrgbrgbr => rgb
// Split line into groups of that size, overflow getting ?
// rgb, rgb, rgb, r??
// Compare each char in each group with same index
// If char is the same or ?, move on
// If they all pass, you're good
// If they don't, expand the size by one and try again
// rgbr, gbrg, br??
// rgbrg, brgbr
// rgbrgb, rgb??? etc
// What about rrggbb
// That would only be 1 size
// r, r, g, g, b, b
// rr, gg, bb
// rrg, gbb
// rrgg, bb??
// rrggb, b????
// rrggbb
// g?g?r?
// How does this work with ?
// Number of colors determines size?
// g?g?r? = 2
// g?, g?, r?
// g?g, ?r? fits

const main = (data: string[]) => {
    for (const line of data) {
        console.log('here')
        console.log(testCount)
        const colors: {[key: string]: boolean} = {}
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


const tests = fs.readFileSync('./test1.txt', 'utf8').split('\n')
const expected = [3, 2, 5, 4, 1, 1, 2, 8, 3, 5, 6, 3, 4, 6, 1, 3, 1, 1, 3]

let failed = false
for (let i = 0; i < tests.length; i++){
    const test = tests[i];
    console.log('test #: ', i)
    if (i === 18) {
        console.log('here')
    }
    testCount = 0;
    main([test])
    if (testCount !== expected[i]) {
        failed = true
    }
    console.log(testCount === expected[i]);
}

console.log(`Passed: ${!failed}`)

if (!failed) {
    testCount = 0
    const realData = fs.readFileSync('./input.txt', 'utf8').split('\n').join('')
    main([realData])
    console.log(testCount)
}