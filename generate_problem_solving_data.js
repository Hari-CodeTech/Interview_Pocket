const fs = require('fs');
const path = require('path');

function esc(str) {
  if (str === null || str === undefined) return 'NULL';
  return "'" + String(str)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\r\n/g, '\n')
    .replace(/\n/g, '\\n') + "'";
}

const categories = [
  { id: 1, name: 'Basics', slug: 'basics', desc: 'Number logic, modular arithmetic, digit traversal, and core control flow.', order: 1 },
  { id: 2, name: 'Arrays', slug: 'arrays', desc: 'Two pointers, Kadane algorithm, prefix sums, and in-place array manipulation.', order: 2 },
  { id: 3, name: 'Strings', slug: 'strings', desc: 'Sliding window, character frequency maps, palindrome & substring patterns.', order: 3 },
  { id: 4, name: 'Hashing', slug: 'hashing', desc: 'O(1) lookups with HashMaps, prefix-sum frequency counting, and deduplication.', order: 4 },
  { id: 5, name: 'Searching', slug: 'searching', desc: 'Binary search on sorted arrays, rotated arrays, and monotonic answer spaces.', order: 5 },
  { id: 6, name: 'Sorting', slug: 'sorting', desc: 'Custom comparators, interval merging, quickselect partitioning, and order statistics.', order: 6 },
  { id: 7, name: 'Recursion', slug: 'recursion', desc: 'Recursive state trees, memoized top-down calls, and decision backtracking.', order: 7 },
  { id: 8, name: 'LinkedList', slug: 'linkedlist', desc: 'Pointer reversal, fast & slow runner patterns, and in-place node traversal.', order: 8 },
  { id: 9, name: 'Stack', slug: 'stack', desc: 'Balanced brackets, monotonic stacks, next greater element, and expression parsing.', order: 9 },
  { id: 10, name: 'Queue', slug: 'queue', desc: 'BFS level traversal, grid flood-fill queues, and monotonic deque sliding windows.', order: 10 },
  { id: 11, name: 'Trees', slug: 'trees', desc: 'Binary tree recursion, BFS level-order deserialization, and BST range validation.', order: 11 },
  { id: 12, name: 'Dynamic Programming', slug: 'dynamic-programming', desc: 'State transitions, bottom-up tabulation, coin change, and 1D/2D optimization.', order: 12 }
];

