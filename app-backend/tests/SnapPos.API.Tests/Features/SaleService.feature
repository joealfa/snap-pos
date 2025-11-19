Feature: SaleService core behaviors
  Validates sale creation, stock adjustments, tax calculation, cancellation and completion workflows.

  Background:
    Given the following products exist:
      | Sku     | Name     | Price | Stock |
      | SKU-001 | Widget A | 10.00 |  50   |
      | SKU-002 | Widget B |  5.00 |  10   |
    And a customer with id "CUST-1" exists

  Scenario: Successful sale creation applies 10% tax and decrements stock
    Given I create a sale with items:
      | Sku     | Quantity |
      | SKU-001 | 2        |
      | SKU-002 | 1        |
    Then the sale is created successfully
    And the sale total before tax should be 25.00
    And the sale tax amount should be 2.50
    And the sale total after tax should be 27.50
    And product "SKU-001" remaining stock should be 48
    And product "SKU-002" remaining stock should be 9

  Scenario: Sale creation fails when stock insufficient
    When I attempt to create a sale with items:
      | Sku     | Quantity |
      | SKU-002 | 99       |
    Then a sale error should be raised containing "insufficient stock"

  Scenario: Cancelling a sale restores product stock
    Given I create a sale with items:
      | Sku     | Quantity |
      | SKU-001 | 3        |
    When I cancel the sale
    Then the sale status should be "Cancelled"
    And product "SKU-001" remaining stock should be 50

  Scenario: Completing a sale sets status to Completed
    Given I create a sale with items:
      | Sku     | Quantity |
      | SKU-002 | 2        |
    When I complete the sale
    Then the sale status should be "Completed"
    And product "SKU-002" remaining stock should be 8