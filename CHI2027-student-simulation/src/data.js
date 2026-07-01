export const questions = [
  {
    id: 'q1',
    title: 'Two Sum',
    prompt:
      'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.',
    testCases: 5,
    archetypeIds: ['A', 'B', 'C', 'D'],
  },
  {
    id: 'q2',
    title: 'Valid Parentheses',
    prompt:
      "Determine if a string of brackets is balanced and correctly nested.",
    testCases: 6,
    archetypeIds: ['A', 'B', 'C', 'D', 'E'],
  },
  {
    id: 'q3',
    title: 'Reverse Linked List',
    prompt: 'Given the head of a singly linked list, reverse the list.',
    testCases: 5,
    archetypeIds: ['A', 'B', 'C'],
    reviewLabel: 'all-negative',
  },
  {
    id: 'q4',
    title: 'Binary Search',
    prompt: 'Given a sorted array and a target, return the index of the target or -1.',
    testCases: 4,
    archetypeIds: ['A', 'B', 'E', 'F', 'G'],
    reviewLabel: 'very-mixed',
  },
  {
    id: 'q5',
    title: 'Climbing Stairs',
    prompt: 'You can climb 1 or 2 steps. Count distinct ways to reach step n.',
    testCases: 5,
    archetypeIds: ['A', 'C', 'D', 'E', 'F', 'G'],
  },
  {
    id: 'q6',
    title: 'Merge Intervals',
    prompt: 'Given a collection of intervals, merge all overlapping intervals.',
    testCases: 6,
    archetypeIds: ['A', 'C', 'E', 'G', 'H'],
  },
  {
    id: 'q7',
    title: 'Longest Substring',
    prompt: 'Find the length of the longest substring without repeating characters.',
    testCases: 5,
    archetypeIds: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
    reviewLabel: 'very-mixed',
  },
  {
    id: 'q8',
    title: 'Word Search',
    prompt: 'Given a grid of characters and a word, determine if the word exists.',
    testCases: 7,
    archetypeIds: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  },
  {
    id: 'q9',
    title: 'Container Most Water',
    prompt: 'Find two lines that with the x-axis form a container holding the most water.',
    testCases: 5,
    archetypeIds: ['A', 'E', 'F'],
    reviewLabel: 'all-negative',
  },
  {
    id: 'q10',
    title: 'Maximum Subarray',
    prompt: 'Find the contiguous subarray with the largest sum.',
    testCases: 5,
    archetypeIds: ['A', 'C', 'D', 'F', 'G'],
  },
  {
    id: 'q11',
    title: 'Number of Islands',
    prompt: 'Count the number of islands in a 2D grid of "1"s (land) and "0"s (water).',
    testCases: 6,
    archetypeIds: ['A', 'B', 'C', 'D', 'E', 'F'],
  },
  {
    id: 'q12',
    title: 'Permutations',
    prompt: 'Return all possible permutations of a list of distinct integers.',
    testCases: 5,
    archetypeIds: ['A', 'C', 'E', 'G'],
  },
  {
    id: 'q13',
    title: 'Sliding Window Max',
    prompt: 'Return the maximum sliding window of size k as it moves across the array.',
    testCases: 6,
    archetypeIds: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  },
  {
    id: 'q14',
    title: 'Course Schedule',
    prompt: 'Given prerequisites, determine whether you can finish all courses.',
    testCases: 4,
    archetypeIds: ['A', 'E', 'F'],
    reviewLabel: 'all-negative',
  },
  {
    id: 'q15',
    title: 'Edit Distance',
    prompt: 'Return the minimum number of edits needed to transform word1 into word2.',
    testCases: 5,
    archetypeIds: ['A', 'B', 'D', 'E', 'F', 'G', 'H'],
  },
  {
    id: 'mq1',
    title: 'Messy Two Sum',
    prompt:
      'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.',
    testCases: 5,
    archetypeIds: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'],
    messyTrajectories: true,
  },
  {
    id: 'mq2',
    title: 'Messy Valid Parentheses',
    prompt:
      'Determine if a string of brackets is balanced and correctly nested.',
    testCases: 6,
    archetypeIds: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'],
    messyTrajectories: true,
  },
];

export const problem = questions[0];

export const REVIEW_LABELS = {
  'all-negative': {
    text: 'All archetypes negative',
    hint: 'Every archetype trend stays at or below zero — worth a closer look.',
  },
  'very-mixed': {
    text: 'Very mixed archetypes',
    hint: 'Archetype outcomes diverge sharply — compare trajectories here.',
  },
};

export function getQuestionReviewLabel(qid) {
  const q = questions.find((x) => x.id === qid);
  if (!q?.reviewLabel) return null;
  return REVIEW_LABELS[q.reviewLabel] ? { kind: q.reviewLabel, ...REVIEW_LABELS[q.reviewLabel] } : null;
}

