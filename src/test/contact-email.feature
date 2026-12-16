Feature: Axiom branded email
  Scenario: The owner is told about a website inquiry
    Given email sending is configured for the contact form
    When a visitor submits a valid inquiry
    Then the owner receives an HTML and plain-text notification
    And replying to it addresses the visitor
    And every inbox listed in the recipient setting receives it
    And "Reply by email" opens a message that greets the visitor and quotes their message

  Scenario: A potential capital partner introduces themselves
    When a visitor chooses "Potential Capital Partner" as the area of interest
    Then the form asks for the same basic contact details
    And the email is identified as a "Potential Capital Partnership Inquiry"

  Scenario: The logo does not depend on linked images
    Given the owner's mail app blocks linked images
    When the owner opens an inquiry notification
    Then the logo comes from the email itself

  Scenario: Visitor text cannot change the email
    When a visitor types HTML, line breaks or control characters into any field
    Then the email shows what they typed as text
    And the subject stays on one line

  Scenario: Phone number is optional
    When a visitor leaves the phone number blank
    Then the inquiry is accepted and the email has no phone row and no "Call" button
    When a visitor enters a number that cannot be dialed
    Then the form asks for a valid phone number

  Scenario: The visitor always knows whether the inquiry was sent
    Given the site keeps no copy of an inquiry
    When the email is not configured or cannot be sent
    Then the visitor is asked to try again or use the email link
    And what they typed stays in the form
    And the log does not contain the visitor's details

  Scenario: Each deployment uses its own security check
    Given the Turnstile site key and allowed hostnames are Worker settings
    When a visitor opens the contact form
    Then the security check uses that deployment's site key
    And a check solved on any other hostname is refused
    When the site key is missing
    Then the form points to the email link

  Scenario: The same design carries customer emails
    When an email has no buttons, photo, details or quote
    Then those sections are left out of both versions
    And the email still makes sense with images blocked
