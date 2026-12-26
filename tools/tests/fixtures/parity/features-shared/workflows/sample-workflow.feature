Feature: Sample workflow
  Scenario: Sample workflow passes
    Given a sample open application
    When a reviewer approves the sample application
    Then the sample status is "APPROVED"
