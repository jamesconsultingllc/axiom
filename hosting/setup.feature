Feature: Select one host for a new or existing GitHub client repository
  Scenario: Publish the Axiom site to development only
    Given the reviewed site and configuration match origin/develop
    When I explicitly provision the dev Worker in James Consulting
    Then only the repository-specific dev environment is deployed
    And axiom.jamesconsulting.biz serves the rendered website instead of the starter
    And the logo, architecture photo and company profile are served with the site
    And keyboard visitors can skip navigation or tab through the opened mobile navigation

  Scenario: Axiom browser and home-screen icons
    When I open any Axiom content page
    Then its head links the supplied scalable icon, browser fallbacks and Apple touch icon
    And the linked manifest provides regular and maskable home-screen icons

  Scenario: Cloudflare Workers Builds
    When I select Cloudflare in a client repository
    Then the project has repository-specific dev and prod Worker environments
    And the dev Worker supports isolated native branch previews
    And no GitHub Actions workflow is installed

  Scenario: Branch previews on the development domain
    Given axiom.jamesconsulting.biz is enabled for previews
    When a pull request previews the branch feature/contact-email
    Then it is served at feature-contact-email.axiom.jamesconsulting.biz
    And axiom.jamesconsulting.biz keeps serving the deployed development site

  Scenario: Touch targets and the mobile hero
    When I use a phone as narrow as 320 pixels
    Then the footer company profile link is at least 44 by 44 pixels
    And the missing-page and error-page actions are at least 44 pixels tall
    And the hero grows with its content so the calls to action stay clear of the image caption

  Scenario: First deployment is explicit
    Given main and develop have the same reviewed site and generated configuration
    When I explicitly provision Cloudflare
    Then Wrangler deploys dev first and prod only if dev succeeds
    And both deployments use the validated wrangler.jsonc even if a framework left a config redirect
    And the setup refuses to deploy a different repository's Worker configuration

  Scenario: Azure Static Web Apps
    When I select Azure in a client repository
    Then only the Azure deployment workflow is installed
    And main publishes production, develop publishes development and pull requests use previews

  Scenario: Protect existing setup
    Given the project already has a hosting configuration
    When I try to set up hosting again
    Then the existing configuration and client files are left unchanged
