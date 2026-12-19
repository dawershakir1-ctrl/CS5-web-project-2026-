// Run with the API (port 4000) and the frontend (port 5173) running: npm run e2e
const login = (email, password) => {
  cy.clearLocalStorage();
  cy.visit('/login');
  cy.get('[data-cy=email]').type(email);
  cy.get('[data-cy=password]').type(password);
  cy.get('[data-cy=login-submit]').click();
};

describe('Post, approve and find a job', () => {
  const title = `Cypress Tester ${Date.now()}`;

  it('protects private pages', () => {
    cy.clearLocalStorage();
    cy.visit('/admin');
    cy.url().should('include', '/login');
  });

  it('employer posts a job, admin approves it, visitors can find it', () => {
    login('employer@hireway.dev', 'Employer@12345');
    cy.url().should('include', '/employer');
    cy.visit('/employer/jobs/new');
    cy.get('[data-cy=job-title]').type(title);
    cy.get('#j-loc').type('Remote');
    cy.get('[data-cy=job-desc]').type('Write and run end to end tests for a busy product team. Curiosity matters most.');
    cy.get('[data-cy=job-submit]').click();
    cy.contains('waiting for approval', { matchCase: false }).should('exist');

    login('admin@hireway.dev', 'Admin@12345');
    cy.visit('/admin/jobs');
    cy.contains('tr', title).contains('button', 'Approve').click();

    cy.clearLocalStorage();
    cy.visit(`/jobs?q=${encodeURIComponent(title)}`);
    cy.contains('a', title).should('be.visible');
  });
});
