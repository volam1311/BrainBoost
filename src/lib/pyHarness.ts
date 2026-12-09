/**
 * Python code that runs the user's program and then each test, in a fresh namespace every time.
 * Shared by the browser worker and the Node tests, so both behave the same.
 * Call: __bb_run(user_code: str, tests: list[[name, code]]) -> JSON string
 */
export const PY_HARNESS = String.raw`
import json, traceback

def __bb_format(e):
    frames = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == 'main.py']
    line = None
    if isinstance(e, SyntaxError):
        line = e.lineno
    elif frames:
        line = frames[-1].lineno
    msg = str(e) or ('assertion failed' if isinstance(e, AssertionError) else '')
    where = f'line {line}: ' if line else ''
    return f'{where}{type(e).__name__}: {msg}' if not isinstance(e, AssertionError) else (msg or 'Assertion failed')

def __bb_run(user_code, tests):
    out = {'error': None, 'results': []}
    ns = {'__name__': '__main__'}
    try:
        exec(compile(user_code, 'main.py', 'exec'), ns)
    except BaseException as e:
        out['error'] = __bb_format(e)
    def approx(a, b, eps=1e-6):
        return abs(a - b) <= eps
    for name, code in tests:
        tns = dict(ns)
        tns['approx'] = approx
        try:
            exec(compile(code, 'test.py', 'exec'), tns)
            out['results'].append({'name': name, 'pass': True})
        except BaseException as e:
            out['results'].append({'name': name, 'pass': False, 'message': __bb_format(e)})
    return json.dumps(out)
`;

export interface PyRunOutput {
  error: string | null;
  results: { name: string; pass: boolean; message?: string }[];
}
