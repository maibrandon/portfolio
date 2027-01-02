# A visit to Brandon’s Pub

Apply [Design with Intent](https://designwithintent.ai/) by checking each addition against a visitor goal.

- A recruiter should reach Experience in one selection on desktop or two on mobile. Never gate HTML behind animation, audio, WebGL or a puzzle.
- A curious visitor should spot the entrance, choose any guest and return without losing their place. Give each interactive object a visible cue and a keyboard equivalent.
- A personal object should have a reason to be here. Use only confirmed stories. Decorative objects need no invented backstory.
- Test those journeys with keyboard, touch and reduced motion. Observe where people hesitate before adding instructions. Keep analytics off by default.
- Use warm windows against dark masonry and bottle green to guide attention. Reserve brass for actions and highlights. Keep navigation quiet.

## Motion and reading

- Give movement a purpose. A control responds on press, then settles. A page turn keeps the spine fixed. A speaker looks toward the listener before the listener responds. Leave a rest between exchanges.
- Keep controls available during transitions. A second gesture should retarget or cancel the first. Never animate the reader away from a focused control. Prefer short opacity and transform transitions for HTML. Keep text and surrounding layout stable.
- Respect reduced motion from first paint and when it changes. Preserve the outcome and keyboard path. Pause background activity while hidden. Check that returning resumes the same action without a jump.
- Use the same Editorial A paper (#F7F6F2), ink (#202020), red/blue accents, fine rules and Inter Tight hierarchy in both modes; the playbook keeps its warm leather cover, ribbon and page turns around editorial pages. Lead with the outcome, use concrete units and let visitors try the interaction without a network connection. Keep vertical scrolling and page turns independent of nested controls.
- Check a narrow touch screen, a wide spread and keyboard-only use. A reviewer should be able to spot the current state, reverse a choice and reach the next section without waiting for an animation.

## Simplified Mode

Keep the Toronto streetcar, paper canvas and Inter Tight hierarchy specific to
the editorial view. Use ink for reading, red for section headings and blue
for links and list markers. Keep outcomes in their original sentences.
Project frames share a title, stack, introduction and demo baseline. Let
each demo keep its own visual language. Show the visible range beside the
arrows so the other projects are discoverable without taking space from a
phone-sized demo.

Respond on press. Use --feedback (140ms) for control state changes and
--settle (220ms) with --ease-out for short movement. Preserve native swipe,
snap and vertical scrolling. Never delay input to finish a transition.
Reduced motion keeps colour and focus feedback without movement. Narrative
timing within a demo is separate from interface feedback.

For review, compare the same task on desktop and touch. Check reading order,
discoverability, reachability, interruption, rotation and nested controls.
Review the CI captures and identify any physical device checks separately.
