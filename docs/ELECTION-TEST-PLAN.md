# XIS full election rehearsal

Use a separate staging election and synthetic accounts only.

## Preparation

1. Create one election with three test candidates and fixed opening/closing times.
2. Create at least 20 test members: verified, pending, rejected, admin and ordinary member.
3. Record the expected eligible count and expected result before testing.
4. Take a database and Storage backup.

## Required test cases

- Verified member can request one code and cast one vote.
- Pending/rejected member cannot receive a voting code.
- Wrong code increments attempts; the fifth wrong attempt locks the code.
- Expired, reused and superseded codes fail.
- A member cannot vote twice, even from another browser/device.
- A candidate from another election cannot receive the vote.
- Votes fail before opening and after closing.
- Public/member/private result visibility matches the admin setting.
- Ballot rows cannot be read directly by a member or anonymous visitor.
- Refresh, lost connection and double-click do not create duplicate votes.
- Candidate totals equal participation count and total ballots.
- Closing and certifying the election produces an immutable final snapshot.

## Sign-off evidence

Save screenshots, timestamps, test-account IDs, expected/actual outcome and any defect. A binding election needs zero open Critical or High defects and signed approval by two people other than the developer.
