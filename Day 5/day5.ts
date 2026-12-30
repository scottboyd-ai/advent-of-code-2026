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




