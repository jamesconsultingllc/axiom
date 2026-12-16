Feature: Axiom branded email
  Scenario: The owner is told about a website inquiry
    Given email sending is configured for the contact form
    When a visitor submits a valid inquiry and it is stored
    Then the owner receives an HTML and plain-text notification
    And replying to it addresses the visitor
    And "Reply by email" opens a message that greets the visitor and quotes their message

  Scenario: Visitor text cannot change the email
    When a visitor types HTML, line breaks or control characters into any field
    Then the email shows what they typed as text
    And the subject stays on one line

  Scenario: Phone number is optional
    When a visitor leaves the phone number blank
    Then the inquiry is accepted and the email has no phone row and no "Call" button
    When a visitor enters a number that cannot be dialed
    Then the form asks for a valid phone number

  Scenario: Email trouble never loses an inquiry
    Given an inquiry has been stored
    When the notification is not configured or cannot be sent
    Then the visitor still sees that their inquiry was received
    And the log does not contain the visitor's details

  Scenario: The same design carries customer emails
    When an email has no buttons, photo, details or quote
    Then those sections are left out of both versions
    And the email still makes sense with images blocked
