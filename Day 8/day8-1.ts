import * as fs from 'fs'

const now = Date.now()


const data = fs.readFileSync('test2.txt', 'utf-8');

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

let password = seed
for (let i = 0; i < count - 1; i++) {
    let sub = password.substring(i, (i * 2) + 1)
    const letters = sub.split('')
    password += letters.reverse().join('')
}

console.log(password.substring(passStart - 1, passStart + passLength - 1))

console.log(`time: ${Date.now() - now}`)
