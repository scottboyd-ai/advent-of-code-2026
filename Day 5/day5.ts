import * as fs from 'fs'

let data = ''
let instructions = []

type operationValues = {
    append: number[],
    mult: number[],
    div: number[],
    swap: { from: number, to: number }[],
    oct: boolean,
    bksp: boolean
}


let buttonsObj: operationValues

type operations = {
    append: boolean
    mult: boolean
    div: boolean
    swap: boolean
    oct: boolean
    bksp: boolean
}

let buttonPossibilities: operations

const MULT = "mult"
const DIV = "div"
const OCT = "oct"
const BKSP = "bksp"
const APPEND = "append"
const SWAP = "swap"

type value = number | boolean | { from: number, to: number }

let buttons: { operation: string, value: value }[] = []

let value = 0
let values: { [key: number]: operationValues } = {}

const setup = () => {

    instructions = data.split(' ')

    buttonsObj = {append: [], mult: [], div: [], swap: [], oct: false, bksp: true}

    buttons = []

    for (const instruction of instructions) {

        const withoutStartOrEnd = instruction.split('[')[1].split(']')[0]

        if (withoutStartOrEnd[0] === '*') {
            buttonsObj["mult"].push(parseInt(withoutStartOrEnd.split('*')[1]))
            buttons.push({operation: MULT, value: parseInt(withoutStartOrEnd.split('*')[1])})
        } else if (withoutStartOrEnd[0] === '/') {
            buttonsObj["div"].push(parseInt(withoutStartOrEnd.split('/')[1]))
            buttons.push({operation: DIV, value: parseInt(withoutStartOrEnd.split('/')[1])})
        } else if (withoutStartOrEnd[0] === 'o') {
            buttonsObj.oct = true
            buttons.push({operation: OCT, value: true})
        } else if (withoutStartOrEnd[0] === 'b') {
            buttonsObj.bksp = true
            buttons.push({operation: BKSP, value: true})
        } else if (withoutStartOrEnd.match(/\d+$/) && !withoutStartOrEnd.match(/->/)) {
            buttonsObj.append.push(parseInt(withoutStartOrEnd))
            buttons.push({operation: APPEND, value: parseInt(withoutStartOrEnd)})
        } else if (withoutStartOrEnd.match(/->/)) {
            const split = withoutStartOrEnd.split('->')
            const from = parseInt(split[0])
            const to = parseInt(split[1])
            buttonsObj.swap.push({from, to})
            buttons.push({operation: SWAP, value: {from, to}})
        }
    }
}


const applyButton = (button: { operation: string, value: value }, currentValue: number) => {
    if (button.operation === MULT) {
        const buttonNumber: number = button.value as number
        return currentValue * buttonNumber
    }
    if (button.operation === DIV) {
        const buttonNumber: number = button.value as number
        return Math.floor(currentValue / buttonNumber)
    }
    if (button.operation === OCT) {
        return parseInt((currentValue).toString(8))
    }
    if (button.operation === BKSP) {
        // Need to check if there are characters and return 0 if not
        if (currentValue === 0 || currentValue.toString().length === 1) {
            return 0
        }
        return parseInt(currentValue.toString().slice(0, currentValue.toString().length - 1));
    }
    if (button.operation === APPEND) {
        const buttonStr: string = (button.value as number).toString()
        return parseInt(currentValue.toString().concat(buttonStr))
    }
    if (button.operation === SWAP) {
        const fromStr = (button.value as { from: number, to: number }).from.toString()
        const toStr = (button.value as { from: number, to: number }).to.toString()
        const curStr = currentValue.toString().replaceAll(fromStr, toStr)
        return parseInt(curStr)
    }
    console.log('shouldn\'t be here')
    return 0
}

// Here's my thinking:
// I have an object with all the buttons, sorted by their type.
// I want to iterate through each individual one and push them in all combinations, with replacement
// So maybe an object isn't the right format for this.
// What if I had an array of {operation: enum, value: something}[]
// Then iterating would just be 0,0,0 -> 0,0,1 -> 0,0,2...0,0,instructions.length-1 -> 0,1,0 -> etc.

// const values: { [key: number]: boolean } = {}
// let value = 0

// Well, the triple loop is useless for part 2
// Should have seen that coming
// Do we have N loops? Ew.

// Ok, well, let's tackle some easy parts
// BKSP will only be useful after the value is above 0
// So [BKSP, BKSP, BKSP...] will just produce 0
// Similarly, swapping isn't useful if the value doesn't contain any of the FROM numbers
// MULT is useless if the value is 0 or 1
// DIV is useless if the value is < the button number, otherwise it just returns 1
// 0 if the value is 0
// OCT also just produces 0 at 0

// So we know we will always have to start with an append.
// One append allows us to start doing other things
// But we do still have the 4-digit limitation
// Which means there's also an upper bound on the number of appends.
// And mults.
// APPEND and BKSP cancel each other out
// But can also only ever create at most 4 numbers per APPEND value

