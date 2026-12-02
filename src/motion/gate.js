// Entrance gate. Page intros wait for it so they never play under the preloader or a route cover.
// The preloader opens it on first load; the page transition closes and reopens it.

let open = false
let waiters = []

export function closeGate() {
  open = false
}

export function openGate() {
  open = true
  const list = waiters
  waiters = []
  list.forEach((resolve) => resolve())
}

export function whenOpen() {
  return open ? Promise.resolve() : new Promise((resolve) => waiters.push(resolve))
}

/** Plays `tl` once the gate opens, unless the caller was torn down first. Returns a canceller. */
export function playWhenOpen(tl) {
  let alive = true
  whenOpen().then(() => alive && tl.play())
  return () => {
    alive = false
  }
}
