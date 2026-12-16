---
path: '/part-1/3-get-started'
title: 'Get started'
hidden: false
---

<text-box variant='learningObjectives' name='Learning objectives'>

After this section

- You will know three ways to run Python code in this course
- You will have run your first program
- You will know what the interactive Python console is

</text-box>

## Run Python in your browser

You don't need to install anything to start. Python runs right on these pages:

- Every example has a **Try it** button, which opens it in the **Python panel**.
- The **Python** button in the bottom right corner opens the same panel at any time, so you can try out your own ideas while you read.
- The [practice tasks](/part-1/12-practice-tasks) have their own editor with a **Run** button and an automatic checker.

Try it now with this program:

```python
print("Hello from the browser!")
```

<sample-output>

Hello from the browser!

</sample-output>

The code really runs on your own computer, inside the browser. Nothing is sent to a server, so it also works on a slow connection once the page has loaded.

## Run Python in a GitHub Codespace

Later in the course, and in the course assignments, you will work in a **GitHub Codespace**. A Codespace is a full programming environment, the VS Code editor with Python installed, that runs in the cloud and opens in your browser. You'll set it up in [Part 3](/part-3/1-introduction).

In a Codespace, you write your program in a file whose name ends in `.py`, for example `hello.py`, and run it in the terminal:

<sample-output>

$ python hello.py
Hello from the browser!

</sample-output>

## Install Python on your own computer

When you want to work offline, you can install Python on your own computer:

1. Download the latest version from [python.org](https://www.python.org/downloads/). On Windows, tick **Add python.exe to PATH** in the installer.
2. Open a terminal (Command Prompt or PowerShell on Windows, Terminal on macOS and Linux).
3. Check that Python works by asking for its version:

<sample-output>

$ python --version
Python 3.15.0

</sample-output>

Your version number may be different. Anything from Python 3.10 upwards is fine for this course. If `python` is not found, try `python3` on macOS and Linux, or `py` on Windows.

In [Part 5](/part-5/1-vscode) you'll also install the VS Code editor, which makes writing longer programs easier.

## The interactive console

If you type `python` in a terminal without a file name, Python starts its _interactive console_. It shows the prompt `>>>`, and runs each line as soon as you press Enter:

```python
>>> 2 + 3
5
>>> print("Hi!")
Hi!
>>> "Python" + " console"
'Python console'
```

The console prints the value of each line automatically, without `print`. This makes it handy for quick experiments. Type `exit()` to leave it.

Examples written with `>>>` on these pages run in _console mode_ in the Python panel, so they behave the same way.

<text-box variant='hint' name='Try it yourself'>

Open the Python panel with the **Python** button and run a program that prints your name and your favourite programming language. Then try the console example above with **Try it**.

</text-box>
