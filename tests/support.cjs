const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Run the actual browser scripts with only DOM/storage boundaries substituted.
// These checks do not replace manual keyboard or browser accessibility testing.
function createApp() {
    const root = path.resolve(__dirname, '..');
    const elements = new Map();
    const saved = new Map();
    const listeners = new Map();
    const windowListeners = new Map();
    let failWrites = false;
    function element(selector) {
        if (!elements.has(selector)) elements.set(selector, {
            value: '', innerHTML: '', style: {}, focus() { this.focused = true; }
        });
        return elements.get(selector);
    }
    const context = vm.createContext({
        console: { error() {} },
        document: {
            querySelector: element,
            getElementById: id => element('#' + id),
            addEventListener(name, callback) {
                if (!listeners.has(name)) listeners.set(name, []);
                listeners.get(name).push(callback);
            }
        },
        window: { scrollTo() {}, addEventListener(name, callback) {
            windowListeners.set(name, callback);
        } },
        localStorage: {
            getItem: key => saved.get(key) ?? null,
            setItem(key, value) {
                if (failWrites) throw new Error('Simulated quota/storage failure');
                saved.set(key, value);
            }
        }
    });
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    for (const [, src] of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
        vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), context, {filename: src});
    }
    return {
        run: code => vm.runInContext(code, context),
        element,
        saved,
        dispatch: (name, event) => (listeners.get(name) || []).forEach(fn => fn(event)),
        dispatchWindow: (name, event) => windowListeners.get(name)?.(event),
        failWrites: value => { failWrites = value; }
    };
}
module.exports = { createApp };
