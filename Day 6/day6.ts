import * as fs from 'fs'

let data: string
let lines: string[]
// let answer: string = ''

const readFile = (fileName: string) => {
    data = fs.readFileSync(fileName, 'utf-8')
    lines = data.split('\n')
}

type Coordinates = { x: number, y: number }
type NodeDetails = { coords: Coordinates, children: string[] }
type ConnectionSet = { [key: string]: NodeDetails }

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

    // let cornerValue = ""
    // let lengthCount = 2
    // const wallVals = []
    // let foundAnotherCorner = false
    // for (const [nodeValue, nodeConnections] of Object.entries(connections)) {
    //     if (foundAnotherCorner) {
    //         break
    //     }
    //     if (cornerValue === "" && nodeConnections.length === 2) {
    //         // It's a corner
    //         cornerValue = nodeValue;
    //         let searchVal = nodeConnections[0];
    //         wallVals.push(searchVal);
    //         while (!foundAnotherCorner) {
    //             for (const child of connections[searchVal]) {
    //                 if (child !== cornerValue && !wallVals.includes(child) && connections[child].length === 3) {
    //                     // Moving along the wall
    //                     wallVals.push(child);
    //                     lengthCount++;
    //                     searchVal = child;
    //                     break;
    //                 } else if (child !== cornerValue && connections[child].length === 2) {
    //                     // Found the other corner
    //                     lengthCount++
    //                     foundAnotherCorner = true;
    //                     break;
    //                 }
    //             }
    //         }
    //     }
    // }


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

    // Oof, part 2
    // Ok, so we have 3 points of reference to help ground the location of the square
    // As the example shows, though, this is not a 0-based coordinate system
    // The corner could be ID 1 at 47,30, for all we know (It's not, there's a 29, but point remains)
    // I have to start at one of these locations, since I need somewhere to get my bearings.
    // I'll also want to assign each of them a coordinate as I can
    // With the three points, it may be worth it to go from one to another and see if I can figure out orientation
    // So if we start with 1(47,30)-->2(29,59), I need to go "left" 18 and "up" 29.
    // But without knowing which direction that is, I'll need to go out in all 4 corners (I can use the same corner technique from part 1).
    //    |   |   |   |   |
    // ---a---b---c---d---e---
    //    |   |   |   |   |
    // ---f---g---h---i---j---
    //    |   |   |   |   |
    // ---k---l---1*--n---o---
    //    |   |   |   |   |
    // ---p---q---r---s---t---
    //    |   |   |   |   |
    // ---u---v---w---x---y---
    // 1: h, l, r, n
    // h: c, g, i, 1 (ignore 1)
    // l: g, k, q, 1 (ignore 1)
    // r: q, w, s, 1 (ignore 1)
    // n: i, o, s, 1 (ignore 1)
    // h -> l: g
    // h -> r: none (opposite directions)
    // h -> n: i
    // l -> r: q
    // l -> n: none (opposite directions)
    // r -> n: s
    // Pick the 4 corners and keep doing that
    // Will need to know which letters that particular letter came from so as not to go back
    // I think we can just keep all the visited letters in an array?
    // This will expand by 4n each time, should be manageable --- no it won't
    // Go in corners for Math.min(direction1, direction2) (defined by x1-x2, y1-y2)
    // Then what? I need to go the rest of the direction, but it's 11 spaces away and I don't know which way to go
    // I will know whether two nodes are on opposite sides of the parent
    // So I can always travel in a consistent direction, and I'll only need to try a max of 4 times until I find the node
    // But then I need to do that 2 more times?
    // What does this get me?
    // I still don't know the distance from these nodes to the wall or corners
    // Ah, but it does get me orientation
    // If I name each of the "searchers" 1, 2, 3, 4, and 3 finds the node, then I know that 3 went up and left
    // So if I know that g (for instance) is diagonal to 1* in the "up-left" direction and that it was found by using h and l,
    // then I know that h is left or up, and the opposite is true for l.
    // I could use the node that I find the second node with for reference?
    // For instance, if node 2* is surrounded by aa, ab, ac, ad, and as I'm traveling from 1->2, I hit aa and see that
    // aa has a child that is 2* and I was traveling only in the "up" direction, then aa must be "down" from 2*
    // I could keep track of the path that got me there and trace it backwards from 2* back to 1* and find which node
    // it hits on the way back, then that must be the "up" node since I would have been traveling "down" at that point
    // Wait, no, if I keep track of the path, then I couldn't follow the diagonal back to 1*, I'd have to follow "down", then "down-right" diagonals
    // Still, I have the "down" for 2*
    // And what does that get me?
    // Well node 3* (56,35) is "down" from node 2*, so I'd only have to figure out "right" to get there
    // I would only have two nodes that I'd have to follow since I can find the opposite of the down node.
    // So I'd go "down" the correct number (24) and then have to look at the two "left/right" nodes and travel along them
    // until I find 3*. Then I would know its left node since I came from the right
    // But I still wouldn't be able to know its up or down
    // Let's see
    // 1 -> 2 left 18, up 29, find 2* down (11 guesses away)
    // 2 -> 3 right 27, down 24, find 3* left (only 3...)
    // 3 -> 1 left 9, down 5, find 1* right (not far away at all, only 4 distance)
    // 2 -> 1 right 18, down 29, find 1* up (11 guesses away)
    // 3 -> 2 left 27, up 24, find 2* right (3 guesses away)
    // 1 -> 3 right 9, up 5, find 3* left (4 guesses away)
    // With both directions done for all possibles, we would know the orientation of each of the children around each node
    // We can then establish a coordinate system because we can always know opposites
    // We can start with the short ones, 2 -> 3 and 3 -> 1. If we go back and forth from each, we'll know the following:
    // 3* left (twice, oof), 2* right, 1* right
    // Even with the full set, what do we have?
    // 1* right, 1*up (complete), 2*right, 2*down (complete), 3*left
    // Interesting, 3* doesn't get true orientation
    // Is that ok?
    // Well, we can always travel along a known direction from one of the other nodes
    // 1 -> 3 is significantly closer than 2 -> 3.
    // If we want to hit 3 from below, and 3 is up/right from 1, then we can just go right 9 and then up 5
    // Do we know what up is at that node?
    // No, but we only need to go 4 in the two remaining directions until we hit 3*, then we have its down
    // Ok again, what does that get us?
    // We now know the cardinality of 3 random nodes and the nodes along the way
    // We can assign each of these nodes (once we have cardinality) coordinates
    // As we travel from 1 -> 3 (now that I'm thinking of it, I don't think we need to know 2's cardinality just yet)
    // we can find the node opposite the one we can from (need to define the "find opposite" function soon)
    // and set its coordinates to (x1*+1, y), then (x1*+2, y), etc.
    // Ok, so now we've made a little snail trail of coordinates along a particular path
    // We can redo the diagonals and assign them coordinates since we'll know the actual direction they are
    // There's a remote chance that we find the target node during this process
    // If we don't, we begin the next phase

    // Phase...2? 3? Whatever
    // We will be radiating outward from each of the known points
    // We start with 1*, and for each of its nodes, we apply coordinates if we don't know them
    // Start with the 8 surrounding. Check each of them for the target and then apply the coordinates
    // Jump to node 2*, perform the same process
    // Then 3*.
    // From there, we go back to 1* and radiate the 16 around the 8 we just did
    // Is that actually easier? I suppose we just append the nodes that aren't already searched (have coords) and are unique
    // to the next set. Ok, not too bad.
    // Apply coords to all of them. Then do the same for 2*, then 3*, etc.
    // Keep repeating this until the target node is found
    // When one radiation meets nodes in another's radiation ring, we can simply stop using those in the ring, as we've already covered them
    // This solves the problem of orthogonal triangulation, but it might be worth it to see if there's a better solution.
    // Feels good to have come up with something, even if it's bad.

    // Does this have anything to do with the first part? I feel like it almost doesn't, which seems out of place.

    // I could start with the radiation to find the target node (and the starter node that is closest)
    // Then establish cardinality, and then radiate from that starter node until I find the target node again
    // That seems way better

    // Do corners/walls help me? That was critical in part 1. They cut down on the ring size eventually, but that's it.
    // It's possible I find all 4 walls/corners during the radiation. Is that significant?

    // Whatever, let's start

    // Cheating a little bit, I found the radiation distance from each of the nodes
    // Node 1: 15
    // Node 2: 9
    // Node 3: 17
    // So it'll be best to do the final search from node 2
    // Also, the radiation search is really fast, so that's neat


    // Find the 3 starter nodes
    connections["1"].coords = {x: 47, y: 30}
    connections["2"].coords = {x: 29, y: 59}
    connections["3"].coords = {x: 56, y: 35}
    // connections["1"].coords = {x: 11, y: 20}
    // connections["2"].coords = {x: 10, y: 22}
    // connections["3"].coords = {x: 12, y: 20}

    // const TARGET = "7"
    const TARGET = "2026"

    // const CLOSEST_RADIATOR = "2" // Found via code below, change as needed
    // Could make this find it on each run, but I don't need to here

    // let radiator = 1
    // const radiationRings: {[key: number]: string[]} = {
    //     1: ["1"],
    //     2: ["2"],
    //     3: ["3"]
    // }
    // let targetFound = false
    // let radiationDistance = 1
    // let alreadyHit: string[] = []
    // while (!targetFound) {
    //     const nodesHit = radiate(connections, radiationRings[radiator], alreadyHit)
    //     if (nodesHit.includes(TARGET)) {
    //         targetFound = true
    //     } else {
    //         alreadyHit = [...radiationRings[radiator]]
    //         radiationRings[radiator] = nodesHit
    //         radiationDistance++
    //     }
    // }

    // Now it's time to do the diagonal->orthogonal search
    // Based on the plan, we are going get cardinality on 2*
    // So we'll go from 1->2, then 3->2
    // We can use the radiate function and just use the diagonals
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
    connections[leftKey].coords = {x: targetCoords.x -1, y: targetCoords.y}
    // const leftDiags = radiate(connections, [leftKey], [], "-1")

    const upKey = findMatchingNode(targetDiags.orthagonals, rightDiags.diagonals, "2")
    connections[upKey].coords = {x: targetCoords.x, y: targetCoords.y + 1}
    // const upDiags = radiate(connections, [upKey], [], "-1")

    const upRight = findMatchingNode(connections[rightKey].children, connections[upKey].children, "2")
    connections[upRight].coords = {x: targetCoords.x+1, y: targetCoords.y+1}

    const upLeft = findMatchingNode(connections[leftKey].children, connections[upKey].children, "2")
    connections[upLeft].coords = {x: targetCoords.x-1, y: targetCoords.y+1}

    const downLeft = findMatchingNode(connections[leftKey].children, connections[downKey].children, "2")
    connections[downLeft].coords = {x: targetCoords.x-1, y: targetCoords.y-1}

    const downRight = findMatchingNode(connections[downKey].children, connections[rightKey].children, "2")
    connections[downRight].coords = {x: targetCoords.x+1, y: targetCoords.y-1}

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

    // const distanceToWall = Math.floor(lengthCount/2)
    //
    // // const middleWallNode = wallVals[distanceToWall-1]
    // //
    // // let middleFound = false
    // // let middleVal = ''
    // // let middleCandidates: string[] = []
    // // let currentNode = middleWallNode
    // // let searchNodes = [connections[currentNode]]
    // // let alreadySearched: {[key: string]: boolean} = {}
    // // let searchDistance = 0
    // // while (!middleFound) {
    // //     searchDistance++
    // //     for (const searchNode of searchNodes) {
    // //         for (const child of searchNode) {
    // //             if (alreadySearched[child]) {
    // //                 continue
    // //             }
    // //             if (connections[child].length === 2) {
    // //                 // It's a corner
    // //             } else if (connections[child].length === 3) {
    // //                 // It's a border
    // //             } else if (connections[child].length === 4) {
    // //                 // Check if searchDistance === distanceToWall
    // //                 if (searchDistance === distanceToWall) {
    // //                     middleFound = true
    // //                     middleVal = child
    // //                     break
    // //                 } else {
    // //                     middleCandidates.push(child)
    // //                 }
    // //             }
    // //             alreadySearched[child] = true;
    // //         }
    // //     }
    // //     searchNodes = middleCandidates.map((mc) => connections[mc])
    // //     middleCandidates = []
    // // }
    //
    // let previousValue = cornerValue
    // let previousValues: string[] = []
    // let searchNodeConnections = connections[cornerValue]
    // let distanceTravelled = 1
    // while (answer === '') {
    //     let con1: string[] = []
    //     let con2: string[] = []
    //     for (const child of searchNodeConnections) {
    //         if (!previousValues.includes(child)) {
    //             if (con1.length === 0) {
    //                 con1 = connections[child];
    //                 previousValues.push(child);
    //             } else {
    //                 con2 = connections[child];
    //                 previousValues.push(child);
    //             }
    //         }
    //     }
    //
    //     const common = con1.find((c) => con2.includes(c) && c !== previousValue);
    //     if (!common) {
    //         console.log('wtf')
    //         return -1
    //     }
    //     if (distanceTravelled === distanceToWall) {
    //         answer = common
    //         break
    //     }
    //
    //     previousValue = common
    //     searchNodeConnections = connections[common];
    //     distanceTravelled++
    // }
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
                // Take a look at the keyOrtho's children
                // For each one, look at its coordinates
                // If both coordinates are known (they should be)
                // We know the relationship to each other
                // Recursion? Maybe
                // Get the diagonals for either
                // Find the match between keyOrtho's chilren and its neighbor's diagonal
                // If the relationship is keyOrtho -- comparison (L - R), then match is up
                // If relationship is (up-down), this isn't going to work
                // No way to know if it's top or bottom or left or right
                // Could look at keyOrtho children to see if there is a child whose coords are already set and go on that?
                // What about times when overlap happens?
                // Corners would need to do this twice
                // Maybe we just don't do corners?
                // If 2 of the keyOrtho's children don't have coords, skip it
                // The 4 walls should be able to cover everything

                // In fact, at the start, the ring should only have members who either have 2 children without coords
                // or just one. If it's just one, we can determine which direction is missing and that child is that direction

                // No, this will stop working after the first layer. The nodes adjacent to the corners will not get coords
                // which means that the next layer, the ones on the orthogonal wall will have 2 missing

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
            // This is a corner, so we need to do the following
            // Find a child of the node with coords
            // Find the relationship to it (i.e. this node is to its left)
            // This node will necessarily have only one or zero child(ren) missing coords
            // We also need to know which of the coords are missing
            // If up and left are missing
            // Then we get the node to the right of the node and get its "up" child
            // We look at that child node's children
            // It will have a match with the main node's children
            // That is that node's "up" child
            // Set its coordinates
            // Do the same for left:
            // Get the down node's left child
            // It's children will share one node with main
            // That is the main node's left child
            // Set the coordinates

            const {hasUp, hasLeft, hasDown, hasRight, missingKeys} = findMissingDirections(connections, connections[startingKey].coords, keyOrthos)
            const missingOne = missingKeys[0]
            const missingTwo = missingKeys[1]
            const startingKeyCoords = connections[startingKey].coords
            if (hasRight && hasDown) {
                // Find up
                const rightReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x+1 && connections[ko].coords.y === startingKeyCoords.y)
                const rightChildren = connections[rightReferenceNode].children
                let rightMissingCoords = rightChildren.find((rc) => (connections[rc].coords.x === -1) || connections[rc].coords.x === connections[rightReferenceNode].coords.x && connections[rc].coords.y === connections[rightReferenceNode].coords.y+1)
                let missingChildChildren = connections[rightMissingCoords].children;
                const matchingRight = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                // matchingRight is the up child
                connections[matchingRight].coords = {x: startingKeyCoords.x, y: startingKeyCoords.y + 1}

                //Find left
                const downReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x && connections[ko].coords.y === startingKeyCoords.y-1)
                const downChildren = connections[downReferenceNode].children
                // Should only have one child without coords
                let downMissingCoords = downChildren.find((dc) => (connections[dc].coords.x === -1) || connections[dc].coords.x === connections[downReferenceNode].coords.x-1 && connections[dc].coords.y === connections[downReferenceNode].coords.y)
                missingChildChildren = connections[downMissingCoords].children;
                const matchingDown = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                connections[matchingDown].coords = {x: startingKeyCoords.x - 1, y: startingKeyCoords.y}
            } else if (hasLeft && hasDown) {
                // Find up
                const leftReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x-1 && connections[ko].coords.y === startingKeyCoords.y)
                const leftChildren = connections[leftReferenceNode].children
                let leftMissingCoords = leftChildren.find((lc) => (connections[lc].coords.x === -1) || connections[lc].coords.x === connections[leftReferenceNode].coords.x && connections[lc].coords.y === connections[leftReferenceNode].coords.y + 1)
                let missingChildChildren = connections[leftMissingCoords].children;
                const matchingLeft = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                connections[matchingLeft].coords = {x: startingKeyCoords.x, y: startingKeyCoords.y+1}

                // Find right
                const downReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x && connections[ko].coords.y === startingKeyCoords.y-1)
                const downChildren = connections[downReferenceNode].children
                let downMissingCoords = downChildren.find((dc) => (connections[dc].coords.x === -1) || connections[dc].coords.x === connections[downReferenceNode].coords.x + 1 && connections[dc].coords.y === connections[downReferenceNode].coords.y)
                missingChildChildren = connections[downMissingCoords].children;
                const matchingDown = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                connections[matchingDown].coords = {x: startingKeyCoords.x + 1, y: startingKeyCoords.y}
            } else if (hasUp && hasLeft) {
                // Find right
                const upReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x && connections[ko].coords.y === startingKeyCoords.y+1)
                const upChildren = connections[upReferenceNode].children
                let upMissingCoords = upChildren.find((uc) => (connections[uc].coords.x === -1) || connections[uc].coords.x === connections[upReferenceNode].coords.x + 1 && connections[uc].coords.y === connections[upReferenceNode].coords.y)
                let missingChildChildren = connections[upMissingCoords].children;
                const matchingUp = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                connections[matchingUp].coords = {x: startingKeyCoords.x + 1, y: startingKeyCoords.y}

                // Find down
                const leftReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x-1 && connections[ko].coords.y === startingKeyCoords.y)
                const leftChildren = connections[leftReferenceNode].children
                let leftMissingCoords = leftChildren.find((lc) => (connections[lc].coords.x === -1) || connections[lc].coords.x === connections[leftReferenceNode].coords.x && connections[lc].coords.y === connections[leftReferenceNode].coords.y - 1)
                missingChildChildren = connections[leftMissingCoords].children;
                const matchingLeft = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                connections[matchingLeft].coords = {x: startingKeyCoords.x, y: startingKeyCoords.y-1}
            } else if (hasUp && hasRight) {
                // Find left
                const upReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x && connections[ko].coords.y === startingKeyCoords.y+1)
                const upChildren = connections[upReferenceNode].children
                const upMissingCoords = upChildren.find((uc) => (connections[uc].coords.x === -1) || connections[uc].coords.x === connections[upReferenceNode].coords.x - 1 && connections[uc].coords.y === connections[upReferenceNode].coords.y)
                let missingChildChildren = connections[upMissingCoords].children
                const matchingUp = missingChildChildren.includes(missingOne) ? missingOne : missingTwo
                connections[matchingUp].coords = {x: startingKeyCoords.x - 1, y: startingKeyCoords.y}

                // Find down
                const rightReferenceNode = keyOrthos.find((ko) => connections[ko].coords.x === startingKeyCoords.x+1 && connections[ko].coords.y === startingKeyCoords.y)
                const rightChildren = connections[rightReferenceNode].children
                const rightMissingCoords = rightChildren.find((rc) => (connections[rc].coords.x === -1) || connections[rc].coords.x === connections[rightReferenceNode].coords.x && connections[rc].coords.y === connections[rightReferenceNode].coords.y - 1)
                missingChildChildren = connections[rightMissingCoords].children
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

        // const flat = ([] as string[]).concat(...diagonalCandidates)
        // const diagonalCount: { [key: string]: number } = {}
        // for (const f of flat) {
        //     if (!diagonalCount[f]) {
        //         diagonalCount[f] = 1
        //     } else {
        //         diagonalCount[f]++
        //     }
        // }
        //
        // for (const [key, count] of Object.entries(diagonalCount)) {
        //     if (count >= 2 && !diagonals.includes(key)) {
        //         diagonals.push(key)
        //     }
        // }
    }

    return {orthagonals, diagonals, foundFrom: ''}
}
const now = Date.now()
readFile('input.txt')
main()
console.log('Time: ', Date.now() - now)
//
// if (answer === '19') {
//     answer = ''
//     // Move on to input
//
//     const now = Date.now()
//
//     readFile('input.txt')
//     main()
//     console.log(answer)
//     console.log('Time: ', Date.now() - now)
// }