// So we first find all the appends (maybe we do go back to the object here).
// We can do all the sets of each individually as well as the combinations of them
// 3, 33, 333, 3333, 6, 66, 666, 6666, 36, 366, 3666, 336, 3366, 3336, 363, 3363, 3633, 3636, 3663
// 63, 633, 636, 663, 6633, 6636, 6663
// We can set this up as a 4 digit box, cycling through the appenders placing each value in the box, then incrementing
// [x,x,x,3], [x,x,x,6], [x,x,3,3], [x,x,3,6], [x,x,6,3], [x,x,6,6], etc.
// We don't need to consider BKSP in these since we already have, essentially
// For each of these, we can also do the OCT, MULT, and DIV operations
// For each of those, we can do BKSP
// But then this can just continue on forever
// Well, MULT needs to stop once performing another mult leads to a 5+ digit character
// And DIV still stops when we hit < value or 0
// Ah, almost forgot about swap

// So it seems like maybe this might be the plan:
// Create a loop of appends
// For each append, perform every possible operation on it
// Recursion?
// Send that value back to the function to start over, only leaving when all operations have ceased producing new values?

// That would explode immediately
// Find the trick.
// Maybe there's a way to just list out the set of instructions
// There's 4 appends (per appender)
// Append and mults until 4 digits
// Append and divides until 0 or 1
// append and octs until 0 or 1
// But there's so many combinations
// We know there's some that must be left out (all bksp, all octs, all mults, all divs)
// Let's take the extreme case of a [9] and a [*9].
// We have 9, 99, 999, 9999, but also 81, 819, 729, 7299, 6561, 7371
// Append, appendx2, appendx3, appendx4, append+mult, append+mult+append, append+mult+mult, append+mult+mult+append, append+mult+mult+mult, append+mult+append+mult
// This looks almost binary
// Except that mult can't ever be in the first spot
// The size of the equation isn't limited by anything other than the value
// So we can essentially set up a system where the first slot is an array of all possible first values, appenders or a swap if its from is 0
// The second slot can be anything other than a bksp
// So we can look at the first slot, and do all the possibilities there
// Then we look at the first two slots and do all the possibilities there
// Let's assume we have [1] [2] [0->3] (append[0], append[1] swap[0])
// append[0](1-4), append[1](1-4), swap[0]
// Now we can look at the second slot, which is
// append[0] append[1] swap[0]
// Skip the slot in the first spot since it's already been done
// So we have append[0](1-3)+append[1](1-3), append[0](1-4)+swap[0] (we can skip the swap if append[0] doesn't contain the from value
// Then append[1](1-3)+append[0](1-3), append[1](1-4)+swap[0] (same rule)
// Then swap[0] (if from = 0)+append[0](1-3), swap[0]+append[1](1-3)
// But we also need to do all the swaps in between (i.e. append+swap+append, etc.) if the swap from is the append value

// This is also getting quite large. Too large?
// Perhaps there's more things we can combine
// The only thing I know I can leave out is append+bksp as they cancel out
// Is this some weird bitshifting thing?

// OCT increases the decimal value, so 9999 can't be oct'ed
// Largest value that can be oct'ed is 4095

// Well, I can take the values from the first set, right? Those are 3 buttons, but the highest that can go is 999
// For each of those values, we can append until we get to 4 digits
// We can mult until 4 digits (as long as not 0)
// We can div until 0 or 1
// So we grab all those numbers, then set up a while loop?
// Keep looping until no new number has been found?


// Brought the object back, we'll see if it's useful
// Need to set up the append loops
// Add the first, then the second, then the first and the first, then the first and the second

// const numOfAppenders = buttonsObj.numbers.length;
// let value = ''
// let index = 0
// while (index < parseInt((8).toString(2))) {
//     const binary = index.toString(2)
//
//     index++
// }


// const main = () => {
//     value = 0
//     values = {}
//
//
//     for (let left = 0; left < instructions.length; left++) {
//         for (let middle = 0; middle < instructions.length; middle++) {
//             for (let right = 0; right < instructions.length; right++) {
//                 value = applyButton(buttons[left], value)
//                 value = applyButton(buttons[middle], value)
//                 value = applyButton(buttons[right], value)
//                 values[value] = true
//                 value = 0
//             }
//         }
//     }


//We now have a list of all possible values with 3 buttons, so let's just work off of this

//     let noNewNumberFound = false
//     let keyIndex = 0
//     let buttonIndex = 0
//     const beenApplied: { [key: number]: string[] } = {}
//     while (!noNewNumberFound) {
//         const key = Object.keys(values)[keyIndex]
//         const keyNum = parseInt(key)
//         if (!key) {
//             console.log('I thought I fixed this')
//         }
//         if (!beenApplied[keyNum]) {
//             beenApplied[keyNum] = []
//         }
//         if (beenApplied[keyNum].length === buttons.length) {
//             keyIndex++
//             continue
//         }
//         if (!beenApplied[keyNum].includes(buttons[buttonIndex].operation)) {
//             const test = applyButton(buttons[buttonIndex], keyNum);
//             beenApplied[keyNum].push(buttons[buttonIndex].operation);
//             if (test <= 9999 && !values[test]) {
//                 // console.log('added: ', test)
//                 values[test] = true
//                 keyIndex = 0
//                 buttonIndex = 0
//             } else {
//                 keyIndex++
//             }
//
//         } else {
//             keyIndex++;
//         }
//         if (keyIndex > Object.keys(values).length - 1) {
//             // console.log('button up')
//             buttonIndex++
//             // console.log(buttonIndex)
//             keyIndex = 0
//         }
//         if (buttonIndex > buttons.length - 1) {
//             noNewNumberFound = true
//         }
//
//     }
// }


