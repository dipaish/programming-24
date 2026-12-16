// Python code that runs a student's program in a controlled way.
// It is shared by the in-browser runner (Pyodide) and by the
// `bin/check-practice-tasks.mjs` script that validates the task tests.

export const PY_HARNESS = String.raw`
import sys, io, os, json, traceback, linecache, tempfile, ast

def __practice_compile(src, name, echo):
    # echo=True behaves like the Python console: the value of a top-level
    # expression is printed (unless it is None)
    if not echo:
        return compile(src, name, "exec")
    tree = ast.parse(src, name)
    body = []
    for node in tree.body:
        if isinstance(node, ast.Expr):
            call = ast.Call(func=ast.Name(id="__practice_echo", ctx=ast.Load()), args=[node.value], keywords=[])
            node = ast.copy_location(ast.Expr(value=call), node)
        body.append(node)
    tree.body = body
    return compile(ast.fix_missing_locations(tree), name, "exec")

def __practice_run(code, inputs_json, after, as_main, setup="", echo=False):
    # every run gets its own empty working directory (for file tasks)
    os.chdir(tempfile.mkdtemp())
    if setup:
        exec(compile(setup, "<setup>", "exec"), {"__name__": "__setup__"})
    inputs = list(json.loads(inputs_json))
    transcript = io.StringIO()   # what a terminal would show (prompts + typed input)
    output = io.StringIO()       # program output; each input() prompt ends a line
    printed = io.StringIO()      # program output without input() prompts
    used = [0]

    class _Tee(io.TextIOBase):
        def write(self, s):
            s = str(s)
            transcript.write(s)
            output.write(s)
            printed.write(s)
            if transcript.tell() > 200000:
                raise RuntimeError("Your program printed too much output (possible infinite loop)")
            return len(s)

    def _input(prompt=""):
        prompt = str(prompt)
        transcript.write(prompt)
        output.write(prompt + "\n")
        if used[0] >= len(inputs):
            raise EOFError("The program asked for more input than was given. "
                           "Add another line to the input box (each line is one answer to input()).")
        value = str(inputs[used[0]])
        used[0] += 1
        transcript.write(value + "\n")
        return value

    for name, src in (("<your code>", code), ("<test>", after or "")):
        linecache.cache[name] = (len(src), None, [l + "\n" for l in src.splitlines()], name)

    def _echo(value):
        if value is not None:
            print(repr(value))

    g = {"__name__": "__main__" if as_main else "__practice__", "__builtins__": __builtins__,
         "input": _input, "__practice_echo": _echo}
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = _Tee()
    error = None
    try:
        exec(__practice_compile(code, "<your code>", echo), g)
        if after:
            exec(compile(after, "<test>", "exec"), g)
    except SystemExit:
        pass
    except BaseException as e:
        parts = traceback.format_exception(type(e), e, e.__traceback__)
        keep = []
        for p in parts:
            if p.lstrip().startswith("File ") and "<your code>" not in p and "<test>" not in p:
                continue
            keep.append(p)
        error = "".join(keep).rstrip()
    finally:
        sys.stdout, sys.stderr = old_out, old_err

    return json.dumps({
        "transcript": transcript.getvalue(),
        "output": output.getvalue(),
        "printed": printed.getvalue(),
        "error": error,
        "inputsUsed": used[0],
        "inputsGiven": len(inputs),
    })
`
