import * as fs from 'fs'

let data: string
let lines: string[]
let answer: string = ''

const readFile = (fileName: string) => {
    data = fs.readFileSync(fileName, 'utf-8')
    lines = data.split('\n')
}

const main = () => {

    const connections: { [key: string]: string[] } = {}

    for (const line of lines) {
        const split = line.split('-')
        const node = split[0]
        const cons = split[1].split(',')
        if (!connections[node]) {
            connections[node] = cons
        }
        else {
            for (const con of cons) {
                if (!connections[node].includes(con)) {
                    connections[node].push(con)
                }
            }
        }
        for (const con of cons) {
            if (!connections[con]) {
                connections[con] = []
            }
            if (!connections[con].includes(node)) {
                connections[con].push(node);
            }
        }
    }

    let cornerValue = ""
    let lengthCount = 2
    const wallVals = []
    let foundAnotherCorner = false
    for (const [nodeValue, nodeConnections] of Object.entries(connections)) {
        if (foundAnotherCorner) {
            break
        }
        if (cornerValue === "" && nodeConnections.length === 2) {
            // It's a corner
            cornerValue = nodeValue;
            let searchVal = nodeConnections[0];
            wallVals.push(searchVal);
            while (!foundAnotherCorner) {
                for (const child of connections[searchVal]) {
                    if (child !== cornerValue && !wallVals.includes(child) && connections[child].length === 3) {
                        wallVals.push(child);
                        lengthCount++;
                        searchVal = child;
                        break;
                    } else if (child !== cornerValue && connections[child].length === 2) {
                        lengthCount++
                        foundAnotherCorner = true;
                        break;
                    }
                }
            }
        }
    }


    const distanceToWall = Math.floor(lengthCount/2)

    let previousValue = cornerValue
    let previousValues: string[] = []
    let searchNodeConnections = connections[cornerValue]
    let distanceTravelled = 1
    while (answer === '') {
        let con1: string[] = []
        let con2: string[] = []
        for (const child of searchNodeConnections) {
            if (!previousValues.includes(child)) {
                if (con1.length === 0) {
                    con1 = connections[child];
                    previousValues.push(child);
                } else {
                    con2 = connections[child];
                    previousValues.push(child);
                }
            }
        }

        const common = con1.find((c) => con2.includes(c) && c !== previousValue);
        if (!common) {
            console.log('wtf')
            return -1
        }
        if (distanceTravelled === distanceToWall) {
            answer = common
            break
        }

        previousValue = common
        searchNodeConnections = connections[common];
        distanceTravelled++
    }
}

readFile('test2.txt')
main()
if (answer === '19') {
    answer = ''

    const now = Date.now()

    readFile('input.txt')
    main()
    console.log(answer)
    console.log('Time: ', Date.now() - now)
}