Feature: Sample UI contract
  Scenario: Sample UI check passes
    Given a signed-in sample reviewer
    When the reviewer opens the sample page
    Then the sample page is accessible
