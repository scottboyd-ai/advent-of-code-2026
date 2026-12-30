import * as fs from 'fs'

const now = Date.now()

const data = fs.readFileSync('./input.txt', 'utf-8')

const instructions = data.split(' ')

const MULT = "MULT"
const DIV = "DIV"
const OCT = "OCT"
const BKSP = "BKSP"
const APPEND = "APPEND"
const SWAP = "SWAP"

type value = number | boolean | {from: number, to: number}

const buttons: {operation: string, value: value}[] = []

for (const instruction of instructions) {

    const withoutStartOrEnd = instruction.split('[')[1].split(']')[0]

    if (withoutStartOrEnd[0] === '*') {
        buttons.push({operation: MULT, value: parseInt(withoutStartOrEnd.split('*')[1])})
    } else if (withoutStartOrEnd[0] === '/') {
        buttons.push({operation: DIV, value: parseInt(withoutStartOrEnd.split('/')[1])})
    } else if (withoutStartOrEnd[0] === 'o') {
        buttons.push({operation: OCT, value: true})
    } else if (withoutStartOrEnd[0] === 'b') {
        buttons.push({operation: BKSP, value: true})
    } else if (withoutStartOrEnd.match(/\d+$/) && ! withoutStartOrEnd.match(/->/)) {
        buttons.push({operation: APPEND, value: parseInt(withoutStartOrEnd)})
    } else if (withoutStartOrEnd.match(/->/)) {
        const split = withoutStartOrEnd.split('->')
        const from = parseInt(split[0])
        const to = parseInt(split[1])
        buttons.push({operation: SWAP, value: {from, to}})
    }
}

const applyButton = (button: {operation: string, value: value}, currentValue: number) => {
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
        return parseInt(currentValue.toString().slice(0, currentValue.toString().length-1));
    }
    if (button.operation === APPEND) {
        const buttonStr: string = (button.value as number).toString()
        return parseInt(currentValue.toString().concat(buttonStr))
    }
    if (button.operation === SWAP) {
        const fromStr = (button.value as {from: number, to: number}).from.toString()
        const toStr = (button.value as {from: number, to: number}).to.toString()
        const curStr = currentValue.toString().replaceAll(fromStr, toStr)
        return parseInt(curStr)
    }
    console.log('shouldn\'t be here')
    return 0
}

const values: {[key: number]: boolean} = {}
let value = 0

for (let left = 0; left < instructions.length; left++) {
    for (let middle = 0; middle < instructions.length; middle++) {
        for (let right = 0; right < instructions.length; right++) {
            value = applyButton(buttons[left], value)
            value = applyButton(buttons[middle], value)
            value = applyButton(buttons[right], value)
            values[value] = true
            value = 0
        }
    }
}

let answer = 0
for (const key of Object.keys(values)) {
    answer += parseInt(key)
}

console.log(answer)

console.log(`time: ${Date.now() - now}`)



