Feature: Sale cancellation edge cases
  As a POS operator
  I want robust cancellation semantics
  So that inventory and payments remain consistent

  Background:
    Given an existing completed sale with 2 line items
    And the sale has updated stock levels applied

  Scenario: Cancel a sale restores stock and marks sale as cancelled
    When I cancel the sale
    Then the sale status should be "Cancelled"
    And each product stock should be restored

  Scenario: Cancelling an already cancelled sale returns a validation error
    Given the sale is already cancelled
    When I cancel the sale again
    Then a validation error should be raised with message "Sale already cancelled"

  Scenario: Cancelling a sale with partial payment triggers payment rollback
    Given the sale has a captured payment
    And a partial refund is required
    When I cancel the sale
    Then the payment status should be Refunded
    And the refunded amount should equal the original paid amount

  Scenario: Cancelling a sale with no payment captured only restores stock
    Given the sale has no payment captured
    When I cancel the sale
    Then the sale status should be "Cancelled"
    And the payment status should remain Pending
    And each product stock should be restored
