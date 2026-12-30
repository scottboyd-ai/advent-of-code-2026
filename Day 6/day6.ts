import * as fs from 'fs'

let data: string
let lines: string[]

const readFile = (fileName: string) => {
    data = fs.readFileSync(fileName, 'utf-8')
    lines = data.split('\n')
}

type Coordinates = { x: number, y: number }
type NodeDetails = { coords: Coordinates, children: string[] }
type ConnectionSet = { [key: string]: NodeDetails }

const main = () => {

    const connections: ConnectionSet = {}

    for (const line of lines) {
        const split = line.split('-')
        const node = split[0]
        const cons = split[1].split(',')
        if (!connections[node]) {
            connections[node] = {coords: {x: -1, y: -1}, children: cons}
        } else {
            for (const con of cons) {
                if (!connections[node].children.includes(con)) {
                    connections[node].children.push(con)
                }
            }
        }
        for (const con of cons) {
            if (!connections[con]) {
                connections[con] = {coords: {x: -1, y: -1}, children: []}
            }
            if (!connections[con].children.includes(node)) {
                connections[con].children.push(node);
            }
        }
    }


    // Find the 3 starter nodes
    connections["1"].coords = {x: 47, y: 30}
    connections["2"].coords = {x: 29, y: 59}
    connections["3"].coords = {x: 56, y: 35}


    const TARGET = "2026"


    let targetNode = "2"

    let travelSet = diagonalSearch(targetNode, "1", connections, 18)

    // We now know that the foundFrom is the "down" node for this one
    const targetCoords =  connections[targetNode].coords
    connections[travelSet.foundFrom].coords = {x: targetCoords.x, y: targetCoords.y - 1}
    const downKey = travelSet.foundFrom

    // Now for 3->2
    travelSet = diagonalSearch(targetNode, "3", connections, 24)
    const rightKey = travelSet.foundFrom
    // This gives us the "right" node
    connections[rightKey].coords = {x: targetCoords.x + 1, y: targetCoords.y}

    // Now I have down and right, I need to know which is up and left.
    const targetDiags = radiate(connections, ["2"], [], "-1")
    const downDiags = radiate(connections, [downKey], [], "-1")
    const rightDiags = radiate(connections, [rightKey], [], "-1")

    const leftKey = findMatchingNode(targetDiags.orthagonals, downDiags.diagonals, "2")
    connections[leftKey!].coords = {x: targetCoords.x -1, y: targetCoords.y}
    // const leftDiags = radiate(connections, [leftKey], [], "-1")

    const upKey = findMatchingNode(targetDiags.orthagonals, rightDiags.diagonals, "2")
    connections[upKey!].coords = {x: targetCoords.x, y: targetCoords.y + 1}
    // const upDiags = radiate(connections, [upKey], [], "-1")

    const upRight = findMatchingNode(connections[rightKey].children, connections[upKey!].children, "2")
    connections[upRight!].coords = {x: targetCoords.x+1, y: targetCoords.y+1}

    const upLeft = findMatchingNode(connections[leftKey!].children, connections[upKey!].children, "2")
    connections[upLeft!].coords = {x: targetCoords.x-1, y: targetCoords.y+1}

    const downLeft = findMatchingNode(connections[leftKey!].children, connections[downKey].children, "2")
    connections[downLeft!].coords = {x: targetCoords.x-1, y: targetCoords.y-1}

    const downRight = findMatchingNode(connections[downKey].children, connections[rightKey].children, "2")
    connections[downRight!].coords = {x: targetCoords.x+1, y: targetCoords.y-1}

    // CARDINALITY ESTABLISHED!
    // Now to radiate and keep adding coordinates
    let targetFound = false
    let startingKeys = [...targetDiags.diagonals, ...targetDiags.orthagonals]
    let alreadyDone = ["2"]
    while (!targetFound) {
        const finalRadiation = radiate(connections, startingKeys, alreadyDone, TARGET, true);
        if (alreadyDone.includes(TARGET)) {
            targetFound = true
        } else {
            alreadyDone = [...alreadyDone, ...finalRadiation.orthagonals, ...finalRadiation.diagonals]
            startingKeys = [...finalRadiation.orthagonals, ...finalRadiation.diagonals]
        }
    }

    console.log(connections[TARGET].coords)

}

const diagonalSearch = (targetNode: string, startingNode: string, connections: ConnectionSet, diagonalDistance: number) => {
    let travelSet: {orthagonals: string[], diagonals: string[], foundFrom: string} = {orthagonals: [], diagonals: [], foundFrom: ''}
    let startingKeys = [startingNode]
    let alreadyDone: string[] = []
    let diagonalDistanceTraveled = 0
    let orthogonalDistanceTraveled = 0
    let found = false
    while (!found) {
        found = !!travelSet.foundFrom
        if (found) {
            break
        }
        travelSet = radiate(connections, startingKeys, alreadyDone, targetNode);
        alreadyDone = [...startingKeys]

        if (diagonalDistanceTraveled <= diagonalDistance+1) {
            startingKeys = travelSet.diagonals;
            diagonalDistanceTraveled++;
        } else {
            startingKeys = travelSet.orthagonals;
            orthogonalDistanceTraveled++;
        }
    }
    return travelSet
}