const problems = [
  // ======================== 1. BASICS ========================
  {
    id: 1, catId: 1, slug: 'sum-of-digits', title: 'Sum of Digits', diff: 'Easy',
    timeC: 'O(log10 N)', spaceC: 'O(1)',
    desc: 'Given a non-negative integer `N`, compute and print the sum of all its decimal digits.',
    inFmt: 'A single integer N.',
    outFmt: 'Print a single integer representing the sum of digits of N.',
    cons: '0 <= N <= 10^9',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        // Write your solution here\n        \n    }\n}`,
    pyStarter: `n = int(input().strip())\n# Write your solution here\n`,
    jsStarter: `const fs = require('fs');\nconst n = Number(fs.readFileSync(0, 'utf8').trim());\n// Write your solution here\n`,
    cases: [
      { in: '4829', out: '23', sample: true, exp: '4 + 8 + 2 + 9 = 23.' },
      { in: '0', out: '0', sample: true, exp: 'Single digit 0 sums to 0.' },
      { in: '999999999', out: '81', sample: false },
      { in: '10000', out: '1', sample: false },
      { in: '7', out: '7', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Extract each digit of the base-10 number from right to left.' },
      { l: 2, t: 'Identify the Approach', c: 'Use `n % 10` to grab the last digit and `n / 10` (integer division) to drop it.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'A single `while (n > 0)` loop running at most 10 iterations uses O(1) space.' }
    ],
    sol: {
      bf: 'Convert the number to a string and sum `(ch - \'0\')` for each character — O(d) extra string space.',
      opt: 'Extract digits numerically via `% 10` and integer `/ 10` until zero — O(log10 N) time and O(1) space.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long n = sc.nextLong();\n        long sum = 0;\n        while (n > 0) {\n            sum += n % 10;\n            n /= 10;\n        }\n        System.out.println(sum);\n    }\n}`,
      py: `n = int(input().strip())\ns = 0\nwhile n > 0:\n    s += n % 10\n    n //= 10\nprint(s)`,
      js: `const fs = require('fs');\nlet n = BigInt(fs.readFileSync(0, 'utf8').trim());\nlet sum = 0n;\nwhile (n > 0n) {\n  sum += n % 10n;\n  n /= 10n;\n}\nconsole.log(sum.toString());`,
      dryRun: 'For n=4829: 4829%10=9 (sum=9, n=482) -> 2 (sum=11, n=48) -> 8 (sum=19, n=4) -> 4 (sum=23, n=0). Print 23.'
    }
  },
  {
    id: 2, catId: 1, slug: 'palindrome-number-check', title: 'Palindrome Number Check', diff: 'Easy',
    timeC: 'O(log10 N)', spaceC: 'O(1)',
    desc: 'Given an integer `x`, print `YES` if `x` reads the same forward and backward, otherwise print `NO`. Negative numbers are never palindromes.',
    inFmt: 'A single integer x.',
    outFmt: 'Print YES or NO.',
    cons: '-10^9 <= x <= 10^9',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long x = sc.nextLong();\n        // Print YES or NO\n    }\n}`,
    pyStarter: `x = int(input().strip())\n# Print YES or NO\n`,
    jsStarter: `const fs = require('fs');\nconst x = Number(fs.readFileSync(0, 'utf8').trim());\n// Print YES or NO\n`,
    cases: [
      { in: '12321', out: 'YES', sample: true, exp: '12321 reversed is 12321.' },
      { in: '-121', out: 'NO', sample: true, exp: 'Reversed gives 121- which does not match -121.' },
      { in: '10', out: 'NO', sample: false },
      { in: '0', out: 'YES', sample: false },
      { in: '1221', out: 'YES', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Notice negative numbers (`x < 0`) and multiples of 10 other than `0` can immediately return `NO`.' },
      { l: 2, t: 'Identify the Approach', c: 'Reverse either the entire positive number (using `long`) or only half its digits.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Half-reversal loop `while (x > rev) { rev = rev * 10 + x % 10; x /= 10; }` avoids overflow completely.' }
    ],
    sol: {
      bf: 'Convert `x` to string and compare characters from both ends — O(log10 N) space.',
      opt: 'Reverse only the second half of digits in O(1) space and compare `x == rev || x == rev / 10`.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        long x = sc.nextLong();\n        if (x < 0 || (x % 10 == 0 && x != 0)) {\n            System.out.println("NO");\n            return;\n        }\n        long rev = 0;\n        while (x > rev) {\n            rev = rev * 10 + x % 10;\n            x /= 10;\n        }\n        System.out.println((x == rev || x == rev / 10) ? "YES" : "NO");\n    }\n}`,
      py: `x = int(input().strip())\nif x < 0 or (x % 10 == 0 and x != 0):\n    print("NO")\nelse:\n    rev = 0\n    while x > rev:\n        rev = rev * 10 + x % 10\n        x //= 10\n    print("YES" if x == rev or x == rev // 10 else "NO")`,
      js: `const fs = require('fs');\nlet x = Number(fs.readFileSync(0, 'utf8').trim());\nif (x < 0 || (x % 10 === 0 && x !== 0)) {\n  console.log('NO');\n} else {\n  let rev = 0;\n  while (x > rev) {\n    rev = rev * 10 + (x % 10);\n    x = Math.floor(x / 10);\n  }\n  console.log(x === rev || x === Math.floor(rev / 10) ? 'YES' : 'NO');\n}`,
      dryRun: 'For x=12321: rev=1,x=1232 -> rev=12,x=123 -> rev=123,x=12. Stop! x == rev/10 (12 == 12) -> YES.'
    }
  },

  // ======================== 2. ARRAYS ========================
  {
    id: 3, catId: 2, slug: 'two-sum-indices', title: 'Two Sum', diff: 'Easy',
    timeC: 'O(N)', spaceC: 'O(N)',
    desc: 'Given an array of `N` integers and an integer `target`, find two distinct 0-based indices `i < j` such that `nums[i] + nums[j] == target`. Print `i j` or `-1 -1` if no pair exists.',
    inFmt: 'Line 1: N target\nLine 2: N space-separated integers.',
    outFmt: 'Two space-separated indices i j (with i < j), or -1 -1.',
    cons: '2 <= N <= 10^5, -10^9 <= nums[i], target <= 10^9',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long target = sc.nextLong();\n        long[] nums = new long[n];\n        for (int i = 0; i < n; i++) nums[i] = sc.nextLong();\n        // Write your solution here\n    }\n}`,
    pyStarter: `n, target = map(int, input().split())\nnums = list(map(int, input().split()))\n# Write your solution here\n`,
    jsStarter: `const fs = require('fs');\nconst tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = tokens[0], target = tokens[1];\nconst nums = tokens.slice(2, 2 + n);\n// Write your solution here\n`,
    cases: [
      { in: '4 9\n2 7 11 15', out: '0 1', sample: true, exp: 'nums[0] + nums[1] = 2 + 7 = 9.' },
      { in: '3 6\n3 2 4', out: '1 2', sample: true, exp: 'nums[1] + nums[2] = 2 + 4 = 6.' },
      { in: '2 6\n3 3', out: '0 1', sample: false },
      { in: '4 100\n1 2 3 4', out: '-1 -1', sample: false },
      { in: '5 0\n-3 4 3 90 1', out: '0 2', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'For each `nums[i]`, you need another index `j != i` whose value equals `target - nums[i]`.' },
      { l: 2, t: 'Identify the Approach', c: 'Avoid checking all `O(N^2)` pairs by remembering numbers you have already seen.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Store `{value -> index}` in a HashMap while iterating left-to-right; check `seen.containsKey(target - nums[i])` before inserting.' }
    ],
    sol: {
      bf: 'Check all pairs `(i, j)` with nested loops in `O(N^2)` time and `O(1)` space.',
      opt: 'Single pass HashMap storing `{value -> index}` achieves `O(N)` time and `O(N)` space.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long target = sc.nextLong();\n        Map<Long, Integer> seen = new HashMap<>();\n        for (int i = 0; i < n; i++) {\n            long v = sc.nextLong();\n            long need = target - v;\n            if (seen.containsKey(need)) {\n                System.out.println(seen.get(need) + " " + i);\n                return;\n            }\n            seen.putIfAbsent(v, i);\n        }\n        System.out.println("-1 -1");\n    }\n}`,
      py: `n, target = map(int, input().split())\nnums = list(map(int, input().split()))\nseen = {}\nfor i, v in enumerate(nums):\n    need = target - v\n    if need in seen:\n        print(seen[need], i)\n        break\n    if v not in seen:\n        seen[v] = i\nelse:\n    print("-1 -1")`,
      js: `const fs = require('fs');\nconst tokens = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = tokens[0], target = tokens[1];\nconst seen = new Map();\nlet ans = '-1 -1';\nfor (let i = 0; i < n; i++) {\n  const v = tokens[2 + i];\n  const need = target - v;\n  if (seen.has(need)) { ans = seen.get(need) + ' ' + i; break; }\n  if (!seen.has(v)) seen.set(v, i);\n}\nconsole.log(ans);`,
      dryRun: 'nums=[3,2,4], target=6: i=0(3, need 3 not found -> map{3:0}); i=1(2, need 4 not found -> map{3:0,2:1}); i=2(4, need 2 FOUND at 1!) -> print "1 2".'
    }
  },
  {
    id: 4, catId: 2, slug: 'maximum-subarray-kadane', title: 'Maximum Subarray Sum (Kadane)', diff: 'Medium',
    timeC: 'O(N)', spaceC: 'O(1)',
    desc: 'Given an integer array `nums` of length `N`, find the contiguous subarray (containing at least one number) which has the largest sum and print its sum.',
    inFmt: 'Line 1: N\nLine 2: N space-separated integers.',
    outFmt: 'Single integer: maximum contiguous subarray sum.',
    cons: '1 <= N <= 10^5, -10^5 <= nums[i] <= 10^5',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long[] nums = new long[n];\n        for (int i = 0; i < n; i++) nums[i] = sc.nextLong();\n        // Apply Kadane's Algorithm\n    }\n}`,
    pyStarter: `n = int(input().strip())\nnums = list(map(int, input().split()))\n# Apply Kadane's Algorithm\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], nums = t.slice(1, 1 + n);\n// Apply Kadane's Algorithm\n`,
    cases: [
      { in: '9\n-2 1 -3 4 -1 2 1 -5 4', out: '6', sample: true, exp: 'Subarray [4, -1, 2, 1] has largest sum 6.' },
      { in: '3\n-5 -2 -9', out: '-2', sample: true, exp: 'All negative: single element [-2] gives max sum -2.' },
      { in: '1\n42', out: '42', sample: false },
      { in: '5\n5 4 -1 7 8', out: '23', sample: false },
      { in: '4\n-1 0 -2 0', out: '0', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Notice a subarray must be contiguous and non-empty (so all-negative arrays still return the largest single element!).' },
      { l: 2, t: 'Identify the Approach', c: 'At index `i`, either extend the previous subarray (`cur + nums[i]`) or start fresh at `nums[i]`.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Kadane\'s DP recurrence: `cur = Math.max(nums[i], cur + nums[i]); best = Math.max(best, cur);` initialized to `nums[0]`.' }
    ],
    sol: {
      bf: 'Enumerate every `[i..j]` range using running sum in `O(N^2)`.',
      opt: 'Kadane\'s single linear scan tracks `cur = max(x, cur + x)` and global `best` in `O(N)` time, `O(1)` space.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long cur = sc.nextLong();\n        long best = cur;\n        for (int i = 1; i < n; i++) {\n            long x = sc.nextLong();\n            cur = Math.max(x, cur + x);\n            best = Math.max(best, cur);\n        }\n        System.out.println(best);\n    }\n}`,
      py: `n = int(input().strip())\nnums = list(map(int, input().split()))\ncur = best = nums[0]\nfor x in nums[1:]:\n    cur = max(x, cur + x)\n    best = max(best, cur)\nprint(best)`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0];\nlet cur = t[1], best = t[1];\nfor (let i = 2; i <= n; i++) {\n  cur = Math.max(t[i], cur + t[i]);\n  best = Math.max(best, cur);\n}\nconsole.log(best);`,
      dryRun: '[-2,1,-3,4,-1,2,1]: cur stays best at [4,-1,2,1] = 6.'
    }
  },

  // ======================== 3. STRINGS ========================
  {
    id: 5, catId: 3, slug: 'valid-anagram', title: 'Valid Anagram', diff: 'Easy',
    timeC: 'O(N)', spaceC: 'O(1)',
    desc: 'Given two lowercase English strings `s` and `t`, print `true` if `t` is an anagram of `s`, and `false` otherwise.',
    inFmt: 'Line 1: string s\nLine 2: string t',
    outFmt: 'true or false',
    cons: '1 <= s.length, t.length <= 5 * 10^4 (lowercase a-z)',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine().trim();\n        String t = sc.nextLine().trim();\n        // Write your solution here\n    }\n}`,
    pyStarter: `s = input().strip()\nt = input().strip()\n# Write your solution here\n`,
    jsStarter: `const fs = require('fs');\nconst [s = '', t = ''] = fs.readFileSync(0, 'utf8').trim().split(/\\r?\\n/);\n// Write your solution here\n`,
    cases: [
      { in: 'anagram\nnagaram', out: 'true', sample: true, exp: 'Both have three a, one g, one m, one n, one r.' },
      { in: 'rat\ncar', out: 'false', sample: true, exp: 'Characters differ (t vs c).' },
      { in: 'listen\nsilent', out: 'true', sample: false },
      { in: 'ab\na', out: 'false', sample: false },
      { in: 'aabbcc\nabcabc', out: 'true', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Anagrams have identical lengths and exact same character counts.' },
      { l: 2, t: 'Identify the Approach', c: 'Increment frequencies for `s` and decrement frequencies for `t`.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Use an `int[26]` frequency array; verify every bucket equals `0`.' }
    ],
    sol: {
      bf: 'Sort both strings and check equality — `O(N log N)`.',
      opt: 'Fixed 26-bucket frequency delta array runs in `O(N)` time and `O(1)` auxiliary space.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine().trim();\n        String t = sc.nextLine().trim();\n        if (s.length() != t.length()) { System.out.println("false"); return; }\n        int[] cnt = new int[26];\n        for (int i = 0; i < s.length(); i++) {\n            cnt[s.charAt(i) - 'a']++;\n            cnt[t.charAt(i) - 'a']--;\n        }\n        for (int c : cnt) if (c != 0) { System.out.println("false"); return; }\n        System.out.println("true");\n    }\n}`,
      py: `from collections import Counter\ns = input().strip()\nt = input().strip()\nprint("true" if Counter(s) == Counter(t) else "false")`,
      js: `const fs = require('fs');\nconst [s = '', t = ''] = fs.readFileSync(0, 'utf8').trim().split(/\\r?\\n/);\nif (s.length !== t.length) { console.log('false'); process.exit(0); }\nconst cnt = new Array(26).fill(0);\nfor (let i = 0; i < s.length; i++) {\n  cnt[s.charCodeAt(i) - 97]++;\n  cnt[t.charCodeAt(i) - 97]--;\n}\nconsole.log(cnt.every(c => c === 0) ? 'true' : 'false');`,
      dryRun: 's="rat", t="car": r:+1, a:0, t:+1, c:-1 -> non-zero buckets remain -> false.'
    }
  },
  {
    id: 6, catId: 3, slug: 'longest-substring-unique', title: 'Longest Substring Without Repeating Characters', diff: 'Medium',
    timeC: 'O(N)', spaceC: 'O(min(N, A))',
    desc: 'Given a string `s`, find the length of the **longest substring** without repeating characters.',
    inFmt: 'A single line containing string s.',
    outFmt: 'An integer length.',
    cons: '1 <= s.length <= 5 * 10^4 (printable ASCII)',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.hasNextLine() ? sc.nextLine() : "";\n        // Sliding Window\n    }\n}`,
    pyStarter: `s = input().rstrip('\\n')\n# Sliding Window\n`,
    jsStarter: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').replace(/\\r?\\n$/, '');\n// Sliding Window\n`,
    cases: [
      { in: 'abcabcbb', out: '3', sample: true, exp: 'Longest unique substring is "abc" with length 3.' },
      { in: 'pwwkew', out: '3', sample: true, exp: '"wke" has length 3 ("pwke" is a subsequence, not substring).' },
      { in: 'bbbbb', out: '1', sample: false },
      { in: 'dvdf', out: '3', sample: false },
      { in: 'abcdef', out: '6', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Track a contiguous window `[left..right]` containing only distinct characters.' },
      { l: 2, t: 'Identify the Approach', c: 'When `s[right]` was seen earlier at `prevIdx >= left`, jump `left = prevIdx + 1` directly.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Sliding Window + last-seen index array (`int[256]`) or HashMap gives single-pass `O(N)`.' }
    ],
    sol: {
      bf: 'Test every `(i, j)` substring with a visited Set in `O(N^2)` / `O(N^3)`.',
      opt: 'Maintain `lastIndex[char]` and advance `left = max(left, lastIndex[ch] + 1)` in `O(N)`.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.hasNextLine() ? sc.nextLine() : "";\n        int[] last = new int[256];\n        Arrays.fill(last, -1);\n        int left = 0, best = 0;\n        for (int r = 0; r < s.length(); r++) {\n            char c = s.charAt(r);\n            if (last[c] >= left) left = last[c] + 1;\n            last[c] = r;\n            best = Math.max(best, r - left + 1);\n        }\n        System.out.println(best);\n    }\n}`,
      py: `s = input().rstrip('\\n')\nlast = {}\nleft = best = 0\nfor r, ch in enumerate(s):\n    if ch in last and last[ch] >= left:\n        left = last[ch] + 1\n    last[ch] = r\n    best = max(best, r - left + 1)\nprint(best)`,
      js: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').replace(/\\r?\\n$/, '');\nconst last = new Map();\nlet left = 0, best = 0;\nfor (let r = 0; r < s.length; r++) {\n  const ch = s[r];\n  if (last.has(ch) && last.get(ch) >= left) left = last.get(ch) + 1;\n  last.set(ch, r);\n  best = Math.max(best, r - left + 1);\n}\nconsole.log(best);`,
      dryRun: '"dvdf": r=0(d,best=1), r=1(v,best=2), r=2(d seen@0 -> left=1), r=3(f -> "vdf", best=3).'
    }
  },

  // ======================== 4. HASHING ========================
  {
    id: 7, catId: 4, slug: 'first-unique-character', title: 'First Unique Character Index', diff: 'Easy',
    timeC: 'O(N)', spaceC: 'O(1)',
    desc: 'Given a lowercase string `s`, find the first non-repeating character and print its **0-based index**. If none exists, print `-1`.',
    inFmt: 'A single line containing lowercase string s.',
    outFmt: 'Integer index or -1.',
    cons: '1 <= s.length <= 10^5',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine().trim();\n        // Frequency map pass\n    }\n}`,
    pyStarter: `s = input().strip()\n# Frequency map pass\n`,
    jsStarter: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').trim();\n// Frequency map pass\n`,
    cases: [
      { in: 'leetcode', out: '0', sample: true, exp: 'Character l at index 0 appears once.' },
      { in: 'loveleetcode', out: '2', sample: true, exp: 'Character v at index 2 is the first with count 1.' },
      { in: 'aabb', out: '-1', sample: false },
      { in: 'z', out: '0', sample: false },
      { in: 'aabbccd', out: '6', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Need both frequency `1` and earliest index in the string.' },
      { l: 2, t: 'Identify the Approach', c: 'Count frequencies in a first pass, then scan left-to-right for count == 1.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Two linear scans using a frequency map (`int[26]`).' }
    ],
    sol: {
      bf: 'For each index `i`, scan entire string to check duplicates — `O(N^2)`.',
      opt: 'Count occurrences in Pass 1 (`O(N)`), return first `freq[s[i]] == 1` in Pass 2.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine().trim();\n        int[] f = new int[26];\n        for (char c : s.toCharArray()) f[c - 'a']++;\n        for (int i = 0; i < s.length(); i++) {\n            if (f[s.charAt(i) - 'a'] == 1) { System.out.println(i); return; }\n        }\n        System.out.println(-1);\n    }\n}`,
      py: `from collections import Counter\ns = input().strip()\nc = Counter(s)\nfor i, ch in enumerate(s):\n    if c[ch] == 1:\n        print(i)\n        break\nelse:\n    print(-1)`,
      js: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').trim();\nconst f = new Array(26).fill(0);\nfor (const c of s) f[c.charCodeAt(0) - 97]++;\nlet ans = -1;\nfor (let i = 0; i < s.length; i++) if (f[s.charCodeAt(i) - 97] === 1) { ans = i; break; }\nconsole.log(ans);`,
      dryRun: '"aabbccd": f={a:2,b:2,c:2,d:1} -> index 6 is d -> print 6.'
    }
  },
  {
    id: 8, catId: 4, slug: 'subarray-sum-equals-k', title: 'Subarray Sum Equals K', diff: 'Medium',
    timeC: 'O(N)', spaceC: 'O(N)',
    desc: 'Given an integer array `nums` of length `N` (elements may be negative or zero!) and an integer `k`, print the total number of contiguous subarrays whose sum equals `k`.',
    inFmt: 'Line 1: N k\nLine 2: N space-separated integers.',
    outFmt: 'Integer count of matching subarrays.',
    cons: '1 <= N <= 10^5, -1000 <= nums[i] <= 1000, -10^7 <= k <= 10^7',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long k = sc.nextLong();\n        long[] nums = new long[n];\n        for (int i = 0; i < n; i++) nums[i] = sc.nextLong();\n        // Prefix Sum + HashMap\n    }\n}`,
    pyStarter: `n, k = map(int, input().split())\nnums = list(map(int, input().split()))\n# Prefix Sum + HashMap\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], k = t[1], nums = t.slice(2, 2 + n);\n// Prefix Sum + HashMap\n`,
    cases: [
      { in: '3 2\n1 1 1', out: '2', sample: true, exp: '[1,1] at indices 0..1 and 1..2.' },
      { in: '3 3\n1 2 3', out: '2', sample: true, exp: '[1,2] and [3].' },
      { in: '4 0\n1 -1 1 -1', out: '4', sample: false },
      { in: '5 5\n0 0 5 0 0', out: '9', sample: false },
      { in: '2 10\n1 2', out: '0', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Sliding window fails here because negative numbers and zeros mean expanding doesn\'t strictly increase sum.' },
      { l: 2, t: 'Identify the Approach', c: 'A subarray `(j..i]` sums to `k` whenever `prefix[i] - prefix[j] == k`, i.e., `prefix[j] == prefix[i] - k`.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'HashMap `{prefixSum -> frequency}` initialized with `{0 -> 1}` counts all prior prefixes matching `sum - k` in `O(N)`.' }
    ],
    sol: {
      bf: 'Compute sum of every subarray `[i..j]` in `O(N^2)`.',
      opt: 'Maintain running `sum` and `prefixCount` HashMap seeded with `(0 -> 1)`. Add `prefixCount.getOrDefault(sum - k, 0)` per step.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        long k = sc.nextLong();\n        Map<Long, Long> map = new HashMap<>();\n        map.put(0L, 1L);\n        long sum = 0, ans = 0;\n        for (int i = 0; i < n; i++) {\n            sum += sc.nextLong();\n            ans += map.getOrDefault(sum - k, 0L);\n            map.put(sum, map.getOrDefault(sum, 0L) + 1L);\n        }\n        System.out.println(ans);\n    }\n}`,
      py: `from collections import defaultdict\nn, k = map(int, input().split())\nnums = list(map(int, input().split()))\ncnt = defaultdict(int)\ncnt[0] = 1\ns = ans = 0\nfor x in nums:\n    s += x\n    ans += cnt[s - k]\n    cnt[s] += 1\nprint(ans)`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], k = t[1];\nconst map = new Map([[0, 1]]);\nlet sum = 0, ans = 0;\nfor (let i = 0; i < n; i++) {\n  sum += t[2 + i];\n  ans += map.get(sum - k) || 0;\n  map.set(sum, (map.get(sum) || 0) + 1);\n}\nconsole.log(ans);`,
      dryRun: '[1,-1,1,-1], k=0: sums 1(map{0:1,1:1}), 0(ans+=1 -> 1, map{0:2,1:1}), 1(ans+=1 -> 2, map{0:2,1:2}), 0(ans+=2 -> 4).'
    }
  },

  // ======================== 5. SEARCHING ========================
  {
    id: 9, catId: 5, slug: 'binary-search-basic', title: 'Binary Search', diff: 'Easy',
    timeC: 'O(log N)', spaceC: 'O(1)',
    desc: 'Given a sorted array of `N` distinct integers in ascending order and an integer `target`, search for `target`. Print its `0`-based index if found, otherwise `-1`.',
    inFmt: 'Line 1: N target\nLine 2: N sorted integers.',
    outFmt: '0-based index or -1.',
    cons: '1 <= N <= 10^5',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), target = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        // Binary Search\n    }\n}`,
    pyStarter: `n, target = map(int, input().split())\na = list(map(int, input().split()))\n# Binary Search\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], target = t[1], a = t.slice(2, 2 + n);\n// Binary Search\n`,
    cases: [
      { in: '6 9\n-1 0 3 5 9 12', out: '4', sample: true, exp: '9 is at index 4.' },
      { in: '6 2\n-1 0 3 5 9 12', out: '-1', sample: true, exp: '2 does not exist.' },
      { in: '1 5\n5', out: '0', sample: false },
      { in: '4 -10\n-10 -3 0 5', out: '0', sample: false },
      { in: '5 100\n1 2 3 4 100', out: '4', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Array is strictly ascending; eliminate half the remaining range each comparison.' },
      { l: 2, t: 'Identify the Approach', c: 'Maintain `lo = 0, hi = n - 1` and compute `mid = lo + (hi - lo) / 2`.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Standard iterative binary search in `O(log N)` time and `O(1)` space.' }
    ],
    sol: {
      bf: 'Linear scan from left to right — `O(N)`.',
      opt: 'Iterative binary search halves the range every step — `O(log N)` time, `O(1)` space.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), target = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        int lo = 0, hi = n - 1;\n        while (lo <= hi) {\n            int mid = lo + (hi - lo) / 2;\n            if (a[mid] == target) { System.out.println(mid); return; }\n            if (a[mid] < target) lo = mid + 1; else hi = mid - 1;\n        }\n        System.out.println(-1);\n    }\n}`,
      py: `n, target = map(int, input().split())\na = list(map(int, input().split()))\nlo, hi = 0, n - 1\nans = -1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if a[mid] == target:\n        ans = mid; break\n    if a[mid] < target: lo = mid + 1\n    else: hi = mid - 1\nprint(ans)`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], target = t[1], a = t.slice(2, 2 + n);\nlet lo = 0, hi = n - 1, ans = -1;\nwhile (lo <= hi) {\n  const mid = (lo + hi) >> 1;\n  if (a[mid] === target) { ans = mid; break; }\n  if (a[mid] < target) lo = mid + 1; else hi = mid - 1;\n}\nconsole.log(ans);`,
      dryRun: 'lo=0,hi=5 -> mid=2(3<9) -> lo=3,hi=5 -> mid=4(9==9) -> print 4.'
    }
  },
  {
    id: 10, catId: 5, slug: 'search-rotated-sorted-array', title: 'Search in Rotated Sorted Array', diff: 'Medium',
    timeC: 'O(log N)', spaceC: 'O(1)',
    desc: 'An ascending array of distinct integers was rotated at an unknown pivot index (e.g. `[4,5,6,7,0,1,2]`). Given `target`, print its `0`-based index in `O(log N)` or `-1` if absent.',
    inFmt: 'Line 1: N target\nLine 2: N space-separated integers.',
    outFmt: '0-based index or -1.',
    cons: '1 <= N <= 10^5, all elements distinct',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), target = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        // Modified Binary Search\n    }\n}`,
    pyStarter: `n, target = map(int, input().split())\na = list(map(int, input().split()))\n# Modified Binary Search\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], target = t[1], a = t.slice(2, 2 + n);\n// Modified Binary Search\n`,
    cases: [
      { in: '7 0\n4 5 6 7 0 1 2', out: '4', sample: true, exp: '0 sits at index 4.' },
      { in: '7 3\n4 5 6 7 0 1 2', out: '-1', sample: true, exp: '3 is absent.' },
      { in: '1 1\n1', out: '0', sample: false },
      { in: '2 1\n3 1', out: '1', sample: false },
      { in: '5 5\n1 2 3 4 5', out: '4', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Splitting a rotated sorted array at `mid` guarantees AT LEAST ONE half (`[lo..mid]` or `[mid..hi]`) is completely sorted!' },
      { l: 2, t: 'Identify the Approach', c: 'Check `a[lo] <= a[mid]`: if true, left half is sorted and you can test whether `a[lo] <= target < a[mid]` cleanly.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Single-pass modified binary search without finding pivot separately (`O(log N)`).' }
    ],
    sol: {
      bf: 'Linear search — `O(N)`.',
      opt: 'Determine which half `[lo..mid]` or `[mid..hi]` is sorted and discard the half that cannot contain `target` in `O(log N)`.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), target = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        int lo = 0, hi = n - 1;\n        while (lo <= hi) {\n            int mid = lo + (hi - lo) / 2;\n            if (a[mid] == target) { System.out.println(mid); return; }\n            if (a[lo] <= a[mid]) {\n                if (a[lo] <= target && target < a[mid]) hi = mid - 1; else lo = mid + 1;\n            } else {\n                if (a[mid] < target && target <= a[hi]) lo = mid + 1; else hi = mid - 1;\n            }\n        }\n        System.out.println(-1);\n    }\n}`,
      py: `n, target = map(int, input().split())\na = list(map(int, input().split()))\nlo, hi, ans = 0, n - 1, -1\nwhile lo <= hi:\n    mid = (lo + hi) // 2\n    if a[mid] == target: ans = mid; break\n    if a[lo] <= a[mid]:\n        if a[lo] <= target < a[mid]: hi = mid - 1\n        else: lo = mid + 1\n    else:\n        if a[mid] < target <= a[hi]: lo = mid + 1\n        else: hi = mid - 1\nprint(ans)`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], target = t[1], a = t.slice(2, 2 + n);\nlet lo = 0, hi = n - 1, ans = -1;\nwhile (lo <= hi) {\n  const mid = (lo + hi) >> 1;\n  if (a[mid] === target) { ans = mid; break; }\n  if (a[lo] <= a[mid]) {\n    if (a[lo] <= target && target < a[mid]) hi = mid - 1; else lo = mid + 1;\n  } else {\n    if (a[mid] < target && target <= a[hi]) lo = mid + 1; else hi = mid - 1;\n  }\n}\nconsole.log(ans);`,
      dryRun: '[4,5,6,7,0,1,2], target=0: mid=3(7), left [4..7] sorted, 0 not in [4..7) -> lo=4, mid=5(1), right sorted -> hi=4 -> a[4]==0!'
    }
  },

  // ======================== 6. SORTING ========================
  {
    id: 11, catId: 6, slug: 'merge-overlapping-intervals', title: 'Merge Overlapping Intervals', diff: 'Medium',
    timeC: 'O(N log N)', spaceC: 'O(N)',
    desc: 'Given `N` intervals `[start, end]`, merge all overlapping intervals and print the resulting disjoint intervals sorted by start time (`start end` per line).',
    inFmt: 'Line 1: N\nNext N lines: two integers start end.',
    outFmt: 'Each merged interval on its own line as "start end".',
    cons: '1 <= N <= 10^4, 0 <= start <= end <= 10^6',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[][] iv = new int[n][2];\n        for (int i = 0; i < n; i++) { iv[i][0] = sc.nextInt(); iv[i][1] = sc.nextInt(); }\n        // Sort + Merge\n    }\n}`,
    pyStarter: `n = int(input().strip())\niv = [list(map(int, input().split())) for _ in range(n)]\n# Sort + Merge\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], iv = [];\nfor (let i = 0; i < n; i++) iv.push([t[1 + 2*i], t[2 + 2*i]]);\n// Sort + Merge\n`,
    cases: [
      { in: '4\n1 3\n2 6\n8 10\n15 18', out: '1 6\n8 10\n15 18', sample: true, exp: '[1,3] and [2,6] overlap into [1,6].' },
      { in: '2\n1 4\n4 5', out: '1 5', sample: true, exp: 'Touching endpoints 4 == 4 merge into [1,5].' },
      { in: '3\n6 8\n1 9\n2 4', out: '1 9', sample: false },
      { in: '1\n5 5', out: '5 5', sample: false },
      { in: '3\n1 2\n5 6\n3 4', out: '1 2\n3 4\n5 6', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Unsorted intervals can overlap out of order; touching boundaries (`next.start <= cur.end`) also merge.' },
      { l: 2, t: 'Identify the Approach', c: 'Sort intervals by `start` ascending so overlapping intervals always sit adjacent.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Single greedy scan extending `last[1] = Math.max(last[1], cur[1])` when `cur[0] <= last[1]`.' }
    ],
    sol: {
      bf: 'Repeatedly scan all pairs and merge overlapping ranges — `O(N^2)`.',
      opt: 'Sort by start time in `O(N log N)`, then merge linearly in `O(N)`.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[][] iv = new int[n][2];\n        for (int i = 0; i < n; i++) { iv[i][0] = sc.nextInt(); iv[i][1] = sc.nextInt(); }\n        Arrays.sort(iv, (a, b) -> a[0] != b[0] ? Integer.compare(a[0], b[0]) : Integer.compare(a[1], b[1]));\n        List<int[]> res = new ArrayList<>();\n        for (int[] cur : iv) {\n            if (res.isEmpty() || res.get(res.size() - 1)[1] < cur[0]) res.add(cur);\n            else res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], cur[1]);\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int[] r : res) sb.append(r[0]).append(" ").append(r[1]).append("\\n");\n        System.out.print(sb);\n    }\n}`,
      py: `n = int(input().strip())\niv = sorted(list(map(int, input().split())) for _ in range(n))\nres = []\nfor s, e in iv:\n    if not res or res[-1][1] < s: res.append([s, e])\n    else: res[-1][1] = max(res[-1][1], e)\nprint("\\n".join(f"{s} {e}" for s, e in res))`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], iv = [];\nfor (let i = 0; i < n; i++) iv.push([t[1 + 2*i], t[2 + 2*i]]);\niv.sort((a, b) => a[0] - b[0] || a[1] - b[1]);\nconst res = [];\nfor (const [s, e] of iv) {\n  if (!res.length || res[res.length - 1][1] < s) res.push([s, e]);\n  else res[res.length - 1][1] = Math.max(res[res.length - 1][1], e);\n}\nconsole.log(res.map(r => r[0] + ' ' + r[1]).join('\\n'));`,
      dryRun: '[[6,8],[1,9],[2,4]] -> sorted [[1,9],[2,4],[6,8]] -> [1,9] swallows both -> output "1 9".'
    }
  },
  {
    id: 12, catId: 6, slug: 'kth-largest-element', title: 'Kth Largest Element in Array', diff: 'Medium',
    timeC: 'O(N log K)', spaceC: 'O(K)',
    desc: 'Given an unsorted integer array of length `N` and integer `K` (`1 <= K <= N`), print the **Kth largest** element (in sorted order, NOT the Kth distinct element).',
    inFmt: 'Line 1: N K\nLine 2: N space-separated integers.',
    outFmt: 'Single integer: the Kth largest value.',
    cons: '1 <= K <= N <= 10^5',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), k = sc.nextInt();\n        // Min-Heap of size K\n    }\n}`,
    pyStarter: `n, k = map(int, input().split())\nnums = list(map(int, input().split()))\n# Min-Heap of size K or Quickselect\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], k = t[1], nums = t.slice(2, 2 + n);\n// Quickselect or Sort\n`,
    cases: [
      { in: '6 2\n3 2 1 5 6 4', out: '5', sample: true, exp: 'Sorted descending: [6, 5, 4, 3, 2, 1]; 2nd is 5.' },
      { in: '9 4\n3 2 3 1 2 4 5 5 6', out: '4', sample: true, exp: 'Descending: [6, 5, 5, 4, 3, ...]; 4th is 4.' },
      { in: '1 1\n99', out: '99', sample: false },
      { in: '5 5\n10 20 30 40 50', out: '10', sample: false },
      { in: '4 1\n-5 -1 -3 -2', out: '-1', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Duplicates count separately: in `[6, 5, 5, 4]`, the 3rd largest is `5`.' },
      { l: 2, t: 'Identify the Approach', c: 'Keep only the `K` largest elements seen so far inside a Min-Heap.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'A Min-Heap of size `K` runs in `O(N log K)` time; Quickselect runs `O(N)` average.' }
    ],
    sol: {
      bf: 'Sort full array and pick `nums[N - K]` in `O(N log N)`.',
      opt: 'Maintain a Min-Heap of size `K`; once heap size exceeds `K`, poll the smallest element so top is Kth largest.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), k = sc.nextInt();\n        PriorityQueue<Integer> pq = new PriorityQueue<>();\n        for (int i = 0; i < n; i++) {\n            pq.offer(sc.nextInt());\n            if (pq.size() > k) pq.poll();\n        }\n        System.out.println(pq.peek());\n    }\n}`,
      py: `import heapq\nn, k = map(int, input().split())\nnums = list(map(int, input().split()))\nh = []\nfor x in nums:\n    heapq.heappush(h, x)\n    if len(h) > k:\n        heapq.heappop(h)\nprint(h[0])`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], k = t[1], nums = t.slice(2, 2 + n);\nnums.sort((a, b) => b - a);\nconsole.log(nums[k - 1]);`,
      dryRun: '[3,2,1,5,6,4], k=2: heap stays [5, 6] -> top is 5.'
    }
  },

  // ======================== 7. RECURSION ========================
  {
    id: 13, catId: 7, slug: 'fibonacci-memoized', title: 'Fibonacci Number', diff: 'Easy',
    timeC: 'O(N)', spaceC: 'O(1)',
    desc: 'Given integer `N`, print the `N`th Fibonacci number where `F(0) = 0`, `F(1) = 1`, and `F(N) = F(N-1) + F(N-2)`.',
    inFmt: 'Single integer N.',
    outFmt: 'Single integer F(N).',
    cons: '0 <= N <= 45',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        // Iterative or Memoized Recursion\n    }\n}`,
    pyStarter: `n = int(input().strip())\n# Iterative or Memoized Recursion\n`,
    jsStarter: `const fs = require('fs');\nconst n = Number(fs.readFileSync(0, 'utf8').trim());\n// Iterative or Memoized Recursion\n`,
    cases: [
      { in: '2', out: '1', sample: true, exp: 'F(2) = F(1) + F(0) = 1.' },
      { in: '6', out: '8', sample: true, exp: 'Sequence: 0, 1, 1, 2, 3, 5, 8.' },
      { in: '0', out: '0', sample: false },
      { in: '10', out: '55', sample: false },
      { in: '40', out: '102334155', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Naive recursion `fib(n-1) + fib(n-2)` explodes to `O(2^N)` time around `N = 40`.' },
      { l: 2, t: 'Identify the Approach', c: 'Cache repeated states (`memo[n]`) or carry just the last two numbers.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Memoized recursion gives `O(N)` time; rolling variables give `O(1)` space.' }
    ],
    sol: {
      bf: 'Plain recursion `f(n-1) + f(n-2)` recomputes subproblems exponentially — `O(2^N)`.',
      opt: 'Top-down memoization array or bottom-up two-variable transition computes `F(N)` in `O(N)`.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        if (n <= 1) { System.out.println(n); return; }\n        long a = 0, b = 1;\n        for (int i = 2; i <= n; i++) { long c = a + b; a = b; b = c; }\n        System.out.println(b);\n    }\n}`,
      py: `from functools import lru_cache\n@lru_cache(None)\ndef fib(n):\n    return n if n <= 1 else fib(n-1) + fib(n-2)\nprint(fib(int(input().strip())))`,
      js: `const fs = require('fs');\nconst n = Number(fs.readFileSync(0, 'utf8').trim());\nif (n <= 1) { console.log(n); process.exit(0); }\nlet a = 0, b = 1;\nfor (let i = 2; i <= n; i++) [a, b] = [b, a + b];\nconsole.log(b);`,
      dryRun: 'n=6: (0,1)->(1,1)->(1,2)->(2,3)->(3,5)->(5,8) -> print 8.'
    }
  },
  {
    id: 14, catId: 7, slug: 'subset-sum-existence', title: 'Subset Sum Equal to Target', diff: 'Medium',
    timeC: 'O(N * Target)', spaceC: 'O(Target)',
    desc: 'Given an array of `N` positive integers and an integer `target`, determine whether ANY subset of elements sums exactly to `target`. Print `YES` or `NO`.',
    inFmt: 'Line 1: N target\nLine 2: N positive integers.',
    outFmt: 'YES or NO.',
    cons: '1 <= N <= 100, 1 <= target <= 5000',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), target = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        // Take / Skip Recursion + Memoization or DP\n    }\n}`,
    pyStarter: `n, target = map(int, input().split())\na = list(map(int, input().split()))\n# Take / Skip Recursion + Memoization\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], target = t[1], a = t.slice(2, 2 + n);\n// Take / Skip Recursion + Memoization\n`,
    cases: [
      { in: '4 9\n3 34 4 12', out: 'NO', sample: true, exp: 'Wait check! 3+4=7, no subset equals 9 -> NO.' },
      { in: '5 9\n3 34 4 12 5', out: 'YES', sample: true, exp: 'Subset {4, 5} sums to 9.' },
      { in: '3 6\n1 2 3', out: 'YES', sample: false },
      { in: '3 11\n2 4 6', out: 'NO', sample: false },
      { in: '4 5\n5 10 15 20', out: 'YES', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'For each item `a[i]`, you make a binary decision: include it or exclude it.' },
      { l: 2, t: 'Identify the Approach', c: 'Define `canMake(idx, rem)` which checks `canMake(idx + 1, rem - a[idx]) || canMake(idx + 1, rem)`.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Memoize `(idx, rem)` states or iterate boolean `dp[s]` backwards from `target` down to `x`.' }
    ],
    sol: {
      bf: 'Pure `2^N` take/skip recursion without caching overlapping `(idx, rem)` calls.',
      opt: '1D boolean DP `dp[s] |= dp[s - x]` iterating backwards avoids double-using any single element.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), target = sc.nextInt();\n        boolean[] dp = new boolean[target + 1];\n        dp[0] = true;\n        for (int i = 0; i < n; i++) {\n            int x = sc.nextInt();\n            for (int s = target; s >= x; s--) if (dp[s - x]) dp[s] = true;\n        }\n        System.out.println(dp[target] ? "YES" : "NO");\n    }\n}`,
      py: `n, target = map(int, input().split())\na = list(map(int, input().split()))\ndp = [False] * (target + 1)\ndp[0] = True\nfor x in a:\n    for s in range(target, x - 1, -1):\n        if dp[s - x]: dp[s] = True\nprint("YES" if dp[target] else "NO")`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], target = t[1], a = t.slice(2, 2 + n);\nconst dp = new Array(target + 1).fill(false);\ndp[0] = true;\nfor (const x of a) for (let s = target; s >= x; s--) if (dp[s - x]) dp[s] = true;\nconsole.log(dp[target] ? 'YES' : 'NO');`,
      dryRun: 'target=9, a=[3,34,4,12,5]: reachable sums become {0,3,4,7,9,...} -> dp[9]=true -> YES.'
    }
  },

  // ======================== 8. LINKED LIST ========================
  {
    id: 15, catId: 8, slug: 'reverse-linked-list', title: 'Reverse Linked List', diff: 'Easy',
    timeC: 'O(N)', spaceC: 'O(1)',
    desc: 'Given `N` integers forming a singly linked list in order, construct the linked list, reverse its node links **in-place**, and print the reversed list values separated by spaces.',
    inFmt: 'Line 1: N\nLine 2: N space-separated integers.',
    outFmt: 'N space-separated integers in reversed order.',
    cons: '1 <= N <= 10^4',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    static class ListNode { int val; ListNode next; ListNode(int v){ val = v; } }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        ListNode dummy = new ListNode(0), tail = dummy;\n        for (int i = 0; i < n; i++) { tail.next = new ListNode(sc.nextInt()); tail = tail.next; }\n        ListNode head = dummy.next;\n        // Reverse pointers in-place starting from head\n    }\n}`,
    pyStarter: `class ListNode:\n    def __init__(self, val=0, nxt=None): self.val, self.next = val, nxt\n\nn = int(input().strip())\nvals = list(map(int, input().split()))\ndummy = ListNode(); cur = dummy\nfor v in vals:\n    cur.next = ListNode(v); cur = cur.next\nhead = dummy.next\n# Reverse pointers in-place\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nclass ListNode { constructor(v, n=null){ this.val=v; this.next=n; } }\nconst n = t[0];\nconst dummy = new ListNode(0); let cur = dummy;\nfor (let i = 1; i <= n; i++) { cur.next = new ListNode(t[i]); cur = cur.next; }\nlet head = dummy.next;\n// Reverse pointers in-place\n`,
    cases: [
      { in: '5\n1 2 3 4 5', out: '5 4 3 2 1', sample: true, exp: 'Reversed list is 5 -> 4 -> 3 -> 2 -> 1.' },
      { in: '2\n10 20', out: '20 10', sample: true, exp: '10 -> 20 becomes 20 -> 10.' },
      { in: '1\n99', out: '99', sample: false },
      { in: '4\n-1 0 1 2', out: '2 1 0 -1', sample: false },
      { in: '3\n7 7 8', out: '8 7 7', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Flip every `node.next` pointer to point backward without losing the rest of the chain.' },
      { l: 2, t: 'Identify the Approach', c: 'Keep three references: `prev = null`, `curr = head`, and save `nxt = curr.next` before flipping.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Iterative pointer reversal runs in `O(N)` time and `O(1)` extra space.' }
    ],
    sol: {
      bf: 'Copy values into an array and rebuild nodes backward — `O(N)` extra space.',
      opt: 'Three-pointer iterative flip (`nxt = curr.next; curr.next = prev; prev = curr; curr = nxt;`).',
      java: `import java.util.*;\n\npublic class Main {\n    static class ListNode { int val; ListNode next; ListNode(int v){ val = v; } }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        ListNode dummy = new ListNode(0), tail = dummy;\n        for (int i = 0; i < n; i++) { tail.next = new ListNode(sc.nextInt()); tail = tail.next; }\n        ListNode prev = null, curr = dummy.next;\n        while (curr != null) {\n            ListNode nxt = curr.next;\n            curr.next = prev;\n            prev = curr;\n            curr = nxt;\n        }\n        StringBuilder sb = new StringBuilder();\n        for (ListNode p = prev; p != null; p = p.next) {\n            if (sb.length() > 0) sb.append(" ");\n            sb.append(p.val);\n        }\n        System.out.println(sb);\n    }\n}`,
      py: `class ListNode:\n    def __init__(self, val=0, nxt=None): self.val, self.next = val, nxt\nn = int(input().strip())\ndummy = ListNode(); cur = dummy\nfor v in map(int, input().split()):\n    cur.next = ListNode(v); cur = cur.next\nprev, curr = None, dummy.next\nwhile curr:\n    nxt = curr.next; curr.next = prev; prev = curr; curr = nxt\nout = []\nwhile prev:\n    out.append(str(prev.val)); prev = prev.next\nprint(" ".join(out))`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nclass ListNode { constructor(v, n=null){ this.val=v; this.next=n; } }\nconst dummy = new ListNode(0); let tail = dummy;\nfor (let i = 1; i <= t[0]; i++) { tail.next = new ListNode(t[i]); tail = tail.next; }\nlet prev = null, curr = dummy.next;\nwhile (curr) { const nxt = curr.next; curr.next = prev; prev = curr; curr = nxt; }\nconst out = [];\nwhile (prev) { out.push(prev.val); prev = prev.next; }\nconsole.log(out.join(' '));`,
      dryRun: '1->2->3: step1(prev=1), step2(prev=2->1), step3(prev=3->2->1) -> print 3 2 1.'
    }
  },
  {
    id: 16, catId: 8, slug: 'middle-of-linked-list', title: 'Middle Node of Linked List', diff: 'Medium',
    timeC: 'O(N)', spaceC: 'O(1)',
    desc: 'Given a singly linked list of `N` integers, locate the middle node (if there are two middle nodes for even `N`, pick the **second** middle node) and print all values from the middle node to the end.',
    inFmt: 'Line 1: N\nLine 2: N space-separated integers.',
    outFmt: 'Values from the middle node through the tail separated by spaces.',
    cons: '1 <= N <= 10^4',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    static class ListNode { int val; ListNode next; ListNode(int v){ val = v; } }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        ListNode dummy = new ListNode(0), tail = dummy;\n        for (int i = 0; i < n; i++) { tail.next = new ListNode(sc.nextInt()); tail = tail.next; }\n        ListNode head = dummy.next;\n        // Use slow & fast pointers\n    }\n}`,
    pyStarter: `n = int(input().strip())\nvals = list(map(int, input().split()))\n# Use slow & fast pointers on linked nodes\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0];\n// Use slow & fast pointers\n`,
    cases: [
      { in: '5\n1 2 3 4 5', out: '3 4 5', sample: true, exp: 'Middle node is 3.' },
      { in: '6\n1 2 3 4 5 6', out: '4 5 6', sample: true, exp: 'Even length 6 -> second middle node is 4.' },
      { in: '1\n10', out: '10', sample: false },
      { in: '2\n10 20', out: '20', sample: false },
      { in: '4\n7 8 9 10', out: '9 10', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Find the middle in ONE traversal without counting length first.' },
      { l: 2, t: 'Identify the Approach', c: 'Move `slow` 1 step and `fast` 2 steps per iteration.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'When `fast == null || fast.next == null`, `slow` sits cleanly on the exact (or second) middle node.' }
    ],
    sol: {
      bf: 'Pass 1 counts `N`, Pass 2 walks `N/2` steps.',
      opt: 'Tortoise & Hare (`slow = slow.next; fast = fast.next.next;`) finds the middle in one pass.',
      java: `import java.util.*;\n\npublic class Main {\n    static class ListNode { int val; ListNode next; ListNode(int v){ val = v; } }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        ListNode dummy = new ListNode(0), tail = dummy;\n        for (int i = 0; i < n; i++) { tail.next = new ListNode(sc.nextInt()); tail = tail.next; }\n        ListNode slow = dummy.next, fast = dummy.next;\n        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }\n        StringBuilder sb = new StringBuilder();\n        while (slow != null) { if (sb.length() > 0) sb.append(" "); sb.append(slow.val); slow = slow.next; }\n        System.out.println(sb);\n    }\n}`,
      py: `class ListNode:\n    def __init__(self, v=0, nxt=None): self.val, self.next = v, nxt\nn = int(input().strip())\ndummy = ListNode(); tail = dummy\nfor v in map(int, input().split()):\n    tail.next = ListNode(v); tail = tail.next\nslow = fast = dummy.next\nwhile fast and fast.next:\n    slow = slow.next; fast = fast.next.next\nout = []\nwhile slow:\n    out.append(str(slow.val)); slow = slow.next\nprint(" ".join(out))`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nclass ListNode { constructor(v, n=null){ this.val=v; this.next=n; } }\nconst dummy = new ListNode(0); let tail = dummy;\nfor (let i = 1; i <= t[0]; i++) { tail.next = new ListNode(t[i]); tail = tail.next; }\nlet slow = dummy.next, fast = dummy.next;\nwhile (fast && fast.next) { slow = slow.next; fast = fast.next.next; }\nconst out = [];\nwhile (slow) { out.push(slow.val); slow = slow.next; }\nconsole.log(out.join(' '));`,
      dryRun: '[1,2,3,4,5,6]: slow=1,fast=1 -> 2,3 -> 3,5 -> 4,null -> stop -> print 4 5 6.'
    }
  },

  // ======================== 9. STACK ========================
  {
    id: 17, catId: 9, slug: 'valid-parentheses', title: 'Valid Parentheses', diff: 'Easy',
    timeC: 'O(N)', spaceC: 'O(N)',
    desc: 'Given a string `s` consisting strictly of characters `(`, `)`, `{`, `}`, `[`, `]`, print `true` if brackets are properly matched and closed in the correct order, otherwise `false`.',
    inFmt: 'Single line string s.',
    outFmt: 'true or false.',
    cons: '1 <= s.length <= 10^4',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine().trim();\n        // Stack check\n    }\n}`,
    pyStarter: `s = input().strip()\n# Stack check\n`,
    jsStarter: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').trim();\n// Stack check\n`,
    cases: [
      { in: '()[]{}', out: 'true', sample: true, exp: 'Every bracket closes cleanly.' },
      { in: '([)]', out: 'false', sample: true, exp: 'Interleaved brackets are invalid.' },
      { in: '{[()]}', out: 'true', sample: false },
      { in: '(((', out: 'false', sample: false },
      { in: ']', out: 'false', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'The most recently opened unclosed bracket MUST be the next one to close (LIFO).' },
      { l: 2, t: 'Identify the Approach', c: 'Push opening brackets onto a stack; on a closing bracket, verify the stack isn\'t empty and its top matches.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Use `Deque<Character>` (ArrayDeque in Java) and confirm `stack.isEmpty()` at the end.' }
    ],
    sol: {
      bf: 'Repeatedly replace `()`, `[]`, `{}` substrings — `O(N^2)`.',
      opt: 'Single-pass Stack pushing expected closing chars in `O(N)` time and `O(N)` space.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        String s = sc.nextLine().trim();\n        Deque<Character> st = new ArrayDeque<>();\n        for (char c : s.toCharArray()) {\n            if (c == '(') st.push(')');\n            else if (c == '[') st.push(']');\n            else if (c == '{') st.push('}');\n            else if (st.isEmpty() || st.pop() != c) { System.out.println("false"); return; }\n        }\n        System.out.println(st.isEmpty() ? "true" : "false");\n    }\n}`,
      py: `s = input().strip()\nst = []\npair = {'(': ')', '[': ']', '{': '}'}\nok = True\nfor c in s:\n    if c in pair: st.append(pair[c])\n    elif not st or st.pop() != c: ok = False; break\nprint("true" if ok and not st else "false")`,
      js: `const fs = require('fs');\nconst s = fs.readFileSync(0, 'utf8').trim();\nconst st = [], map = { '(': ')', '[': ']', '{': '}' };\nlet ok = true;\nfor (const c of s) {\n  if (map[c]) st.push(map[c]);\n  else if (!st.length || st.pop() !== c) { ok = false; break; }\n}\nconsole.log(ok && !st.length ? 'true' : 'false');`,
      dryRun: '"([)]": push ), push ] -> see ) != top ] -> immediately false.'
    }
  },
  {
    id: 18, catId: 9, slug: 'next-greater-element', title: 'Next Greater Element to Right', diff: 'Medium',
    timeC: 'O(N)', spaceC: 'O(N)',
    desc: 'Given an array of `N` integers, for every element `a[i]` find the **first element strictly greater than `a[i]`** appearing to its right. Print `-1` if none exists.',
    inFmt: 'Line 1: N\nLine 2: N space-separated integers.',
    outFmt: 'N space-separated integers.',
    cons: '1 <= N <= 10^5',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        // Monotonic Decreasing Stack\n    }\n}`,
    pyStarter: `n = int(input().strip())\na = list(map(int, input().split()))\n# Monotonic Decreasing Stack\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], a = t.slice(1, 1 + n);\n// Monotonic Decreasing Stack\n`,
    cases: [
      { in: '4\n4 5 2 25', out: '5 25 25 -1', sample: true, exp: 'Next greater: 4->5, 5->25, 2->25, 25->-1.' },
      { in: '4\n13 7 6 12', out: '-1 12 12 -1', sample: true, exp: '7 and 6 resolve at 12; 13 and 12 have no greater right.' },
      { in: '5\n1 2 3 4 5', out: '2 3 4 5 -1', sample: false },
      { in: '5\n5 4 3 2 1', out: '-1 -1 -1 -1 -1', sample: false },
      { in: '1\n42', out: '-1', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Looking right with nested loops takes `O(N^2)`—how can each element resolve waiting elements cleanly?' },
      { l: 2, t: 'Identify the Approach', c: 'Keep indices of unresolved elements in a **monotonic decreasing stack**.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'While `a[stack.peek()] < a[i]`, pop index `idx` and assign `ans[idx] = a[i]`.' }
    ],
    sol: {
      bf: 'Scan right from every index `i` — `O(N^2)`.',
      opt: 'Each index enters and leaves the monotonic decreasing stack at most once — amortized `O(N)` time.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] a = new int[n], ans = new int[n];\n        Arrays.fill(ans, -1);\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        Deque<Integer> st = new ArrayDeque<>();\n        for (int i = 0; i < n; i++) {\n            while (!st.isEmpty() && a[st.peek()] < a[i]) ans[st.pop()] = a[i];\n            st.push(i);\n        }\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) { if (i > 0) sb.append(" "); sb.append(ans[i]); }\n        System.out.println(sb);\n    }\n}`,
      py: `n = int(input().strip())\na = list(map(int, input().split()))\nans = [-1] * n\nst = []\nfor i, x in enumerate(a):\n    while st and a[st[-1]] < x:\n        ans[st.pop()] = x\n    st.append(i)\nprint(" ".join(map(str, ans)))`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], a = t.slice(1, 1 + n), ans = new Array(n).fill(-1), st = [];\nfor (let i = 0; i < n; i++) {\n  while (st.length && a[st[st.length - 1]] < a[i]) ans[st.pop()] = a[i];\n  st.push(i);\n}\nconsole.log(ans.join(' '));`,
      dryRun: '[13,7,6,12]: stack=[0(13),1(7),2(6)] -> see 12 -> pop 2(ans=12), pop 1(ans=12), 13>12 stops -> [-1,12,12,-1].'
    }
  },

  // ======================== 10. QUEUE ========================
  {
    id: 19, catId: 10, slug: 'sliding-window-maximum', title: 'Sliding Window Maximum', diff: 'Hard',
    timeC: 'O(N)', spaceC: 'O(K)',
    desc: 'Given an array of `N` integers and window size `K`, print the maximum value in each contiguous window of size `K` sliding from left to right.',
    inFmt: 'Line 1: N K\nLine 2: N space-separated integers.',
    outFmt: 'N - K + 1 space-separated maximum integers.',
    cons: '1 <= K <= N <= 10^5',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), k = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        // Monotonic Deque (Double-Ended Queue)\n    }\n}`,
    pyStarter: `from collections import deque\nn, k = map(int, input().split())\na = list(map(int, input().split()))\n# Monotonic Deque\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], k = t[1], a = t.slice(2, 2 + n);\n// Monotonic Deque\n`,
    cases: [
      { in: '8 3\n1 3 -1 -3 5 3 6 7', out: '3 3 5 5 6 7', sample: true, exp: 'Window maxes: [1,3,-1]->3, [3,-1,-3]->3, [-1,-3,5]->5, [-3,5,3]->5, [5,3,6]->6, [3,6,7]->7.' },
      { in: '1 1\n10', out: '10', sample: true, exp: 'Single window returns 10.' },
      { in: '5 2\n5 4 3 2 1', out: '5 4 3 2', sample: false },
      { in: '4 4\n2 9 1 4', out: '9', sample: false },
      { in: '5 3\n-5 -2 -9 -1 -3', out: '-2 -1 -1', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Scanning each `K`-window takes `O(N*K)` and times out on `N=10^5`.' },
      { l: 2, t: 'Identify the Approach', c: 'Keep candidate indices in decreasing value order inside a **Deque**, discarding smaller trailing values and out-of-window front indices.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Monotonic Deque runs in strictly linear `O(N)` time and `O(K)` space.' }
    ],
    sol: {
      bf: 'Scan `K` elements for each window (`O(NK)`), or max-heap (`O(N log N)`).',
      opt: 'Double-ended queue (`ArrayDeque`) removes stale `<= i - K` from front and smaller elements from back in `O(N)`.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), k = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        Deque<Integer> dq = new ArrayDeque<>();\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < n; i++) {\n            while (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();\n            while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();\n            dq.offerLast(i);\n            if (i >= k - 1) {\n                if (sb.length() > 0) sb.append(" ");\n                sb.append(a[dq.peekFirst()]);\n            }\n        }\n        System.out.println(sb);\n    }\n}`,
      py: `from collections import deque\nn, k = map(int, input().split())\na = list(map(int, input().split()))\ndq, res = deque(), []\nfor i, x in enumerate(a):\n    while dq and dq[0] <= i - k: dq.popleft()\n    while dq and a[dq[-1]] <= x: dq.pop()\n    dq.append(i)\n    if i >= k - 1: res.append(str(a[dq[0]]))\nprint(" ".join(res))`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], k = t[1], a = t.slice(2, 2 + n);\nconst dq = [], res = []; let head = 0;\nfor (let i = 0; i < n; i++) {\n  while (head < dq.length && dq[head] <= i - k) head++;\n  while (dq.length > head && a[dq[dq.length - 1]] <= a[i]) dq.pop();\n  dq.push(i);\n  if (i >= k - 1) res.push(a[dq[head]]);\n}\nconsole.log(res.join(' '));`,
      dryRun: '[1,3,-1,-3,5], k=3: dq maintains [idx(3), idx(-1)] -> front=3 -> then 5 pops everything -> front=5.'
    }
  },
  {
    id: 20, catId: 10, slug: 'number-of-islands-bfs', title: 'Number of Islands (Grid BFS)', diff: 'Medium',
    timeC: 'O(R * C)', spaceC: 'O(R * C)',
    desc: 'Given an `R x C` grid of `1`s (land) and `0`s (water), count the number of islands (horizontally/vertically connected regions of `1`s) using BFS Queue traversal.',
    inFmt: 'Line 1: R C\nNext R lines: C space-separated digits (0 or 1).',
    outFmt: 'Single integer: number of islands.',
    cons: '1 <= R, C <= 200',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int r = sc.nextInt(), c = sc.nextInt();\n        int[][] g = new int[r][c];\n        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) g[i][j] = sc.nextInt();\n        // BFS Queue over connected 1s\n    }\n}`,
    pyStarter: `from collections import deque\nr, c = map(int, input().split())\ng = [list(map(int, input().split())) for _ in range(r)]\n# BFS Queue over connected 1s\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst r = t[0], c = t[1];\nconst g = []; let p = 2;\nfor (let i = 0; i < r; i++) { g.push(t.slice(p, p + c)); p += c; }\n// BFS Queue over connected 1s\n`,
    cases: [
      { in: '4 5\n1 1 0 0 0\n1 1 0 0 0\n0 0 1 0 0\n0 0 0 1 1', out: '3', sample: true, exp: 'Top-left 2x2 block, middle (2,2), bottom-right 1x2 = 3 islands.' },
      { in: '3 3\n1 1 1\n0 1 0\n1 1 1', out: '1', sample: true, exp: 'All 1s are connected.' },
      { in: '2 2\n0 0\n0 0', out: '0', sample: false },
      { in: '2 3\n1 0 1\n0 1 0', out: '3', sample: false },
      { in: '1 1\n1', out: '1', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Diagonal cells do NOT connect; only up, down, left, right.' },
      { l: 2, t: 'Identify the Approach', c: 'When hitting unvisited `1`, increment `islands` and flood-fill its entire component to `0` using a Queue.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Mark visited immediately upon ENQUEUEING (not dequeuing!) so cells never get queued twice.' }
    ],
    sol: {
      bf: 'BFS / DFS scanning grid once cleanly already hits optimal `O(R*C)`.',
      opt: 'Grid BFS marking `g[nr][nc] = 0` on enqueue traverses each cell at most once in `O(R * C)`.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int r = sc.nextInt(), c = sc.nextInt();\n        int[][] g = new int[r][c];\n        for (int i = 0; i < r; i++) for (int j = 0; j < c; j++) g[i][j] = sc.nextInt();\n        int ans = 0;\n        int[] dr = {-1, 1, 0, 0}, dc = {0, 0, -1, 1};\n        for (int i = 0; i < r; i++) {\n            for (int j = 0; j < c; j++) {\n                if (g[i][j] == 1) {\n                    ans++;\n                    Queue<int[]> q = new ArrayDeque<>();\n                    q.offer(new int[]{i, j});\n                    g[i][j] = 0;\n                    while (!q.isEmpty()) {\n                        int[] cur = q.poll();\n                        for (int d = 0; d < 4; d++) {\n                            int nr = cur[0] + dr[d], nc = cur[1] + dc[d];\n                            if (nr >= 0 && nr < r && nc >= 0 && nc < c && g[nr][nc] == 1) {\n                                g[nr][nc] = 0;\n                                q.offer(new int[]{nr, nc});\n                            }\n                        }\n                    }\n                }\n            }\n        }\n        System.out.println(ans);\n    }\n}`,
      py: `from collections import deque\nr, c = map(int, input().split())\ng = [list(map(int, input().split())) for _ in range(r)]\nans = 0\nfor i in range(r):\n    for j in range(c):\n        if g[i][j] == 1:\n            ans += 1; g[i][j] = 0; q = deque([(i, j)])\n            while q:\n                x, y = q.popleft()\n                for dx, dy in ((-1,0),(1,0),(0,-1),(0,1)):\n                    nx, ny = x + dx, y + dy\n                    if 0 <= nx < r and 0 <= ny < c and g[nx][ny] == 1:\n                        g[nx][ny] = 0; q.append((nx, ny))\nprint(ans)`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst r = t[0], c = t[1], g = []; let p = 2, ans = 0;\nfor (let i = 0; i < r; i++) { g.push(t.slice(p, p + c)); p += c; }\nconst dirs = [[-1,0],[1,0],[0,-1],[0,1]];\nfor (let i = 0; i < r; i++) for (let j = 0; j < c; j++) if (g[i][j] === 1) {\n  ans++; g[i][j] = 0; const q = [[i, j]]; let h = 0;\n  while (h < q.length) {\n    const [x, y] = q[h++];\n    for (const [dx, dy] of dirs) {\n      const nx = x + dx, ny = y + dy;\n      if (nx >= 0 && nx < r && ny >= 0 && ny < c && g[nx][ny] === 1) { g[nx][ny] = 0; q.push([nx, ny]); }\n    }\n  }\n}\nconsole.log(ans);`,
      dryRun: 'Grid with 3 separate 1-clusters increments ans at (0,0), (2,2), (3,3) -> output 3.'
    }
  },

  // ======================== 11. TREES ========================
  {
    id: 21, catId: 11, slug: 'max-depth-binary-tree', title: 'Maximum Depth of Binary Tree', diff: 'Easy',
    timeC: 'O(N)', spaceC: 'O(H)',
    desc: 'Given a binary tree serialized in level-order of length `N` (where `-1` represents a `null` child), construct the tree and print its **maximum depth** (number of nodes along longest root-to-leaf path).',
    inFmt: 'Line 1: N\nLine 2: N space-separated integers (-1 means null).',
    outFmt: 'Integer maximum depth.',
    cons: '0 <= N <= 10^4',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    static class TreeNode { int val; TreeNode left, right; TreeNode(int v){ val = v; } }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] arr = new int[n];\n        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();\n        // Build level-order tree and compute maxDepth(root)\n    }\n}`,
    pyStarter: `from collections import deque\nn = int(input().strip())\narr = list(map(int, input().split())) if n > 0 else []\n# Build level-order tree and compute maxDepth\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], arr = t.slice(1, 1 + n);\n// Build level-order tree and compute maxDepth\n`,
    cases: [
      { in: '7\n3 9 20 -1 -1 15 7', out: '3', sample: true, exp: 'Paths 3->20->15 and 3->20->7 have depth 3.' },
      { in: '3\n1 -1 2', out: '2', sample: true, exp: 'Root 1 -> right 2 has depth 2.' },
      { in: '1\n10', out: '1', sample: false },
      { in: '1\n-1', out: '0', sample: false },
      { in: '5\n1 2 -1 3 -1', out: '3', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Empty tree has depth `0`; single root node has depth `1`.' },
      { l: 2, t: 'Identify the Approach', c: 'Reconstruct children with a queue (`val != -1`), then `depth(node) = 1 + max(depth(left), depth(right))`.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'DFS recursion (or BFS level count) touches every node once in `O(N)`.' }
    ],
    sol: {
      bf: 'BFS or DFS both touch all `N` nodes once (`O(N)`).',
      opt: 'Queue deserializes level-order array into `TreeNode`s cleanly, then `1 + max(depth(left), depth(right))`.',
      java: `import java.util.*;\n\npublic class Main {\n    static class TreeNode { int val; TreeNode left, right; TreeNode(int v){ val = v; } }\n    static int depth(TreeNode root) { return root == null ? 0 : 1 + Math.max(depth(root.left), depth(root.right)); }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        if (n == 0) { System.out.println(0); return; }\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        if (a[0] == -1) { System.out.println(0); return; }\n        TreeNode root = new TreeNode(a[0]);\n        Queue<TreeNode> q = new ArrayDeque<>();\n        q.offer(root);\n        int i = 1;\n        while (!q.isEmpty() && i < n) {\n            TreeNode cur = q.poll();\n            if (i < n && a[i] != -1) { cur.left = new TreeNode(a[i]); q.offer(cur.left); }\n            i++;\n            if (i < n && a[i] != -1) { cur.right = new TreeNode(a[i]); q.offer(cur.right); }\n            i++;\n        }\n        System.out.println(depth(root));\n    }\n}`,
      py: `from collections import deque\nclass Node:\n    def __init__(self, v): self.v, self.l, self.r = v, None, None\nn = int(input().strip())\narr = list(map(int, input().split())) if n else []\nif not arr or arr[0] == -1: print(0)\nelse:\n    root = Node(arr[0]); q = deque([root]); i = 1\n    while q and i < n:\n        cur = q.popleft()\n        if i < n and arr[i] != -1: cur.l = Node(arr[i]); q.append(cur.l)\n        i += 1\n        if i < n and arr[i] != -1: cur.r = Node(arr[i]); q.append(cur.r)\n        i += 1\n    def d(x): return 0 if not x else 1 + max(d(x.l), d(x.r))\n    print(d(root))`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], a = t.slice(1, 1 + n);\nif (!n || a[0] === -1) { console.log(0); process.exit(0); }\nconst root = { v: a[0], l: null, r: null }, q = [root]; let i = 1, h = 0;\nwhile (h < q.length && i < n) {\n  const cur = q[h++];\n  if (i < n && a[i] !== -1) { cur.l = { v: a[i], l: null, r: null }; q.push(cur.l); } i++;\n  if (i < n && a[i] !== -1) { cur.r = { v: a[i], l: null, r: null }; q.push(cur.r); } i++;\n}\nconst depth = x => x ? 1 + Math.max(depth(x.l), depth(x.r)) : 0;\nconsole.log(depth(root));`,
      dryRun: '[3,9,20,-1,-1,15,7]: depth(9)=1, depth(20)=2 -> depth(3)=1+2=3.'
    }
  },
  {
    id: 22, catId: 11, slug: 'validate-bst', title: 'Validate Binary Search Tree', diff: 'Medium',
    timeC: 'O(N)', spaceC: 'O(H)',
    desc: 'Given a binary tree in level-order (`N` positive integers where `-1` denotes `null`), verify whether it is a **strict valid Binary Search Tree** (`left < node < right` across ALL subtrees). Print `true` or `false`.',
    inFmt: 'Line 1: N\nLine 2: N space-separated integers (-1 means null).',
    outFmt: 'true or false.',
    cons: '1 <= N <= 10^4, node values > 0',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    static class TreeNode { int val; TreeNode left, right; TreeNode(int v){ val = v; } }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        // Reconstruct tree and validate with (min, max) bounds\n    }\n}`,
    pyStarter: `from collections import deque\nn = int(input().strip())\na = list(map(int, input().split()))\n# Reconstruct tree and validate with (low, high) bounds\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], a = t.slice(1, 1 + n);\n// Validate BST bounds\n`,
    cases: [
      { in: '3\n2 1 3', out: 'true', sample: true, exp: '1 < 2 < 3 satisfies strict BST.' },
      { in: '7\n5 1 4 -1 -1 3 6', out: 'false', sample: true, exp: 'Root 5 has right child 4 (4 <= 5 violates BST!).' },
      { in: '7\n5 4 6 -1 -1 3 7', out: 'false', sample: false },
      { in: '1\n42', out: 'true', sample: false },
      { in: '7\n10 5 15 -1 -1 12 20', out: 'true', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Classic bug: checking only `node.left.val < node.val < node.right.val` misses nodes like `3` under right child `6` of root `5`!' },
      { l: 2, t: 'Identify the Approach', c: 'Pass allowed open bounds `(minAllowed, maxAllowed)` down recursively.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'DFS with `(Long.MIN_VALUE, Long.MAX_VALUE)` checks `min < val < max` in `O(N)` time.' }
    ],
    sol: {
      bf: 'Compute full subtree min/max at every node — `O(N^2)`.',
      opt: 'Pass tightening `(low, high)` bounds top-down during DFS — `O(N)` time, `O(H)` stack.',
      java: `import java.util.*;\n\npublic class Main {\n    static class TreeNode { int val; TreeNode left, right; TreeNode(int v){ val = v; } }\n    static boolean ok(TreeNode x, long lo, long hi) {\n        if (x == null) return true;\n        if (x.val <= lo || x.val >= hi) return false;\n        return ok(x.left, lo, x.val) && ok(x.right, x.val, hi);\n    }\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        int[] a = new int[n];\n        for (int i = 0; i < n; i++) a[i] = sc.nextInt();\n        if (n == 0 || a[0] == -1) { System.out.println("true"); return; }\n        TreeNode root = new TreeNode(a[0]);\n        Queue<TreeNode> q = new ArrayDeque<>(); q.offer(root); int i = 1;\n        while (!q.isEmpty() && i < n) {\n            TreeNode cur = q.poll();\n            if (i < n && a[i] != -1) { cur.left = new TreeNode(a[i]); q.offer(cur.left); } i++;\n            if (i < n && a[i] != -1) { cur.right = new TreeNode(a[i]); q.offer(cur.right); } i++;\n        }\n        System.out.println(ok(root, Long.MIN_VALUE, Long.MAX_VALUE) ? "true" : "false");\n    }\n}`,
      py: `from collections import deque\nclass Node:\n    def __init__(self, v): self.v, self.l, self.r = v, None, None\nn = int(input().strip()); a = list(map(int, input().split()))\nif n == 0 or a[0] == -1: print("true")\nelse:\n    root = Node(a[0]); q = deque([root]); i = 1\n    while q and i < n:\n        c = q.popleft()\n        if i < n and a[i] != -1: c.l = Node(a[i]); q.append(c.l)\n        i += 1\n        if i < n and a[i] != -1: c.r = Node(a[i]); q.append(c.r)\n        i += 1\n    def ok(x, lo, hi):\n        if not x: return True\n        return lo < x.v < hi and ok(x.l, lo, x.v) and ok(x.r, x.v, hi)\n    print("true" if ok(root, float("-inf"), float("inf")) else "false")`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], a = t.slice(1, 1 + n);\nif (!n || a[0] === -1) { console.log('true'); process.exit(0); }\nconst root = { v: a[0], l: null, r: null }, q = [root]; let i = 1, h = 0;\nwhile (h < q.length && i < n) {\n  const c = q[h++];\n  if (i < n && a[i] !== -1) { c.l = { v: a[i], l: null, r: null }; q.push(c.l); } i++;\n  if (i < n && a[i] !== -1) { c.r = { v: a[i], l: null, r: null }; q.push(c.r); } i++;\n}\nconst ok = (x, lo, hi) => !x || (x.v > lo && x.v < hi && ok(x.l, lo, x.v) && ok(x.r, x.v, hi));\nconsole.log(ok(root, -Infinity, Infinity) ? 'true' : 'false');`,
      dryRun: '[5,4,6,-1,-1,3,7]: right child 6 enforces range (5, inf); its left child 3 <= 5 -> false!'
    }
  },

  // ======================== 12. DYNAMIC PROGRAMMING ========================
  {
    id: 23, catId: 12, slug: 'climbing-stairs-dp', title: 'Climbing Stairs', diff: 'Easy',
    timeC: 'O(N)', spaceC: 'O(1)',
    desc: 'You are climbing a staircase of `N` steps. Each time you can climb either `1` or `2` steps. In how many distinct ways can you reach step `N`?',
    inFmt: 'Single integer N.',
    outFmt: 'Single integer count of distinct ways.',
    cons: '1 <= N <= 45',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        // DP ways[i] = ways[i-1] + ways[i-2]\n    }\n}`,
    pyStarter: `n = int(input().strip())\n# DP ways\n`,
    jsStarter: `const fs = require('fs');\nconst n = Number(fs.readFileSync(0, 'utf8').trim());\n// DP ways\n`,
    cases: [
      { in: '2', out: '2', sample: true, exp: '1+1 and 2 -> 2 ways.' },
      { in: '3', out: '3', sample: true, exp: '1+1+1, 1+2, 2+1 -> 3 ways.' },
      { in: '1', out: '1', sample: false },
      { in: '5', out: '8', sample: false },
      { in: '10', out: '89', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'To stand on step `i`, your final jump came either from `i - 1` or `i - 2`.' },
      { l: 2, t: 'Identify the Approach', c: 'Total ways `dp[i] = dp[i - 1] + dp[i - 2]` with `dp[1] = 1, dp[2] = 2`.' },
      { l: 3, t: 'Algorithm / Data Structure', c: '1D space-optimized DP using two rolling longs runs in `O(N)` time and `O(1)` space.' }
    ],
    sol: {
      bf: 'Decision tree branching 1/2 steps takes `O(2^N)` time.',
      opt: 'Iterative two-variable DP computes `dp[n]` in `O(N)` time, `O(1)` space.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt();\n        if (n <= 2) { System.out.println(n); return; }\n        long a = 1, b = 2;\n        for (int i = 3; i <= n; i++) { long c = a + b; a = b; b = c; }\n        System.out.println(b);\n    }\n}`,
      py: `n = int(input().strip())\na, b = 1, 1\nfor _ in range(n): a, b = b, a + b\nprint(a)`,
      js: `const fs = require('fs');\nconst n = Number(fs.readFileSync(0, 'utf8').trim());\nlet a = 1, b = 1;\nfor (let i = 0; i < n; i++) [a, b] = [b, a + b];\nconsole.log(a);`,
      dryRun: 'n=5: dp[1]=1, dp[2]=2, dp[3]=3, dp[4]=5, dp[5]=8.'
    }
  },
  {
    id: 24, catId: 12, slug: 'coin-change-min-coins', title: 'Coin Change (Minimum Coins)', diff: 'Hard',
    timeC: 'O(N * Amount)', spaceC: 'O(Amount)',
    desc: 'Given `N` coin denominations and a target integer `amount`, compute the **fewest number of coins** needed to make up `amount` (infinite supply of each coin). Print `-1` if `amount` cannot be formed.',
    inFmt: 'Line 1: N amount\nLine 2: N coin denominations.',
    outFmt: 'Minimum integer number of coins or -1.',
    cons: '1 <= N <= 12, 0 <= amount <= 10^4',
    javaStarter: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), amount = sc.nextInt();\n        int[] coins = new int[n];\n        for (int i = 0; i < n; i++) coins[i] = sc.nextInt();\n        // Bottom-up 1D DP\n    }\n}`,
    pyStarter: `n, amount = map(int, input().split())\ncoins = list(map(int, input().split()))\n# Bottom-up 1D DP\n`,
    jsStarter: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], amount = t[1], coins = t.slice(2, 2 + n);\n// Bottom-up 1D DP\n`,
    cases: [
      { in: '3 11\n1 2 5', out: '3', sample: true, exp: '5 + 5 + 1 = 11 uses 3 coins.' },
      { in: '1 3\n2', out: '-1', sample: true, exp: 'Only coin 2 cannot make sum 3.' },
      { in: '2 0\n1 2', out: '0', sample: false },
      { in: '3 6\n1 3 4', out: '2', sample: false },
      { in: '2 7\n3 5', out: '-1', sample: false }
    ],
    hints: [
      { l: 1, t: 'Understand the Problem', c: 'Greedy picking of the largest coin FAILS! E.g. coins `[1, 3, 4]`, amount `6`: greedy picks `4+1+1` (`3` coins), while optimal is `3+3` (`2` coins).' },
      { l: 2, t: 'Identify the Approach', c: 'Let `dp[a]` = minimum coins to build sum `a`, initialized to `INF = amount + 1` with `dp[0] = 0`.' },
      { l: 3, t: 'Algorithm / Data Structure', c: 'Unbounded Knapsack DP: for each coin `c`, update `dp[a] = min(dp[a], 1 + dp[a - c])` forward from `c..amount`.' }
    ],
    sol: {
      bf: 'Backtracking tries every combination exponentially.',
      opt: 'Bottom-up 1D DP array of size `amount + 1` runs in `O(N * amount)` time and `O(amount)` space.',
      java: `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        int n = sc.nextInt(), amount = sc.nextInt();\n        int[] coins = new int[n];\n        for (int i = 0; i < n; i++) coins[i] = sc.nextInt();\n        int[] dp = new int[amount + 1];\n        Arrays.fill(dp, amount + 1);\n        dp[0] = 0;\n        for (int c : coins) {\n            for (int a = c; a <= amount; a++) dp[a] = Math.min(dp[a], 1 + dp[a - c]);\n        }\n        System.out.println(dp[amount] > amount ? -1 : dp[amount]);\n    }\n}`,
      py: `n, amount = map(int, input().split())\ncoins = list(map(int, input().split()))\ndp = [amount + 1] * (amount + 1)\ndp[0] = 0\nfor c in coins:\n    for a in range(c, amount + 1):\n        if dp[a - c] + 1 < dp[a]: dp[a] = dp[a - c] + 1\nprint(-1 if dp[amount] > amount else dp[amount])`,
      js: `const fs = require('fs');\nconst t = fs.readFileSync(0, 'utf8').trim().split(/\\s+/).map(Number);\nconst n = t[0], amount = t[1], coins = t.slice(2, 2 + n);\nconst dp = new Array(amount + 1).fill(amount + 1);\ndp[0] = 0;\nfor (const c of coins) for (let a = c; a <= amount; a++) dp[a] = Math.min(dp[a], 1 + dp[a - c]);\nconsole.log(dp[amount] > amount ? -1 : dp[amount]);`,
      dryRun: 'coins=[1,3,4], amount=6: dp=[0,1,2,1,1,2,2] (6 takes 3+3=2 coins) -> print 2.'
    }
  }
];

let sql = `-- InterviewPocket Problem Solving Curriculum Seed (Database-Driven)\nSET NAMES utf8mb4;\nSET FOREIGN_KEY_CHECKS = 0;\n\n`;
sql += `UPDATE subjects SET is_active = 1, description = '12 DSA Categories & 24 Database-Driven Coding Problems with Monaco IDE, Sandboxed Multi-Language Execution, Hints, Solutions, Daily Challenge & Timed Interview Assessments.' WHERE slug = 'problem-solving';\n\n`;
sql += `DELETE FROM daily_coding_challenges WHERE problem_id BETWEEN 1 AND 24;\n`;
sql += `DELETE FROM coding_assessment_problems WHERE problem_id BETWEEN 1 AND 24;\n`;
sql += `DELETE FROM user_bookmarks WHERE problem_id BETWEEN 1 AND 24;\n`;
sql += `DELETE FROM user_problem_submissions WHERE problem_id BETWEEN 1 AND 24;\n`;
sql += `DELETE FROM user_problem_progress WHERE problem_id BETWEEN 1 AND 24;\n`;
sql += `DELETE FROM problem_solutions WHERE problem_id BETWEEN 1 AND 24;\n`;
sql += `DELETE FROM problem_hints WHERE problem_id BETWEEN 1 AND 24;\n`;
sql += `DELETE FROM problem_test_cases WHERE problem_id BETWEEN 1 AND 24;\n`;
sql += `DELETE FROM coding_problems WHERE id BETWEEN 1 AND 24;\n`;
sql += `DELETE FROM problem_categories WHERE id BETWEEN 1 AND 12;\n\n`;

for (const c of categories) {
  sql += `INSERT INTO problem_categories (id, name, slug, description, display_order, is_active) VALUES (${c.id}, ${esc(c.name)}, ${esc(c.slug)}, ${esc(c.desc)}, ${c.order}, 1);\n`;
}
sql += `\n`;

for (const p of problems) {
  sql += `INSERT INTO coding_problems (id, category_id, title, slug, difficulty, description, input_format, output_format, constraints, expected_time_complexity, expected_space_complexity, supported_languages, starter_code_java, starter_code_python, starter_code_js, display_order, is_active, created_at, updated_at) VALUES (`
    + `${p.id}, ${p.catId}, ${esc(p.title)}, ${esc(p.slug)}, ${esc(p.diff)}, ${esc(p.desc)}, ${esc(p.inFmt)}, ${esc(p.outFmt)}, ${esc(p.cons)}, ${esc(p.timeC)}, ${esc(p.spaceC)}, 'JAVA,PYTHON,JAVASCRIPT', `
    + `${esc(p.javaStarter)}, ${esc(p.pyStarter)}, ${esc(p.jsStarter)}, ${p.id}, 1, NOW(), NOW());\n`;

  p.cases.forEach((tc, idx) => {
    sql += `INSERT INTO problem_test_cases (problem_id, input_data, expected_output, is_sample, explanation, display_order) VALUES (`
      + `${p.id}, ${esc(tc.in)}, ${esc(tc.out)}, ${tc.sample ? 1 : 0}, ${esc(tc.exp || null)}, ${idx + 1});\n`;
  });

  p.hints.forEach((h) => {
    sql += `INSERT INTO problem_hints (problem_id, hint_level, title, content) VALUES (`
      + `${p.id}, ${h.l}, ${esc(h.t)}, ${esc(h.c)});\n`;
  });

  sql += `INSERT INTO problem_solutions (problem_id, brute_force_approach, optimized_approach, java_solution, python_solution, javascript_solution, time_complexity, space_complexity, dry_run) VALUES (`
    + `${p.id}, ${esc(p.sol.bf)}, ${esc(p.sol.opt)}, ${esc(p.sol.java)}, ${esc(p.sol.py)}, ${esc(p.sol.js)}, ${esc(p.timeC)}, ${esc(p.spaceC)}, ${esc(p.sol.dryRun)});\n\n`;
}

sql += `SET FOREIGN_KEY_CHECKS = 1;\n`;

const outPath = path.join(__dirname, 'problem_solving_data.sql');
fs.writeFileSync(outPath, sql, 'utf8');
console.log(`Generated ${outPath}: ${categories.length} categories, ${problems.length} problems, ${problems.length * 5} test cases, ${problems.length * 3} hints, ${problems.length} solutions.`);
