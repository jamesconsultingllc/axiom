Feature: The site is usable by everyone and protected in the browser
  Scenario: Keyboard focus is always visible
    When a visitor tabs to a button on a photo or navy background
    Then its focus ring is light enough to see

  Scenario: Text is readable
    When a visitor reads any page
    Then no text is smaller than 12px
    And the hero caption has its own dark backing

  Scenario: The security check cannot load
    Given a visitor's browser blocks the Cloudflare security check
    When the visitor opens the form or tries to send an inquiry
    Then the form says what went wrong and points to the email link
    And "Send inquiry" can still be reached by keyboard

  Scenario: An inquiry cannot be sent
    When sending fails and the security check runs again
    Then the reason stays on screen

  Scenario: Focus follows the visitor through an inquiry
    When an inquiry is sent
    Then focus moves to the thank-you heading
    And "Send another inquiry" moves focus to the first field

  Scenario: Every page passes an automated accessibility check
    When axe checks each public page, the open mobile menu and the form errors
    Then it finds no violations

  Scenario: Browser protections are on
    When the server answers any request
    Then scripts run only from this site, Turnstile or the page's own nonce
    And other sites cannot embed the page
    But the Lovable editor can still preview it
