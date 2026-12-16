---
path: '/part-1/4-syntax'
title: 'Syntax'
hidden: false
---

<text-box variant='learningObjectives' name='Learning objectives'>

After this section

- You will know what a statement is and in which order statements run
- You will know that Python is case sensitive
- You will be able to read a syntax error message

</text-box>

The _syntax_ of a programming language is its grammar: the rules for how code must be written. People can understand a sentence with a typo in it. Computers can't, so the rules have to be followed exactly.

## Statements

A program is made of _statements_, also called commands. In Python, each statement normally goes on its own line, and the statements run one at a time, from top to bottom:

```python
print("Mission log, day 1")
print("Rover landed safely.")
print("Starting the first scan of the crater.")
```

<sample-output>

Mission log, day 1
Rover landed safely.
Starting the first scan of the crater.

</sample-output>

If you swap two lines, the output lines swap too. The computer never reorders your statements to make them "make more sense".

## Text needs quotation marks

Text in a program is written inside quotation marks. You can use double quotes `"like this"` or single quotes `'like this'`, as long as the text begins and ends with the same kind:

```python
print("Double quotes work.")
print('Single quotes work too.')
print("It's easy to use an apostrophe inside double quotes.")
```

<sample-output>

Double quotes work.
Single quotes work too.
It's easy to use an apostrophe inside double quotes.

</sample-output>

## Python is case sensitive

Upper and lower case letters are different characters in Python. The command is `print`, all in lower case. `Print` or `PRINT` is a different name that Python does not know:

```python
Print("Hello!")
```

<sample-output>

NameError: name 'Print' is not defined. Did you mean: 'print'?

</sample-output>

A `NameError` means that Python found a name it doesn't recognise. Usually the reason is a typo or the wrong case.

## Syntax errors

Here the quotation marks are missing:

```python
print(Hello, future!)
```

Python doesn't run the program at all. Instead it reports a _syntax error_:

<sample-output>

<pre>
  File "<stdin>", line 1
    print(Hello, future!)
                       ^
SyntaxError: invalid syntax
</pre>

</sample-output>

An error message is a clue, not a punishment. Read it from the bottom up:

1. The **last line** says what kind of error happened: here `SyntaxError: invalid syntax`, meaning the code breaks the grammar rules.
2. The **line above** shows the line of code, and the `^` marker points to where Python got confused.
3. The **first line** says which file and line number the problem is on.

Python points to where it noticed the problem, which is not always where the mistake is. Here the real mistake is the missing quotation marks around `Hello, future!`. Even experienced programmers see error messages many times a day. The page [Common error messages](/error_messages) explains the most frequent ones.

## Indentation

Spaces at the start of a line, called _indentation_, have a meaning in Python. For now, start every line at the left edge:

```python
print("This line is fine.")
    print("This line is indented for no reason.")
```

<sample-output>

<pre>
  File "<stdin>", line 2
    print("This line is indented for no reason.")
IndentationError: unexpected indent
</pre>

</sample-output>

In the section on [if statements](/part-1/11-if-statements) you'll see where indentation is needed and what it does.

<text-box variant='hint' name='Try it yourself'>

Run the `Print("Hello!")` example and read the error message. Then fix the program so that it works. Try the same with the missing quotation marks.

</text-box>
