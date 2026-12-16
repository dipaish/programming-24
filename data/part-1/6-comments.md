---
path: '/part-1/6-comments'
title: 'Comments'
hidden: false
---

<text-box variant='learningObjectives' name='Learning objectives'>

After this section

- You will be able to write comments in your code
- You will know what comments are useful for
- You will be able to switch a line off temporarily with a comment

</text-box>

## Writing comments

A _comment_ starts with the hash sign `#`. Python ignores everything from the `#` to the end of the line. Comments are notes for people: for you when you come back to your code next week, for your classmates, and for anyone else who reads the program.

```python
# Converts the length of a drone flight into seconds
print("Flight time in seconds:")
print(25 * 60)  # 25 minutes, 60 seconds each
```

<sample-output>

Flight time in seconds:
1500

</sample-output>

As the last line shows, a comment can be on a line of its own or at the end of a line of code.

## What to write in a comment

A good comment explains **why** the code does something, or what a number means. It doesn't repeat what the code already says:

```python
# Not helpful: says what the code already shows
print(25 * 60)  # multiply 25 by 60

# Helpful: explains where the numbers come from
print(25 * 60)  # a full battery lasts 25 minutes
```

## Switching code off

A comment is also a quick way to switch a line off without deleting it. Put a `#` in front of the line, run the program, and remove the `#` when you want the line back:

```python
print("Starting the engines.")
# print("Debug: engine temperature is 85")
print("Ready for take-off.")
```

<sample-output>

Starting the engines.
Ready for take-off.

</sample-output>

Most editors, including VS Code and Codespaces, switch the selected lines on and off with the shortcut **Ctrl + /** (**Cmd + /** on a Mac).

<text-box variant='hint' name='Comments and AI'>

Code written by AI assistants is often full of comments. Read them, but don't trust them blindly. A comment says what the code is _supposed_ to do; only the code itself decides what it actually does. When the comment and the code disagree, the code wins, and you have probably found a bug.

</text-box>

<text-box variant='hint' name='Try it yourself'>

Take the status screen program you wrote in the [Output](/part-1/5-output) section. Add a comment at the top that says what the program is for, and switch one of the lines off with `#`.

</text-box>
