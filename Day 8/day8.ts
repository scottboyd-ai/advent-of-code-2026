import * as fs from 'fs'

const data = fs.readFileSync('test3.txt', 'utf-8');

const lines = data.split('\n')

const seed = lines[0].split('Seed: ')[1]
const passStart = parseInt(lines[1].split('Password start: ')[1])
const passLength = parseInt(lines[2].split('Password length: ')[1])


let count = 1
let sum = seed.length;
while (sum < passStart + passLength) {
    sum += count;
    count++
}

let reverses: string[] = []
let password = seed
for (let i = 0; i < count - 1; i++) {
    let sub = password.substring(0, i + 1)
    const letters = sub.split('')
    const reverse = letters.reverse().join('')
    if (i === 0 && seed.length % 2 === 0) {
        reverses.push(reverse)
    } else {
        let tempReverse = reverse
        while (tempReverse.length) {
            const maxSize = Math.min(2, tempReverse.length)
            const tempTemp = tempReverse.slice(0, maxSize)
            tempReverse = tempReverse.substring(maxSize, tempReverse.length)
            reverses.push(tempTemp)
        }
        console.log('here');
    }

    console.log(`${password} -> ${sub} -> ${reverse} -> ${password + reverse}`)
    password += reverse
    password = password.slice(1, password.length)
}

console.log(password.substring((passStart - count), (passStart - count) + passLength))