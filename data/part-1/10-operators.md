---
path: "/part-1/10-operators"
title: "Operators"
hidden: false
---

<text-box variant='learningObjectives' name="Learning objectives">

After this section

- You will be able to calculate with Python's arithmetic operators
- You will know what type of value each calculation gives
- You will be able to update a variable with `+=` and other assignment operators
- You will know the comparison operators

</text-box>

Behind every AI model, game engine and navigation system there is a huge amount of arithmetic. In Python, calculations are written with _operators_.

## Arithmetic operators

| Operator | Meaning | Example | Result |
|:--------:|---------|---------|--------|
| `+` | addition | `7 + 5` | `12` |
| `-` | subtraction | `7 - 9.5` | `-2.5` |
| `*` | multiplication | `7 * 5` | `35` |
| `/` | division | `7 / 2` | `3.5` |
| `//` | whole-number division | `7 // 2` | `3` |
| `%` | remainder (modulo) | `7 % 2` | `1` |
| `**` | power | `7 ** 2` | `49` |

In a calculation, the values are called _operands_ and the symbols between them _operators_:

![The calculation price * 3 + shipping. The values price, 3 and shipping are labelled operands, and the symbols * and + are labelled operators.](operands-and-operators.svg)

## Order of operations

Python follows the same order as mathematics: powers first, then multiplication and division, and finally addition and subtraction. Parentheses change the order:

```python
print(10 - 2 * 3)
print((10 - 2) * 3)
print(2 * 3 ** 2)
```

<sample-output>

4
24
18

</sample-output>

When in doubt, add parentheses. They never hurt, and they make your intention clear to anyone reading the code, people and AI tools alike.

## The type of the result

The types of the operands decide the type of the result:

- an integer and an integer give an integer: `7 + 5` is `12`;
- if either operand is a float, the result is a float: `7 + 5.0` is `12.0`;
- division `/` always gives a float, even for whole numbers: `8 / 2` is `4.0`.

Here is a calculation with floats. How long does a radio message take to reach a rover on Mars?

```python
# Distance from Earth to Mars when the planets are close to each other
distance_km = 78_000_000
speed_of_light_km_s = 300_000

seconds = distance_km / speed_of_light_km_s
minutes = seconds / 60

print(f"A message takes {seconds} seconds, or {minutes} minutes, to reach Mars.")
```

<sample-output>

A message takes 260.0 seconds, or 4.333333333333333 minutes, to reach Mars.

</sample-output>

Underscores inside a number just make it easier to read: `78_000_000` is the same number as `78000000`. And the delay explains why a rover on Mars can't be driven with a joystick from Earth: every command arrives minutes late, so the rover has to make many decisions on its own. That's what [if statements](/part-1/11-if-statements) are for.

## Whole-number division and remainder

The operator `//` divides and drops the decimals, and `%` gives what is left over. Together they split something into whole pieces:

```python
minutes = 135

hours = minutes // 60
left_over = minutes % 60

print(f"{minutes} minutes is {hours} h {left_over} min")
```

<sample-output>

135 minutes is 2 h 15 min

</sample-output>

The remainder is useful more often than you might think. For example, a number is even exactly when `number % 2` is `0`.

## Assignment operators

Updating a variable based on its old value is very common. Suppose an AI service costs 2 cents per question, and you want to add up a few days of questions:

```python
total = 0

total = total + int(input("Questions on Monday: "))
total = total + int(input("Questions on Tuesday: "))
total = total + int(input("Questions on Wednesday: "))

print(f"{total} questions cost {total * 2} cents.")
```

<sample-output>

Questions on Monday: **40**
Questions on Tuesday: **25**
Questions on Wednesday: **31**
96 questions cost 192 cents.

</sample-output>

In mathematics, `total = total + ...` would be nonsense, but in Python it is an instruction: take the current value of `total`, add the new number, and store the result back in `total`.

Python has a shorter way to write this, `+=`. The program below does exactly the same as the one above:

```python
total = 0

total += int(input("Questions on Monday: "))
total += int(input("Questions on Tuesday: "))
total += int(input("Questions on Wednesday: "))

print(f"{total} questions cost {total * 2} cents.")
```

Each arithmetic operator has a shortcut like this:

| Shortcut | Same as |
|----------|---------|
| `x += 3` | `x = x + 3` |
| `x -= 3` | `x = x - 3` |
| `x *= 3` | `x = x * 3` |
| `x /= 3` | `x = x / 3` |

## Comparison operators

Comparison operators compare two values. The answer is always `True` or `False`:

| Operator | Meaning | Example |
|:--------:|---------|---------|
| `==` | equal to | `code == 1234` |
| `!=` | not equal to | `status != "ready"` |
| `<` | less than | `battery < 20` |
| `<=` | less than or equal to | `speed <= 30` |
| `>` | greater than | `temperature > 25` |
| `>=` | greater than or equal to | `age >= 18` |

```python
battery = 15
print(battery < 20)
print(battery == 100)
```

<sample-output>

True
False

</sample-output>

Be careful with `=` and `==`. One equals sign stores a value in a variable; two equals signs ask whether two values are equal. In the next section you'll use comparisons to make your programs decide what to do.

<text-box variant='hint' name='Try it yourself'>

Write a program that asks for a number of seconds and prints it in minutes and seconds, for example `200 seconds is 3 min 20 s`. Use `//` and `%`.

</text-box>