// Trajectory (per-question) is derived from the simulations so it always matches.
export function getTrajectory(arch, qid) {
  return getSimulations(arch, qid).map((s) => ({ attempt: s.attempt, passed: s.passed }));
}

// Pastel palette, green-forward
export const archetypes = [
  {
    id: 'A',
    name: 'Persistent Refiner',
    color: '#6db380',
    blurb: 'Many attempts, monotonic improvement, exhausts effort budget.',
    centroid: [-0.55, 0.45],
    style: 'climb',
    bands: {
      q1: [
        { attempt: 1, q1: 0, q3: 2 },
        { attempt: 2, q1: 0.5, q3: 2 },
        { attempt: 3, q1: 1.5, q3: 3 },
        { attempt: 4, q1: 2.5, q3: 4 },
        { attempt: 5, q1: 3.5, q3: 5 },
        { attempt: 6, q1: 4, q3: 5 },
      ],
      q2: [
        { attempt: 1, q1: 1, q3: 3 },
        { attempt: 2, q1: 2, q3: 4 },
        { attempt: 3, q1: 3, q3: 5 },
        { attempt: 4, q1: 4, q3: 6 },
        { attempt: 5, q1: 5, q3: 6 },
      ],
      q3: [
        { attempt: 1, q1: 0, q3: 2 },
        { attempt: 2, q1: 1, q3: 3 },
        { attempt: 3, q1: 3, q3: 5 },
        { attempt: 4, q1: 4, q3: 5 },
      ],
    },
    simulations: {
      q1: [
        {
          attempt: 1,
          passed: 1,
          note: 'Brute force attempt; off-by-one on inner loop start.',
          code: `def two_sum(nums, target):
    for i in range(len(nums)):
        for j in range(len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]`,
        },
        {
          attempt: 2,
          passed: 1,
          note: 'Fixed inner loop start but still allows i == j.',
          code: `def two_sum(nums, target):
    for i in range(len(nums)):
        for j in range(i, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]`,
        },
        {
          attempt: 3,
          passed: 2,
          note: 'Excludes i == j. Still O(n^2).',
          code: `def two_sum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]`,
        },
        {
          attempt: 4,
          passed: 3,
          note: 'Tries hash-map approach; off-by-one returning indices.',
          code: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n] - 1, i]
        seen[n] = i`,
        },
        {
          attempt: 5,
          passed: 4,
          note: 'Removed -1 offset; missed empty-list edge case.',
          code: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i`,
        },
        {
          attempt: 6,
          passed: 5,
          note: 'Handles empty input with explicit return.',
          code: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return []`,
        },
      ],
      q2: [
        {
          attempt: 1,
          passed: 2,
          note: 'Counts bracket pairs — ignores ordering.',
          code: `def is_valid(s):
    return (s.count('(') == s.count(')') and
            s.count('[') == s.count(']') and
            s.count('{') == s.count('}'))`,
        },
        {
          attempt: 2,
          passed: 3,
          note: 'Stack-based but pops without checking type.',
          code: `def is_valid(s):
    stack = []
    for c in s:
        if c in '([{':
            stack.append(c)
        elif c in ')]}':
            if not stack:
                return False
            stack.pop()
    return not stack`,
        },
        {
          attempt: 3,
          passed: 4,
          note: 'Type check added but missing empty-stack guard.',
          code: `def is_valid(s):
    stack = []
    close = {')': '(', ']': '[', '}': '{'}
    for c in s:
        if c in '([{':
            stack.append(c)
        elif c in close:
            if stack[-1] != close[c]:
                return False
            stack.pop()
    return not stack`,
        },
        {
          attempt: 4,
          passed: 5,
          note: 'Adds empty-stack guard before peek.',
          code: `def is_valid(s):
    stack = []
    close = {')': '(', ']': '[', '}': '{'}
    for c in s:
        if c in '([{':
            stack.append(c)
        elif c in close:
            if not stack or stack[-1] != close[c]:
                return False
            stack.pop()
    return not stack`,
        },
        {
          attempt: 5,
          passed: 6,
          note: 'Short-circuits on empty string; all cases pass.',
          code: `def is_valid(s):
    if not s:
        return True
    stack = []
    close = {')': '(', ']': '[', '}': '{'}
    for c in s:
        if c in '([{':
            stack.append(c)
        elif c in close:
            if not stack or stack[-1] != close[c]:
                return False
            stack.pop()
    return not stack`,
        },
      ],
      q3: [
        {
          attempt: 1,
          passed: 1,
          note: 'Collects values into a list — returns list, not nodes.',
          code: `def reverseList(head):
    vals = []
    while head:
        vals.append(head.val)
        head = head.next
    return vals[::-1]`,
        },
        {
          attempt: 2,
          passed: 2,
          note: 'Loses `next` reference before saving it.',
          code: `def reverseList(head):
    prev = None
    while head:
        head.next = prev
        head = head.next
        prev = head
    return prev`,
        },
        {
          attempt: 3,
          passed: 4,
          note: 'Saves `nxt` first; logic correct; misses one edge.',
          code: `def reverseList(head):
    prev = None
    curr = head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev`,
        },
        {
          attempt: 4,
          passed: 5,
          note: 'Explicit None guard; all five cases pass.',
          code: `def reverseList(head):
    if not head:
        return None
    prev = None
    curr = head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev`,
        },
      ],
    },
  },
  {
    id: 'B',
    name: 'Early Quitter',
    color: '#e89090',
    blurb: '1–2 attempts then stops; rarely revisits after first failure.',
    centroid: [0.6, 0.6],
    style: 'quit',
    bands: {
      q1: [
        { attempt: 1, q1: 0, q3: 0.5 },
        { attempt: 2, q1: 0.5, q3: 2 },
      ],
      q2: [
        { attempt: 1, q1: 0, q3: 0.5 },
        { attempt: 2, q1: 0.5, q3: 2 },
      ],
      q3: [
        { attempt: 1, q1: 0, q3: 0.5 },
        { attempt: 2, q1: 0.5, q3: 2 },
      ],
    },
    simulations: {
      q1: [
        {
          attempt: 1,
          passed: 0,
          note: 'Submits a near-empty stub.',
          code: `def two_sum(nums, target):
    # not sure how to do this
    pass`,
        },
        {
          attempt: 2,
          passed: 1,
          note: 'Hard-coded guess. Stops submitting after this.',
          code: `def two_sum(nums, target):
    return [0, 1]`,
        },
      ],
      q2: [
        {
          attempt: 1,
          passed: 0,
          note: 'Returns None implicitly.',
          code: `def is_valid(s):
    # not sure
    pass`,
        },
        {
          attempt: 2,
          passed: 1,
          note: 'Always returns True. Stops here.',
          code: `def is_valid(s):
    return True`,
        },
      ],
      q3: [
        {
          attempt: 1,
          passed: 0,
          note: 'Empty stub.',
          code: `def reverseList(head):
    pass`,
        },
        {
          attempt: 2,
          passed: 1,
          note: 'Returns head unchanged. Stops submitting.',
          code: `def reverseList(head):
    return head`,
        },
      ],
    },
  },
  {
    id: 'C',
    name: 'Oscillator',
    color: '#8ba9d9',
    blurb: 'Pass rate goes up and down; large edits between attempts.',
    centroid: [-0.45, -0.55],
    style: 'oscillate',
    bands: {
      q1: [
        { attempt: 1, q1: 0, q3: 3.5 },
        { attempt: 2, q1: 1, q3: 4.5 },
        { attempt: 3, q1: 0, q3: 3 },
        { attempt: 4, q1: 1, q3: 4.5 },
        { attempt: 5, q1: 0, q3: 4 },
        { attempt: 6, q1: 1.5, q3: 5 },
      ],
      q2: [
        { attempt: 1, q1: 0, q3: 4 },
        { attempt: 2, q1: 1, q3: 5 },
        { attempt: 3, q1: 0, q3: 3 },
        { attempt: 4, q1: 1.5, q3: 5 },
        { attempt: 5, q1: 0.5, q3: 4 },
        { attempt: 6, q1: 2, q3: 6 },
      ],
      q3: [
        { attempt: 1, q1: 0.5, q3: 3.5 },
        { attempt: 2, q1: 1.5, q3: 4.5 },
        { attempt: 3, q1: 0, q3: 3 },
        { attempt: 4, q1: 1.5, q3: 4.5 },
        { attempt: 5, q1: 2, q3: 5 },
      ],
    },
    simulations: {
      q1: [
        {
          attempt: 1,
          passed: 2,
          note: 'Uses nums.index — duplicate-value bug latent.',
          code: `def two_sum(nums, target):
    for i, n in enumerate(nums):
        if target - n in nums:
            return [i, nums.index(target - n)]`,
        },
        {
          attempt: 2,
          passed: 3,
          note: 'Switches to nested loops; passes more cases.',
          code: `def two_sum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]`,
        },
        {
          attempt: 3,
          passed: 1,
          note: 'Tries sorting heuristic — breaks index semantics.',
          code: `def two_sum(nums, target):
    return sorted(range(len(nums)), key=lambda i: nums[i])[:2]`,
        },
        {
          attempt: 4,
          passed: 3,
          note: 'Reverts to nested loops.',
          code: `def two_sum(nums, target):
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] + nums[j] == target:
                return [i, j]`,
        },
        {
          attempt: 5,
          passed: 2,
          note: 'Tries one-pass with set; loses index info.',
          code: `def two_sum(nums, target):
    seen = set()
    for n in nums:
        if target - n in seen:
            return [n, target - n]  # values, not indices
        seen.add(n)`,
        },
        {
          attempt: 6,
          passed: 4,
          note: 'Hash map with index; misses one edge case.',
          code: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i`,
        },
      ],
      q2: [
        {
          attempt: 1,
          passed: 2,
          note: 'Checks if string is a palindrome — wrong approach.',
          code: `def is_valid(s):
    return s == s[::-1]`,
        },
        {
          attempt: 2,
          passed: 3,
          note: 'Stack without type matching; catches depth errors only.',
          code: `def is_valid(s):
    stack = []
    for c in s:
        if c in '([{':
            stack.append(c)
        elif c in ')]}':
            if not stack:
                return False
            stack.pop()
    return not stack`,
        },
        {
          attempt: 3,
          passed: 1,
          note: 'Regex replacement loop — import fails in test runner.',
          code: `def is_valid(s):
    import re
    while re.search(r'\(\)|\[\]|\{\}', s):
        s = re.sub(r'\(\)|\[\]|\{\}', '', s)
    return s == ''`,
        },
        {
          attempt: 4,
          passed: 3,
          note: 'Reverts to stack without type check.',
          code: `def is_valid(s):
    stack = []
    for c in s:
        if c in '([{':
            stack.append(c)
        elif c in ')]}':
            if not stack:
                return False
            stack.pop()
    return not stack`,
        },
        {
          attempt: 5,
          passed: 2,
          note: 'Tries sorted comparison — nonsensical for this problem.',
          code: `def is_valid(s):
    return sorted(s) == sorted(s[::-1])`,
        },
        {
          attempt: 6,
          passed: 4,
          note: 'Type matching with map; misses empty-stack IndexError.',
          code: `def is_valid(s):
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for c in s:
        if c in '([{':
            stack.append(c)
        elif c in pairs:
            if not stack or stack[-1] != pairs[c]:
                return False
            stack.pop()
    return not stack`,
        },
      ],
      q3: [
        {
          attempt: 1,
          passed: 2,
          note: 'Reverses values in-place — fails when val comparison matters.',
          code: `def reverseList(head):
    vals = []
    curr = head
    while curr:
        vals.append(curr.val)
        curr = curr.next
    curr = head
    for v in reversed(vals):
        curr.val = v
        curr = curr.next
    return head`,
        },
        {
          attempt: 2,
          passed: 3,
          note: 'Correct iterative reversal; passes most cases.',
          code: `def reverseList(head):
    prev = None
    curr = head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev`,
        },
        {
          attempt: 3,
          passed: 1,
          note: 'Recursive but discards result — returns None.',
          code: `def reverseList(head):
    if not head:
        return head
    return reverseList(head.next)`,
        },
        {
          attempt: 4,
          passed: 3,
          note: 'Back to iterative — correct but same gap as attempt 2.',
          code: `def reverseList(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev, curr = curr, nxt
    return prev`,
        },
        {
          attempt: 5,
          passed: 4,
          note: 'Recursive helper; nearly correct, misses one nil check.',
          code: `def reverseList(head):
    def rec(node, prev):
        if not node:
            return prev
        nxt = node.next
        node.next = prev
        return rec(nxt, node)
    return rec(head, None)`,
        },
      ],
    },
  },
  {
    id: 'D',
    name: 'Plateau Climber',
    color: '#d9b96b',
    blurb: 'Flat low pass rate for several attempts, then sudden jump to passing.',
    centroid: [0.55, -0.5],
    style: 'plateau',
    bands: {
      q1: [
        { attempt: 1, q1: 0, q3: 1.5 },
        { attempt: 2, q1: 0, q3: 1.5 },
        { attempt: 3, q1: 0, q3: 2 },
        { attempt: 4, q1: 1, q3: 3 },
        { attempt: 5, q1: 3, q3: 5 },
      ],
      q2: [
        { attempt: 1, q1: 0, q3: 2 },
        { attempt: 2, q1: 0, q3: 2 },
        { attempt: 3, q1: 0, q3: 2.5 },
        { attempt: 4, q1: 1, q3: 3.5 },
        { attempt: 5, q1: 3.5, q3: 6 },
      ],
      q3: [
        { attempt: 1, q1: 0, q3: 1.5 },
        { attempt: 2, q1: 0, q3: 1.5 },
        { attempt: 3, q1: 0, q3: 2 },
        { attempt: 4, q1: 1, q3: 3 },
        { attempt: 5, q1: 3, q3: 5 },
      ],
    },
    simulations: {
      q1: [
        {
          attempt: 1,
          passed: 1,
          note: 'Initial stub returning empty list.',
          code: `def two_sum(nums, target):
    return []`,
        },
        {
          attempt: 2,
          passed: 1,
          note: 'Same stub, mild edit.',
          code: `def two_sum(nums, target):
    # placeholder
    return []`,
        },
        {
          attempt: 3,
          passed: 1,
          note: 'Tries enumerate scaffold but no logic yet.',
          code: `def two_sum(nums, target):
    for i, n in enumerate(nums):
        pass
    return []`,
        },
        {
          attempt: 4,
          passed: 2,
          note: 'First real attempt at hash map; off-by-one.',
          code: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if n in seen:
            return [seen[n], i]
        seen[target - n] = i`,
        },
        {
          attempt: 5,
          passed: 5,
          note: 'Sudden insight — clean hash-map solution.',
          code: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        if target - n in seen:
            return [seen[target - n], i]
        seen[n] = i
    return []`,
        },
      ],
      q2: [
        {
          attempt: 1,
          passed: 1,
          note: 'Always returns False for non-empty strings.',
          code: `def is_valid(s):
    return len(s) == 0`,
        },
        {
          attempt: 2,
          passed: 1,
          note: 'Even-length check is necessary but not sufficient.',
          code: `def is_valid(s):
    return len(s) % 2 == 0`,
        },
        {
          attempt: 3,
          passed: 1,
          note: 'Scaffold with empty loop body — always returns True.',
          code: `def is_valid(s):
    stack = []
    for c in s:
        pass
    return True`,
        },
        {
          attempt: 4,
          passed: 2,
          note: 'Pushes openers but never checks closing match.',
          code: `def is_valid(s):
    stack = []
    for c in s:
        if c in '([{':
            stack.append(c)
    return len(stack) == 0`,
        },
        {
          attempt: 5,
          passed: 6,
          note: 'Sudden insight — full stack solution, all cases pass.',
          code: `def is_valid(s):
    stack = []
    close = {')': '(', ']': '[', '}': '{'}
    for c in s:
        if c in '([{':
            stack.append(c)
        elif c in close:
            if not stack or stack[-1] != close[c]:
                return False
            stack.pop()
    return not stack`,
        },
      ],
      q3: [
        {
          attempt: 1,
          passed: 1,
          note: 'Returns None — passes only the empty-list case.',
          code: `def reverseList(head):
    return None`,
        },
        {
          attempt: 2,
          passed: 1,
          note: 'Returns head unchanged.',
          code: `def reverseList(head):
    # not sure
    return head`,
        },
        {
          attempt: 3,
          passed: 1,
          note: 'Traverses list but returns None.',
          code: `def reverseList(head):
    curr = head
    while curr:
        curr = curr.next
    return None`,
        },
        {
          attempt: 4,
          passed: 2,
          note: 'Assigns prev but loses curr reference in loop.',
          code: `def reverseList(head):
    prev = None
    curr = head
    while curr:
        curr.next = prev
        prev = curr
    return prev`,
        },
        {
          attempt: 5,
          passed: 5,
          note: 'Clean iterative reversal — all five cases pass.',
          code: `def reverseList(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev, curr = curr, nxt
    return prev`,
        },
      ],
    },
  },
];