const findMatchingNode = (node1Set: string[], node2Set: string[], known: string) => {
    return node1Set.find((k) => node2Set.includes(k) && k !== known)
}

const findMissingDirections = (connections: ConnectionSet, startingKeyCoords: Coordinates, orthogonals: string[] ) => {
    let hasUp = false
    let hasRight = false
    let hasDown = false
    let hasLeft = false
    let missingKeys: string[] = []
    orthogonals.forEach((ko) => {
        const koConnections = connections[ko]
        if (koConnections.coords.x !== -1) {
            if (koConnections.coords.x === startingKeyCoords.x && koConnections.coords.y === startingKeyCoords.y + 1) {
                hasUp = true
            } else if (koConnections.coords.x === startingKeyCoords.x - 1 && koConnections.coords.y === startingKeyCoords.y) {
                hasLeft = true
            } else if (koConnections.coords.x === startingKeyCoords.x && koConnections.coords.y === startingKeyCoords.y - 1) {
                hasDown = true
            } else if (koConnections.coords.x === startingKeyCoords.x + 1 && koConnections.coords.y === startingKeyCoords.y) {
                hasRight = true
            }
        } else {
            missingKeys.push(ko)
        }
    })

    return {hasUp, hasDown, hasLeft, hasRight, missingKeys}
}

