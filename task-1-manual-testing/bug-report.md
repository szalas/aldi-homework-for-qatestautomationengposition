# Bug Report – Add to Shopping List

## Fields

| Field | Description |
|---|---|
| ID | Bug ID |
| Title | Short summary of the problem |
| Environment | Site, browser, OS, account type, store/ZIP |
| Severity | How badly it affects the user (Critical / Major / Minor) |
| Priority | How fast it should be fixed (High / Medium / Low) |
| Preconditions | State needed before reproducing |
| Steps to reproduce | Exact steps |
| Expected result | What should happen |
| Actual result | What happens instead |
| Reproducibility | Always / Sometimes / Once |
| Attachments | Screenshots, video, console/network logs |
| Status | New / In progress / Fixed / Closed |

## Sample bug

**ID:** BUG-01
**Title:** Product added to the shopping list disappears after page refresh
**Environment:** aldi.us, Windows 11, Chrome (latest), logged in with a test account, store set to 60601
**Severity:** Major
**Priority:** High

**Preconditions:** User is logged in, shopping list is empty.

**Steps to reproduce:**
1. Open aldi.us and open any in-stock product.
2. Click "Add to Shopping List".
3. Check that the counter went up and the product is in the shopping list.
4. Refresh the page (F5) or go to another page and open the shopping list again.

**Expected result:** The product is still in the shopping list after refresh, because the user is logged in.
**Actual result:** The shopping list is empty again after refresh. Adding the product a second time works until the next refresh. Happened 3 out of 3 times.

**Attachments:** screenshot of the list before refresh, screenshot after refresh, HAR file from DevTools.
**Status:** New

Note: this is a sample bug written for the assignment, not a bug I actually filed.
