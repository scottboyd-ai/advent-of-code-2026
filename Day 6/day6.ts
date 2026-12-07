import * as fs from 'fs'

let data: string
let lines: string[]
let answer: string = ''

const readFile = (fileName: string) => {
    data = fs.readFileSync(fileName, 'utf-8')
    lines = data.split('\n')
}

const main = () => {
    // Well, if the solution is a square, then the following properties are true
    // Corner nodes will only have two connections
    // Border nodes will only have 3
    // So map all the connections, then find any corner node
    // Jump to its connection[0]
    // For each of those connections (that isn't the connection you came from), its children nodes will either have 3 or 4 connections
    // If the child node has 3 connections, it's along the same border
    // Keep doing that check until you hit another corner node
    // Count the number of steps it took to get there
    // Divide by 2
    // Go back to that node's index
    // Ah, hang on. If I go down into the square, I won't know which "direction" to go
    // Each check would have to check everything in order to know how far from the border it is.
    // Is there a way to add some sort of directionality to the nodes as I add them?
    // I feel like no, because I would just be choosing a direction arbitrarily and may have to change one/all if I come back around and something isn't right
    // The search method described above does get me the size of the square
    // So if I were to search each node's max distance from a border/corner, then I would know if I'm in the middle or not
    // But I feel like that doesn't scale well.
    // Try it and see how it does?
    // Try to come up with a better solution in the meantime?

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
                        // Moving along the wall
                        wallVals.push(child);
                        lengthCount++;
                        searchVal = child;
                        break;
                    } else if (child !== cornerValue && connections[child].length === 2) {
                        // Found the other corner
                        lengthCount++
                        foundAnotherCorner = true;
                        break;
                    }
                }
            }
        }
    }


    // From this node, we need to start searching
    // The middle node will always have 4 connections
    // The distance to a wall node will always be distanceToWall
    // So a 3x3 will be 1
    // 5x5 will be 2, 7x7 will be 3, etc.
    // So we can delve into the wall...but how?
    // Well, for a 3x3, we can start with the border node and just look at its children.
    // They will either have 2 or 4 connections, and obviously the 4 is the middle node and we're done
    // But on a 5x5, it gets more complicated
    // 1---2---3---4---5
    // |   |   |   |   |
    // 6---7---8---9---10
    // |   |   |   |   |
    // 11--12--13--14--15
    // |   |   |   |   |
    // 16--17--18--19--20
    // |   |   |   |   |
    // 21--21--22--23--24

    // Let's say our search found node 15. Its children are 10, 20, and 14
    // We can rule out 10 and 20 because they each only have 3 children (<4, really)
    // So we look at 14. It has 3 viable children (exclude 15): 9, 13, 19
    // We can look at 9, and two of its children only have 3 children, so it is not middle
    // 19 has the same problem
    // 13 has 4 children and the number of nodes traveled is equal to distanceToWall, so this is the middle

    // I have a feeling this is going to be very slow on large squares. But AoC wouldn't do that, right?

    // Next issue I'm starting to think about is a 7x7.
    // 1---2---3---4---5--26--27
    // |   |   |   |   |   |   |
    // 6---7---8---9--10--28--29
    // |   |   |   |   |   |   |
    // 11--12--13--14--15--30--31
    // |   |   |   |   |   |   |
    // 16--17--18--19--20--32--33
    // |   |   |   |   |   |   |
    // 21--22--23--24--25--34--35
    // |   |   |   |   |   |   |
    // 36--37--38--39--40--41--42
    // |   |   |   |   |   |   |
    // 43--44--45--46--47--48--49

    // Let's say we start with 32 then go to 31. 31's children are 29, 20, 33 (exclude 32)
    // Start with 29. It's children are 27, 15, 30 (exclude 31)
    // distanceToWall is 3
    // searchDistance is 2
    // Let's then pick 27. Children: 25, 28, 10. 25 and 28 are borders, so this can't be a middle
    // 15: 10, 14, 20. None are borders, so mark this as a middle candidate and move back to 29
    // 29's other children are 15, which is already been marked, and 30, which is a border, so we go back up?
    // 20: 15 (marked), 19 (answer, don't know that yet), 24.
    // 19: 14, 18, 23. All middles, so it is now a candidate
    // 24: 23, 39, 33. All middles, marked as candidate
    // 33: 24 (marked), 40, 34. 34 is border, so it is excluded
    // Then we just go through the candidates
    // [15, 19, 24]
    // The problem with searching each of these candidates is that a worst-case scenario is a search that spirals around
    // the entire grid. Oh, I can just stop it early. If I haven't found a border in the distanceToWall steps, that path
    // is not correct.
    // So this is just a depth-first search whose depth has a limit. Neat.
    // I can also stop searching inwards at a distance of distanceToWall

    // I don't think the depth-first search is going to work.
    // Let's consider a 9x9
    // 1---2---3---4---5---6---7---8---9
    // |   |   |   |   |   |   |   |   |
    // 10--11--12--13--14--15--16--17--18
    // |   |   |   |   |   |   |   |   |
    // 19--20--21--22--23--24--25--26--27
    // |   |   |   |   |   |   |   |   |
    // 28--29--30--31--32--33--34--35--36
    // |   |   |   |   |   |   |   |   |
    // 37--38--39--40--41--42--43--44--45
    // |   |   |   |   |   |   |   |   |
    // 46--47--48--49--50--51--52--53--54
    // |   |   |   |   |   |   |   |   |
    // 55--56--57--58--59--60--61--62--63
    // |   |   |   |   |   |   |   |   |
    // 64--65--66--67--68--69--70--71--72
    // |   |   |   |   |   |   |   |   |
    // 73--74--75--76--77--78--79--80--81

    // Yes this was all generated by hand
    // Let's start at 5 and work our way in
    // distanceToWall = 4
    // 5: 4, 14, 6, pick 14
    // 14: 5, 13, 23, 15, pick 13, 23, 15
    // 13: 4, 12, 22, 14, 4 is wall, exclude
    // 23: 22, 14, 32, 24, middle candidate
    // 15: 6 is wall, exclude
    // 23: 22, 14, 32, 24
    // 22: 13 (can we mark this as impossible because of its earlier exclusion?), 21, 31, 23
    // Ok, I don't think I need to go through the entire proof.
    // If I go 5 -> 14 -> 23 -> 32 -> 31, 31 has no members that are walls/corners, and has a distance to a wall of 4
    // So it could be found as the middle, depending on the order
    // Basically, any node in the 8 around the actual middle could be found as the middle in this algorithm

    // Instead, let's start at a corner
    // We can keep the distance that we know from the lengthCount
    // So it would be something like this:
    // 1: 2, 10 (distance = 1)
    // 2: 1, 3, 11 (exclude 1 and 3)
    // 10: 1, 11, 19
    // Find the node that they both share, move to it
    // 11: 2, 10, 12, 20 (exclude 2 and 10) (distance = 2)
    // 12: 3, 11, 13, 21
    // 20: 11, 19, 29, 21, 21 shared
    // 21: 12, 20, 30, 22 (exclude 12, 20) (distance = 3)
    // 22: 13, 21, 23, 31
    // 30: 21, 29, 31, 39, 31 shared
    // 31: 22, 30, 40, 32 (exclude 22, 30) (distance = 4)
    // 32: 23, 31, 41, 33
    // 40: 31, 39, 49, 41 (41 shared)
    // 41 is distance 5 (distanceToWall + 1) and the answer

    const distanceToWall = Math.floor(lengthCount/2)

    // const middleWallNode = wallVals[distanceToWall-1]
    //
    // let middleFound = false
    // let middleVal = ''
    // let middleCandidates: string[] = []
    // let currentNode = middleWallNode
    // let searchNodes = [connections[currentNode]]
    // let alreadySearched: {[key: string]: boolean} = {}
    // let searchDistance = 0
    // while (!middleFound) {
    //     searchDistance++
    //     for (const searchNode of searchNodes) {
    //         for (const child of searchNode) {
    //             if (alreadySearched[child]) {
    //                 continue
    //             }
    //             if (connections[child].length === 2) {
    //                 // It's a corner
    //             } else if (connections[child].length === 3) {
    //                 // It's a border
    //             } else if (connections[child].length === 4) {
    //                 // Check if searchDistance === distanceToWall
    //                 if (searchDistance === distanceToWall) {
    //                     middleFound = true
    //                     middleVal = child
    //                     break
    //                 } else {
    //                     middleCandidates.push(child)
    //                 }
    //             }
    //             alreadySearched[child] = true;
    //         }
    //     }
    //     searchNodes = middleCandidates.map((mc) => connections[mc])
    //     middleCandidates = []
    // }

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
    // Move on to input

    const now = Date.now()

    readFile('input.txt')
    main()
    console.log(answer)
    console.log('Time: ', Date.now() - now)
}