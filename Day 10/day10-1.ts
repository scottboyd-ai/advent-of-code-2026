import * as fs from 'fs'

const data = fs.readFileSync('input.txt', 'utf-8')

const regions = data.split('\n\n')

type Coordinate = {
    x: number,
    y: number
}

type Node = {
    value: Coordinate
    priority: number
}

const top = 0
const parent = (i: number) => {
    return ((i + 1) >>> 1) - 1
}
const left = (i: number) => {
    return (i << 1) + 1
}
const right = (i: number) => {
    return (i + 1) << 1
}

const key = (c: Coordinate) => {
    return `${c.x},${c.y}`
}

const getPriority = (a: Coordinate, b: Coordinate) => {
    // Manhattan distance
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
}

class PriorityQueue {
    private heap: Node[]
    private indexes: Map<string, number>
    private comparator: (a: Node, B: Node) => boolean

    constructor() {
        this.heap = []
        this.indexes = new Map<string, number>()
        this.comparator = (a: Node, b: Node) => a.priority < b.priority
    }


    size() {
        return this.heap.length
    }

    isEmpty() {
        return this.heap.length === 0
    }

    peek() {
        return this.heap[top]
    }

    push(...values: Node[]) {
        values.forEach((v) => {
            this.heap.push(v)
            this.indexes.set(key(v.value), this.size() - 1)
            this.siftUp()
        })
        return this.size()
    }

    pop() {
        const popped = this.getCorrectValue()
        if (!popped) {
            return undefined
        }
        this.indexes.delete(key(popped.value))
        this.siftDown()
        return popped
    }

    replace(value: Node) {
        this.pop()
        this.push(value)
        return this.size()
    }

    private greater(i: number, j: number) {
        return this.comparator(this.heap[i], this.heap[j])
    }

    private swap(i: number, j: number) {
        if (!this.isIgnored(i)) {
            this.indexes.set(key(this.heap[i].value), j)
        }
        if (!this.isIgnored(j)) {
            this.indexes.set(key(this.heap[j].value), i)
        }
        [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]]
    }

    private siftUp() {
        let node = this.size() - 1
        while (node > top && this.greater(node, parent(node))) {
            this.swap(node, parent(node))
            node = parent(node)
        }
    }

    private siftDown() {
        let node = top
        while (left(node) < this.size() && this.greater(left(node), node)) {
            let maxChild = (right(node) < this.size() && this.greater(right(node), left(node))) ? right(node) : left(node)
            this.swap(node, maxChild)
            node = maxChild
        }
    }


    isIgnored(index: number) {
        if (index < 0 || index >= this.size()) {
            return true
        }
        return index !== this.indexes.get(key(this.heap[index].value))
    }

    private getCorrectValue() {
        while (this.isIgnored(0)) {
            this.removeFirstElement()
            this.siftDown()
        }
        if (this.isEmpty()) {
            return undefined
        }
        return this.removeFirstElement()
    }

    private removeFirstElement() {
        const popped = this.peek()
        const bottom = this.size() - 1
        if (bottom > top) {
            this.swap(top, bottom)
        }
        this.heap.pop()
        return popped
    }

}

const aStar = (region: string) => {

    let starts: Coordinate[] = []
    let ends: Coordinate[] = []

    const lines = region.split('\n')
    const cells = lines.map((l) => l.split(''))
    for (let y = 0; y < cells.length; y++) {
        const line = cells[y];
        for (let x = 0; x < line.length; x++) {
            const cell = cells[y][x];
            if (cell === '@') {
                starts.push({x, y})
            } else if (cell === 'S') {
                ends.push({x, y})
            }
        }
    }

    const endKeys = ends.map((e) => key(e))

    const totalCosts: number[] = []


    for (const start of starts) {
        const startKey = key(start)
        for (let endIndex = 0; endIndex < ends.length; endIndex++){
            const end = ends[endIndex];

            const frontier = new PriorityQueue()
            frontier.push({value: start, priority: 0})
            const cameFrom: { [key: string]: string | null } = {}
            const costSoFar: { [key: string]: number } = {}

            const endKey = endKeys[endIndex]

            cameFrom[startKey] = null
            costSoFar[startKey] = 0


            while (!frontier.isEmpty()) {
                const current = frontier.pop()
                if (!current) {
                    console.log('error')
                    break;
                }
                const currentKey = key(current.value)
                if (endKey === currentKey) {
                    break;
                }
                const neighbors: Coordinate[] = []
                for (let row = -1; row < 2; row++) {
                    for (let col = -1; col < 2; col++) {
                        const checkRow = current.value.y + row
                        const checkCol = current.value.x + col
                        if (checkRow > 0
                            && checkCol > 0
                            && checkRow < cells.length
                            && checkCol < cells[checkRow].length
                            && !(row === -1 && col === -1)
                            && !(row === -1 && col === 1)
                            && !(row === 0 && col === 0)
                            && !(row === 1 && col === -1)
                            && !(row === 1 && col === 1)
                            && cells[checkRow][checkCol] !== '#') {
                            neighbors.push({x: checkCol, y: checkRow})
                        }
                    }
                }

                for (const next of neighbors) {
                    const newCost = costSoFar[currentKey] + 1
                    const nextKey = key(next)
                    if (!costSoFar[nextKey] || newCost < costSoFar[nextKey]) {
                        costSoFar[nextKey] = newCost
                        const priority = newCost + getPriority(end, next)
                        frontier.push({value: next, priority})
                        cameFrom[nextKey] = currentKey
                    }
                }

            }

            // Walk the path back up
            let current: string | null = endKey
            let cost = 0
            while (current && current !== startKey) {
                current = cameFrom[current]
                if (!current) {
                    cost = -1
                    break;
                }
                cost++;
            }

            if (cost !== -1) {
                totalCosts.push(cost);
            }
        }
    }


    let sum = 0
    for (const cost of totalCosts) {
        sum += cost
    }

    return sum

}

const now = Date.now()


let mapSum = 1
for (const region of regions) {
    mapSum *= aStar(region)
}

console.log(mapSum)
console.log(Date.now() - now)
