import { After, Before, Given, Then } from "@badeball/cypress-cucumber-preprocessor"

Before(() => {
  cy.eyesOpen({
    appName: "website-blog-ui",
    batchName: "BlogCard",
    testName: "Blog Card - Full Page",
    baselineEnvName: "Blog Card - Full Page_1440",
  });
});

After(() => {
  cy.eyesClose();
});

Given("Navigate to the blog page", () => {
  cy.visit("/");
});

Then("Take a screenshot of the full page", () => {
  cy.eyesCheckWindow()
});
