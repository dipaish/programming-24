---
path: "/part-1/8-data-types"
title: "Data types and casting"
hidden: false
---

<text-box variant='learningObjectives' name='Learning objectives'>

After this section

- You will know the data types `str`, `int`, `float` and `bool`
- You will be able to check the type of a value
- You will know why types matter and what a `TypeError` is
- You will be able to convert values from one type to another

</text-box>

## The basic data types

Every value in Python has a _data type_. The type tells Python what kind of value it is and what can be done with it. These are the four types you need first:

| Type | Name in Python | Examples |
|------|----------------|----------|
| text (string) | `str` | `"Hello"`, `"R2"`, `"42"` |
| whole number (integer) | `int` | `42`, `0`, `-7` |
| decimal number (floating point number) | `float` | `3.14`, `-0.5`, `98.6` |
| truth value (Boolean) | `bool` | `True`, `False` |

Numbers are written without quotation marks, and decimal numbers always use a point: `3.14`, not `3,14`. The values `True` and `False` are written with a capital first letter. You'll use them in the section on [if statements](/part-1/11-if-statements).

```python
passengers = 4
battery_level = 87.5
vehicle = "self-driving taxi"
autopilot = True

print(passengers)
print(battery_level)
print(vehicle)
print(autopilot)
```

<sample-output>

4
87.5
self-driving taxi
True

</sample-output>

## Checking the type

The `type` command tells you the type of any value:

```python
print(type(4))
print(type(87.5))
print(type("4"))
print(type(True))
```

<sample-output>

&lt;class 'int'&gt;
&lt;class 'float'&gt;
&lt;class 'str'&gt;
&lt;class 'bool'&gt;

</sample-output>

Notice the third line: `"4"` in quotation marks is a string, even though it looks like a number.

## Why types matter

These two variables print the same way:

```python
a = 100
b = "100"

print(a)
print(b)
```

<sample-output>

100
100

</sample-output>

But they behave differently. For numbers, `+` adds. For strings, `+` joins:

```python
a = 100
b = "100"

print(a + a)
print(b + b)
```

<sample-output>

200
100100

</sample-output>

This is the reason behind the `23` in the prompt example in [Coding with AI tools](/part-1/2-coding-with-ai): the program joined the strings `"2"` and `"3"` instead of adding two numbers.

Some operations work only with certain types. Dividing a string makes no sense, so Python stops with an error:

```python
b = "100"
print(b / 2)
```

<sample-output>

TypeError: unsupported operand type(s) for /: 'str' and 'int'

</sample-output>

A `TypeError` means a value was used in a way its type doesn't allow. At the start of the course it almost always means "I mixed text and numbers". Joining text and a number with `+` causes the same error:

```python
distance = 384400
print("Distance to the Moon in km: " + distance)
```

<sample-output>

TypeError: can only concatenate str (not "int") to str

</sample-output>

## Casting: converting between types

Converting a value into another type is called _casting_. Each type name works as a command that converts a value into that type:

| Command | Converts into | Example | Result |
|---------|---------------|---------|--------|
| `int(...)` | integer | `int("42")` | `42` |
| `float(...)` | decimal number | `float("2.5")` | `2.5` |
| `str(...)` | string | `str(42)` | `"42"` |

With `str`, the Moon example works, because now both sides of `+` are strings:

```python
distance = 384400
print("Distance to the Moon in km: " + str(distance))
```

<sample-output>

Distance to the Moon in km: 384400

</sample-output>

Converting a string into a number lets you calculate with it:

```python
a = "2"
b = "3"

print(a + b)
print(int(a) + int(b))
```

<sample-output>

23
5

</sample-output>

Converting a float into an integer drops the decimals. It doesn't round:

```python
print(int(9.99))
print(float(7))
```

<sample-output>

9
7.0

</sample-output>

Casting fails if the value doesn't look like a number of the right kind:

```python
print(int("twelve"))
```

<sample-output>

ValueError: invalid literal for int() with base 10: 'twelve'

</sample-output>

## A note about decimal numbers

Computers store decimal numbers with a limited number of digits, so the last digit of a result is sometimes slightly off:

```python
print(0.1 + 0.2)
```

<sample-output>

0.30000000000000004

</sample-output>

This isn't a bug in Python. Almost every programming language does the same. For everyday programs it doesn't matter, and in [Part 5](/part-5/5-print-statement-formatting) you'll learn to print numbers with a sensible number of decimals.

<text-box variant='hint' name='Try it yourself'>

Predict what each line prints, then run them to check: `print("5" + "5")`, `print(5 + 5)`, `print(int("5") + 5)`, `print(str(5) + "5")`, and `print(type(5 / 5))`.

</text-box>
