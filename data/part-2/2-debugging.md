---
path: '/part-2/2-debugging'
title: 'Debugging'
hidden: false
---

<text-box variant='learningObjectives' name='Learning objectives'>

After this section

- You will know the three main kinds of bugs
- You will be able to find bugs with print statements and by testing different inputs
- You will know how to get useful help from an AI assistant when debugging

</text-box>

A mistake in a program is called a _bug_, and finding and fixing it is called _debugging_. The word is older than modern computers: engineers talked about "bugs" in machines already in the 1800s, and in 1947 a real moth was found stuck in a relay of the Harvard Mark II computer and taped into its logbook.

Debugging takes a large part of every programmer's time, with or without AI. Getting good at it is one of the most valuable skills you can learn.

## Three kinds of bugs

**1. Syntax errors.** The code breaks the grammar rules of Python, so the program doesn't start at all. In Part 1 you learnt to [read these messages](/part-1/4-syntax). They are usually the easiest bugs to fix, because Python points to the line.

**2. Runtime errors.** The program starts but crashes in the middle, for example when it tries to divide by zero:

```python
trips = 0
distance = 120
print("Starting the report")
print(distance / trips)
print("Report done")
```

<sample-output>

Starting the report
ZeroDivisionError: division by zero

</sample-output>

The first line was printed, so the program did start. The crash happened on the fourth line, and the last line never ran.

**3. Logic errors.** The program runs without any error message, but does the wrong thing. These are the hardest bugs, because Python can't know what you _meant_. This program should warn when the battery is at 20 percent or less:

```python
battery = 20

if battery < 20:
    print("Low battery, returning to base.")

print("Patrol continues.")
```

<sample-output>

Patrol continues.

</sample-output>

At exactly 20 percent there is no warning, because `<` should have been `<=`. Nothing crashed; the drone just keeps flying with too little battery.

## Debugging with print statements

The simplest debugging tool is the one you already know: `print`. When a program gives a wrong result, add temporary print statements that show the values of the variables at important points. Then you can see where the values stop being what you expect.

This program should tell how many full hours and minutes a robot vacuum has been running, but it gives strange results:

```python
seconds = int(input("Running time in seconds: "))

hours = seconds // 3600
minutes = seconds // 60

print(f"{hours} h {minutes} min")
```

<sample-output>

Running time in seconds: **4500**
1 h 75 min

</sample-output>

75 minutes is clearly wrong. A debugging print shows the values step by step:

```python
seconds = int(input("Running time in seconds: "))

hours = seconds // 3600
print("DEBUG hours:", hours)
minutes = seconds // 60
print("DEBUG minutes:", minutes)

print(f"{hours} h {minutes} min")
```

<sample-output>

Running time in seconds: **4500**
DEBUG hours: 1
DEBUG minutes: 75
1 h 75 min

</sample-output>

`hours` is right, but `minutes` counts all the minutes, including the ones already counted as the hour. The minutes should be calculated from the seconds that are left over after the full hours: `minutes = seconds % 3600 // 60`. Once the bug is fixed, remove the debugging prints.

Starting debug lines with a word such as `DEBUG` makes them easy to spot and to remove later.

## Testing with different inputs

A program that works for one input may still be wrong for another. After writing a program, try it with several kinds of input:

- typical values, like `4500`;
- the smallest and largest sensible values, like `0`;
- values right at a limit, like exactly `3600` or exactly `20` percent;
- negative numbers, if the user could type them.

The bug in the battery example above only appears at exactly 20. Values right at a limit are where bugs hide most often, so always test them. The practice tasks do this too: many of their checks test exactly the limit values.

## Watching the program run

[Python Tutor](https://pythontutor.com/python-compiler.html#mode=edit) is a free website that runs your code one line at a time. It shows which line is being run and what value every variable has at each step. It's a great way to see what a program really does, especially once you start writing loops later in this part.

## Explaining the code out loud

Programmers have a well-known trick called _rubber duck debugging_: you explain your code line by line to a rubber duck on your desk (or to a classmate, or a pet). Surprisingly often you find the bug in the middle of the explanation, the moment you say "and here it adds the hours..." and realise that it doesn't.

## Debugging with an AI assistant

An AI assistant is like a rubber duck that answers back. It can be a great help, as long as you give it the right information and stay critical:

- **Give the full picture:** the code, the exact error message or the wrong output, and what you expected instead. "It doesn't work" is not enough.
- **Ask for an explanation first,** not just the fixed code. "Why does this print 75 minutes?" teaches you more than "fix this".
- **Check the suggestion.** Run the fixed code with the same inputs that broke it, and with the limit values too. AI suggestions sometimes fix one case and break another.
- **Understand the fix** before you keep it. If you can't explain why the new code works, ask again.

<text-box variant='hint' name='Try it yourself'>

Run the robot vacuum program with the fix `minutes = seconds % 3600 // 60`. Test it with the inputs `4500`, `3600`, `59` and `0`. Then paste the original, broken program into an AI assistant, tell it what output you expected for `4500`, and compare its explanation with the one on this page.

</text-box>
