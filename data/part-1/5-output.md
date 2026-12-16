---
path: '/part-1/5-output'
title: 'Output'
hidden: false
---

<text-box variant='learningObjectives' name='Learning objectives'>

After this section

- You will be able to print text and numbers with `print`
- You will know the difference between printing a calculation and printing text
- You will be able to print several values on one line

</text-box>

_Output_ is everything a program shows to its user. The basic tool for output is the `print` command. Whatever you put between its parentheses appears on the screen.

## Print text

Text, called a _string_ in programming, goes inside quotation marks. A string can contain letters, digits, spaces, punctuation and even emojis, and it is printed exactly as written:

```python
print("System check complete.")
print("All 4 drones ready 🚁")
```

<sample-output>

System check complete.
All 4 drones ready 🚁

</sample-output>

Each `print` starts a new line. An empty `print()` prints an empty line, which is handy for separating parts of the output:

```python
print("Status report")
print()
print("Battery: OK")
print("Sensors: OK")
```

<sample-output>

Status report

Battery: OK
Sensors: OK

</sample-output>

## Print numbers

Numbers are written without quotation marks. Python can also work out a calculation and print the result:

```python
print(42)
print(40 + 2)
print(6 * 7)
```

<sample-output>

42
42
42

</sample-output>

The quotation marks make all the difference. Compare these two lines:

```python
print(3 + 4 * 2)
print("3 + 4 * 2")
```

<sample-output>

11
3 + 4 * 2

</sample-output>

The first line is a calculation, so Python works out the answer. It does the multiplication first, just as in mathematics. The second line is a string, so Python prints its characters without calculating anything.

## Print several values

You can give `print` several values, separated by commas. It prints them on the same line with a space between each:

```python
print("Seconds in a day:", 24 * 60 * 60)
print("Light from the Sun takes about", 8, "minutes to reach Earth.")
```

<sample-output>

Seconds in a day: 86400
Light from the Sun takes about 8 minutes to reach Earth.

</sample-output>

Commas work with any mix of text and numbers. In the section on [variables](/part-1/7-variables) you'll learn f-strings, which give you even more control over the output.

<text-box variant='hint' name='Try it yourself'>

Write a program that prints a small status screen for a delivery robot: a title line, an empty line, and then three lines such as `Battery: 87 %`, `Packages: 3` and `Next stop: Main Street 5`. Calculate one of the numbers, for example the packages left after delivering 2 of 5.

</text-box>
