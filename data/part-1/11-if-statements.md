---
path: "/part-1/11-if-statements"
title: "If statements"
hidden: false
---

<text-box variant='learningObjectives' name="Learning objectives">

After this section

- You will be able to make a program choose what to do with an `if` statement
- You will be able to compare values with comparison operators
- You will know how indentation forms a block of code
- You will know what Boolean values are

</text-box>

The programs so far have run every line, every time. Real programs make decisions. A delivery robot stops when something is in its way. A phone unlocks only for the right face. A thermostat turns the heating on only when the room is cold.

In Python, decisions are made with the `if` statement.

## The `if` statement

This program is part of the controller of a delivery robot. It asks how far away the nearest obstacle is, and brakes if the obstacle is too close:

```python
distance = int(input("Distance to obstacle (cm): "))

if distance < 50:
    print("Obstacle ahead!")
    print("Braking.")

print("Scan complete.")
```

When the obstacle is close, all three lines are printed:

<sample-output>

Distance to obstacle (cm): **30**
Obstacle ahead!
Braking.
Scan complete.

</sample-output>

When the path is clear, the two indented lines are skipped:

<sample-output>

Distance to obstacle (cm): **200**
Scan complete.

</sample-output>

The line `if distance < 50:` is the _condition_. The indented lines below it form a _block_, and the block is run only when the condition is true. After the block, the program continues with the next line that is not indented, whether the condition was true or not.

![A flow chart. The program first reads distance, then checks the condition distance < 50. If it is true, the program prints Obstacle ahead! and Braking. If it is false, it skips them. Both paths then print Scan complete.](if-statement-flow.svg)

## The colon and the indentation

Two small details make an `if` statement work:

1. The condition line ends with a colon `:`.
2. The lines of the block are indented, that is, moved to the right by the same amount. The standard is **four spaces**.

Leave out the colon and Python refuses to run the program:

```python
distance = 30

if distance < 50
    print("Obstacle ahead!")
```

<sample-output>

<pre>
  File "program.py", line 3
    if distance < 50
                    ^
SyntaxError: expected ':'
</pre>

</sample-output>

Indentation is not just decoration in Python. It is how Python knows which lines belong to the block. Compare these two programs, which differ only by the indentation of the last line:

```python
battery = 85

if battery < 20:
    print("Battery low.")
    print("Returning to the charging station.")
```

```python
battery = 85

if battery < 20:
    print("Battery low.")
print("Returning to the charging station.")
```

In the first program both lines belong to the block. The battery is at 85, so the condition is false and nothing is printed. In the second program the last line is outside the block, so it is printed every time, even with an almost full battery. That's a bug: the drone would fly home for no reason. Try both with the **Try it** button, and then change the battery to 15.

<text-box variant="hint" name="Indenting in practice">

- In the editors on these pages, in VS Code and in Codespaces, pressing **Tab** inserts four spaces, and **Shift + Tab** removes them.
- After you type a colon and press **Enter**, most editors indent the next line automatically. To end the block, press **Backspace** at the start of the line to move back to the left.
- Don't mix tabs and spaces in the same block. If Python complains with an `IndentationError`, check that every line of the block starts in exactly the same column.

</text-box>

## Comparing values

A condition is usually a comparison made with one of the [comparison operators](/part-1/10-operators) `==`, `!=`, `<`, `<=`, `>` and `>=`. Remember: `=` stores a value, while `==` asks whether two values are equal.

Conditions work with strings too. This smart door opens only for one passphrase:

```python
passphrase = input("Say the passphrase: ")

if passphrase == "open sesame":
    print("Voice recognised.")
    print("Welcome home!")

if passphrase != "open sesame":
    print("Access denied.")
```

<sample-output>

Say the passphrase: **open sesame**
Voice recognised.
Welcome home!

</sample-output>

<sample-output>

Say the passphrase: **Open Sesame**
Access denied.

</sample-output>

As the second run shows, string comparison is exact: capital letters count.

A program can contain several `if` statements one after another. Each is checked separately:

```python
temperature = int(input("Room temperature: "))

if temperature < 19:
    print("Turning the heating on.")

if temperature > 24:
    print("Turning the cooling on.")

if temperature == 21:
    print("Perfect. Doing nothing.")
```

<sample-output>

Room temperature: **17**
Turning the heating on.

</sample-output>

<sample-output>

Room temperature: **21**
Perfect. Doing nothing.

</sample-output>

<sample-output>

Room temperature: **22**

</sample-output>

With 22 none of the conditions is true, so the program prints nothing. In [Part 2](/part-2/3-if-elif-else) you'll learn `else` and `elif`, which make it easy to cover every case.

## Boolean values

Every condition has a value: it is either `True` or `False`. These two values are called _Boolean values_, after the 19th-century mathematician George Boole, whose logic is still the basis of every computer chip. In Python their type is `bool`.

You can store the result of a comparison in a variable, just like the result of a calculation:

```python
battery = 15
needs_charging = battery < 20

print(needs_charging)

if needs_charging:
    print("Heading to the charger.")
```

<sample-output>

True
Heading to the charger.

</sample-output>

The words `True` and `False` can also be written directly in the code. Note the capital first letter:

```python
autopilot = True

if autopilot:
    print("Autopilot is on. Hands off the wheel.")
```

<sample-output>

Autopilot is on. Hands off the wheel.

</sample-output>

A Boolean variable with a clear name, such as `needs_charging` or `autopilot`, makes the condition read almost like plain English. That helps people understand your code, and it also helps when you ask an AI assistant to review it.

<text-box variant="hint" name="Decisions and AI">

Even the most advanced AI systems end up making decisions with simple comparisons like these. A self-driving car's software may use complex models to estimate how far away a pedestrian is, but in the end there is a rule such as "if the distance is below a safety limit, brake". Getting those rules right, and testing them with every kind of input, is a big part of what programmers do.

</text-box>

<text-box variant='hint' name='Try it yourself'>

Write a program for a robotaxi service. It asks for the number of passengers and stores the comparison `passengers > 4` in a Boolean variable called `needs_big_taxi`. Print the variable, and if it is `True`, also print `Sending a larger vehicle.`

</text-box>
