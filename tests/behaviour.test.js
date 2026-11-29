import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const scriptPath = path.join(root, "script.js");

function createFakeClock() {
    let now = 0;
    let nextId = 1;
    const timers = new Map();

    return {
        setTimeout(fn, ms) {
            const id = nextId++;
            timers.set(id, { fn, runAt: now + Number(ms) });
            return id;
        },
        clearTimeout(id) {
            timers.delete(id);
        },
        tick(ms) {
            const target = now + ms;
            while (true) {
                let earliestId = null;
                let earliest = null;
                for (const [id, entry] of timers) {
                    if (entry.runAt <= target && (!earliest || entry.runAt < earliest.runAt)) {
                        earliestId = id;
                        earliest = entry;
                    }
                }
                if (!earliest) break;
                now = earliest.runAt;
                timers.delete(earliestId);
                earliest.fn();
            }
            now = target;
        },
    };
}

function mountScript({ dispatchChangeOnReset = false } = {}) {
    const listeners = new Map();
    const status = { hidden: true };
    let resetCalls = 0;

    const form = {
        reset() {
            resetCalls += 1;
            if (dispatchChangeOnReset) {
                form.dispatch("change");
            }
        },
        addEventListener(type, fn) {
            if (!listeners.has(type)) {
                listeners.set(type, []);
            }
            listeners.get(type).push(fn);
        },
        dispatch(type) {
            const event = {
                defaultPrevented: false,
                preventDefault() {
                    this.defaultPrevented = true;
                },
            };
            for (const fn of listeners.get(type) ?? []) {
                fn(event);
            }
            return event;
        },
        get resetCalls() {
            return resetCalls;
        },
    };

    const clock = createFakeClock();
    const document = {
        getElementById(id) {
            if (id === "survey-form") return form;
            if (id === "submit-status") return status;
            return null;
        },
    };
    const window = {
        setTimeout: clock.setTimeout,
        clearTimeout: clock.clearTimeout,
    };

    const source = readFileSync(scriptPath, "utf8");
    const ctx = vm.createContext({ document, window });
    new vm.Script(source, { filename: "script.js" }).runInContext(ctx);

    return { form, status, clock, source };
}

test("dispatching submit unhides the status and resets the form once (#16)", () => {
    const { form, status } = mountScript();
    const event = form.dispatch("submit");
    assert.equal(event.defaultPrevented, true, "submit should call event.preventDefault()");
    assert.equal(status.hidden, false, "submit should unhide #submit-status");
    assert.equal(form.resetCalls, 1, "submit should call form.reset() once");
});

test("dispatching input or change while visible hides the status immediately (#16)", () => {
    const { form, status } = mountScript();
    form.dispatch("submit");
    assert.equal(status.hidden, false);

    form.dispatch("input");
    assert.equal(status.hidden, true, "input while visible should hide the status");

    form.dispatch("submit");
    assert.equal(status.hidden, false);

    form.dispatch("change");
    assert.equal(status.hidden, true, "change while visible should hide the status");
});

test("status stays visible for 5999 ms after submit and hides at 6000 ms (#16)", () => {
    const { form, status, clock } = mountScript();
    form.dispatch("submit");
    assert.equal(status.hidden, false);

    clock.tick(5999);
    assert.equal(status.hidden, false, "status should remain visible at 5999 ms");

    clock.tick(1);
    assert.equal(status.hidden, true, "status should hide at 6000 ms");
});

test("input cancels the pending timer so a later submit is not hidden early (#16)", () => {
    const { form, status, clock } = mountScript();
    form.dispatch("submit");
    clock.tick(3000);
    assert.equal(status.hidden, false);

    // Starting a new entry hides the confirmation and cancels the first timer.
    form.dispatch("input");
    assert.equal(status.hidden, true);

    // Re-submitting starts a fresh 6000 ms timer; the original 6000 ms mark
    // (3000 ms from now) must not hide the second confirmation early.
    form.dispatch("submit");
    assert.equal(status.hidden, false);

    clock.tick(3000);
    assert.equal(status.hidden, false, "stale timer from the first submit must not hide the second status");

    clock.tick(2999);
    assert.equal(status.hidden, false, "second status should remain visible until 6000 ms");

    clock.tick(1);
    assert.equal(status.hidden, true, "second status should hide after its full 6000 ms");
});

test("a change event fired during form.reset() does not cancel the fresh submit timer (#16)", () => {
    const { form, status, clock } = mountScript({ dispatchChangeOnReset: true });
    form.dispatch("submit");
    assert.equal(status.hidden, false, "status should stay visible after submit even if reset dispatches change");

    clock.tick(5999);
    assert.equal(status.hidden, false, "timer should still be active at 5999 ms");

    clock.tick(1);
    assert.equal(status.hidden, true, "timer should hide status at 6000 ms");
});

test("script.js drops the _submitStatusTimer expando and clears timers (#16)", () => {
    const source = readFileSync(scriptPath, "utf8");
    assert.equal(
        source.includes("_submitStatusTimer"),
        false,
        "script.js must not store timers on the form._submitStatusTimer expando"
    );
    assert.equal(
        source.includes("clearTimeout"),
        true,
        "script.js must call clearTimeout to cancel pending hide timers"
    );
});
