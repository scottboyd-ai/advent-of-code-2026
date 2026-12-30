import * as fs from 'fs'

const now = Date.now()

const data = fs.readFileSync('input.txt', 'utf-8')

const lines = data.split('\n')
const cells = lines.map((l) => l.split(''))
const height = cells.length
const width = cells[0].length

const OBSTRUCTION = '#'
const DAMAGED = '.'
const VERT = '|'
const VERTCOST = 2
const HORI = '-'
const HORICOST = 3
const TOPLEFT = 'F'
const TLCOST = 5
const TOPRIGHT = '7'
const TRCOST = 7
const BOTTOMLEFT = 'L'
const BLCOST = 11
const BOTTOMRIGHT = 'J'
const BRCOST = 13

type CellFlowDirections = {
    right: boolean
    left: boolean
    up: boolean
    down: boolean
}

const cellPossibilities: CellFlowDirections[][] = []

const lastColumnIndex = width - 1
const lastRowIndex = height - 1

let printingSum = 0

const getAdjacentCells = (distance: number, cellRowIndex: number, cellColumnIndex: number, cells: string[][]) => {
    let cellToRight
    let cellToLeft
    let cellAbove
    let cellBelow

    if (cellColumnIndex + distance <= lastColumnIndex) {
        cellToRight = cells[cellRowIndex][cellColumnIndex + distance]
    }
    if (cellColumnIndex - distance >= 0) {
        cellToLeft = cells[cellRowIndex][cellColumnIndex - distance]
    }
    if (cellRowIndex - distance >= 0) {
        cellAbove = cells[cellRowIndex - distance][cellColumnIndex]
    }
    if (cellRowIndex + distance <= lastRowIndex) {
        cellBelow = cells[cellRowIndex + distance][cellColumnIndex];
    }

    return {cellToRight, cellToLeft, cellAbove, cellBelow};
}

const instantiateCellPossibilities = (): CellFlowDirections => {
    return {
        right: false,
        left: false,
        up: false,
        down: false
    }
}

const calculateCost = (cell: string, row: number, column: number): number => {
    if (cell === DAMAGED || cell === OBSTRUCTION) {
        return 0
    }

    const base = 1;
    let mult = 1
    switch(cell) {
        case VERT:
            mult = VERTCOST
            break;
        case HORI:
            mult = HORICOST
            break;
        case TOPLEFT:
            mult = TLCOST
            break;
        case TOPRIGHT:
            mult = TRCOST
            break;
        case BOTTOMLEFT:
            mult = BLCOST
            break;
        case BOTTOMRIGHT:
            mult = BRCOST
            break;
        default:
            break;
    }

    return mult * (base + row + (column * 1000))

}

const mustFlowLeft = [TOPLEFT, BOTTOMLEFT, HORI]
const canFlowLeft = [...mustFlowLeft, DAMAGED]

const mustFlowRight = [TOPRIGHT, BOTTOMRIGHT, HORI]
const canFlowRight = [...mustFlowRight, DAMAGED]

const mustFlowUp = [TOPLEFT, TOPRIGHT, VERT]
const canFlowUp = [...mustFlowUp, DAMAGED]

const mustFlowDown = [BOTTOMLEFT, BOTTOMRIGHT, VERT]
const canFlowDown = [...mustFlowDown, DAMAGED]

for (let i = 0; i < cells.length; i++){
    const row = cells[i];
    for (let i1 = 0; i1 < row.length; i1++){
        const cell = row[i1];
        if (cell !== DAMAGED) {
            printingSum += calculateCost(cell, i, i1)
        }
    }
}


let allDone = false;
while (!allDone) {
    allDone = true
    for (let row = 0; row <= lastRowIndex; row++) {
        for (let column = 0; column <= lastColumnIndex; column++) {
            const cell = cells[row][column]

            let directionCount = 0
            if (cell === DAMAGED) {
                const oneAways = getAdjacentCells(1, row, column, cells)
                if (!cellPossibilities[row]) {
                    cellPossibilities[row] = []
                }

                cellPossibilities[row][column] = instantiateCellPossibilities();

                const possibleCell = cellPossibilities[row][column]
                if (oneAways.cellToLeft && canFlowLeft.includes(oneAways.cellToLeft)) {
                    possibleCell.left = true
                    directionCount++
                }
                if (oneAways.cellToRight && canFlowRight.includes(oneAways.cellToRight)) {
                    possibleCell.right = true
                    directionCount++
                }
                if (oneAways.cellBelow && canFlowDown.includes(oneAways.cellBelow)) {
                    possibleCell.down = true
                    directionCount++
                }
                if (oneAways.cellAbove && canFlowUp.includes(oneAways.cellAbove)) {
                    possibleCell.up = true
                    directionCount++
                }

                if (directionCount === 2) {
                    if (possibleCell.left && possibleCell.right) {
                        cells[row][column] = HORI
                    } else if (possibleCell.left && possibleCell.up) {
                        cells[row][column] = BOTTOMRIGHT
                    } else if (possibleCell.left && possibleCell.down) {
                        cells[row][column] = TOPRIGHT
                    } else if (possibleCell.right && possibleCell.up) {
                        cells[row][column] = BOTTOMLEFT
                    } else if (possibleCell.right && possibleCell.down) {
                        cells[row][column] = TOPLEFT
                    } else if (possibleCell.up && possibleCell.down) {
                        cells[row][column] = VERT
                    }
                    allDone = false
                } else if (directionCount > 2) {
                    if (oneAways.cellToLeft && oneAways.cellToRight
                        && mustFlowLeft.includes(oneAways.cellToLeft) && mustFlowRight.includes(oneAways.cellToRight)) {
                        cells[row][column] = HORI
                        allDone = false
                    } else if (oneAways.cellToLeft && oneAways.cellAbove
                        && mustFlowLeft.includes(oneAways.cellToLeft) && mustFlowUp.includes(oneAways.cellAbove)) {
                        cells[row][column] = BOTTOMRIGHT
                        allDone = false
                    } else if (oneAways.cellToLeft && oneAways.cellBelow
                        && mustFlowLeft.includes(oneAways.cellToLeft) && mustFlowDown.includes(oneAways.cellBelow)) {
                        cells[row][column] = TOPRIGHT
                        allDone = false
                    } else if (oneAways.cellToRight && oneAways.cellAbove
                        && mustFlowRight.includes(oneAways.cellToRight) && mustFlowUp.includes(oneAways.cellAbove)) {
                        cells[row][column] = BOTTOMLEFT
                        allDone = false
                    } else if (oneAways.cellToRight && oneAways.cellBelow
                        && mustFlowRight.includes(oneAways.cellToRight) && mustFlowDown.includes(oneAways.cellBelow)) {
                        cells[row][column] = TOPLEFT
                        allDone = false
                    } else if (oneAways.cellAbove && oneAways.cellBelow
                        && mustFlowUp.includes(oneAways.cellAbove) && mustFlowDown.includes(oneAways.cellBelow)) {
                        cells[row][column] = VERT;
                        allDone = false
                    }
                }
                printingSum += calculateCost(cells[row][column], row, column)
            }
        }
    }
}

console.log(printingSum)

console.log(Date.now() - now)

