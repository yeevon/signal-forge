# Story: Partial search

As a user, I can find stored runs by typing only part of a run detail, so I don't need to remember the exact text.

## Search

- Partial text match on file name, test stand, test type, operator, part or engine tested, and notes
- Upper and lower case don't matter

## Done when

- Typing part of a value (for example "vib") returns every run that contains it (for example "Vibration")
- Search with no matches shows an empty list, not an error
