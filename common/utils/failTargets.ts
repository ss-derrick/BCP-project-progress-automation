import { test, type Expect, type Locator } from '@playwright/test';

// Which ELEMENT made a check fail, so the failure card can circle it on the screenshot (Derrick 18 Dec 2026:
// "circle out the obvious failing component ... this is the one that caused the test case to fail").
//
// fixtures/base.ts exports expect wrapped by trackFailTargets(): when expect(locator) / expect.soft(locator) fails,
// that locator is remembered here. failureScreen (fixtures/base.ts) takes them with takeFailTargets() and
// failureCardShot (screenMarks.ts) draws a red circle + label at the element's place on the screenshot.
// Checks on plain values (expect(list).toEqual(...)) have no element: the card then says so, nothing is circled.
// Nothing here touches the page or changes a result: a matcher passes / fails exactly as before.

export interface FailTarget {
  locator: Locator;
  label: string;            // Playwright's description, e.g. locator('#search')
}

let targets: FailTarget[] = [];

export function resetFailTargets(): void { targets = []; }

// The element(s) a check on a VALUE is about (e.g. the search box and the "No record found" message of a failed search),
// so the failure card circles them although the check itself had no element (Derrick 28 Dec 2026: circle what failed)
// Fallback element(s) for a failed step whose checks named no element and whose values are not found on the screen:
// outlined only when nothing else is (merchantPortal/flows/mpStep.ts sets them from the failure type)
let fallback: FailTarget[] = [];
export function setFailFallback(t: FailTarget[]): void { fallback = t; }
export function takeFailFallback(): FailTarget[] { const f = fallback; fallback = []; return f; }

export function markFailTarget(locator: Locator, label?: string): void {
  if (targets.some((x) => x.locator === locator)) return;
  targets.push({ locator, label: label ?? String(locator) });
}
export function takeFailTargets(): FailTarget[] { const t = targets; targets = []; return t; }

const isLocator = (x: unknown): x is Locator =>
  !!x && typeof x === 'object' && typeof (x as Locator).boundingBox === 'function' && typeof (x as Locator).page === 'function';

const errorCount = (): number => { try { return test.info().errors.length; } catch { return 0; } };

function note(locator: Locator): void {
  if (targets.some((t) => t.locator === locator)) return;
  targets.push({ locator, label: String(locator) });
}

// matchers of expect(locator): note the locator when the matcher throws (hard check) or adds an error (soft check)
function wrapMatchers<T extends object>(matchers: T, actual: Locator): T {
  return new Proxy(matchers, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (prop === 'not' || prop === 'resolves' || prop === 'rejects') return value && typeof value === 'object' ? wrapMatchers(value, actual) : value;
      if (typeof value !== 'function') return value;
      return (...args: unknown[]) => {
        const before = errorCount();
        let result: unknown;
        try { result = value.apply(target, args); } catch (e) { note(actual); throw e; }
        if (result && typeof (result as Promise<unknown>).then === 'function') {
          return (result as Promise<unknown>).then(
            (r) => { if (errorCount() > before) note(actual); return r; },
            (e) => { note(actual); throw e; });
        }
        if (errorCount() > before) note(actual);
        return result;
      };
    }
  });
}

export function trackFailTargets(base: Expect): Expect {
  const wrapCall = (fn: (...a: unknown[]) => object) => (actual: unknown, ...rest: unknown[]) => {
    const matchers = fn(actual, ...rest);
    return isLocator(actual) ? wrapMatchers(matchers, actual) : matchers;
  };
  return new Proxy(base, {
    apply(target, thisArg, args: unknown[]) {
      const [actual, ...rest] = args;
      return wrapCall((...a) => Reflect.apply(target, thisArg, a))(actual, ...rest);
    },
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (prop === 'soft' && typeof value === 'function') return wrapCall((...a) => Reflect.apply(value, target, a));
      if (prop === 'configure' && typeof value === 'function') return (...a: unknown[]) => trackFailTargets(Reflect.apply(value, target, a) as Expect);
      return value;
    }
  }) as Expect;
}