// Additional archetype templates — fill in via procedural simulation/band generators.
archetypes.push(
  {
    id: 'E',
    name: 'Brute Forcer',
    color: '#a06bd9',
    blurb: 'Tries many heuristics; lots of attempts, eventually lands one.',
    centroid: [-0.2, 0.7],
    style: 'brute',
    bands: {},
    simulations: {},
  },
  {
    id: 'F',
    name: 'Test Gamer',
    color: '#d96b8a',
    blurb: 'Optimises for the visible test cases; bounces between high and low.',
    centroid: [0.3, -0.15],
    style: 'gamer',
    bands: {},
    simulations: {},
  },
  {
    id: 'G',
    name: 'Pattern Matcher',
    color: '#3cb6a4',
    blurb: 'Spots the problem class fast; quick first solve.',
    centroid: [-0.7, 0.05],
    style: 'matcher',
    bands: {},
    simulations: {},
  },
  {
    id: 'H',
    name: 'One-Shot Solver',
    color: '#c98a3c',
    blurb: 'Single submit, often correct or near-correct.',
    centroid: [0.05, -0.75],
    style: 'oneshot',
    bands: {},
    simulations: {},
  },
  {
    id: 'I',
    name: 'Copy-Paster',
    color: '#7b8fd9',
    blurb: 'Pastes snippets from forums; small edits between attempts.',
    centroid: [0.72, 0.25],
    style: 'plateau',
    bands: {},
    simulations: {},
  },
  {
    id: 'J',
    name: 'Hint Hunter',
    color: '#d97b7b',
    blurb: 'Follows hints closely; jumps after each nudge.',
    centroid: [-0.35, 0.82],
    style: 'climb',
    bands: {},
    simulations: {},
  },
  {
    id: 'K',
    name: 'Syntax Struggler',
    color: '#8fd97b',
    blurb: 'Logic is close but syntax errors cause regressions.',
    centroid: [0.48, 0.48],
    style: 'oscillate',
    bands: {},
    simulations: {},
  },
  {
    id: 'L',
    name: 'Late Bloomer',
    color: '#d9c07b',
    blurb: 'Flat early attempts, then a sudden breakthrough.',
    centroid: [-0.82, -0.35],
    style: 'climb',
    bands: {},
    simulations: {},
  }
);

