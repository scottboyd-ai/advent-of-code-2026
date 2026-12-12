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

// Old
// let password = seed
// for (let i = 0; i < count - 1; i++) {
//     let sub = password.substring(i, (i*2) + 1)
//     const letters = sub.split('')
//     const reverse = letters.reverse().join('')
//     password += reverse
//     console.log(password)
// }

// New (subtract first letter)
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
    // console.log(password)
}

console.log(password.substring((passStart - count), (passStart - count) + passLength))

// So with 100000000000000 added to the passStart value, we can't just do this or it would crash
// So we need to find a pattern
// With the seed of abcde, the pattern "ab" doesn't appear again for a while, but it does eventually appear
// password.split('ab')[1].length = 353
// password.split('abc')[1].length = 352
// password.split('abcd')[1].length = 407 (abcd does not ever appear in a text this long)
// Same with abcde, of course

// When we append reverse on the password, the beginning letters are no longer really necessary as long as we keep track
// of how far in we need to look

// Before:

/*
Step 1:
abcde
^    v
abcdea

Step 2:
abcdea
 ^^   vv
abcdeacb

Step 3:
abcdeacb
  ^^^   vvv
abcdeacbedc

Step 4:
abcdeacbedc
   ^^^^    vvvv
abcdeacbedccaed

Step 5:
abcdeacbedccaed
    ^^^^^      vvvvv
abcdeacbedccaedebcae

Step 6:
abcdeacbedccaedebcae
     ^^^^^^         vvvvvv
abcdeacbedccaedebcaecdebca

Step 7:
abcdeacbedccaedebcaecdebca
      ^^^^^^^             vvvvvvv
abcdeacbedccaedebcaecdebcaaccdebc

Step 8:
abcdeacbedccaedebcaecdebcaaccdebc
       ^^^^^^^^                  vvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdeb

Step 9:
abcdeacbedccaedebcaecdebcaaccdebcdeaccdeb
        ^^^^^^^^^                        vvvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccde

Step 10:
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccde
         ^^^^^^^^^^                               vvvvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccd

Step 11:
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccd
          ^^^^^^^^^^^                                       vvvvvvvvvvv
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc

Password starting at 60th letter, 8 letters long:
abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc
                                                           ^^^^^^^^
*/


// Can only remove the first letter each time
// Doesn't really help cut down on the size at all

// Becomes
/*
* abcde
* bcdea (remove first a (0)
* deacb (remove abc (0, 1-2)
* cbedc (remove abcdea (0, 1-2, 3-5)
*
* */

// We cut off 1
// Then 1 + 2
// Then 1 + 2 + 3
// Then 1 + 2 + 3 + 4

// abcde -> abcdea -> 1 -> bcdea
// bcdea -> bcdeacb -> 2 -> deacb
// deacb -> deacbaed -> 3 -> cbaed
// cbaed -> cbaedeabc -> 4 -> deabc
// deabc -> deabccbaed -> 5 -> cbaed
// Here's where it might get fun
// cbaed ->

// Let's look at a binary solution
// When the seed = 01
//
/*
01 (gap of 1) (grab range = 1, length = 2) (0 discardable)
^ v
010 (gap of 0) (grab range = 2, length = 3) (1 discardable)
 ^^vv
01001 (gap of 0) (gr = 3, length = 5) (2 discardable)
  ^^^vvv
01001100 (ooh, palindrome) (gap of 1) (gr = 4, l = 8) (discardable = 3)
   ^^^^ vvvv
010011000110 (gap of 2) (gr = 5, l = 13) (
     ^^^^^  vvvvv
01001100011000011 (gap of 5)
      ^^^^^^     vvvvvv
01001100011000011110001 (gap of 9)
       ^^^^^^^         vvvvvvv
010011000110000111100010011000
01001100011000011110001001100000001100
01001100011000011110001001100000001100110000110
010011000110000111100010011000000011001100001101111000011
01001100011000011110001001100000001100110000110111100001100111100001
01001100011000011110001001100000001100110000110111100001100111100001100011110000
010011000110000111100010011000000011001100001101111000011001111000011000111100000010001111000
*/


// Letters in seed of length = 8 that are taken out each round (pre-reversal)
/*
0
12
234
3456
45670
567021 (previous row - first + reversed second row)
6702143 (previous row - first + reversed third row - first)
70214326 (previous row - first + damn
021432654
2143265430
14326543076
432654307654
3265430765412
26543076541207
654307654120765
5430765412076534
43076541207653412
307654120765341207
0765412076534120766
76541207653412076623
654120765341207662341
5412076534120766234120
41207653412076623412074
120765341207662341207456
2076534120766234120745623
07653412076623412074562341
765341207662341207456234120
6534120766234120745623412003

* */

// Something is starting to form here
/*
01234567 -> 0 -> 0 -> 012345670 (This 0 makes its way to...)
12345670 -> 12 -> 21 -> 1234567021
234567021 -> 234 -> 432 -> 234567021432
34567021432 -> 3456 -> 6543 -> 345670214326543
45670214326543 -> 45670 -> 07654 -> 4567021432654307654 (...here where it becomes the 0 at the end of the substring)
567021432654307654 -> 567021 -> 120765 -> 567021432654307654120765 (The 21 is from the second line)
67021432654307654120765 -> 6702143 -> 3412076 -> 670214326543076541207653412076 (43 is from the third)
70214326543076541207653412076 -> 70214326 -> 62341207 -> 7021432654307654120765341207662341207 (26 is the leftover from the third line and the start of the 4th)
021432654307654120765341207662341207 -> 021432654 -> 456234120 -> 021432654307654120765341207662341207456234120 (54 is just the next two in the sequence)

So if we store the reversals in their own sequence, it would look like this (in pairs?)
0 (grab this one because we need 1 additional symbol)
21 (then grab these two)
43
26
54
30
76
54
12
07
65
34
12
07
66
23
41
20
74
56
23
41
20

* */