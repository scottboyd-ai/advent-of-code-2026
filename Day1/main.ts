import * as fs from 'fs';

const data = fs.readFileSync('./input.txt', 'utf8');

const numbers: {[key: string]: number} = {}

const lines = data.split('\n');
for (const line of lines) {
    const number = parseInt(line);
    if (!numbers[number]) {
        numbers[number] = 1;
    } else {
        numbers[number] ++;
    }
}


const sorted = Array.from(Object.entries(numbers)).sort((a, b) => b[1] - a[1]);

console.log(parseInt(sorted[0][0]) * parseInt(sorted[1][0]) * parseInt(sorted[2][0]))