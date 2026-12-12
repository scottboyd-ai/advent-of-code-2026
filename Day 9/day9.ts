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


// type WhatCellCanBe = {
//     vert: boolean
//     hori: boolean
//     tl: boolean
//     tr: boolean
//     bl: boolean
//     br: boolean
// }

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

// const instantiateCellPossibilities = (cellValue: string) => {
//     return {
//         vert: true,
//         hori: true,
//         tl: true,
//         tr: true,
//         bl: true,
//         br: true
//     }
// }

/*
* Ok, this is starting to get a little out of hand. There's so many rules
* Just because a cell can only be one thing doesn't mean it must be that thing
* There is a difference between can be and must be
* Not sure I really care about the can-be's
* Don't forget about #
*
*
* TR Corner
* Can only be F
* UNLESS
* Cell to right is F or #, then it can't be anything
* Cell below is F or #, then it can't be anything
* MUST BE
* F, When cell to right and cell below are empty
* F, When cell to right is hori and cell below are L or vert
*
* Top Wall
* Can be hori, F, 7
* UNLESS
* Cell to left is F, then it can only be hori or 7
* Cell to right is F, then it can only be 7
* Cell below is vert, L, or J, then it can only be F or 7
* Cell to left is #, then only F
* Cell to right is #, then only 7
* MUST BE
* Hori when cell to left is F, cell to right is 7 (shouldn't ever have vert, L, or J below)
* 7 when cell below is vert, cell to left is F or hori
* F when cell below is vert, cell to right is 7 or hori
*
* TR Corner
* Can only be 7
* UNLESS
* Cell to left is 7, then it can't be anything
* MUST BE
* 7, When cell to left and cell below are empty
* 7, when cell to left is F or hori, and cell below is vert or J
*
* Left Wall
* Can be vert, F, L
* UNLESS
* Cell above is L, then it can only be F or L
* Cell above is #, then it can only be F
* Cell below is #, then only L
* MUST BE
* Vert if cell above and below are vert
* F if cell above is # or L and cell below is vert or L
* L if cell above is vert or F and cell below is # or F
* */

/*
* * What if we thought about what directions the energy could flow?
* Top left, it can't go up or left, so it must go right and down, therefore F (assuming it can)
* For each cell, determine which ways it can go
* When the cell only has two ways it can go, it must go those two ways
* No it doesn't
* */

const mustFlowLeft = [TOPLEFT, BOTTOMLEFT, HORI]
const canFlowLeft = [...mustFlowLeft, DAMAGED]

const mustFlowRight = [TOPRIGHT, BOTTOMRIGHT, HORI]
const canFlowRight = [...mustFlowRight, DAMAGED]

const mustFlowUp = [TOPLEFT, TOPRIGHT, VERT]
const canFlowUp = [...mustFlowUp, DAMAGED]

const mustFlowDown = [BOTTOMLEFT, BOTTOMRIGHT, VERT]
const canFlowDown = [...mustFlowDown, DAMAGED]

// Set sum to opening state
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

