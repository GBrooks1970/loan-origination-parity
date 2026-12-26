Feature: Sample domain rule
  Scenario: Sample domain rule passes
    Given a sample applicant
    When the sample application is evaluated
    Then the sample recommendation is "ACCEPT"
