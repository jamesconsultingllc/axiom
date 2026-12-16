Feature: Axiom website direction, 16 December 2026
  Scenario: Every action leads somewhere useful
    When a visitor opens the Contact or Opportunities page
    Then there is no closing banner repeating the page's own action
    And Opportunities has one "Connect with Axiom" link

  Scenario: Founder experience is kept apart from Axiom's record
    When a visitor reads About Axiom
    Then EME, residential and Grand Prairie work is labelled as founder experience
    And Grand Prairie is described as not an Axiom asset

  Scenario: The process is clear and makes no commitment
    When a visitor reads Our Approach
    Then four numbered steps follow the five evaluation criteria
    And the page says a preliminary review is not a commitment

  Scenario: Unapproved details stay off the site
    Given the phone, LinkedIn, portrait, EME website or company profile is not approved
    Then the site shows no placeholder or broken link for it

  Scenario: A visitor sends an inquiry
    When a visitor chooses an area of interest
    Then current use is asked only of property owners and brokers
    And the chosen category, property and current use reach the owner
    And no file or site-control documents are requested
