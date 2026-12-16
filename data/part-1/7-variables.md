---
path: "/part-1/7-variables"
title: "Variables"
hidden: false
---

<text-box variant='learningObjectives' name='Learning objectives'>

After this section

- You will be able to create variables and change their values
- You will know the rules and conventions for naming variables
- You will be able to print variables with f-strings

</text-box>

## Creating a variable

A _variable_ is a name for a value. The program stores the value in the computer's memory, and you can use it later by its name.

You create a variable by writing a name, an equals sign and a value:

```python
robot = "Bolt"
battery = 87

print(robot)
print(battery)
```

<sample-output>

Bolt
87

</sample-output>

In programming, `=` doesn't mean "is equal to" as in mathematics. It means "store the value on the right in the variable on the left". It is called the _assignment_ operator.

A variable can be used as many times as you like, and a new value can be built from other variables:

```python
model = "Atlas"
version = "2.0"

full_name = model + " " + version
print(full_name)
print("Starting " + full_name + "...")
```

<sample-output>

Atlas 2.0
Starting Atlas 2.0...

</sample-output>

The `+` sign between two strings joins them into one string. You have to add any spaces yourself, which is why the code has `" "` between the two names.

## Changing a variable

As the name suggests, the value of a variable can _vary_. When you assign a new value, the old one is replaced and gone for good:

```python
mode = "standby"
print(mode)

mode = "turbo"
print(mode)
```

<sample-output>

standby
turbo

</sample-output>

A new value can also be built from the old one. Python first works out the right side of `=` using the current value, and only then stores the result:

```python
message = "Meeting moved to 3 pm"
message = message + " (sent by AI assistant)"
print(message)
```

<sample-output>

Meeting moved to 3 pm (sent by AI assistant)

</sample-output>

## Variable names

Python has a few strict rules for names. Break them and you get an error:

- A name may contain letters, digits and the underscore `_`.
- A name must not start with a digit: `sensor1` is fine, `1sensor` is not.
- A name must not contain spaces or characters such as `-`, `!` or `.`.
- Upper and lower case are different: `speed`, `Speed` and `SPEED` are three different variables.
- Words that Python itself uses, such as `if`, `for` and `True`, can't be used as names.

There are also conventions that almost every Python programmer follows:

- Use lower case letters, and separate words with underscores: `battery_level`, `max_speed`. This style is called _snake case_.
- Choose names that describe the content: `distance_km` says much more than `d`.
- Write names in English. Python doesn't care, but it makes your code easier to share, and AI assistants also work best with English names.

## Several variables at once

You can assign several variables on one line by separating both the names and the values with commas:

```python
x, y, z = 10, 20, 5
print(x)
print(y)
print(z)
```

<sample-output>

10
20
5

</sample-output>

You can also give several variables the same value:

```python
left_motor = right_motor = 0
print(left_motor, right_motor)
```

<sample-output>

0 0

</sample-output>

Use these shortcuts when the variables clearly belong together, like the coordinates `x`, `y` and `z`. Otherwise, one assignment per line is easier to read.

## Printing variables with f-strings

You can print variables with commas, as you saw in the [Output](/part-1/5-output) section:

```python
name = "Iris"
uptime = 99.9
print(name, "uptime:", uptime, "%")
```

<sample-output>

Iris uptime: 99.9 %

</sample-output>

Commas always add a space, here also before the percent sign. When the output has to look exactly right, use an _f-string_: a string with the letter `f` before the opening quotation mark. Inside it, anything in curly brackets `{ }` is replaced by its value:

```python
name = "Iris"
uptime = 99.9
print(f"{name} uptime: {uptime}%")
```

<sample-output>

Iris uptime: 99.9%

</sample-output>

An f-string can contain any number of values, and you decide exactly where the spaces and punctuation go:

```python
name = "Iris"
role = "navigation AI"
year = 2031

print(f"{name} has been our {role} since {year}.")
```

<sample-output>

Iris has been our navigation AI since 2031.

</sample-output>

F-strings are the way you will print values in most of this course. In [Part 5](/part-5/5-print-statement-formatting) you'll learn more of what they can do, such as rounding numbers to a few decimals.

<text-box variant="hint" name="If an f-string doesn't work">

The most common mistake is forgetting the `f`. Without it, the curly brackets are printed as they are: `"Uptime: {uptime}"` prints `Uptime: {uptime}`.

F-strings need Python 3.6 or newer. The Python on these pages and in Codespaces is much newer, so this only matters on a very old computer.

</text-box>

<text-box variant='hint' name='Try it yourself'>

Create variables for a spaceship: its name, the number of crew members and its speed in km/s. Print one sentence about the ship with an f-string, for example `The Aurora carries 6 crew at 11.2 km/s.`

</text-box>