// ---------------- generators (procedural fill for missing data) ----------------

function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function strHash(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function genPasses(style, maxPass, seed) {
  const r = mulberry32(seed);
  const clip = (v) => Math.max(0, Math.min(maxPass, Math.round(v)));
  switch (style) {
    case 'climb': {
      const n = 5 + Math.floor(r() * 2);
      const out = [];
      let p = Math.max(0, Math.floor(maxPass * 0.18));
      for (let i = 0; i < n; i++) {
        out.push(clip(p));
        p += 0.5 + r() * 1.2;
        if (i === n - 1) p = maxPass;
      }
      return out;
    }
    case 'quit':
      return [0, clip(1 + r())];
    case 'oscillate': {
      const n = 5 + Math.floor(r() * 2);
      const out = [];
      let p = Math.floor(maxPass * 0.4);
      for (let i = 0; i < n; i++) {
        out.push(clip(p));
        p += (i % 2 === 0 ? 1 : -1) * (1 + Math.floor(r() * 2.5));
      }
      return out;
    }
    case 'plateau': {
      const flat = Math.max(1, Math.floor(maxPass * 0.22));
      return [flat, flat, flat, flat + 1, maxPass].map(clip);
    }
    case 'brute': {
      const n = 7 + Math.floor(r() * 2);
      const out = [];
      let p = Math.floor(maxPass * 0.25);
      for (let i = 0; i < n; i++) {
        out.push(clip(p));
        p += Math.floor(r() * 3) - 1;
      }
      out[n - 1] = clip(maxPass - Math.floor(r() * 1.5));
      return out;
    }
    case 'gamer':
      return [Math.floor(maxPass * 0.6), maxPass - 1, Math.floor(maxPass * 0.4), maxPass].map(clip);
    case 'matcher':
      return [Math.floor(maxPass * 0.6), maxPass - 1, maxPass].map(clip);
    case 'oneshot':
      return [clip(maxPass - Math.floor(r() * 1.4))];
    default:
      return [0];
  }
}

function genBandFromPasses(passes, maxPass, style) {
  const spreadByStyle = {
    climb: 0.8, quit: 0.4, oscillate: 1.6, plateau: 0.9,
    brute: 1.5, gamer: 1.2, matcher: 0.6, oneshot: 0.4,
  };
  const spread = spreadByStyle[style] ?? 1.0;
  return passes.map((p, i) => ({
    attempt: i + 1,
    q1: Math.max(0, +(p - spread).toFixed(2)),
    q3: Math.min(maxPass, +(p + spread).toFixed(2)),
  }));
}

function genSimsFromPasses(arch, qid, passes) {
  return passes.map((p, i) => ({
    attempt: i + 1,
    passed: p,
    note: `${arch.name} · attempt ${i + 1} — generated trace.`,
    code: `# ${arch.name} attempting ${qid.toUpperCase()} (attempt ${i + 1})\n# generated sample — replace with real submission\npass`,
  }));
}

export function getQuestion(qid) {
  return questions.find((x) => x.id === qid);
}

export function isMessyTrajectoryQuestion(qid) {
  return Boolean(getQuestion(qid)?.messyTrajectories);
}

const _sharedTrajByQ = {};
export function getSharedChartTrajectory(qid) {
  if (!_sharedTrajByQ[qid]) {
    const q = getQuestion(qid);
    if (!q?.messyTrajectories) return null;
    const passes = genPasses('climb', q.testCases, strHash('shared-traj:' + qid));
    _sharedTrajByQ[qid] = passes.map((passed, i) => ({ attempt: i + 1, passed }));
  }
  return _sharedTrajByQ[qid];
}

const _messyTrajByKey = {};
export function getMessyChartTrajectory(qid, archetypeId) {
  const key = `${qid}:${archetypeId}`;
  if (!_messyTrajByKey[key]) {
    const base = getSharedChartTrajectory(qid);
    const q = getQuestion(qid);
    if (!base || !q) return null;
    const rand = mulberry32(strHash(`messy-traj:${qid}:${archetypeId}`));
    const maxPass = q.testCases;
    let prev = 0;
    _messyTrajByKey[key] = base.map((t) => {
      const delta = t.passed - prev;
      const wobble = (rand() - 0.5) * 1.35;
      const jitteredDelta = delta + wobble;
      const passed = Math.max(prev - 1, Math.min(maxPass, Math.round(prev + jitteredDelta)));
      prev = passed;
      return { attempt: t.attempt, passed };
    });
  }
  return _messyTrajByKey[key];
}

const _sharedBandByQ = {};
export function getSharedChartBand(qid) {
  if (!_sharedBandByQ[qid]) {
    const traj = getSharedChartTrajectory(qid);
    const q = getQuestion(qid);
    if (!traj || !q) return null;
    _sharedBandByQ[qid] = traj.map((t) => ({
      attempt: t.attempt,
      q1: Math.max(0, +(t.passed - 0.12).toFixed(2)),
      q3: Math.min(q.testCases, +(t.passed + 0.12).toFixed(2)),
    }));
  }
  return _sharedBandByQ[qid];
}

const _messyBandByKey = {};
export function getMessyChartBand(qid, archetypeId) {
  const key = `${qid}:${archetypeId}`;
  if (!_messyBandByKey[key]) {
    const traj = getMessyChartTrajectory(qid, archetypeId);
    const q = getQuestion(qid);
    if (!traj || !q) return null;
    const rand = mulberry32(strHash(`messy-band:${qid}:${archetypeId}`));
    const spread = 0.55 + rand() * 0.75;
    _messyBandByKey[key] = traj.map((t) => ({
      attempt: t.attempt,
      q1: Math.max(0, +(t.passed - spread).toFixed(2)),
      q3: Math.min(q.testCases, +(t.passed + spread).toFixed(2)),
    }));
  }
  return _messyBandByKey[key];
}

export function getMessyChartJitter(qid, archetypeId, attempt, axis) {
  const rand = mulberry32(strHash(`messy-jitter:${qid}:${archetypeId}:${attempt}:${axis}`));
  return (rand() - 0.5) * (axis === 'x' ? 10 : 14);
}

// Public helpers — these are the only way callers should read sim/band data.
export function getArchetypesFor(qid) {
  const q = questions.find((x) => x.id === qid);
  if (!q) return [];
  const ids = q.archetypeIds || archetypes.map((a) => a.id);
  return ids.map((id) => archetypes.find((a) => a.id === id)).filter(Boolean);
}

export function getSimulations(arch, qid) {
  if (arch.simulations?.[qid]) return arch.simulations[qid];
  const q = questions.find((x) => x.id === qid);
  if (!q) return [];
  const passes = genPasses(arch.style || 'climb', q.testCases, strHash(arch.id + ':' + qid));
  const sims = genSimsFromPasses(arch, qid, passes);
  arch.simulations = arch.simulations || {};
  arch.simulations[qid] = sims;
  return sims;
}

export function getBand(arch, qid) {
  if (arch.bands?.[qid]) return arch.bands[qid];
  const sims = getSimulations(arch, qid);
  const q = questions.find((x) => x.id === qid);
  const band = genBandFromPasses(sims.map((s) => s.passed), q?.testCases ?? 5, arch.style || 'climb');
  arch.bands = arch.bands || {};
  arch.bands[qid] = band;
  return band;
}

// Members are now per-question — each question gets its own cluster scatter
// so RightView can show meaningfully different clusterings.
function clampPos(v) {
  return Math.max(-0.96, Math.min(0.96, v));
}

function pointInPolygon(point, polygon) {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function polygonCentroid(polygon) {
  const x = polygon.reduce((s, p) => s + p[0], 0) / polygon.length;
  const y = polygon.reduce((s, p) => s + p[1], 0) / polygon.length;
  return [x, y];
}

function randomPointNearPolygon(polygon, rand, spill = 0.18) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of polygon) {
    minX = Math.min(minX, p[0]);
    maxX = Math.max(maxX, p[0]);
    minY = Math.min(minY, p[1]);
    maxY = Math.max(maxY, p[1]);
  }
  minX -= spill;
  maxX += spill;
  minY -= spill;
  maxY += spill;
  for (let i = 0; i < 48; i++) {
    const pt = [minX + rand() * (maxX - minX), minY + rand() * (maxY - minY)];
    if (pointInPolygon(pt, polygon)) return pt;
  }
  const [cx, cy] = polygonCentroid(polygon);
  return [cx + (rand() - 0.5) * 0.4, cy + (rand() - 0.5) * 0.4];
}

