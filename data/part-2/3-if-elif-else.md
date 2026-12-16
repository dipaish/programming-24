---
path: '/part-2/3-if-elif-else'
title: 'If, elif and else'
hidden: false
---

<text-box variant='learningObjectives' name='Learning objectives'>

After this section

- You will be able to choose between two alternatives with `else`
- You will be able to choose between many alternatives with `elif`
- You will know why the order of the branches matters
- You will be able to use the remainder operator `%` in conditions

</text-box>

In Part 1, each `if` was checked on its own. Often, though, a program has to choose exactly **one** of several alternatives. That's what `else` and `elif` are for.

## Two alternatives: `else`

An `else` block runs when the condition of the `if` is false. Exactly one of the two blocks runs, never both and never neither:

```python
passphrase = input("Say the passphrase: ")

if passphrase == "open sesame":
    print("Voice recognised. Welcome home!")
else:
    print("Access denied.")

print("Door controller ready.")
```

<sample-output>

Say the passphrase: **open sesame**
Voice recognised. Welcome home!
Door controller ready.

</sample-output>

<sample-output>

Say the passphrase: **hello**
Access denied.
Door controller ready.

</sample-output>

The `else` is written at the same indentation as its `if`, followed by a colon. It has no condition of its own: it simply covers every case the `if` didn't.

## Many alternatives: `elif`

`elif` is short for "else if". It adds a new condition that is checked only if all the conditions above it were false. You can have as many `elif` branches as you need, and an optional `else` at the end catches everything that is left.

AI systems often attach a _confidence score_ to their answers: a number between 0 and 1 that tells how sure the model is. A photo-moderation service might act on the score like this:

```python
confidence = float(input("Model confidence (0-1): "))

if confidence >= 0.9:
    print("Label accepted automatically.")
elif confidence >= 0.6:
    print("Sent to a human for review.")
else:
    print("Label rejected.")
```

<sample-output>

Model confidence (0-1): **0.95**
Label accepted automatically.

</sample-output>

<sample-output>

Model confidence (0-1): **0.7**
Sent to a human for review.

</sample-output>

<sample-output>

Model confidence (0-1): **0.3**
Label rejected.

</sample-output>

Python checks the conditions from top to bottom and runs the block of the **first** condition that is true. After that it skips the rest of the chain, even if later conditions would also be true.

![A flow chart of an if, elif and else chain. If confidence is at least 0.9, the label is accepted. Otherwise, if confidence is at least 0.6, it is sent to a human. Otherwise it is rejected. Exactly one of the three actions runs, and then the program continues.](if-elif-else-flow.svg)

This is also why the human review is safe in the middle of the chain. The condition `confidence >= 0.6` would be true for 0.95 too, but by then the first branch has already been chosen.

## The order matters

Because only the first true branch runs, putting the branches in the wrong order gives wrong results without any error message. Here the two conditions have been swapped:

```python
confidence = 0.95

if confidence >= 0.6:
    print("Sent to a human for review.")
elif confidence >= 0.9:
    print("Label accepted automatically.")
```

<sample-output>

Sent to a human for review.

</sample-output>

Now even a very confident answer goes to a human, and the "accepted" branch can never run. A good rule when the conditions are limits on the same number: with `>=` or `>`, start from the highest limit; with `<=` or `<`, start from the lowest.

## `if` chains or separate `if`s?

Compare a chain with separate `if` statements:

```python
temperature = 30

if temperature > 25:
    print("Warm")
elif temperature > 15:
    print("Mild")
```

<sample-output>

Warm

</sample-output>

```python
temperature = 30

if temperature > 25:
    print("Warm")
if temperature > 15:
    print("Mild")
```

<sample-output>

Warm
Mild

</sample-output>

Use a chain with `elif` when the alternatives exclude each other and exactly one should happen. Use separate `if` statements when each check is independent and several of them may apply.

## Even and odd with `%`

The remainder operator `%`, from the section on [operators](/part-1/10-operators), is very useful in conditions. A number is divisible by another when the remainder is 0:

```python
frame = int(input("Frame number: "))

if frame % 10 == 0:
    print("Saving a snapshot of this frame.")
else:
    print("Processing frame.")
```

<sample-output>

Frame number: **120**
Saving a snapshot of this frame.

</sample-output>

<sample-output>

Frame number: **121**
Processing frame.

</sample-output>

A video analysis program might use exactly this kind of rule to save every tenth frame. In the same way, `number % 2 == 0` is true exactly when `number` is even.

<text-box variant='hint' name='Try it yourself'>

A smart speaker decides how loud to talk based on the noise level of the room in decibels. Write a program that asks for the noise level and prints `Whisper mode` below 30, `Normal voice` from 30 up to 69, and `Loud voice` at 70 and above. Test it with the limit values 29, 30, 69 and 70.

</text-box>
