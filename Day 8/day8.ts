import * as fs from 'fs'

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
    let sub = password.substring(i, (i*2) + 1)
    const letters = sub.split('')
    password += letters.reverse().join('')
}

console.log(password.substring(passStart - 1, passStart + passLength - 1))

// So with 100000000000000 added to the passStart value, we can't just do this or it would crash
// So we need to find a pattern
// With the seed of abcde, the pattern "ab" doesn't appear again for a while, but it does eventually appear
// password.split('ab')[1].length = 353
// password.split('abc')[1].length = 352
// password.split('abcd')[1].length = 407 (abcd does not ever appear in a text this long)
// Same with abcde, of course
//