const radiate = (connections: ConnectionSet, startingKeys: string[], alreadyDone: string[], lookingFor: string, addCoords = false) => {
    const orthagonals: string[] = []
    const diagonalCandidates: string[][] = []
    let diagonals: string[] = []
    for (const startingKey of startingKeys) {
        const keyOrthos = connections[startingKey].children
        let childrenWithoutCoords = 0
        for (const keyOrtho of keyOrthos) {
            if (keyOrtho === lookingFor && !addCoords) {
                return {orthagonals: [], diagonals: [], foundFrom: startingKey};
            }
            if (!startingKeys.includes(keyOrtho) && !alreadyDone.includes(keyOrtho) && !orthagonals.includes(keyOrtho)) {
                orthagonals.push(keyOrtho);
            }
            if (addCoords) {
                if (connections[keyOrtho].coords.x === -1) {
                    childrenWithoutCoords++
                }
            }
        }

        if (childrenWithoutCoords === 1) {

            const {hasUp, hasLeft, hasDown, hasRight, missingKeys} = findMissingDirections(connections, connections[startingKey].coords, keyOrthos)

            if (hasUp && hasLeft && hasDown) {
                connections[missingKeys[0]].coords = {x: connections[startingKey].coords.x + 1, y: connections[startingKey].coords.y}
            } else if (hasUp && hasLeft && hasRight) {
                connections[missingKeys[0]].coords = {x: connections[startingKey].coords.x, y: connections[startingKey].coords.y - 1}
            } else if (hasUp && hasRight && hasDown) {
                connections[missingKeys[0]].coords = {x: connections[startingKey].coords.x - 1, y: connections[startingKey].coords.y}
            } else if (hasLeft && hasDown && hasRight) {
                connections[missingKeys[0]].coords = {x: connections[startingKey].coords.x, y: connections[startingKey].coords.y + 1}
            }
        } else if (childrenWithoutCoords === 2) {

            const {hasUp, hasLeft, hasDown, hasRight, missingKeys} = findMissingDirections(connections, connections[startingKey].coords, keyOrthos)
            const missingOne = missingKeys[0]
            const missingTwo = missingKeys[1]
            const startingKeyCoords = connections[startingKey].coords
            if (hasRight && hasDown) {
                // Find up
                const rightReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x+1 && connections[ko].coords.y === startingKeyCoords.y)
                const rightChildren = connections[rightReferenceNode!].children
                let rightMissingCoords = rightChildren.find((rc) => (connections[rc].coords.x === -1) || connections[rc].coords.x === connections[rightReferenceNode!].coords.x && connections[rc].coords.y === connections[rightReferenceNode!].coords.y+1)
                let missingChildChildren = connections[rightMissingCoords!].children;
                const matchingRight = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                // matchingRight is the up child
                connections[matchingRight].coords = {x: startingKeyCoords.x, y: startingKeyCoords.y + 1}

                //Find left
                const downReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x && connections[ko].coords.y === startingKeyCoords.y-1)
                const downChildren = connections[downReferenceNode!].children
                // Should only have one child without coords
                let downMissingCoords = downChildren.find((dc) => (connections[dc].coords.x === -1) || connections[dc].coords.x === connections[downReferenceNode!].coords.x-1 && connections[dc].coords.y === connections[downReferenceNode!].coords.y)
                missingChildChildren = connections[downMissingCoords!].children;
                const matchingDown = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                connections[matchingDown].coords = {x: startingKeyCoords.x - 1, y: startingKeyCoords.y}
            } else if (hasLeft && hasDown) {
                // Find up
                const leftReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x-1 && connections[ko].coords.y === startingKeyCoords.y)
                const leftChildren = connections[leftReferenceNode!].children
                let leftMissingCoords = leftChildren.find((lc) => (connections[lc].coords.x === -1) || connections[lc].coords.x === connections[leftReferenceNode!].coords.x && connections[lc].coords.y === connections[leftReferenceNode!].coords.y + 1)
                let missingChildChildren = connections[leftMissingCoords!].children;
                const matchingLeft = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                connections[matchingLeft].coords = {x: startingKeyCoords.x, y: startingKeyCoords.y+1}

                // Find right
                const downReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x && connections[ko].coords.y === startingKeyCoords.y-1)
                const downChildren = connections[downReferenceNode!].children
                let downMissingCoords = downChildren.find((dc) => (connections[dc].coords.x === -1) || connections[dc].coords.x === connections[downReferenceNode!].coords.x + 1 && connections[dc].coords.y === connections[downReferenceNode!].coords.y)
                missingChildChildren = connections[downMissingCoords!].children;
                const matchingDown = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                connections[matchingDown].coords = {x: startingKeyCoords.x + 1, y: startingKeyCoords.y}
            } else if (hasUp && hasLeft) {
                // Find right
                const upReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x && connections[ko].coords.y === startingKeyCoords.y+1)
                const upChildren = connections[upReferenceNode!].children
                let upMissingCoords = upChildren.find((uc) => (connections[uc].coords.x === -1) || connections[uc].coords.x === connections[upReferenceNode!].coords.x + 1 && connections[uc].coords.y === connections[upReferenceNode!].coords.y)
                let missingChildChildren = connections[upMissingCoords!].children;
                const matchingUp = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                connections[matchingUp].coords = {x: startingKeyCoords.x + 1, y: startingKeyCoords.y}

                // Find down
                const leftReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x-1 && connections[ko].coords.y === startingKeyCoords.y)
                const leftChildren = connections[leftReferenceNode!].children
                let leftMissingCoords = leftChildren.find((lc) => (connections[lc].coords.x === -1) || connections[lc].coords.x === connections[leftReferenceNode!].coords.x && connections[lc].coords.y === connections[leftReferenceNode!].coords.y - 1)
                missingChildChildren = connections[leftMissingCoords!].children;
                const matchingLeft = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                connections[matchingLeft].coords = {x: startingKeyCoords.x, y: startingKeyCoords.y-1}
            } else if (hasUp && hasRight) {
                // Find left
                const upReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x && connections[ko].coords.y === startingKeyCoords.y+1)
                const upChildren = connections[upReferenceNode!].children
                const upMissingCoords = upChildren.find((uc) => (connections[uc].coords.x === -1) || connections[uc].coords.x === connections[upReferenceNode!].coords.x - 1 && connections[uc].coords.y === connections[upReferenceNode!].coords.y)
                let missingChildChildren = connections[upMissingCoords!].children
                const matchingUp = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                connections[matchingUp].coords = {x: startingKeyCoords.x - 1, y: startingKeyCoords.y}

                // Find down
                const rightReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x+1 && connections[ko].coords.y === startingKeyCoords.y)
                const rightChildren = connections[rightReferenceNode!].children
                const rightMissingCoords = rightChildren.find((rc) => (connections[rc].coords.x === -1) || connections[rc].coords.x === connections[rightReferenceNode!].coords.x && connections[rc].coords.y === connections[rightReferenceNode!].coords.y - 1)
                missingChildChildren = connections[rightMissingCoords!].children
                const matchingRight = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                connections[matchingRight].coords = {x: startingKeyCoords.x, y: startingKeyCoords.y - 1}
            }

        }

        // Need to change how we're finding diagonals
        // For each orthogonal, get its children
        // Compare the list of children to each other, find the common values


        for (let i = 0; i < orthagonals.length; i++) {
            const orth = orthagonals[i];
            if (!diagonalCandidates[i]) {
                diagonalCandidates[i] = []
            }
            const children = connections[orth].children;
            for (const child of children) {
                if (!startingKeys.includes(child) && !alreadyDone.includes(child) && !diagonalCandidates[i].includes(child)) {
                    diagonalCandidates[i].push(child);
                }
            }
        }


        for (let i = 0; i < diagonalCandidates.length; i++){
            const dc = diagonalCandidates[i];
            for (let i1 = 0; i1 < diagonalCandidates.length; i1++){
                const innerDC = diagonalCandidates[i1];
                if (i1 === i) {
                    continue
                }
                for (const outerCandidate of dc) {
                    if (innerDC.includes(outerCandidate) && !diagonals.includes(outerCandidate)){
                        diagonals.push(outerCandidate)
                    }
                }
            }
        }
    }

    return {orthagonals, diagonals, foundFrom: ''}
}
const now = Date.now()
readFile('input.txt')
main()
console.log('Time: ', Date.now() - now)
