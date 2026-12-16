---
path: '/part-1/9-user-input'
title: 'User input'
hidden: false
---

<text-box variant='learningObjectives' name='Learning objectives'>

After this section

- You will be able to write programs that ask the user for information
- You will be able to store the user's answers in variables
- You will be able to read numbers from the user with `int` and `float`

</text-box>

Every chatbot, voice assistant and AI model works in the same basic loop: it takes in **input**, does something with it, and gives back **output**. When you type a question into an AI chat, your question is the input and the answer is the output.

Your programs can do the same. So far they have printed the same thing on every run. Now they will start listening.

## Asking a question

The command `input` shows a question, waits for the user to type an answer and press Enter, and then hands the answer to the program. Usually the answer is stored in a variable:

```python
name = input("What should I call you? ")
print(f"Nice to meet you, {name}!")
```

<sample-output>

What should I call you? **Ada**
Nice to meet you, Ada!

</sample-output>

Run it again with a different answer, and the output changes:

<sample-output>

What should I call you? **Captain Nova**
Nice to meet you, Captain Nova!

</sample-output>

Notice the space at the end of `"What should I call you? "`. Without it, the user's answer would be glued to the question mark.

<text-box variant='hint' name='Input in the Python panel'>

When you run a program that asks for input in the Python panel, write the answers in the **Input** box first, one answer per line. The practice tasks on these pages are checked the same way: the checker types the answers for your program.

</text-box>

## Several questions

A program can ask as many questions as it needs. Each answer goes into its own variable:

```python
name = input("Passenger name: ")
destination = input("Destination: ")
seat = input("Seat: ")

print("Boarding pass")
print(f"Passenger: {name}")
print(f"Destination: {destination}")
print(f"Seat: {seat}")
```

<sample-output>

Passenger name: **Mia Kallio**
Destination: **Orbital Station 2**
Seat: **14C**
Boarding pass
Passenger: Mia Kallio
Destination: Orbital Station 2
Seat: 14C

</sample-output>

If you read two answers into the same variable, the second replaces the first, as with any variable:

```python
status = input("Current status: ")
status = input("New status: ")

print(f"Status is now {status}")
```

<sample-output>

Current status: **charging**
New status: **ready**
Status is now ready

</sample-output>

There is no way to get `charging` back. If you need both values, use two variables.

## Numbers from the user

Whatever the user types, `input` gives it to the program as a **string**, even if the user types digits. To calculate with the answer, convert it into a number with `int` or `float`, as you learnt in the section on [data types and casting](/part-1/8-data-types):

```python
charge = int(input("Battery charge (%): "))
print(f"Charge left after a 20% trip: {charge - 20}%")
```

<sample-output>

Battery charge (%): **75**
Charge left after a 20% trip: 55%

</sample-output>

Python works this out from the inside out: first `input` asks the question, then `int` converts the answer, and finally `=` stores the number in `charge`.

Use `float` when the user may type decimals:

```python
range_per_charge = float(input("Range on a full charge (km): "))
charge = float(input("Current charge (%): "))

range_left = range_per_charge * charge / 100
print(f"The e-scooter can still go {range_left} km.")
```

<sample-output>

Range on a full charge (km): **45**
Current charge (%): **62.5**
The e-scooter can still go 28.125 km.

</sample-output>

If you forget the conversion, the calculation fails with a `TypeError`, or two numbers are joined as text instead of added. If the user types something that isn't a number, the conversion itself fails with a `ValueError`. For now your programs may assume that the user types sensible values. In Part 7 you'll learn how to [handle errors](/part-7/3-errors) like these.

<text-box variant='hint' name='Try it yourself'>

Write a program that asks for a robot's name and its age in years, and then prints, for example, `Bolt will be 5 years old next year.` Remember to convert the age into a number before adding 1.

</text-box>
