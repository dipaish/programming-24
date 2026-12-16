---
path: "/error_messages"
title: "Common error messages"
hidden: false
information_page: true
sidebar_priority: 2000
separator_after: "Introduction to Programming"
---

When something goes wrong, Python tells you what happened. The message can look scary at first, but it always says **what kind of error** it is and **on which line** Python noticed it. This page explains the messages you are most likely to see on this course, both in the practice tasks and in your GitHub Codespace.

## How to read an error message

```
Traceback (most recent call last):
  File "<your code>", line 2, in <module>
    print("Age: " + age)
          ~~~~~~~~^~~~~
TypeError: can only concatenate str (not "int") to str
```

- Start from the **last line**. It names the error (`TypeError`) and describes it.
- The line above it shows the **line of code** where the error happened, and the `^` marks point at the exact spot.
- `line 2` tells you which line to look at. In the practice tasks your program is called `<your code>`; in VS Code or a Codespace you see your file name instead.
- The error is often caused a line or two **before** the line Python reports, for example by a missing bracket.

## Errors before the program starts

These are found before any of your code runs, so nothing is printed at all.

### SyntaxError: expected ':'

```
    if age >= 18
                ^
SyntaxError: expected ':'
```

Lines that start a block, such as `if`, `elif`, `else`, `while`, `for` and `def`, must end with a colon `:`.

### SyntaxError: unterminated string literal

A string is missing its closing quotation mark, like `print("Hello)`. Check that every string starts and ends with the same kind of quotation mark.

### SyntaxError: '(' was never closed

A bracket was opened but never closed, like `print("Hello"`. Python often reports this error on the line *after* the real mistake. Count your brackets: every `(`, `[` and `{` needs a matching `)`, `]` and `}`.

### SyntaxError: invalid syntax

Python could not understand the line. Common causes are a missing operator or comma, a typo in a keyword (`whlie` instead of `while`), or `=` used where `==` is needed in a condition. Look closely at the spot marked with `^` and just before it.

### IndentationError: expected an indented block

```
if age >= 18:
print("Adult")
```

The lines inside an `if`, `while`, `for` or `def` must be indented. Press **Tab** in the editor to indent them.

### IndentationError: unexpected indent / unindent does not match any outer indentation level

A line is indented more or less than the lines around it. All the lines of one block must start at exactly the same column. Mixing spaces and tabs can also cause this; in the practice tasks and in VS Code the **Tab** key inserts spaces, so it is safest to always use it.

## Errors while the program runs

These happen when Python reaches the line, so your program may print something before it stops.

### NameError: name 'nmae' is not defined

Python does not know a variable or function with this name. Usually it is a typo (`nmae` instead of `name`), a variable that is used before it gets a value, or text that is missing its quotation marks (`print(Hello)` instead of `print("Hello")`). Remember that names are case-sensitive: `Name` and `name` are different variables.

### TypeError: can only concatenate str (not "int") to str

You tried to join a string and a number with `+`, like `"Age: " + 18`. Convert the number to a string with `str(...)`, or better, use an f-string:

```python
print(f"Age: {age}")
```

### TypeError: unsupported operand type(s) for +: 'int' and 'str'

The same problem the other way round. Often the value came from `input()`, which **always returns a string**. Convert it to a number before calculating:

```python
age = int(input("Age: "))
```

### ValueError: invalid literal for int() with base 10: 'abc'

`int(...)` was given text that is not a whole number. In a practice task, check the **Input for Run** box. In your own programs you can catch this with `try` and `except ValueError`, as shown in [Part 7](/part-7/3-errors).

### ZeroDivisionError: division by zero

A number was divided by zero. Check the value before dividing, for example with `if count > 0:`.

### IndexError: list index out of range

You used an index that the list does not have. A list with three items has the indexes `0`, `1` and `2`, so `items[3]` does not exist. The last item is `items[len(items) - 1]`, or simply `items[-1]`.

### KeyError: 'b'

The dictionary has no key `'b'`. Check the spelling of the key, or check first with `if "b" in my_dict:`. You can also use `my_dict.get("b")`, which gives `None` instead of an error.

### AttributeError: 'str' object has no attribute 'append'

The value does not have this method. Here the variable holds a string, but `append` only works for lists. Check what the variable actually contains, for example with `print(type(x))`.

### TypeError: f() missing 1 required positional argument: 'x'

A function was called with fewer arguments than it needs. Compare the call with the `def` line of the function.

### FileNotFoundError: [Errno 2] No such file or directory: 'data.txt'

Python could not find the file. Check the spelling of the file name, and in VS Code check that the file is in the same folder that your program is run from. The file tasks in Part 7 create the files they need for you.

## Messages from the practice task checks

### The program asked for more input than was given

Your program called `input()` more times than there are lines in the **Input for Run** box. Write one line for each `input()` call. When you press **Check solution**, the checks give the input themselves, so this message means your program asks for more input than the task describes.

### Your program took too long to finish

The program did not finish within a few seconds. This is almost always an infinite loop: a `while` loop whose condition never becomes false. Check that the loop changes the variable in its condition, or that a `break` is reached.

### Your program printed too much output

The program printed so much that it was stopped. This usually means a `print` inside an infinite loop.

### My output looks identical to the example, but the check still fails

The checks compare lines exactly, so look for small differences:

- Spaces: an extra space at the start or end of a line, or two spaces instead of one. With `print("Hello", name)` Python adds a space between the items automatically.
- Punctuation and capital letters: `Hello, Ada!` is not the same as `hello Ada`.
- Numbers: `5` and `5.0` are different. Division with `/` always gives a decimal number.
- Extra lines: printing something the task does not ask for, such as a debugging `print`.

The check result shows the expected lines and what your program printed, so compare them line by line.

## Still stuck?

- Read the task description again, and try your program with the input from the example.
- Add `print` calls to see the values of your variables while the program runs.
- Ask your teacher or classmates for help. Copy the **whole** error message and the code into your question.
