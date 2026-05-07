import { test, expect } from '../../src/fixtures';
import { Users } from '../../src/utils/TestData';

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('@smoke login form renders correctly', async ({ loginPage }) => {
    await loginPage.expectLoginFormVisible();
    await loginPage.expectUrl('/');
  });

  test('@smoke standard user can log in', async ({ loginPage, inventoryPage }) => {
    await loginPage.login(Users.standard);
    await inventoryPage.expectLoaded();
    await inventoryPage.expectUrl('/inventory.html');
  });

  test('@regression invalid credentials show error', async ({ loginPage }) => {
    await loginPage.login(Users.invalid);
    await loginPage.expectError('Username and password do not match');
  });

  test('@regression locked out user cannot log in', async ({ loginPage }) => {
    await loginPage.login(Users.locked);
    await loginPage.expectError('Sorry, this user has been locked out');
  });

  test('@regression empty username shows validation error', async ({ loginPage }) => {
    await loginPage.login({ username: '', password: 'any' });
    await loginPage.expectError('Username is required');
  });

  test('@regression empty password shows validation error', async ({ loginPage }) => {
    await loginPage.login({ username: 'any', password: '' });
    await loginPage.expectError('Password is required');
  });
});
