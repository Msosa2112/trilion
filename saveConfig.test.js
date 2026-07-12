const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

describe('saveConfigToSupabase error path', () => {
    let dom;
    let window;

    beforeEach(() => {
        const html = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf8');

        dom = new JSDOM(html, {
            url: "http://localhost/",
            runScripts: "dangerously",
            beforeParse(win) {
                win.tailwind = { config: {} };
                win.Stripe = () => ({});
                win.IntersectionObserver = class {
                    constructor() {}
                    observe() {}
                    unobserve() {}
                    disconnect() {}
                };

                // Mock Supabase to throw an error
                win.supabase = {
                    createClient: () => ({
                        from: () => ({
                            upsert: jest.fn().mockRejectedValue(new Error("Supabase exception")),
                            select: jest.fn().mockResolvedValue({ data: [] })
                        }),
                        channel: () => ({
                            on: () => ({ subscribe: () => {} })
                        }),
                        auth: {
                            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } })
                        }
                    })
                };
            }
        });

        window = dom.window;

        // Mock console.error
        jest.spyOn(window.console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
        jest.restoreAllMocks();
        dom.window.close();
    });

    test('should catch exception and log to console.error when upsert throws', async () => {
        expect(typeof window.saveConfigToSupabase).toBe('function');

        await window.saveConfigToSupabase('testKey', 'testValue');

        expect(window.console.error).toHaveBeenCalledWith(
            'Failed to save config testKey:',
            expect.any(Error)
        );
        expect(window.console.error.mock.calls[0][1].message).toBe("Supabase exception");
    });
});
