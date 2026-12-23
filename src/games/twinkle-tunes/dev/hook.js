// window.__sparkleTest: a small hook that lets a play script find what to do next. It never changes the game.
export function installHook(app) {
  const hook = {
    state() {
      const sc = app.scene;
      const own = sc?.hookState?.() || {};
      return {
        screen: app.overlay || app.screen, chapter: app.save.chapter, puzzle: app.save.puzzle, kind: null, slots: 0, filled: 0, solved: false,
        awake: app.save.awake.slice(), done: Object.keys(app.save.done), hints: app.save.work?.hints || 0, mode: app.frame.mode,
        saved: app.saved, save: JSON.parse(JSON.stringify(app.save)), ...own,
      };
    },
    rect(target) { try { return app.scene?.rectOf?.(target) || null; } catch { return null; } },
    next() { try { return app.scene?.nextAction?.() || null; } catch { return null; } },
    solution() { try { return app.scene?.solution?.() ?? null; } catch { return null; } },
  };
  window.__sparkleTest = hook;
  return () => { if (window.__sparkleTest === hook) delete window.__sparkleTest; };
}