function buildCleanBoundaries(qid) {
  const archs = getArchetypesFor(qid);
  return Object.fromEntries(archs.map((a) => [a.id, defaultBoundary(a.centroid)]));
}

function buildChaoticBoundaries(qid) {
  const archs = getArchetypesFor(qid);
  const rand = mulberry32(strHash('bounds:messy:' + qid));
  const out = {};

  for (let idx = 0; idx < archs.length; idx++) {
    const a = archs[idx];
    const n = 9;
    const shift = [(rand() - 0.5) * 0.42, (rand() - 0.5) * 0.42];
    const cx = clampPos(a.centroid[0] + shift[0]);
    const cy = clampPos(a.centroid[1] + shift[1]);
    const baseR = 0.34 + rand() * 0.24;
    const pts = [];

    for (let i = 0; i < n; i++) {
      const theta = (i / n) * Math.PI * 2 - Math.PI / 2 + (rand() - 0.5) * 0.55;
      const r = baseR * (0.45 + rand() * 1.05);
      const squash = 0.62 + rand() * 0.78;
      pts.push([
        clampPos(cx + Math.cos(theta) * r),
        clampPos(cy + Math.sin(theta) * r * squash),
      ]);
    }

    if (rand() > 0.25 && archs.length > 1) {
      const other = archs[(idx + 1 + Math.floor(rand() * (archs.length - 1))) % archs.length];
      const pull = 0.18 + rand() * 0.28;
      for (let i = 0; i < pts.length; i++) {
        if (rand() > 0.35) {
          pts[i] = [
            clampPos(pts[i][0] + (other.centroid[0] - cx) * pull * rand()),
            clampPos(pts[i][1] + (other.centroid[1] - cy) * pull * rand()),
          ];
        }
      }
    }

    if (rand() > 0.55) {
      const spikeIdx = Math.floor(rand() * pts.length);
      const spike = 0.22 + rand() * 0.35;
      pts[spikeIdx] = [
        clampPos(pts[spikeIdx][0] + (rand() - 0.5) * spike),
        clampPos(pts[spikeIdx][1] + (rand() - 0.5) * spike),
      ];
    }

    out[a.id] = pts;
  }

  return out;
}

