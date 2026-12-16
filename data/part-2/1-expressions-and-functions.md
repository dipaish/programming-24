---
path: '/part-2/1-expressions-and-functions'
title: 'Expressions and functions'
hidden: false
---

<text-box variant='learningObjectives' name='Learning objectives'>

After this section

- You will know the difference between a statement and an expression
- You will know what it means to call a function, and what arguments and return values are
- You will know what Python's built-in functions are and where to find the official list of them
- You will be able to use the built-in functions `len`, `max`, `min`, `abs` and `round`

</text-box>

In Part 1 you wrote many programs. This section gives names to the pieces they were made of. The names matter because programmers, documentation and AI assistants use them all the time: "the function returns a value", "this expression evaluates to `True`". Once you know the words, explanations become much easier to follow.

## Statements and expressions

A **statement** is a complete instruction, usually one line: it _does_ something. Storing a value in a variable, printing and an `if` are all statements.

An **expression** is a piece of code that _has a value_. Python works out, or _evaluates_, the expression to get that value:

| Expression | Value | Type |
|------------|-------|------|
| `2 + 3` | `5` | `int` |
| `7 / 2` | `3.5` | `float` |
| `"AI" + " model"` | `"AI model"` | `str` |
| `battery < 20` (when `battery` is 15) | `True` | `bool` |
| `battery` (when `battery` is 15) | `15` | `int` |

The last row shows that a variable on its own is also an expression: its value is whatever the variable holds.

Expressions are the parts of statements that get evaluated. In the statement below, `speed * hours` is an expression. Python evaluates it first, and the statement then stores the value in `distance`:

```python
speed = 80
hours = 2.5
distance = speed * hours
print(distance)
```

<sample-output>

200.0

</sample-output>

Wherever Python expects a value, you can write any expression of the right type: a number, a variable, a calculation, or a combination. That is why `print(speed * hours)` works just as well as `print(distance)`.

## Calling a function

A **function** is a named piece of code that does a particular job. You have already used several: `print`, `input`, `int`, `float`, `str` and `type`. Using a function is called _calling_ it, and you do it by writing its name followed by parentheses.

The values inside the parentheses are the **arguments**. They are the information the function needs for its job:

```python
print("Scanning", 3, "rooms")
```

Here `print` is called with three arguments: `"Scanning"`, `3` and `"rooms"`.

## Return values

Many functions give back a result. This is called the function's **return value**, and a function call that returns a value is itself an expression:

```python
answer = input("Model name: ")
number = int("42")
kind = type(3.5)
```

- `input` returns the text the user typed.
- `int` returns the number it made from its argument.
- `type` returns the type of its argument.

Because a function call is an expression, you can use it anywhere a value fits, even as the argument of another function. Python evaluates the innermost call first:

```python
print(int(input("How many drones? ")) * 2)
```

<sample-output>

How many drones? **4**
8

</sample-output>

First `input` returns `"4"`, then `int` turns it into `4`, then `4 * 2` is evaluated, and finally `print` shows `8`.

## Built-in functions

Every function you have used so far is a **built-in function**. Built-in functions come with Python itself: they are always available, and you can use them in any program without installing or importing anything. Python has about 70 of them.

You don't need to remember them all. Programmers look them up when they need them, and so can you. The official list, with a description of every function, is in the Python documentation:

**[Built-in Functions – Python documentation](https://docs.python.org/3/builtins/functions.html)**

Here are the built-in functions you have met so far, and a few new ones:

| Function | What it returns | Example | Value |
|----------|-----------------|---------|-------|
| `print` | nothing; it shows its arguments | `print("Hi")` | |
| `input` | the text the user types | `input("Name: ")` | what the user typed |
| `int` | a whole number | `int("42")` | `42` |
| `float` | a decimal number | `float("2.5")` | `2.5` |
| `str` | a string | `str(42)` | `"42"` |
| `type` | the type of a value | `type(3.5)` | `<class 'float'>` |
| `len` | the length of a string | `len("robot")` | `5` |
| `max` | the largest argument | `max(12, 48, 7)` | `48` |
| `min` | the smallest argument | `min(12, 48, 7)` | `7` |
| `abs` | the absolute value | `abs(-3)` | `3` |
| `round` | a rounded number | `round(2.718, 2)` | `2.72` |

`len` counts every character in a string, including spaces and punctuation. Chat tools use the same idea to check that a message isn't too long:

```python
message = input("Message for the assistant: ")
length = len(message)

print(f"Your message has {length} characters.")
print(f"The longer of this and the 20-character limit: {max(length, 20)}")
print(f"The shorter one: {min(length, 20)}")
```

<sample-output>

Message for the assistant: **Hello, robot!**
Your message has 13 characters.
The longer of this and the 20-character limit: 20
The shorter one: 13

</sample-output>

Later in the course you'll use more built-in functions, such as `sum` and `sorted`, and in Part 4 you'll learn to [write functions of your own](/part-4/4-defining-functions).

<text-box variant='hint' name='Looking up a function'>

There are three quick ways to find out what a built-in function does:

- **The official documentation.** Each function on the [Built-in Functions](https://docs.python.org/3/builtins/functions.html) page has a short description and its arguments. The documentation is always correct for your Python version.
- **`help`.** `help` is a built-in function too. In the `>>>` console, `help(round)` shows the description of `round`. Press **q** to leave the help text.
- **An AI assistant.** "What does Python's `max` function do? Give two examples" usually gets a good answer. If the answer and the documentation disagree, trust the documentation.

</text-box>

## Using `abs` and `round`


Two built-in functions are especially useful with numbers. `abs` returns the _absolute value_ of a number, that is, the number without its minus sign. It is useful when only the size of a difference matters, not its direction:

```python
target_temperature = 21
measured = 18.5

difference = abs(measured - target_temperature)
print(f"Off by {difference} degrees")
```

<sample-output>

Off by 2.5 degrees

</sample-output>

`round` rounds a number. With one argument it rounds to a whole number, and the optional second argument says how many decimals to keep:

```python
confidence = 0.87654
print(round(confidence))
print(round(confidence, 2))
print(round(confidence * 100, 1))
```

<sample-output>

1
0.88
87.7

</sample-output>

`round` has one surprise. When a number is exactly halfway, Python rounds to the nearest **even** number, so both 3.5 and 4.5 become 4:

```python
print(round(3.5))
print(round(4.5))
```

<sample-output>

4
4

</sample-output>

This is called _banker's rounding_, and it avoids always rounding halves upwards, which would make long sums of rounded numbers slightly too big. It's a good example of something an AI assistant might get wrong if you ask it what `round(4.5)` returns: test such details in Python instead of trusting any explanation, human or AI.

<text-box variant='hint' name='Functions that return nothing'>

`print` shows its arguments on the screen, but it doesn't return a useful value. Technically it returns the special value `None`, which means "nothing". You will meet `None` again later in the course.

</text-box>

## Keywords

Some words have a fixed meaning in Python and can't be used as variable names. They are called **keywords**. You already know `if`, `True` and `False`. In this part you'll learn `else`, `elif`, `and`, `or`, `not`, `while`, `break` and `continue`. Editors usually show keywords in their own colour, which also helps you spot a typo: if `whlie` isn't coloured like `while`, it isn't a keyword.

<text-box variant='hint' name='Try it yourself'>

Ask an AI assistant to explain the difference between a statement and an expression, with two examples of each. Check its examples in the Python panel: does each expression really have a value?

Then open the [Built-in Functions](https://docs.python.org/3/builtins/functions.html) page and find `round`. Read what it says about numbers that are exactly halfway, predict what `print(round(2.5))` prints, and run it.

</text-box>
