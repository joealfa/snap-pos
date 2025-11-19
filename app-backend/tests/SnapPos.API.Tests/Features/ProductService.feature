Feature: ProductService business rules
  The product service enforces unique SKUs, validates categories, performs soft deletes and exposes low stock queries.

  Background:
    Given an empty product catalog
    And the following categories exist:
      | Id     | Name      |
      | {catA} | Beverages |

  Scenario: Creating a product with duplicate SKU fails
    Given a product exists with SKU "SKU-100" in category "{catA}"
    When I attempt to create a product with SKU "SKU-100" in category "{catA}"
    Then the creation should fail with message containing "SKU 'SKU-100'"

  Scenario: Creating a product with missing category fails
    When I attempt to create a product with SKU "SKU-200" in category "{missingCat}"
    Then the creation should fail with message containing "Category with ID"

  Scenario: Soft deleting a product hides it
    Given a product exists with SKU "SKU-300" in category "{catA}"
    When I delete the product with SKU "SKU-300"
    Then the product should be marked deleted

  Scenario: Low stock query returns only low stock items
    Given products exist:
      | Sku      | Stock | Min | CategoryId |
      | SKU-HIGH | 10    | 5   | {catA}     |
      | SKU-LOW  | 2     | 5   | {catA}     |
    When I query low stock products
    Then the result should contain only SKU "SKU-LOW"