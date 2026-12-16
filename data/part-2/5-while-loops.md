---
path: '/part-2/5-while-loops'
title: 'While loops'
hidden: false
---

<text-box variant='learningObjectives' name='Learning objectives'>

After this section

- You will know what a loop is
- You will be able to repeat code with a `while True` loop and leave it with `break`
- You will be able to skip to the next round with `continue`
- You will be able to count and add up values in a loop

</text-box>

Many programs repeat the same thing over and over. A chatbot keeps answering until you close it. A robot vacuum keeps cleaning until the battery runs low. A server keeps waiting for the next request for months. Repeating code is done with a _loop_.

## `while True` and `break`

The loop `while True:` repeats its block forever, from the first indented line to the last and then back to the start. The statement `break` jumps out of the loop, and the program continues from the first line after the loop:

```python
print("Assistant: Hi! Type 'bye' to end the chat.")

while True:
    message = input("You: ")
    if message == "bye":
        break
    print("Assistant: Interesting! Tell me more.")

print("Assistant: Goodbye!")
```

<sample-output>

Assistant: Hi! Type 'bye' to end the chat.
You: **I'm learning Python**
Assistant: Interesting! Tell me more.
You: **Loops are fun**
Assistant: Interesting! Tell me more.
You: **bye**
Assistant: Goodbye!

</sample-output>

This little program has the same basic shape as every chat program, including real AI assistants: wait for a message, answer it, repeat. The difference is how clever the answer is.

Notice that the line `print("Assistant: Goodbye!")` is not indented, so it is outside the loop. It runs once, after `break`.

## Counting with a helper variable

Loops often need a _helper variable_ that keeps track of something across the rounds. A counter starts at 0 before the loop and grows by one in every round:

```python
count = 0

while True:
    command = input("Command for the robot: ")
    if command == "stop":
        break
    count += 1
    print(f"Executing command {count}: {command}")

print(f"The robot executed {count} commands.")
```

<sample-output>

Command for the robot: **forward**
Executing command 1: forward
Command for the robot: **turn left**
Executing command 2: turn left
Command for the robot: **stop**
The robot executed 2 commands.

</sample-output>

The counter must be created **before** the loop. If `count = 0` were inside the loop, it would be reset to zero in every round.

## Adding up values

The same idea works for a running total. This program adds up the energy used by a delivery robot's trips until the user types `done`:

```python
total = 0

while True:
    answer = input("Energy used on the trip (Wh), or done: ")
    if answer == "done":
        break
    total += int(answer)

print(f"Total energy used: {total} Wh")
```

<sample-output>

Energy used on the trip (Wh), or done: **120**
Energy used on the trip (Wh), or done: **95**
Energy used on the trip (Wh), or done: **143**
Energy used on the trip (Wh), or done: **done**
Total energy used: 358 Wh

</sample-output>

The answer is converted into a number only after the check for `done`, because `int("done")` would crash the program.

## Skipping a round: `continue`

`continue` jumps straight back to the start of the loop and skips the rest of the current round. Here it is used to ignore readings that are clearly broken:

```python
total = 0

while True:
    answer = input("Energy used on the trip (Wh), or done: ")
    if answer == "done":
        break
    energy = int(answer)
    if energy < 0:
        print("Ignoring an impossible reading.")
        continue
    total += energy

print(f"Total energy used: {total} Wh")
```

<sample-output>

Energy used on the trip (Wh), or done: **120**
Energy used on the trip (Wh), or done: **-40**
Ignoring an impossible reading.
Energy used on the trip (Wh), or done: **95**
Energy used on the trip (Wh), or done: **done**
Total energy used: 215 Wh

</sample-output>

## Building text in a loop

The `+` operator can also add to a string in a loop, one piece at a time:

```python
route = "Start"

while True:
    stop = input("Next stop (empty to finish): ")
    if stop == "":
        break
    route = route + " -> " + stop

print(route)
```

<sample-output>

Next stop (empty to finish): **Warehouse**
Next stop (empty to finish): **Library**
Next stop (empty to finish): **Station**
Next stop (empty to finish):
Start -> Warehouse -> Library -> Station

</sample-output>

When the user just presses Enter, `input` returns an empty string `""`, which ends the loop here.

## Infinite loops

If a `while True` loop never reaches `break`, it runs forever. This is called an _infinite loop_:

```python
count = 0

while True:
    count += 1
    if count == 0:
        break
```

`count` only grows, so it is never 0 again and the loop never ends. On these pages the Python panel stops a program that runs for more than a few seconds. In a terminal, press **Ctrl + C** to stop a program that is stuck.

AI coding agents can get stuck in a loop of their own: try something, fail, try the same thing again. That is one reason why programmers keep an eye on their agents, as you read in [Coding with AI tools](/part-1/2-coding-with-ai).

## Debugging loops

Loops are where many bugs hide, because the same lines run many times with different values. A debugging print inside the loop shows what happens in every round:

```python
total = 0

while True:
    answer = input("Energy used on the trip (Wh), or done: ")
    if answer == "done":
        break
    total = int(answer)
    print("DEBUG total:", total)

print(f"Total energy used: {total} Wh")
```

<sample-output>

Energy used on the trip (Wh), or done: **120**
DEBUG total: 120
Energy used on the trip (Wh), or done: **95**
DEBUG total: 95
Energy used on the trip (Wh), or done: **done**
Total energy used: 95 Wh

</sample-output>

The debugging print reveals the bug at once: the total never grows, it is just replaced by the latest trip. The line should be `total += int(answer)`. [Python Tutor](https://pythontutor.com/python-compiler.html#mode=edit), from the [Debugging](/part-2/2-debugging) section, is another good way to watch a loop run round by round.

In Part 4 you'll learn to write loops that stop by themselves when a condition becomes false, without `break`.

<text-box variant='hint' name='Try it yourself'>

Write a simple "AI quota" program. The user has 1000 tokens to spend. The program keeps asking how many tokens the next question uses and prints how many are left. When the user types `0`, or the tokens run out, the program prints `Quota used` or `Session ended` and stops. What should happen if a question needs more tokens than are left?

</text-box>
