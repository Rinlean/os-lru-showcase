## ADDED Requirements
### Requirement: Simulate LRU
The workshop SHALL show fixed physical frames and separate most-recent-first order for each request.
#### Scenario: Preset finishes
- **WHEN** the seven preset references finish
- **THEN** totals are two hits, five faults and two replacements and slots contain 2, 4, 3.