const _boundsByKey = {};
export function getInitialBoundaries(qid, messy = false) {
  const key = messy ? `${qid}:messy` : qid;
  if (!_boundsByKey[key]) {
    _boundsByKey[key] = messy ? buildChaoticBoundaries(qid) : buildCleanBoundaries(qid);
  }
  return _boundsByKey[key];
}

function buildMembersFor(qid, archs, messy = false) {
  const seed = strHash('members:' + qid + (messy ? ':messy' : ''));
  const rand = mulberry32(seed);
  const boundaries = messy ? getInitialBoundaries(qid, true) : null;
  const out = [];
  let id = 0;

  for (const a of archs) {
    const count = messy ? 95 : 12;
    const boundary = boundaries?.[a.id];
    const [bcx, bcy] = boundary ? polygonCentroid(boundary) : a.centroid;

    for (let i = 0; i < count; i++) {
      id++;
      let pos;
      if (messy && boundary) {
        const roll = rand();
        if (roll < 0.58) {
          pos = randomPointNearPolygon(boundary, rand, 0.08);
        } else if (roll < 0.78) {
          pos = randomPointNearPolygon(boundary, rand, 0.42);
        } else if (roll < 0.9) {
          const other = archs[Math.floor(rand() * archs.length)];
          const otherBoundary = boundaries[other.id];
          pos = randomPointNearPolygon(otherBoundary, rand, 0.25);
        } else {
          pos = [(rand() - 0.5) * 1.85, (rand() - 0.5) * 1.85];
        }
      } else if (messy) {
        pos = [
          bcx + (rand() - 0.5) * 1.25,
          bcy + (rand() - 0.5) * 1.25,
        ];
      } else {
        pos = [
          a.centroid[0] + (rand() - 0.5) * 0.34,
          a.centroid[1] + (rand() - 0.5) * 0.34,
        ];
      }
      out.push({
        id: `${qid}-m${id}`,
        archetype: a.id,
        pos: [clampPos(pos[0]), clampPos(pos[1])],
      });
    }
  }
  return out;
}

const _membersByQ = {};
export function getMembers(qid, messy = false) {
  const key = messy ? `${qid}:messy` : qid;
  if (!_membersByQ[key]) {
    _membersByQ[key] = buildMembersFor(qid, getArchetypesFor(qid), messy);
  }
  return _membersByQ[key];
}

// Backwards-compat default export (used by older code paths that still expect a flat list)
export const members = getMembers('q1');

export function defaultBoundary(centroid, r = 0.32) {
  const n = 6;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const theta = (i / n) * Math.PI * 2 - Math.PI / 2;
    pts.push([centroid[0] + Math.cos(theta) * r, centroid[1] + Math.sin(theta) * r * 0.85]);
  }
  return pts;
}
