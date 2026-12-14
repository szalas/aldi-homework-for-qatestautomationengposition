# Test Cases – Add to Shopping List (aldi.us)

Site: https://www.aldi.us
Browser: desktop firefox (latest)
Test account: registered with a temporary email address.
Note: there is no detailed spec, so expected results are based on normal webshop behaviour. I assumed the shopping list belongs to the logged-in account.


## TC-01 – Add one product to the shopping list (positive, P1)

**Preconditions:** User is logged in with the test account, shopping list is empty, a store is selected.
**Test data:** Any in-stock product, e.g. "Whole Milk 1 gallon".

**Steps:**
1. Open aldi.us and search for the product.
2. Open the product detail page.
3. Click "Add to Saved List".
4. Create New List: 'Diary Product'
5. Create List
6. Toast appeared, click view list

**Expected result:**
- Some confirmation is shown that the product was added (toast or button state change).
- The product appears in the list once, with the correct name, selected size and price, quantity 1.



## TC-02 – Attempt to add a product without being logged in (negative, P1)

**Preconditions:** User is logged out, 'Add to saved list option not found'.
**Test data:** Any in-stock product.
**Note:** Based on FAQ: (https://help.aldi.us/faqs/article/How-To-Build-A-Shopping-List), It is mandatory to Log In to use this feature

**Steps:**
1. Open aldi.us and open a product detail page.
2. Check the product page,  for an "Add to Shopping List" option.
3. Option is not visible.

**Expected result:**
- The option is not shown while logged out


## TC-03 – Add multiple products and check the shopping list (positive, P2)

**Preconditions:** User is logged in with the test account, shopping list is empty, a store is selected.
**Test data:** 3 different in-stock products (e.g. milk, bread, eggs).

**Steps:**
1. Add the first product to the shopping list from its product page.
2. Add the second product from the search results page.
3. Add the third product from its product page.
4. Open the shopping list.
5. Refresh the page.

**Expected result:**
- All three products are in the list with the correct name, size and price.
- The counter shows 3.
- Quantities are 1 for each product.
- After refresh the list still contains the same 3 products.