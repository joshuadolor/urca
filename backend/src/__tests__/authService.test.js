const authService = require('../services/authService');
const userRepository = require('../repositories/userRepository');

describe('authService', () => {
  beforeEach(() => {
    userRepository.findByEmail = jest.fn().mockReturnValue(null);
    userRepository.findById = jest.fn().mockReturnValue(null);
    userRepository.findByGoogleId = jest.fn().mockReturnValue(null);
    userRepository.create = jest.fn((data) => ({
      id: 'user-1',
      email: data.email,
      displayName: data.displayName || null,
      avatarUrl: data.avatarUrl || null,
      provider: data.provider || 'email',
      providerId: data.providerId || null,
      passwordHash: data.passwordHash || 'hashed',
      emailVerified: data.emailVerified ?? false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    userRepository.update = jest.fn((id, data) => ({ id, ...data }));
    userRepository.toPublic = jest.fn((u) => (u ? { ...u, passwordHash: undefined } : null));
  });

  describe('register', () => {
    it('creates user and returns tokens when email is new', async () => {
      const result = await authService.register('user@example.com', 'Password1', 'Test User');
      expect(result.user).toBeDefined();
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(userRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: 'user@example.com',
          displayName: 'Test User',
          provider: 'email',
          emailVerified: false,
        })
      );
    });

    it('throws 409 when email already exists', async () => {
      userRepository.findByEmail.mockReturnValue({ id: 'existing' });
      await expect(authService.register('existing@example.com', 'Password1')).rejects.toMatchObject({
        message: 'An account with this email already exists',
        statusCode: 409,
      });
    });
  });

  describe('login', () => {
    it('returns tokens for valid email and password', async () => {
      const hashed = await require('bcryptjs').hash('Password1', 10);
      userRepository.findByEmail.mockReturnValue({
        id: 'u1',
        email: 'user@example.com',
        provider: 'email',
        passwordHash: hashed,
      });
      const result = await authService.login('user@example.com', 'Password1');
      expect(result.user).toBeDefined();
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });

    it('throws 401 for wrong password', async () => {
      userRepository.findByEmail.mockReturnValue({
        id: 'u1',
        email: 'user@example.com',
        provider: 'email',
        passwordHash: await require('bcryptjs').hash('OtherPass1', 10),
      });
      await expect(authService.login('user@example.com', 'WrongPass1')).rejects.toMatchObject({
        message: 'Invalid email or password',
        statusCode: 401,
      });
    });

    it('throws 401 when user not found', async () => {
      await expect(authService.login('nobody@example.com', 'Password1')).rejects.toMatchObject({
        message: 'Invalid email or password',
        statusCode: 401,
      });
    });
  });

  describe('refresh', () => {
    it('returns new tokens for valid refresh token', () => {
      userRepository.findById.mockReturnValue({
        id: 'u1',
        email: 'user@example.com',
        provider: 'email',
      });
      const jwt = require('jsonwebtoken');
      const secret = process.env.JWT_SECRET || 'dev-secret-min-32-characters-long';
      const refreshToken = jwt.sign(
        { userId: 'u1', email: 'user@example.com', type: 'refresh' },
        secret,
        { expiresIn: '7d' }
      );
      const result = authService.refresh(refreshToken);
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
      expect(result.user).toBeDefined();
    });

    it('throws when refresh token is invalid', () => {
      expect(() => authService.refresh('invalid-token')).toThrow();
    });
  });
});
