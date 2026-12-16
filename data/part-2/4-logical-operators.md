---
path: '/part-2/4-logical-operators'
title: 'Logical operators'
hidden: false
---

<text-box variant='learningObjectives' name='Learning objectives'>

After this section

- You will be able to combine conditions with `and`, `or` and `not`
- You will be able to check whether a value is within a range
- You will be able to write a condition inside another condition

</text-box>

Real decisions often depend on more than one thing. A self-driving car may only go when the light is green **and** the crossing is clear. A spam filter may block a message if it comes from an unknown sender **or** contains a suspicious link. The _logical operators_ `and`, `or` and `not` combine conditions like this.

## `and`: both must be true

A condition with `and` is true only when the conditions on **both** sides are true:

```python
light = input("Traffic light: ")
pedestrians = int(input("Pedestrians on the crossing: "))

if light == "green" and pedestrians == 0:
    print("Robotaxi: driving through.")
else:
    print("Robotaxi: waiting.")
```

<sample-output>

Traffic light: **green**
Pedestrians on the crossing: **0**
Robotaxi: driving through.

</sample-output>

<sample-output>

Traffic light: **green**
Pedestrians on the crossing: **2**
Robotaxi: waiting.

</sample-output>

## `or`: at least one must be true

A condition with `or` is true when **at least one** side is true, and also when both are:

```python
known_sender = input("Is the sender in your contacts? (yes/no) ")
has_link = input("Does the message contain a link? (yes/no) ")

if known_sender == "no" or has_link == "yes":
    print("Message moved to the spam check.")
else:
    print("Message delivered.")
```

<sample-output>

Is the sender in your contacts? (yes/no) **yes**
Does the message contain a link? (yes/no) **yes**
Message moved to the spam check.

</sample-output>

<sample-output>

Is the sender in your contacts? (yes/no) **yes**
Does the message contain a link? (yes/no) **no**
Message delivered.

</sample-output>

## `not`: the opposite

`not` turns `True` into `False` and `False` into `True`. It reads naturally with Boolean variables:

```python
door_locked = False

if not door_locked:
    print("Warning: the front door is unlocked.")
```

<sample-output>

Warning: the front door is unlocked.

</sample-output>

## Summary

Here `a` and `b` stand for any two conditions:

| `a` | `b` | `a and b` | `a or b` | `not a` |
|-----|-----|-----------|----------|---------|
| `True` | `True` | `True` | `True` | `False` |
| `True` | `False` | `False` | `True` | `False` |
| `False` | `True` | `False` | `True` | `True` |
| `False` | `False` | `False` | `False` | `True` |

When a condition mixes several operators, Python evaluates `not` first, then `and`, and `or` last. Use parentheses to make longer conditions clear: `(a or b) and c` means something different from `a or (b and c)`.

## Checking a range

A common use of `and` is checking whether a number is within a range. A sensor reading is only trusted when it is between 0 and 100:

```python
humidity = int(input("Humidity sensor (%): "))

if humidity >= 0 and humidity <= 100:
    print("Reading accepted.")
else:
    print("Sensor error: reading out of range.")
```

Python also lets you write the same check as a _chained comparison_, just as you would in mathematics:

```python
humidity = int(input("Humidity sensor (%): "))

if 0 <= humidity <= 100:
    print("Reading accepted.")
else:
    print("Sensor error: reading out of range.")
```

<sample-output>

Humidity sensor (%): **105**
Sensor error: reading out of range.

</sample-output>

<text-box variant='hint' name='A common mistake'>

In everyday language you might say "if the light is red or yellow". In Python you must write the whole comparison on both sides:

- **Wrong:** `if light == "red" or "yellow":`
- **Right:** `if light == "red" or light == "yellow":`

The wrong version doesn't give an error, but it is always true, because a non-empty string such as `"yellow"` counts as true on its own. This is a typical logic error, and also one that AI assistants usually spot immediately if you ask them to review your condition.

</text-box>

## Conditions inside conditions

An `if` statement can be placed inside the block of another `if`. This is called _nesting_. The inner condition is checked only when the outer one is true:

```python
age = int(input("Age: "))

if age >= 18:
    licence = input("Do you have a driving licence? (yes/no) ")
    if licence == "yes":
        print("You can take over from the autopilot.")
    else:
        print("You can ride, but not drive.")
else:
    print("Riders under 18 must travel with an adult.")
```

<sample-output>

Age: **25**
Do you have a driving licence? (yes/no) **no**
You can ride, but not drive.

</sample-output>

<sample-output>

Age: **15**
Riders under 18 must travel with an adult.

</sample-output>

Notice that the licence question is only asked from adults. Each level of nesting adds four more spaces of indentation. Nesting is useful, but more than two or three levels quickly becomes hard to read. Often `and` or `elif` does the same job more clearly.

<text-box variant='hint' name='Try it yourself'>

A delivery drone may take off only if the battery is at least 30 percent, the wind speed is below 12 m/s, and it is **not** raining. Write a program that asks for the three values (battery, wind speed and `yes` or `no` for rain) and prints `Cleared for take-off` or `Take-off cancelled`. Test it with values right at the limits.

</text-box>