// Ok, except this is a weird form of recursion basically, so we should be doing things more iteratively.
// Instead of looping back over the entire list any time a new number is found, let's do this:
// Forget the first set of numbers
// Filter out some of the buttons based on the values:
// 0 can only append or swap (if there's a 0 from)
// 1 can't divide
// Less than 8 can't oct
// Starting with 0, do every possible operation on it and store it as the first set of numbers
// Yeah, we're making a tree
// Each operation will create a number
// If it doesn't exist in the tree (use a map to determine if it's been seen), add it
// We will basically need 3 arrays (parent, searchLevel, children) and the map to track all numbers
// Do we need parent? No, I don't think so, skip it
// For each number in the searchLevel, apply all possible operations on it and append the values to the children array
// But only append if the value hasn't already been added by another operation
// When all searchLevel values are exhausted, set searchLevel = children, children = []


const main = () => {
    value = 0
    values = {}
    let searchLevel: number[] = [0]
    let children: number[] = []
    buttonPossibilities = {
        append: false,
        mult: false,
        div: false,
        swap: false,
        oct: false,
        bksp: false,
    }
    let searchDone = false
    while (!searchDone) {
        for (const searchValue of searchLevel) {
            buttonPossibilities.append = true;
            if (searchValue === 0 && buttonsObj.swap.find((b) => b.from === 0)) {
                buttonPossibilities.swap = true
            } else if (searchValue === 1) {
                buttonPossibilities.bksp = true
                buttonPossibilities.mult = true
                if (buttonsObj.swap.find((b) => b.from === 1)) {
                    buttonPossibilities.swap = true
                }
            } else if (searchValue < 8 && searchValue > 1) {
                buttonPossibilities.bksp = true
                buttonPossibilities.mult = true
                buttonPossibilities.div = true
                buttonPossibilities.swap = true
            } else if (searchValue >= 8) {
                buttonPossibilities.bksp = true
                buttonPossibilities.mult = true
                buttonPossibilities.div = true
                buttonPossibilities.swap = true
                buttonPossibilities.oct = true
            }

            for (const [operation, possible] of Object.entries(buttonPossibilities)) {
                if (possible) {
                    let operationValues: any
                    if (!values[searchValue]) {
                        values[searchValue] = {
                            append: [],
                            bksp: false,
                            div: [],
                            mult: [],
                            oct: false,
                            swap: []
                        }
                    }
                    if (operation === MULT || operation === DIV || operation === APPEND) {
                        operationValues = buttonsObj[operation] as number[];
                        for (const opVal of operationValues) {
                            if (!values[searchValue][operation].includes(opVal)) {
                                values[searchValue][operation].push(opVal)
                                const newVal = applyButton({operation, value: opVal}, searchValue);
                                if (!children.includes(newVal) && !values[newVal] && newVal.toString().length <= 4) {
                                    children.push(newVal)
                                }
                            }
                        }
                    } else if (operation === SWAP) {
                        operationValues = buttonsObj[operation] as { from: number, to: number }[];
                        for (const opVal of operationValues) {
                            if (!values[searchValue][operation].includes(opVal)) {
                                values[searchValue][operation].push(opVal)
                                const newVal = applyButton({operation, value: opVal}, searchValue);
                                if (!children.includes(newVal) && !values[newVal] && newVal.toString().length <= 4) {
                                    children.push(newVal)
                                }
                            }
                        }
                    } else if (operation === OCT || operation === BKSP) {
                        operationValues = buttonsObj[operation];
                        if (!values[searchValue][operation]) {
                            values[searchValue][operation] = true
                            const newVal = applyButton({operation, value: true}, searchValue);
                            if (!children.includes(newVal) && !values[newVal] && newVal.toString().length <= 4) {
                                children.push(newVal)
                            }
                        }
                    }
                }
            }
        }
        if (children.length === 0) {
            searchDone = true
        } else {
            searchLevel = children;
            children = [];
        }
    }

}


data = fs.readFileSync('./test.txt', 'utf-8')
setup()
main()

console.log('here')


let answer = 0
for (const key of Object.keys(values)) {
    answer += parseInt(key)
}

console.log(answer)

if (answer === 35332647) {
    console.log('success!')

    const now = Date.now()

    data = fs.readFileSync('./input.txt', 'utf-8')
    setup()
    main()

    answer = 0
    for (const key of Object.keys(values)) {
        answer += parseInt(key)
    }

    console.log(`time = ${Date.now() - now}`)
    console.log('answer!')
    console.log(answer)

}




